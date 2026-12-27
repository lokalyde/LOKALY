import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * PROJ-5 „Verkäufer:in werden“ – regression suite (one test per acceptance criterion).
 * Runs against the TEST project only, with temporary accounts (admin API, secret key
 * from .env.local, never printed). Accounts and their files are removed afterwards.
 */
try {
  process.loadEnvFile('.env.local')
} catch {
  // CI may provide the variables directly
}

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
const PUB = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ''
const SECRET = process.env.SUPABASE_SECRET_KEY ?? ''
const IS_TEST = process.env.NEXT_PUBLIC_APP_ENV === 'test'
const BASE = '/verkaeufer-werden/antrag'

const run = Date.now().toString(36)
const password = 'Qa-' + crypto.randomUUID()
let counter = 0

let admin: SupabaseClient
const created: string[] = []
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'proj5-'))
const PHOTO = path.join(dir, 'werkstatt.png')
const PROOF = path.join(dir, 'gewerbe.pdf')
const TEXT = path.join(dir, 'notiz.txt')
/** Test files; written again before each group because workers may tidy up in between. */
function writeTestFiles() {
  fs.mkdirSync(dir, { recursive: true })
  // 8x8 PNG (no image files in the repository)
  fs.writeFileSync(
    PHOTO,
    Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGP4z8CAFWEXHbQSACj/P8Fu7N9hAAAAAElFTkSuQmCC', 'base64'),
  )
  fs.writeFileSync(PROOF, '%PDF-1.4\n%%EOF')
  fs.writeFileSync(TEXT, 'kein Nachweis')
}
const JPG = Buffer.from(
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACP/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==',
  'base64',
)
const STORY = 'Wir töpfern alle Stücke selbst in unserer Werkstatt hinter dem Laden in Eutin. Den Ton beziehen wir aus der Region, gebrannt wird im eigenen Ofen. Zu zweit arbeiten wir seit 2015.'

interface Account {
  id: string
  email: string
  client: SupabaseClient
}

async function makeAccount(opts: { roles?: string[] } = {}): Promise<Account> {
  const email = `qa-p5-${run}-${++counter}-${crypto.randomUUID().slice(0, 6)}@example.com`
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { first_name: 'Kim' },
    app_metadata: opts.roles ? { roles: opts.roles } : {},
  })
  if (error) throw error
  created.push(data.user.id)
  const client = createClient(URL_, PUB, { auth: { persistSession: false } })
  const { error: signInError } = await client.auth.signInWithPassword({ email, password })
  if (signInError) throw signInError
  return { id: data.user.id, email, client }
}

/** Typing before the page is interactive can be lost (seen in WebKit): retry until the password field shows. */
async function enterEmail(page: Page, email: string) {
  await expect(async () => {
    await page.getByLabel('E-Mail-Adresse').fill(email)
    await page.getByRole('button', { name: 'Weiter' }).click()
    await expect(page.getByLabel('Passwort', { exact: true })).toBeVisible({ timeout: 3_000 })
  }).toPass({ timeout: 30_000 })
}

async function signIn(page: Page, email: string, next = BASE) {
  await page.goto('/anmelden?weiter=' + encodeURIComponent(next))
  await enterEmail(page, email)
  await page.getByLabel('Passwort', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
}

/** Uploads a file like the web does and adds it to the open application. */
async function addFile(a: Account, appId: string, kind: 'foto' | 'nachweis') {
  const storagePath = `${a.id}/antrag-${appId.slice(0, 8)}-${kind}-${crypto.randomUUID()}.jpg`
  const up = await a.client.storage.from('trade-documents').upload(storagePath, JPG, { contentType: 'image/jpeg' })
  if (up.error) throw up.error
  const { error } = await a.client.from('seller_application_files').insert({
    application_id: appId,
    user_id: a.id,
    kind,
    storage_path: storagePath,
    file_name: `${kind}.jpg`,
    size_bytes: JPG.length,
    mime_type: 'image/jpeg',
  })
  if (error) throw error
}

/** A complete draft (all required answers, optional steps seen). */
async function completeDraft(a: Account, extra: Record<string, unknown> = {}) {
  const { data: app, error } = await a.client.rpc('start_seller_application')
  if (error) throw error
  const { error: saveError } = await a.client
    .from('seller_applications')
    .update({
      business_name: 'Töpferei Meer',
      owner_first_name: 'Kim',
      owner_last_name: 'Sommer',
      street: 'Markt',
      house_number: '1',
      postal_code: '23701',
      city: 'Eutin',
      phone: '+49451123456',
      main_craft: 'keramik',
      story: STORY,
      confirmed_own_production: true,
      accepted_terms: true,
      visited_steps: ['highlights', 'oeffnungszeiten', 'links'],
      ...extra,
    })
    .eq('user_id', a.id)
  if (saveError) throw saveError
  await addFile(a, app.id, 'foto')
  await addFile(a, app.id, 'nachweis')
  return app.id as string
}

async function submitted(a: Account) {
  const id = await completeDraft(a)
  const { error } = await a.client.rpc('submit_seller_application')
  if (error) throw error
  return id
}

const appOf = async (a: Account) =>
  (await admin.from('seller_applications').select('*').eq('user_id', a.id).order('created_at', { ascending: false }).limit(1).single()).data
const next = (page: Page) => page.locator('button[form="antrag-schritt"]').click()
const nextButton = (page: Page) => page.locator('button[form="antrag-schritt"]')

test.beforeAll(() => {
  test.skip(!IS_TEST || !URL_ || !SECRET, 'Nur im Testprojekt mit Einstellungen aus .env.local')
  admin = createClient(URL_, SECRET, { auth: { persistSession: false } })
  writeTestFiles()
})

test.afterAll(async () => {
  if (!admin) return
  for (const id of created) {
    const { data: files } = await admin.storage.from('trade-documents').list(id, { limit: 100 })
    if (files?.length) await admin.storage.from('trade-documents').remove(files.map((f) => `${id}/${f.name}`))
    await admin.from('trade_document_retention').delete().eq('owner_id', id)
    await admin.auth.admin.deleteUser(id)
  }
  fs.rmSync(dir, { recursive: true, force: true })
})

test.describe.configure({ timeout: 150_000 })

// --- Einstieg ------------------------------------------------------------------------

test('Abgemeldet: „Verkäufer:in werden“ führt über die Anmeldung direkt in den Antrag', async ({ page }) => {
  const a = await makeAccount()
  await page.goto('/')
  await expect(async () => {
    // PROJ-52: the menu is a side sheet with a link "Verkäufer:in werden"
    await page.getByRole('button', { name: 'Menü' }).click()
    await page.getByRole('dialog').getByRole('link', { name: 'Verkäufer:in werden' }).click({ timeout: 3_000 })
  }).toPass({ timeout: 30_000 })
  await expect(page).toHaveURL(/\/anmelden\?weiter=/, { timeout: 20_000 })
  await enterEmail(page, a.email)
  await page.getByLabel('Passwort', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'So funktioniert’s' })).toBeVisible({ timeout: 20_000 })
})

test('Bestehender Antrag: es öffnet sich derselbe Antrag, kein zweiter', async ({ page }) => {
  const a = await makeAccount()
  await a.client.rpc('start_seller_application')
  await a.client.from('seller_applications').update({ business_name: 'Mein Laden' }).eq('user_id', a.id)
  await signIn(page, a.email)
  await expect(page).toHaveURL(/\/antrag\/inhaber/, { timeout: 20_000 })
  const { count } = await admin.from('seller_applications').select('id', { count: 'exact', head: true }).eq('user_id', a.id)
  expect(count).toBe(1)
})

// PROJ-52 (BUG-2, 2026-12-27): sellers go straight to the seller area "Mein Laden".
test('Händler:in: der Antrag leitet zu „Mein Laden“ weiter, kein zweiter Antrag', async ({ page }) => {
  const a = await makeAccount({ roles: ['merchant'] })
  await signIn(page, a.email)
  await expect.poll(() => new URL(page.url()).pathname, { timeout: 20_000 }).toBe('/mein-laden')
  const { count } = await admin.from('seller_applications').select('id', { count: 'exact', head: true }).eq('user_id', a.id)
  expect(count).toBe(0)
})

test('Startseite zeigt „So funktioniert’s“, drei Phasen, Dauer-Hinweis und „Los geht’s“', async ({ page }) => {
  const a = await makeAccount()
  await signIn(page, a.email)
  await expect(page.getByRole('heading', { name: 'So funktioniert’s' })).toBeVisible({ timeout: 20_000 })
  await expect(page.getByText('Dauert etwa 10 Minuten. Du brauchst deine Gewerbeanmeldung.')).toBeVisible()
  for (const t of ['Erzähl uns von deinem Betrieb', 'Zeig uns, was du herstellst', 'Nachweis und Absenden']) {
    await expect(page.getByRole('heading', { name: t })).toBeVisible()
  }
  await expect(nextButton(page)).toHaveText('Los geht’s')
})

// --- Formular und Navigation -------------------------------------------------------

test('Weiter speichert, Pflichtfehler bleiben im Schritt, Zurück behält Angaben', async ({ page }) => {
  const a = await makeAccount()
  await a.client.rpc('start_seller_application')
  await signIn(page, a.email, `${BASE}/name`)
  await expect(page.getByRole('heading', { name: 'Wie heißt dein Laden?' })).toBeVisible({ timeout: 20_000 })
  await next(page)
  await expect(page.getByText('Bitte gib den Namen deines Ladens ein.')).toBeVisible()
  await expect(page).toHaveURL(/\/antrag\/name/)
  await page.getByLabel('Name des Ladens oder Betriebs').fill('Töpferei Meer')
  await next(page)
  await expect(page).toHaveURL(/\/antrag\/inhaber/)
  expect((await appOf(a)).business_name).toBe('Töpferei Meer')
  await page.getByRole('button', { name: 'Zurück' }).click()
  await expect(page.getByLabel('Name des Ladens oder Betriebs')).toHaveValue('Töpferei Meer')
})

test('Optionaler Schritt: „Überspringen“ geht ohne Angabe weiter', async ({ page }) => {
  const a = await makeAccount()
  await a.client.rpc('start_seller_application')
  await signIn(page, a.email, `${BASE}/highlights`)
  await expect(nextButton(page)).toHaveText('Überspringen', { timeout: 20_000 })
  await next(page)
  await expect(page).toHaveURL(/\/antrag\/oeffnungszeiten/)
  const app = await appOf(a)
  expect(app.highlights).toEqual([])
  expect(app.visited_steps).toContain('highlights')
})

test('Speichern und beenden: auf einem anderen Gerät geht es am ersten offenen Schritt weiter', async ({ page, browser }) => {
  const a = await makeAccount()
  await a.client.rpc('start_seller_application')
  await a.client
    .from('seller_applications')
    .update({ business_name: 'Laden', owner_first_name: 'Kim', owner_last_name: 'Sommer' })
    .eq('user_id', a.id)
  await signIn(page, a.email, `${BASE}/adresse`)
  await page.getByRole('button', { name: 'Speichern und beenden' }).click()
  // Since BUG-2 of PROJ-52: to the start page ("Verkäufer:in werden" leads back to the draft)
  await expect.poll(() => new URL(page.url()).pathname, { timeout: 20_000 }).toBe('/')
  const other = await (await browser.newContext()).newPage()
  await signIn(other, a.email)
  await expect(other).toHaveURL(/\/antrag\/adresse/, { timeout: 20_000 })
  await other.context().close()
})

test('Reduzierte Bewegung: Schritte wechseln ohne Animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const a = await makeAccount()
  await signIn(page, a.email)
  await expect(page.getByRole('heading', { name: 'So funktioniert’s' })).toBeVisible({ timeout: 20_000 })
  const animation = await page.locator('main > div').first().evaluate((el) => getComputedStyle(el).animationName)
  expect(animation).toBe('none')
})

// --- Angaben -----------------------------------------------------------------------

test('Angaben werden geprüft: Name, Adresse, Telefon, Öffnungszeiten, Gewerk, Herstellung, Links', async ({ page }) => {
  const a = await makeAccount()
  await a.client.rpc('start_seller_application')
  await signIn(page, a.email, `${BASE}/name`)
  const name = page.getByLabel('Name des Ladens oder Betriebs')
  await name.fill('A')
  await next(page)
  await expect(page.getByText('Der Name braucht mindestens 2 Zeichen.')).toBeVisible({ timeout: 20_000 })
  await expect(name).toHaveAttribute('maxlength', '80')

  await page.goto(`${BASE}/inhaber`)
  await next(page)
  await expect(page.getByText('Bitte gib deinen Vornamen ein.')).toBeVisible({ timeout: 20_000 })

  await page.goto(`${BASE}/adresse`)
  await page.getByLabel('Straße').fill('Markt')
  await page.getByLabel('Nr.').fill('1')
  await page.getByLabel('PLZ').fill('2370')
  await page.getByLabel('Ort').fill('Eutin')
  await next(page)
  await expect(page.getByText('Bitte gib eine 5-stellige Postleitzahl ein.')).toBeVisible({ timeout: 20_000 })
  // Outside the launch region: no notice, no hurdle
  await page.getByLabel('PLZ').fill('80331')
  await next(page)
  await expect(page).toHaveURL(/\/antrag\/telefon/)
  expect((await appOf(a)).region_id).toBeNull()

  await page.getByLabel(/Telefon/).fill('12')
  await next(page)
  await expect(page.getByText(/gültige deutsche Telefonnummer/)).toBeVisible()
  await page.getByLabel(/Telefon/).fill('0171 1234567')
  await next(page)
  await expect(page).toHaveURL(/\/antrag\/highlights/)
  expect((await appOf(a)).phone).toBe('+491711234567')

  await page.goto(`${BASE}/oeffnungszeiten`)
  await page.getByRole('switch', { name: 'Montag geöffnet' }).click({ timeout: 20_000 })
  await page.getByRole('button', { name: /für alle Werktage übernehmen/ }).click()
  await expect(page.getByRole('switch', { name: 'Samstag geöffnet' })).toBeChecked()
  await page.getByLabel('Montag 1. Zeitspanne bis').fill('09:00')
  await next(page)
  await expect(page.getByText('Das Ende muss nach dem Beginn liegen.')).toBeVisible()
  await page.getByLabel('Montag 1. Zeitspanne bis').fill('18:00')
  await expect(page.getByLabel('Hinweis (optional)')).toHaveAttribute('maxlength', '200')
  await next(page)
  await expect(page).toHaveURL(/\/antrag\/phase-2/)

  await page.goto(`${BASE}/gewerk`)
  await page.getByRole('button', { name: /Keramik/ }).click({ timeout: 20_000 })
  await page.getByRole('button', { name: /Holz/ }).click()
  await page.getByRole('button', { name: /^Glas/ }).click()
  await page.getByRole('button', { name: /Leder/ }).click()
  await expect(page.getByText('Du kannst höchstens 2 weitere Gewerke wählen.')).toBeVisible()
  await page.getByRole('button', { name: /Sonstiges/ }).click()
  await page.getByRole('button', { name: /^Glas/ }).click()
  await page.getByRole('button', { name: /Sonstiges/ }).click()
  await next(page)
  await expect(page.getByText('Bitte beschreibe kurz dein Handwerk.')).toBeVisible()
  await expect(page.getByLabel(/Welches Handwerk/)).toHaveAttribute('maxlength', '80')

  await page.goto(`${BASE}/herstellung`)
  await page.getByLabel('Beschreibung der Herstellung').fill('Zu kurz')
  await expect(page.getByText(/Noch \d+ Zeichen/)).toBeVisible({ timeout: 20_000 })
  await next(page)
  await expect(page.getByText(/mindestens 150 Zeichen/)).toBeVisible()

  await page.goto(`${BASE}/links`)
  await page.getByLabel(/Website/).fill('kein link', { timeout: 20_000 })
  await next(page)
  await expect(page.getByText(/gültige Web-Adresse/)).toBeVisible()
})

test('Highlights: nur feste Liste, beliebig viele', async ({ page }) => {
  const a = await makeAccount()
  await a.client.rpc('start_seller_application')
  await signIn(page, a.email, `${BASE}/highlights`)
  for (const h of ['Inklusiver Betrieb', 'Fahrradstellplätze', 'Kostenlose Parkplätze', 'Multikulturell']) {
    await page.getByRole('button', { name: new RegExp(h) }).click({ timeout: 20_000 })
  }
  await expect(page.getByRole('textbox')).toHaveCount(0)
  await next(page)
  await expect(page).toHaveURL(/\/antrag\/oeffnungszeiten/)
  expect((await appOf(a)).highlights).toHaveLength(4)
})

test('Fotos: hochladen mit Vorschau, entfernen; Pflicht mindestens eins', async ({ page }) => {
  const a = await makeAccount()
  await a.client.rpc('start_seller_application')
  await signIn(page, a.email, `${BASE}/fotos`)
  await expect(page.getByRole('button', { name: 'Foto aufnehmen' })).toBeVisible({ timeout: 20_000 })
  await expect(page.locator('input[capture="environment"]')).toHaveCount(1)
  await next(page)
  await expect(page.getByText('Bitte lade mindestens ein Foto hoch.')).toBeVisible()
  await page.locator('input[type=file][multiple]').setInputFiles(PHOTO)
  await expect(page.getByRole('img', { name: 'werkstatt.jpg' })).toBeVisible({ timeout: 20_000 })
  await page.getByRole('button', { name: 'werkstatt.jpg entfernen' }).click()
  await expect(page.getByRole('img', { name: 'werkstatt.jpg' })).toHaveCount(0)
  await page.locator('input[type=file][multiple]').setInputFiles(PHOTO)
  await expect(page.getByText(/^1 von 3/)).toBeVisible({ timeout: 20_000 })
  await next(page)
  await expect(page).toHaveURL(/\/antrag\/links/)
})

test('Gewerbeanmeldung: Hinweise sichtbar, PDF wird angenommen, falsches Format abgelehnt', async ({ page }) => {
  const a = await makeAccount()
  await a.client.rpc('start_seller_application')
  await signIn(page, a.email, `${BASE}/nachweis`)
  await expect(page.getByText('Sensible Angaben kannst du schwärzen. Den Nachweis sehen nur du und das LOKALY-Team.')).toBeVisible({ timeout: 20_000 })
  await expect(page.getByText('Für den Verkauf auf LOKALY brauchst du derzeit eine Gewerbeanmeldung.')).toBeVisible()
  await page.locator('input[type=file][multiple]').setInputFiles(TEXT)
  await expect(page.getByText('Bitte lade ein PDF, JPG oder PNG bis 10 MB hoch.')).toBeVisible({ timeout: 20_000 })
  await page.locator('input[type=file][multiple]').setInputFiles(PROOF)
  await expect(page.getByText(/^1 von 3/)).toBeVisible({ timeout: 20_000 })
  await next(page)
  await expect(page).toHaveURL(/\/antrag\/bestaetigungen/)
})

test('Bestätigungen: beide Häkchen Pflicht, Link zu den Bedingungen', async ({ page }) => {
  const a = await makeAccount()
  await a.client.rpc('start_seller_application')
  await signIn(page, a.email, `${BASE}/bestaetigungen`)
  await next(page)
  await expect(page.getByText(/bestätige, dass du deine Produkte selbst herstellst/)).toBeVisible({ timeout: 20_000 })
  await page.getByRole('button', { name: 'Bedingungen für Verkäufer:innen' }).click()
  await expect(page.getByRole('dialog', { name: 'Bedingungen für Verkäufer:innen' })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByText('Ich stelle die Produkte').click()
  await page.locator('#terms').click()
  await next(page)
  await expect(page).toHaveURL(/\/antrag\/ueberblick/)
})

// --- Absenden und Status -----------------------------------------------------------

test('Überblick: alle Angaben, „Ändern“ führt hin und zurück; Absenden → Danke und Mail', async ({ page }) => {
  const a = await makeAccount()
  await completeDraft(a, { highlights: ['bio'] })
  await signIn(page, a.email, `${BASE}/ueberblick`)
  await expect(page.getByRole('heading', { name: 'Prüfe deinen Antrag' })).toBeVisible({ timeout: 20_000 })
  await expect(page.getByText('Töpferei Meer')).toBeVisible()
  await expect(page.getByText('0451 123456')).toBeVisible()
  await expect(page.getByRole('img', { name: 'foto.jpg' })).toBeVisible()
  await page.getByRole('button', { name: 'Name des Ladens ändern' }).click()
  await expect(page).toHaveURL(/\/antrag\/name\?zurueck=ueberblick/)
  await page.getByLabel('Name des Ladens oder Betriebs').fill('Töpferei am Meer')
  await expect(nextButton(page)).toHaveText('Speichern')
  await next(page)
  await expect(page).toHaveURL(/\/antrag\/ueberblick/, { timeout: 20_000 })
  await expect(page.getByText('Töpferei am Meer')).toBeVisible()
  await page.getByRole('button', { name: 'Antrag absenden' }).click()
  await expect(page.getByText('Danke! Wir prüfen deinen Antrag, meist innerhalb von 3 Werktagen.')).toBeVisible({ timeout: 20_000 })
  await expect(page.getByRole('link', { name: 'Zwei-Faktor-Anmeldung einschalten' })).toBeVisible()
  expect((await appOf(a)).status).toBe('in_pruefung')
  const { data: mails } = await admin.from('email_outbox').select('template').eq('user_id', a.id)
  expect(mails?.map((m) => m.template)).toEqual(['antrag_eingegangen'])
})

test('In Prüfung: Status mit Datum, Angaben nicht mehr änderbar', async ({ page }) => {
  const a = await makeAccount()
  await submitted(a)
  await signIn(page, a.email, `${BASE}/name`)
  await expect(page).toHaveURL(/\/antrag\/status/, { timeout: 20_000 })
  await expect(page.getByRole('heading', { name: 'Wir prüfen deinen Antrag' })).toBeVisible()
  await expect(page.getByText(/gesendet am \d+\. \w+ \d{4}/)).toBeVisible()
  const { data } = await a.client.from('seller_applications').update({ business_name: 'Später' }).eq('user_id', a.id).select()
  expect(data).toEqual([])
})

test('Zurückziehen: Status „Zurückgezogen“, neuer Antrag vorausgefüllt', async ({ page }) => {
  const a = await makeAccount()
  await submitted(a)
  await signIn(page, a.email, `${BASE}/status`)
  await page.getByRole('button', { name: 'Antrag zurückziehen' }).click({ timeout: 20_000 })
  await page.getByRole('button', { name: 'Zurückziehen' }).click()
  await expect(page.getByText('Du hast deinen Antrag zurückgezogen')).toBeVisible()
  await page.getByRole('button', { name: 'Neuen Antrag stellen' }).click()
  await expect(page).toHaveURL(/\/antrag\/bestaetigungen/, { timeout: 20_000 })
  const app = await appOf(a)
  expect(app.status).toBe('entwurf')
  expect(app.business_name).toBe('Töpferei Meer')
})

test('Rückfrage: Text sichtbar, Angaben änderbar, erneut absenden → In Prüfung', async ({ page }) => {
  const a = await makeAccount()
  const id = await submitted(a)
  await admin.from('seller_applications').update({ status: 'rueckfrage', review_question: 'Bitte zeig uns ein Foto der Werkstatt.' }).eq('id', id)
  await signIn(page, a.email)
  await expect(page).toHaveURL(/\/antrag\/ueberblick/, { timeout: 20_000 })
  await expect(page.getByText('Bitte zeig uns ein Foto der Werkstatt.')).toBeVisible()
  await page.getByRole('button', { name: 'Fotos ändern' }).click()
  await page.locator('input[type=file][multiple]').setInputFiles(PHOTO)
  await expect(page.getByText(/^2 von 3/)).toBeVisible({ timeout: 20_000 })
  await next(page)
  await page.getByRole('button', { name: 'Antrag absenden' }).click()
  await expect(page.getByText(/Danke! Wir prüfen deinen Antrag/)).toBeVisible({ timeout: 20_000 })
  expect((await appOf(a)).status).toBe('in_pruefung')
})

test('Abgelehnt: Begründung und „Neuen Antrag stellen“ (vorausgefüllt)', async ({ page }) => {
  const a = await makeAccount()
  const id = await submitted(a)
  await admin.from('seller_applications').update({ status: 'abgelehnt', rejection_reason: 'Die Produkte werden nicht selbst hergestellt.' }).eq('id', id)
  await signIn(page, a.email)
  await expect(page).toHaveURL(/\/antrag\/status/, { timeout: 20_000 })
  await expect(page.getByText('Die Produkte werden nicht selbst hergestellt.')).toBeVisible()
  await page.getByRole('button', { name: 'Neuen Antrag stellen' }).click()
  await expect(page).toHaveURL(/\/antrag\/bestaetigungen/, { timeout: 20_000 })
})

// PROJ-53 moved "Verkäufer:in werden" from the account settings into the menu (PROJ-52).
test('Menü: „Verkäufer:in werden“ führt zum Stand des abgeschickten Antrags', async ({ page }) => {
  const a = await makeAccount()
  await submitted(a)
  await signIn(page, a.email, '/')
  await expect.poll(() => new URL(page.url()).pathname, { timeout: 20_000 }).toBe('/')
  await expect(async () => {
    await page.getByRole('button', { name: 'Menü' }).click()
    await page.getByRole('dialog').getByRole('link', { name: 'Verkäufer:in werden' }).click({ timeout: 3_000 })
  }).toPass({ timeout: 30_000 })
  await expect(page).toHaveURL(/\/antrag\/status/, { timeout: 20_000 })
  await expect(page.getByText('In Prüfung', { exact: true }).first()).toBeVisible()
})

// Gap found 2026-12-27: the button "Entwurf verwerfen" lived on the account card that PROJ-53
// removed; there is no place for it now (store.discard exists, no button). Waits for a decision.
test.fixme('Entwurf verwerfen: Angaben und Dateien werden gelöscht', async ({ page }) => {
  const a = await makeAccount()
  await completeDraft(a)
  await signIn(page, a.email, '/konto/einstellungen')
  await page.getByRole('button', { name: 'Entwurf verwerfen' }).click({ timeout: 20_000 })
  await page.getByRole('button', { name: 'Verwerfen' }).click()
  await expect(page.locator('#verkaeufer').getByRole('link', { name: 'Jetzt loslegen' })).toBeVisible()
  const { count } = await admin.from('seller_applications').select('id', { count: 'exact', head: true }).eq('user_id', a.id)
  expect(count).toBe(0)
  const { data: plan } = await admin.from('trade_document_retention').select('reason').eq('owner_id', a.id)
  expect(plan).toHaveLength(2)
})

// --- Schutz und Vertraulichkeit --------------------------------------------------------

test('Fremde Konten (auch Händler:innen) sehen weder Antrag noch Fotos noch Nachweis', async () => {
  const a = await makeAccount()
  const id = await completeDraft(a)
  const b = await makeAccount({ roles: ['merchant'] })
  expect((await b.client.from('seller_applications').select('id').eq('id', id)).data).toEqual([])
  expect((await b.client.from('seller_application_files').select('id').eq('application_id', id)).data).toEqual([])
  const { data: files } = await admin.from('seller_application_files').select('storage_path').eq('application_id', id)
  for (const f of files ?? []) {
    expect((await b.client.storage.from('trade-documents').download(f.storage_path)).error).toBeTruthy()
  }
  const anon = createClient(URL_, PUB, { auth: { persistSession: false } })
  expect((await anon.from('seller_applications').select('id')).data ?? []).toEqual([])
})

test('Nach dem Absenden lässt sich nichts über die Schnittstelle ändern', async () => {
  const a = await makeAccount()
  await submitted(a)
  expect((await a.client.from('seller_applications').update({ story: 'neu' }).eq('user_id', a.id).select()).data).toEqual([])
  expect((await a.client.from('seller_applications').update({ status: 'freigegeben' }).eq('user_id', a.id)).error).toBeTruthy()
  const up = await a.client.storage.from('trade-documents').upload(`${a.id}/spaeter.jpg`, JPG, { contentType: 'image/jpeg' })
  expect(up.error).toBeTruthy()
})

test('Hochladen ist auf 12 Dateien pro Konto begrenzt (auch ohne Datei-Eintrag)', async () => {
  const a = await makeAccount()
  await a.client.rpc('start_seller_application')
  const results: string[] = []
  for (let i = 0; i < 14; i++) {
    const { error } = await a.client.storage
      .from('trade-documents')
      .upload(`${a.id}/antrag-lose-${i}.jpg`, JPG, { contentType: 'image/jpeg' })
    results.push(error ? error.message : 'ok')
  }
  expect(results.filter((r) => r === 'ok'), results.join(' | ')).toHaveLength(12)
})

test('Größe und Dateityp kommen aus der gespeicherten Datei, nicht aus dem Browser', async () => {
  const a = await makeAccount()
  const { data: app } = await a.client.rpc('start_seller_application')
  const storagePath = `${a.id}/antrag-${app.id.slice(0, 8)}-nachweis-${crypto.randomUUID()}.jpg`
  await a.client.storage.from('trade-documents').upload(storagePath, JPG, { contentType: 'image/jpeg' })
  const { data, error } = await a.client
    .from('seller_application_files')
    .insert({ application_id: app.id, user_id: a.id, kind: 'nachweis', storage_path: storagePath, file_name: 'x.pdf', size_bytes: 9_999_999, mime_type: 'application/pdf' })
    .select('size_bytes, mime_type')
    .single()
  expect(error).toBeNull()
  expect(data).toEqual({ size_bytes: JPG.length, mime_type: 'image/jpeg' })
})

test('Antragstellende sehen keine interne Kennung des prüfenden Admins', async () => {
  const a = await makeAccount()
  const { data: started } = await a.client.rpc('start_seller_application')
  const { data: read } = await a.client.from('seller_applications').select('*').eq('user_id', a.id).single()
  expect(Object.keys(started)).not.toContain('reviewed_by')
  expect(Object.keys(read ?? {})).not.toContain('reviewed_by')
})

test('Konto löschen: Antrag ist weg, Dateien sind zur sofortigen Löschung eingeplant', async ({ page }) => {
  const a = await makeAccount()
  await completeDraft(a)
  // PROJ-53: "Konto löschen" is in "Anmeldung & Sicherheit"
  await signIn(page, a.email, '/konto/einstellungen/anmeldung-und-sicherheit')
  await expect(page.getByRole('heading', { name: 'Anmeldung & Sicherheit' })).toBeVisible({ timeout: 20_000 })
  await expect(async () => {
    await page.getByRole('button', { name: 'Konto löschen' }).click()
    await expect(page.getByLabel('Passwort zur Bestätigung')).toBeVisible({ timeout: 2_000 })
  }).toPass({ timeout: 20_000 })
  await page.getByLabel('Passwort zur Bestätigung').fill(password)
  await page.getByRole('button', { name: 'Endgültig löschen' }).click()
  await expect(page).not.toHaveURL(/\/konto\/einstellungen/, { timeout: 20_000 })
  const { count } = await admin.from('seller_applications').select('id', { count: 'exact', head: true }).eq('user_id', a.id)
  expect(count).toBe(0)
  const { data: plan } = await admin.from('trade_document_retention').select('reason, delete_after').eq('owner_id', a.id)
  expect(plan?.length).toBe(2)
  expect(plan?.every((p) => p.reason === 'account_closed')).toBe(true)
})

// --- Randfälle -----------------------------------------------------------------------

test('Upload bricht ab: Datei „nicht hochgeladen“ mit „Erneut versuchen“, Angaben bleiben', async ({ page }) => {
  const a = await makeAccount()
  await a.client.rpc('start_seller_application')
  await a.client.from('seller_applications').update({ business_name: 'Töpferei Meer' }).eq('user_id', a.id)
  await signIn(page, a.email, `${BASE}/fotos`)
  await expect(page.getByRole('button', { name: 'Foto aufnehmen' })).toBeVisible({ timeout: 20_000 })
  await page.route('**/storage/v1/object/trade-documents/**', (route) => route.abort('internetdisconnected'))
  await page.locator('input[type=file][multiple]').setInputFiles(PHOTO)
  const retry = page.getByRole('button', { name: /Erneut versuchen/ })
  await expect(retry).toBeVisible({ timeout: 20_000 })
  await page.unroute('**/storage/v1/object/trade-documents/**')
  await retry.click()
  await expect(page.getByText(/^1 von 3/)).toBeVisible({ timeout: 20_000 })
  await expect(retry).toHaveCount(0)
  expect((await appOf(a)).business_name).toBe('Töpferei Meer')
})

test('Eingeschleuster HTML-Code im Namen wird als Text gezeigt, nicht ausgeführt', async ({ page }) => {
  const a = await makeAccount()
  await completeDraft(a, { business_name: '<img src=x onerror=alert(1)>' })
  let dialog = false
  page.on('dialog', async (d) => {
    dialog = true
    await d.dismiss()
  })
  await signIn(page, a.email, `${BASE}/ueberblick`)
  await expect(page.getByText('<img src=x onerror=alert(1)>')).toBeVisible({ timeout: 20_000 })
  expect(dialog).toBe(false)
})

// --- Darstellung ----------------------------------------------------------------------

for (const width of [375, 768, 1440]) {
  test(`Antrag passt ohne seitliches Scrollen auf ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 })
    const a = await makeAccount()
    await completeDraft(a, { highlights: ['bio', 'fahrrad'] })
    await signIn(page, a.email, `${BASE}/name`)
    await expect(page).toHaveURL(/\/antrag\/name/, { timeout: 20_000 })
    for (const step of ['name', 'oeffnungszeiten', 'gewerk', 'fotos', 'ueberblick']) {
      await page.goto(`${BASE}/${step}`)
      await expect(page).toHaveURL(new RegExp(`/antrag/${step}`), { timeout: 20_000 })
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 20_000 })
      // The step slides in from the side; measure once the animation has finished
      await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'))
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(overflow, `${step} @ ${width}px`).toBeLessThanOrEqual(0)
      await page.screenshot({ path: info.outputPath(`${step}-${width}.png`), fullPage: true })
    }
  })
}
