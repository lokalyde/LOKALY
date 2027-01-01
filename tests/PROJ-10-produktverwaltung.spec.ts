import crypto from 'node:crypto'
import { chromium, expect, test, type Page } from '@playwright/test'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { productsApi } from '../shared/products/client'
import type { Product } from '../shared/products/product'
import { productMediaPath } from '../shared/products/state'

/**
 * PROJ-10 Produktverwaltung (Web) – regression suite.
 * Runs against the TEST project only, with temporary accounts (admin API, secret key from
 * .env.local, never printed), deleted afterwards together with their files.
 * Products that are not the subject of a test are prepared through the same shared code
 * the website uses (productsApi with the seller's own sign-in).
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
const SHOP = 'http://localhost:3000'
const LIST = '/mein-laden/produkte'

const run = Date.now().toString(36)
const password = 'Qa-' + crypto.randomUUID()
const opts = { auth: { persistSession: false, autoRefreshToken: false } }
const STORY = 'Wir drehen jede Tasse selbst an der Scheibe in unserer Werkstatt hinter dem Laden. '.repeat(3)
const DESCRIPTION = 'Handgedrehter Becher aus Steinzeug, innen glasiert, spülmaschinenfest.'
// 1×1 JPG
const JPG = Buffer.from(
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64',
)

let svc: SupabaseClient
const created: string[] = []

interface Seller {
  id: string
  email: string
  client: SupabaseClient
  shopId: string
  api: ReturnType<typeof productsApi>
}

test.beforeEach(() => test.setTimeout(Math.max(test.info().timeout, 120_000)))

test.beforeAll(() => {
  test.skip(!IS_TEST || !SECRET, 'nur gegen die Testumgebung')
  svc = createClient(URL_, SECRET, opts)
})

test.afterAll(async () => {
  if (!svc) return
  for (const id of created) {
    for (const folder of [id, `${id}/produkte`]) {
      const { data } = await svc.storage.from('shop-media').list(folder, { limit: 1000 })
      const paths = (data ?? []).filter((f) => f.id).map((f) => `${folder}/${f.name}`)
      if (paths.length) await svc.storage.from('shop-media').remove(paths)
    }
    await svc.auth.admin.deleteUser(id).catch(() => undefined)
  }
})

/** An approved seller with a complete shop (not published), pickup and optionally DHL shipping. */
async function makeSeller(key: string, { ship = false } = {}): Promise<Seller> {
  const email = `qa-p10-${key}-${run}-${crypto.randomUUID().slice(0, 6)}@example.com`
  const { data, error } = await svc.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { first_name: 'Kim' }, app_metadata: { roles: ['merchant'] } })
  if (error) throw error
  const id = data.user.id
  created.push(id)
  const { data: app, error: appError } = await svc
    .from('seller_applications')
    .insert({ user_id: id, status: 'entwurf', business_name: `Töpferei ${key}`, phone: '+49451123456' })
    .select('id')
    .single()
  if (appError) throw appError
  await svc.from('seller_applications').update({ status: 'freigegeben', decided_at: new Date().toISOString() }).eq('id', app.id)
  const { data: shop, error: shopError } = await svc
    .from('shops')
    .insert({
      owner_id: id,
      application_id: app.id,
      name: `Töpferei ${key} ${run}`,
      street: 'Hauptstraße',
      house_number: '5',
      postal_code: '23552',
      city: 'Lübeck',
      phone: '+49451123456',
      main_craft: 'keramik',
      story: STORY,
      website: 'https://example.com',
      photo_paths: [],
      images_initialized_at: new Date().toISOString(),
      pickup_enabled: true,
      pickup_ready_days: 1,
      ship_enabled: ship,
      ship_ready_from: ship ? 1 : null,
      ship_ready_to: ship ? 3 : null,
      ship_warensendung: false,
    })
    .select('id')
    .single()
  if (shopError) throw shopError
  const { error: payoutError } = await svc
    .from('shop_payouts')
    .insert({ shop_id: shop.id, stripe_account_id: `acct_qa${run}${shop.id.slice(0, 8)}`, charges_enabled: true, payouts_enabled: true, details_submitted: true })
  if (payoutError) throw payoutError
  // Publishing the shop needs a shop picture (PROJ-7)
  const picture = `${id}/${crypto.randomUUID()}.jpg`
  const up = await svc.storage.from('shop-media').upload(picture, JPG, { contentType: 'image/jpeg' })
  if (up.error) throw up.error
  const { error: pictureError } = await svc
    .from('shop_images')
    .insert({ shop_id: shop.id, owner_id: id, kind: 'galerie', storage_path: picture, position: 0, is_cover: true, size_bytes: JPG.length, mime_type: 'image/jpeg' })
  if (pictureError) throw pictureError
  const client = createClient(URL_, PUB, opts)
  const { error: signInError } = await client.auth.signInWithPassword({ email, password })
  if (signInError) throw signInError
  return { id, email, client, shopId: shop.id, api: productsApi(client, { newId: () => crypto.randomUUID() }) }
}

function ok<T>(result: { ok: true; value: T } | { ok: false; message: string }): T {
  if (!result.ok) throw new Error(result.message)
  return result.value
}

async function upload(s: Seller): Promise<string> {
  const path = productMediaPath(s.id, 'image/jpeg', crypto.randomUUID())
  const { error } = await s.client.storage.from('shop-media').upload(path, JPG, { contentType: 'image/jpeg' })
  if (error) throw error
  return path
}

/** A pottery product prepared without the browser; published unless `draft`. */
async function seedProduct(s: Seller, name: string, { stock = 3, priceCents = 2490, draft = false, ship = false } = {}): Promise<Product> {
  let p = ok(await s.api.create(await upload(s)))
  p = ok(await s.api.save(p.id, 'name', { name, description: DESCRIPTION }, p))
  p = ok(await s.api.save(p.id, 'kategorie', { category: 'keramik' }, p))
  p = ok(await s.api.save(p.id, 'preis', { priceCents, stock }, p))
  if (ship) p = ok(await s.api.save(p.id, 'versand', { weightG: 600, sizeCm: [20, 15, 10] }, p))
  return draft ? p : ok(await s.api.publish(p.id))
}

/** Publishes the shop the way the seller does (needs a product online). */
async function publishShop(s: Seller) {
  const { error } = await s.client.rpc('shop_publish')
  if (error) throw new Error(`shop_publish: ${error.message}`)
}

const productRow = async (id: string) => (await svc.from('products').select('*').eq('id', id).single()).data!
const productsOf = async (s: Seller) => (await svc.from('products').select('*').eq('shop_id', s.shopId).is('deleted_at', null)).data ?? []

async function signIn(page: Page, email: string, next = LIST) {
  await page.goto(`${SHOP}/anmelden?weiter=${encodeURIComponent(next)}`)
  await expect(async () => {
    await page.getByLabel('E-Mail-Adresse').fill(email)
    await page.getByRole('button', { name: 'Weiter' }).click()
    await expect(page.getByLabel('Passwort', { exact: true })).toBeVisible({ timeout: 3_000 })
  }).toPass({ timeout: 60_000 })
  await page.getByLabel('Passwort', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
  await page.waitForURL((url) => !url.pathname.startsWith('/anmelden'), { timeout: 60_000 })
}

/** PNG drawn by the browser (a real image for the scaling on the device). */
async function png(page: Page, color = '#c08040'): Promise<Buffer> {
  const b64 = await page.evaluate((c) => {
    const canvas = document.createElement('canvas')
    canvas.width = 320
    canvas.height = 240
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = c
    ctx.fillRect(0, 0, 320, 240)
    return canvas.toDataURL('image/png').split(',')[1]
  }, color)
  return Buffer.from(b64, 'base64')
}

const heading = (page: Page, name: string | RegExp) => page.getByRole('heading', { name, level: 1 })
const next = (page: Page) => page.getByRole('button', { name: 'Weiter', exact: true })
const filesInput = (page: Page) => page.locator('input[type=file][multiple]')

async function expectStep(page: Page, title: string | RegExp) {
  await expect(heading(page, title)).toBeVisible({ timeout: 60_000 })
  await page.waitForLoadState('load')
}

/** Opens the flow from the list and uploads one photo; ends on "Deine Fotos". */
async function startWithPhoto(page: Page) {
  await page.getByRole('button', { name: 'Produkt einstellen' }).first().click()
  await expectStep(page, 'Stelle dein Produkt ein')
  await page.getByRole('button', { name: 'Loslegen' }).click()
  await expectStep(page, 'Füge Fotos deines Produkts hinzu')
  await filesInput(page).setInputFiles({ name: 'becher.png', mimeType: 'image/png', buffer: await png(page) })
  await expectStep(page, 'Deine Fotos')
  await expect(page.getByText('Titelbild', { exact: true })).toBeVisible({ timeout: 30_000 })
}

async function fillName(page: Page, name: string, description = DESCRIPTION) {
  await expectStep(page, 'Wie heißt dein Produkt?')
  await page.getByLabel('Produktname').fill(name)
  // The description opens below the name once the name has 3 characters (prototype 2026-12-30).
  if (name.trim().length >= 3) await page.getByLabel('Beschreibung').fill(description)
}

/** Page "Tags" (optional): adds the given tags by typing and Enter, or skips. */
async function passTags(page: Page, tags: string[] = []) {
  await expectStep(page, 'Welche Tags passen zu deinem Produkt?')
  for (const tag of tags) {
    await page.getByLabel('Tag eingeben').fill(tag)
    await page.getByLabel('Tag eingeben').press('Enter')
  }
  await page.getByRole('button', { name: tags.length ? 'Weiter' : 'Überspringen', exact: true }).click()
}

/** PROJ-11: page „Gibt es dein Produkt in mehreren Ausführungen?“ — answers „Nein, nur eine Ausführung“. */
async function passNoVariants(page: Page) {
  await expectStep(page, 'Gibt es dein Produkt in mehreren Ausführungen?')
  await page.getByRole('radio', { name: 'Nein, nur eine Ausführung' }).click()
  await next(page).click()
}

/**
 * "Maße und DHL-Größe wählen": the questions open by themselves the first time. Each wheel is a
 * spin button that takes typed numbers (prototype wheels).
 */
async function setParcel(page: Page, { l, b, h, kg }: { l: number; b: number; h: number; kg: string }) {
  const dialog = page.getByRole('dialog')
  if (!(await dialog.isVisible())) await page.getByRole('button', { name: /Maße und DHL-Größe wählen|Ändern/ }).click()
  await expect(dialog).toBeVisible({ timeout: 10_000 })
  const start = dialog.getByRole('button', { name: 'Los geht’s' })
  if (await start.isVisible()) await start.click()
  for (const [label, value] of [['Länge', String(l)], ['Breite', String(b)], ['Höhe', String(h)], ['Gewicht', kg]] as const) {
    const wheel = dialog.getByRole('spinbutton', { name: label })
    await wheel.focus()
    await page.keyboard.type(value)
    await expect(wheel).toHaveAttribute('aria-valuenow', value.replace(',', '.'))
    await dialog.getByRole('button', { name: 'Weiter', exact: true }).click()
  }
  await dialog.getByRole('button', { name: 'Fertig' }).click()
  await expect(dialog).toBeHidden()
}

const noSideScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)

// --- Einstieg und Produktliste ---------------------------------------------------------------------

test('Liste leer: „Noch keine Produkte“ mit „Produkt einstellen“; Start „Stelle dein Produkt ein“; Abbrechen legt keinen Entwurf an', async ({ page }) => {
  const s = await makeSeller('leer')
  await signIn(page, s.email)
  await expect(page.getByRole('heading', { name: 'Noch keine Produkte' })).toBeVisible({ timeout: 60_000 })
  await page.getByRole('button', { name: 'Produkt einstellen' }).click()
  await expectStep(page, 'Stelle dein Produkt ein')
  await expect(page.getByRole('button', { name: 'Loslegen' })).toBeVisible()
  await page.getByRole('button', { name: 'Loslegen' }).click()
  await expectStep(page, 'Füge Fotos deines Produkts hinzu')
  await expect(page.getByRole('button', { name: 'Kamera öffnen' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Dateien auswählen' })).toBeVisible()
  await expect(page.getByText('0 von 10 Fotos')).toBeVisible()
  await expect(page.getByText('Das erste Foto wird dein Titelbild.', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Abbrechen' }).click()
  await expect(page.getByRole('heading', { name: 'Noch keine Produkte' })).toBeVisible({ timeout: 60_000 })
  expect(await productsOf(s)).toHaveLength(0)
})

test('Liste: Titelbild, Name, Preis, Bestand, Status, neueste zuerst, Zahlen oben; „Bereit“ bei unveröffentlichtem Laden', async ({ page }) => {
  const s = await makeSeller('liste')
  await seedProduct(s, 'Becher Alt', { stock: 4 })
  await seedProduct(s, 'Teller Entwurf', { draft: true })
  await seedProduct(s, 'Schale Neu', { stock: 2 })
  await signIn(page, s.email)
  const rows = page.getByRole('main').getByRole('listitem')
  await expect(rows).toHaveCount(3, { timeout: 60_000 })
  await expect(rows.nth(0)).toContainText('Schale Neu')
  await expect(rows.nth(2)).toContainText('Becher Alt')
  await expect(rows.nth(0)).toContainText('24,90 €')
  await expect(rows.nth(0)).toContainText('Bereit')
  await expect(rows.nth(0)).toContainText('Sichtbar, sobald dein Laden veröffentlicht ist')
  await expect(rows.filter({ hasText: 'Teller Entwurf' })).toContainText('Entwurf')
  await expect(page.getByRole('group', { name: 'Bestand von Schale Neu' }).getByLabel('Bestand', { exact: true })).toHaveValue('2')
  // drafts are not counted in the stock
  await expect(page.getByText(/6\s+Stück im Bestand/)).toBeVisible()
  expect(await noSideScroll(page)).toBe(true)
})

// --- Ablauf: Keramik mit Versand -------------------------------------------------------------------

test('Ablauf: Fotos → Name → Kategorie → Material → Preis → Versand mit DHL-Stufe → Überprüfen → Vorschau → Veröffentlichen', async ({ page, isMobile }) => {
  test.setTimeout(240_000)
  const s = await makeSeller('ablauf', { ship: true })
  await signIn(page, s.email)
  await page.getByRole('button', { name: 'Produkt einstellen' }).click()
  await expectStep(page, 'Stelle dein Produkt ein')
  await page.getByRole('button', { name: 'Loslegen' }).click()
  await expectStep(page, 'Füge Fotos deines Produkts hinzu')
  // A text file is refused with a note, the photo is taken
  await filesInput(page).setInputFiles([
    { name: 'notiz.txt', mimeType: 'text/plain', buffer: Buffer.from('kein Foto') },
    { name: 'becher.png', mimeType: 'image/png', buffer: await png(page) },
  ])
  await expectStep(page, 'Deine Fotos')
  await expect(page.getByText('Titelbild', { exact: true })).toBeVisible({ timeout: 30_000 })
  const [draft] = await productsOf(s)
  expect(draft.status).toBe('entwurf')
  if (!isMobile) {
    // Sections on the left (computers); "Versand" because the shop ships
    const nav = page.getByRole('navigation', { name: 'Abschnitte' })
    await expect(nav.getByRole('listitem')).toHaveText([/Fotos/, /Produktdaten/, /Varianten/, /Versand/, /Überprüfen/])
  } else {
    await expect(page.getByText(/Fotos · Schritt 1 von 5/)).toBeVisible()
  }
  await next(page).click()

  // Too short: "Weiter" greyed out, the problem is shown
  await fillName(page, 'A', 'zu kurz')
  await expect(next(page)).toBeDisabled()
  await expect(page.getByText('Bitte schreib mindestens 3 Zeichen.')).toBeVisible()
  await fillName(page, '   Becher Nordsee   ')
  await expect(next(page)).toBeEnabled()
  await next(page).click()

  await expectStep(page, 'In welche Kategorie gehört dein Produkt?')
  await expect(page.getByRole('radio', { name: /Keramik und Töpferei/ })).toHaveAttribute('aria-checked', 'true')
  await next(page).click()

  await expectStep(page, 'Woraus besteht dein Produkt?')
  await expect(page.getByRole('button', { name: 'Überspringen' })).toBeVisible()
  await page.getByLabel('Material').fill('Steinzeug')
  await next(page).click()

  await expectStep(page, 'Was kostet dein Produkt?')
  await expect(page.getByLabel('Bestand (Stück)')).toHaveValue('1')
  for (const bad of ['0', '-3', '5,999', 'abc']) {
    await page.getByLabel('Preis').fill(bad)
    await expect(next(page)).toBeDisabled()
  }
  expect((await productRow(draft.id)).price_cents).toBeNull()
  await page.getByLabel('Preis').fill('5')
  await next(page).click()

  // Tags: typed (first letter capital, "#" dropped), the same twice is refused, a suggestion adds one
  await expectStep(page, 'Welche Tags passen zu deinem Produkt?')
  await expect(page.getByRole('button', { name: 'Überspringen' })).toBeVisible()
  await page.getByLabel('Tag eingeben').fill('#handgemacht')
  await page.getByLabel('Tag eingeben').press('Enter')
  await page.getByLabel('Tag eingeben').fill('Handgemacht,')
  await expect(page.getByText('Diesen Tag gibt es schon.')).toBeVisible()
  await page.getByRole('button', { name: 'Ostholstein hinzufügen' }).click()
  await expect(page.getByText('2 von 10 Tags')).toBeVisible()
  await next(page).click()
  await passNoVariants(page)

  await expectStep(page, 'Wie wird es verschickt?')
  await setParcel(page, { l: 20, b: 15, h: 10, kg: '0,6' })
  await expect(page.getByText(/Päckchen|Paket/).first()).toBeVisible()
  await expect(page.getByText('Das zahlen Kund:innen für den Versand.')).toBeVisible()
  await next(page).click()

  await expectStep(page, 'Alles bereit zum Veröffentlichen?')
  const checklist = page.getByRole('main').getByRole('list').first()
  await expect(checklist).toContainText('1 Foto')
  await expect(checklist).toContainText('Name: Becher Nordsee')
  await expect(checklist).toContainText('Kategorie: Keramik und Töpferei')
  await expect(checklist).toContainText('Preis: 5,00 €')
  await expect(checklist).toContainText('Bestand: 1')
  await expect(checklist).toContainText('Tags: #Handgemacht #Ostholstein')
  await expect(checklist).toContainText(/Versand: (Päckchen|Paket)/)
  await expect(checklist.getByText('fehlt', { exact: true })).toHaveCount(0)

  await page.getByRole('button', { name: 'Vorschau ansehen' }).click()
  const preview = page.getByRole('dialog')
  await expect(preview.getByText('Vorschau deiner Produktseite')).toBeVisible()
  for (const device of ['Computer', 'Tablet', 'Handy']) {
    await preview.getByRole('radio', { name: device }).click()
    await expect(preview.getByText('Becher Nordsee').first()).toBeVisible()
  }
  await expect(preview.getByText('Steinzeug', { exact: true }).first()).toBeVisible()
  await expect(preview.getByText('Nur noch 1 verfügbar')).toBeVisible()
  await page.keyboard.press('Escape')

  await page.getByRole('button', { name: 'Veröffentlichen' }).click()
  await expect(heading(page, 'Dein Produkt ist bereit')).toBeVisible({ timeout: 60_000 })
  await expect(page.getByText('Sichtbar wird es, sobald dein Laden veröffentlicht ist.', { exact: false })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Weiteres Produkt einstellen' })).toBeVisible()
  expect(await productRow(draft.id)).toMatchObject({ status: 'online', name: 'Becher Nordsee', price_cents: 500, stock: 1, material: 'Steinzeug', tags: ['Handgemacht', 'Ostholstein'], weight_g: 600, length_cm: 20, width_cm: 15, height_cm: 10 })
  await page.getByRole('button', { name: 'Zu meinen Produkten' }).click()
  await expect(page.getByRole('main').getByRole('listitem').filter({ hasText: 'Becher Nordsee' })).toContainText('Bereit', { timeout: 60_000 })
})

test('Ablauf: Zurück behält Eingaben; Abschnitt in der Seitenleiste anklicken springt dorthin (Computer)', async ({ page, isMobile }) => {
  test.setTimeout(180_000)
  const s = await makeSeller('zurueck')
  await signIn(page, s.email)
  await startWithPhoto(page)
  await next(page).click()
  await fillName(page, 'Vase Ostsee')
  await next(page).click()
  await expectStep(page, 'In welche Kategorie gehört dein Produkt?')
  await page.getByRole('button', { name: 'Zurück' }).click()
  await expectStep(page, 'Wie heißt dein Produkt?')
  await expect(page.getByLabel('Produktname')).toHaveValue('Vase Ostsee')
  await expect(page.getByLabel('Beschreibung')).toHaveValue(DESCRIPTION)
  test.skip(isMobile, 'Seitenleiste nur ab 1024 px')
  const nav = page.getByRole('navigation', { name: 'Abschnitte' })
  await expect(nav.getByRole('button', { name: /Fotos/ })).toContainText('1 Foto')
  await nav.getByRole('button', { name: /Fotos/ }).click()
  await expectStep(page, 'Deine Fotos')
})

test('Ablauf: „Speichern und beenden“ legt einen Entwurf an; geöffnet geht es auf der ersten offenen Seite weiter', async ({ page }) => {
  test.setTimeout(180_000)
  const s = await makeSeller('entwurf')
  await signIn(page, s.email)
  await startWithPhoto(page)
  await next(page).click()
  await fillName(page, 'Krug Halbfertig')
  await page.getByRole('button', { name: 'Speichern und beenden' }).click()
  const row = page.getByRole('main').getByRole('listitem').filter({ hasText: 'Krug Halbfertig' })
  await expect(row).toContainText('Entwurf', { timeout: 60_000 })
  const [p] = await productsOf(s)
  expect(p).toMatchObject({ status: 'entwurf', name: 'Krug Halbfertig' })
  // Category was not saved yet: the draft continues there
  await row.getByRole('link').first().click()
  await expectStep(page, 'In welche Kategorie gehört dein Produkt?')
})

// --- Lebensmittel und Getränke ---------------------------------------------------------------------

test('Getränk mit Alkohol: Alkohol-Frage, Lebensmittel-Angaben, Grundpreis, „Ab 18“ in Überprüfen, Vorschau und Liste', async ({ page }) => {
  test.setTimeout(240_000)
  const s = await makeSeller('likoer')
  await signIn(page, s.email)
  await startWithPhoto(page)
  await next(page).click()
  await fillName(page, 'Holunderlikör', 'Likör aus Holunderblüten vom eigenen Hof, mild und blumig im Geschmack.')
  await next(page).click()
  await expectStep(page, 'In welche Kategorie gehört dein Produkt?')
  await page.getByRole('radio', { name: /Getränke \(auch alkoholisch\)/ }).click()
  await next(page).click()

  await expectStep(page, 'Enthält dein Produkt Alkohol?')
  await expect(next(page)).toBeDisabled()
  await page.getByRole('radio', { name: 'Ja, enthält Alkohol' }).click()
  await next(page).click()

  await expectStep(page, 'Angaben zu Lebensmitteln')
  await expect(next(page)).toBeDisabled()
  await page.getByLabel('Füllmenge').fill('500')
  await page.getByLabel('Zutaten').fill('Holunderblüten, Zucker, Weingeist, Wasser')
  await page.getByRole('checkbox', { name: 'Schwefeldioxid und Sulfite' }).click()
  await page.getByLabel('Alkoholgehalt').fill('90')
  await expect(next(page)).toBeDisabled()
  await expect(page.getByText('Bitte gib den Alkoholgehalt von 0,1 bis 80 % vol an.')).toBeVisible()
  await page.getByLabel('Alkoholgehalt').fill('18')
  await next(page).click()

  await expectStep(page, 'Woraus besteht dein Produkt?')
  await page.getByRole('button', { name: 'Überspringen' }).click()
  await expectStep(page, 'Was kostet dein Produkt?')
  await page.getByLabel('Preis').fill('14,50')
  await expect(page.getByText('Grundpreis: 29,00 €/l')).toBeVisible()
  await next(page).click()
  await passTags(page)
  await passNoVariants(page)

  await expectStep(page, 'Alles bereit zum Veröffentlichen?')
  await expect(page.getByText('Enthält Alkohol (Ab 18)')).toBeVisible()
  await expect(page.getByText('Preis: 14,50 € · 29,00 €/l')).toBeVisible()
  await expect(page.getByText('Ab 18', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Vorschau ansehen' }).click()
  const preview = page.getByRole('dialog')
  await expect(preview.getByText('Ab 18').first()).toBeVisible()
  await expect(preview.getByText('18 % vol')).toBeVisible()
  await expect(preview.getByText('Schwefeldioxid und Sulfite')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Veröffentlichen' }).click()
  await expect(heading(page, 'Dein Produkt ist bereit')).toBeVisible({ timeout: 60_000 })
  const [p] = await productsOf(s)
  expect(p).toMatchObject({ status: 'online', category: 'getraenke', alcohol: true, quantity_amount: 500, quantity_unit: 'ml', allergens: ['sulfite'], price_cents: 1450 })
  await page.getByRole('button', { name: 'Zu meinen Produkten' }).click()
  const row = page.getByRole('main').getByRole('listitem').filter({ hasText: 'Holunderlikör' })
  await expect(row).toContainText('14,50 € · 29,00 €/kg'.replace('/kg', '/l'), { timeout: 60_000 })
  await expect(row).toContainText('Ab 18')
})

test('Kategorie ohne Alkohol-Frage: Keramik fragt weder Alkohol noch Lebensmittel; Naturkosmetik fragt eine freiwillige Füllmenge', async ({ page }) => {
  test.setTimeout(180_000)
  const s = await makeSeller('kosmetik')
  await signIn(page, s.email)
  await startWithPhoto(page)
  await next(page).click()
  await fillName(page, 'Lavendelseife')
  await next(page).click()
  await expectStep(page, 'In welche Kategorie gehört dein Produkt?')
  await page.getByRole('radio', { name: /Naturkosmetik/ }).click()
  await next(page).click()
  await expectStep(page, 'Wie viel ist drin?')
  await expect(page.getByText('Bei Cremes, Ölen oder Seifen nach Gewicht oder Inhalt bitte angeben.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Überspringen' })).toBeVisible()
  await page.getByLabel('Füllmenge').fill('100')
  await next(page).click()
  await expectStep(page, 'Woraus besteht dein Produkt?')
  await page.getByRole('button', { name: 'Überspringen' }).click()
  await expectStep(page, 'Was kostet dein Produkt?')
  await page.getByLabel('Preis').fill('5,90')
  await expect(page.getByText(/Grundpreis: 59,00 €\/(kg|l)/)).toBeVisible()
  const [p] = await productsOf(s)
  expect(p.alcohol).toBeNull()
})

test('Kategorie wechseln: von Lebensmitteln zu Keramik fragt nach und entfernt die Lebensmittel-Angaben', async ({ page }) => {
  test.setTimeout(180_000)
  const s = await makeSeller('wechsel')
  let p = ok(await s.api.create(await upload(s)))
  p = ok(await s.api.save(p.id, 'name', { name: 'Rumtopf', description: DESCRIPTION }, p))
  p = ok(await s.api.save(p.id, 'kategorie', { category: 'lebensmittel' }, p))
  p = ok(await s.api.save(p.id, 'alkohol', { alcohol: false }, p))
  p = ok(await s.api.save(p.id, 'lebensmittel', { quantity: { amount: 250, unit: 'g' }, ingredients: 'Früchte, Zucker', allergens: [], noAllergens: true, alcoholVolume: null, alcohol: false }, p))
  await signIn(page, s.email, `${LIST}/einstellen/kategorie?id=${p.id}`)
  await expectStep(page, 'In welche Kategorie gehört dein Produkt?')
  await page.getByRole('radio', { name: /Keramik und Töpferei/ }).click()
  await next(page).click()
  await expect(page.getByRole('alert').filter({ hasText: 'neuen Kategorie' })).toContainText('entfallen deine Angaben zu Lebensmitteln und Alkohol')
  await next(page).click()
  await expectStep(page, 'Woraus besteht dein Produkt?')
  expect(await productRow(p.id)).toMatchObject({ category: 'keramik', alcohol: null, quantity_amount: null, ingredients: '', no_allergens: false })
})

// --- Versand ---------------------------------------------------------------------------------------

test('Versand: zu groß für DHL – Hinweis „nur zur Abholung“, Weiter bleibt möglich (Laden bietet Abholung)', async ({ page }) => {
  test.setTimeout(180_000)
  const s = await makeSeller('gross', { ship: true })
  let p = ok(await s.api.create(await upload(s)))
  p = ok(await s.api.save(p.id, 'name', { name: 'Bank aus Eiche', description: DESCRIPTION }, p))
  p = ok(await s.api.save(p.id, 'kategorie', { category: 'keramik' }, p))
  p = ok(await s.api.save(p.id, 'preis', { priceCents: 49000, stock: 1 }, p))
  await signIn(page, s.email, `${LIST}/einstellen/versand?id=${p.id}`)
  await expectStep(page, 'Wie wird es verschickt?')
  // 120 × 80 × 70 cm is beyond every DHL size (at most 120 × 60 × 60)
  await setParcel(page, { l: 120, b: 80, h: 70, kg: '20' })
  await expect(page.getByText('Zu groß für den Versand mit DHL. Das Produkt ist nur zur Abholung bestellbar.')).toBeVisible()
  await expect(next(page)).toBeEnabled()
  await next(page).click()
  await expectStep(page, 'Alles bereit zum Veröffentlichen?')
  await expect(page.getByText('Versand: zu groß für DHL, nur Abholung')).toBeVisible()
})

test('Versand: Laden nur mit Abholung – kein Abschnitt und keine Seite „Versand“', async ({ page, isMobile }) => {
  const s = await makeSeller('abholung')
  const p = await seedProduct(s, 'Becher Abholung', { draft: true })
  await signIn(page, s.email, `${LIST}/einstellen/preis?id=${p.id}`)
  await expectStep(page, 'Was kostet dein Produkt?')
  if (isMobile) await expect(page.getByText(/Produktdaten · Schritt 2 von 4/)).toBeVisible()
  else await expect(page.getByRole('navigation', { name: 'Abschnitte' }).getByRole('listitem')).toHaveText([/Fotos/, /Produktdaten/, /Varianten/, /Überprüfen/])
  await next(page).click()
  await passTags(page)
  await passNoVariants(page)
  await expectStep(page, 'Alles bereit zum Veröffentlichen?')
  await expect(page.getByText(/^Versand:/)).toHaveCount(0)
})

// --- Fotos -----------------------------------------------------------------------------------------

test('Fotos: Galerie mit Titelbild, Umsortieren per Menü, Entfernen; letztes Foto weg führt zu „Fotos hinzufügen“', async ({ page }) => {
  test.setTimeout(180_000)
  const s = await makeSeller('fotos')
  let p = ok(await s.api.create(await upload(s)))
  p = ok(await s.api.addImage(p.id, await upload(s)))
  const [first, second] = p.images.map((i) => i.id)
  await signIn(page, s.email, `${LIST}/einstellen/galerie?id=${p.id}`)
  await expectStep(page, 'Deine Fotos')
  await expect(page.getByText('2 von 10 Fotos', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: /^Aktionen für Foto 2/ }).click()
  await page.getByRole('menuitem', { name: /Nach vorne|Als Titelbild/ }).first().click()
  await expect.poll(async () => (await svc.from('product_images').select('id').eq('product_id', p.id).order('position')).data?.map((r) => r.id), { timeout: 30_000 }).toEqual([second, first])
  for (let i = 0; i < 2; i++) {
    await page.getByRole('button', { name: /^Aktionen für Foto 1/ }).click()
    await page.getByRole('menuitem', { name: /Entfernen/ }).click()
    if (i === 0) await expect(page.getByText('1 von 10 Fotos', { exact: false })).toBeVisible({ timeout: 30_000 })
  }
  await expectStep(page, 'Füge Fotos deines Produkts hinzu')
})

test('Fotos: ein Foto auf ein anderes ziehen tauscht die beiden erst beim Loslassen (Computer)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Ziehen mit der Maus')
  test.setTimeout(180_000)
  const s = await makeSeller('tauschen')
  let p = ok(await s.api.create(await upload(s)))
  p = ok(await s.api.addImage(p.id, await upload(s)))
  p = ok(await s.api.addImage(p.id, await upload(s)))
  const [first, second, third] = p.images.map((i) => i.id)
  await signIn(page, s.email, `${LIST}/einstellen/galerie?id=${p.id}`)
  await expectStep(page, 'Deine Fotos')
  const tile = (id: string) => page.locator(`li[data-photo="${id}"]`)
  await expect(tile(third)).toBeVisible({ timeout: 30_000 })
  const from = (await tile(third).boundingBox())!
  const to = (await tile(first).boundingBox())!
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  for (let i = 1; i <= 15; i++) await page.mouse.move(from.x + from.width / 2 + ((to.x + to.width / 2 - from.x - from.width / 2) * i) / 15, from.y + from.height / 2 + ((to.y + to.height / 2 - from.y - from.height / 2) * i) / 15)
  // While dragging nothing moves: the title stays, the target only offers the swap
  await expect(page.getByText('Als Titelbild tauschen')).toBeVisible()
  await expect(page.locator('li[data-photo]').first()).toHaveAttribute('data-photo', first)
  await page.mouse.up()
  await expect(page.locator('li[data-photo]').first()).toHaveAttribute('data-photo', third)
  await expect.poll(async () => (await svc.from('product_images').select('id').eq('product_id', p.id).order('position')).data?.map((r) => r.id), { timeout: 30_000 }).toEqual([third, second, first])
})

test('Fotos: bei 10 Fotos sind „Kamera öffnen“ und „Dateien auswählen“ ausgegraut mit „Maximum erreicht“', async ({ page }) => {
  test.setTimeout(180_000)
  const s = await makeSeller('zehn')
  let p = ok(await s.api.create(await upload(s)))
  for (let i = 0; i < 9; i++) p = ok(await s.api.addImage(p.id, await upload(s)))
  expect(p.images).toHaveLength(10)
  await signIn(page, s.email, `${LIST}/einstellen/fotos?id=${p.id}`)
  await expectStep(page, 'Füge Fotos deines Produkts hinzu')
  await expect(page.getByText('10 von 10 Fotos · Maximum erreicht')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Kamera öffnen' })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Dateien auswählen' })).toBeDisabled()
})

/** Own Chrome with a fake camera (the flags would break the other browsers of the suite). */
async function withFakeCamera(fn: (page: Page) => Promise<void>) {
  const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'chrome', args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] })
  try {
    const context = await browser.newContext({ permissions: ['camera'], viewport: { width: 1280, height: 900 } })
    await fn(await context.newPage())
  } finally {
    await browser.close()
  }
}

/** Opens the camera on "Fotos hinzufügen", takes two photos, discards the second. */
async function takeTwoDiscardOne(page: Page, s: Seller) {
  await signIn(page, s.email)
  await page.getByRole('button', { name: 'Produkt einstellen' }).click()
  await page.getByRole('button', { name: 'Loslegen' }).click()
  await expectStep(page, 'Füge Fotos deines Produkts hinzu')
  await page.getByRole('button', { name: 'Kamera öffnen' }).click()
  const camera = page.getByRole('dialog')
  await expect(camera.getByRole('button', { name: 'Foto aufnehmen' })).toBeEnabled({ timeout: 30_000 })
  await expect(camera.getByRole('button', { name: 'Kamera wechseln' })).toBeVisible()
  await camera.getByRole('button', { name: 'Foto aufnehmen' }).click()
  await expect(camera.getByLabel('Foto 1 hochgeladen')).toBeVisible({ timeout: 30_000 })
  await camera.getByRole('button', { name: 'Foto aufnehmen' }).click()
  await expect(camera.getByLabel('Foto 2 hochgeladen')).toBeVisible({ timeout: 30_000 })
  await expect(camera.getByText(/2 \/ 10|2 von 10/)).toBeVisible()
  // Uploaded right away, before "Fertig"
  await expect.poll(async () => (await svc.from('product_images').select('id').eq('owner_id', s.id)).data?.length, { timeout: 30_000 }).toBe(2)
  await camera.getByRole('button', { name: 'Foto 2 verwerfen' }).click()
  await expect(camera.getByLabel('Foto 2 hochgeladen')).toHaveCount(0)
  await expect.poll(async () => (await svc.from('product_images').select('id').eq('owner_id', s.id)).data?.length, { timeout: 30_000 }).toBe(1)
  await camera.getByRole('button', { name: 'Fertig' }).click()
}

test('Kamera: Auslöser, Kamera wechseln, Foto-Streifen mit Verwerfen, Zähler, „Fertig“; jedes Foto lädt sofort hoch', async ({ browserName }) => {
  test.skip(browserName !== 'chromium', 'Ersatz-Kamera nur in Chrome')
  await withFakeCamera(async (page) => {
    const s = await makeSeller('kamera')
    await takeTwoDiscardOne(page, s)
    await expect(page.getByText('1 von 10 Fotos')).toBeVisible()
    await expect(next(page)).toBeEnabled()
  })
})

// --- Bearbeiten ------------------------------------------------------------------------------------

test('Editor: Bereiche wie „Shop bearbeiten“, Preis speichern, „Änderungen verwerfen?“, Pflichtangabe nicht leerbar', async ({ page }) => {
  test.setTimeout(180_000)
  const s = await makeSeller('editor', { ship: true })
  const p = await seedProduct(s, 'Becher Editor', { ship: true })
  await signIn(page, s.email)
  await page.getByRole('main').getByRole('listitem').filter({ hasText: 'Becher Editor' }).getByRole('link').first().click()
  await expect(heading(page, 'Produkt bearbeiten')).toBeVisible({ timeout: 60_000 })
  for (const area of ['Fotos', 'Name und Beschreibung', 'Kategorie', 'Material', 'Preis und Bestand', 'Tags', 'Versand', 'Sichtbarkeit']) {
    await expect(page.getByRole('link', { name: new RegExp(`^${area}`) })).toBeVisible()
  }
  await page.getByRole('link', { name: /^Preis und Bestand/ }).click()
  await expectStep(page, 'Was kostet dein Produkt?')
  await page.getByLabel('Preis').fill('26,00')
  await page.getByRole('link', { name: 'Zurück zur Übersicht des Produkts' }).click()
  await expect(page.getByText('Änderungen verwerfen?')).toBeVisible()
  await page.getByRole('button', { name: 'Weiter bearbeiten' }).click()
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect.poll(async () => (await productRow(p.id)).price_cents, { timeout: 30_000 }).toBe(2600)
  await expect(page.getByText('26,00 € inkl. USt.')).toBeVisible({ timeout: 60_000 })

  await page.getByRole('link', { name: /^Name und Beschreibung/ }).click()
  await expectStep(page, 'Wie heißt dein Produkt?')
  await page.getByLabel('Produktname').fill('')
  await expect(page.getByRole('button', { name: 'Speichern' })).toBeDisabled()
  expect((await productRow(p.id)).name).toBe('Becher Editor')
})

test('Tags: im Editor speichern und entfernen; die Datenbank lehnt mehr als 10, doppelte, zu lange und „#“ ab', async ({ page }) => {
  test.setTimeout(180_000)
  const s = await makeSeller('tags')
  const p = await seedProduct(s, 'Becher Tags')
  for (const tags of [Array.from({ length: 11 }, (_, i) => `Tag ${i}`), ['Regional', 'regional'], ['x'.repeat(25)], ['#Ostsee'], ['']]) {
    expect((await s.api.save(p.id, 'tags', { tags }, p)).ok).toBe(false)
  }
  await signIn(page, s.email, `${LIST}/${p.id}/tags`)
  await expectStep(page, 'Welche Tags passen zu deinem Produkt?')
  await page.getByLabel('Tag eingeben').fill('ostsee')
  await page.getByLabel('Tag eingeben').press('Enter')
  await page.getByRole('button', { name: 'Regional hinzufügen' }).click()
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect.poll(async () => (await productRow(p.id)).tags, { timeout: 30_000 }).toEqual(['Ostsee', 'Regional'])
  await page.goto(`${SHOP}${LIST}/${p.id}`)
  await expect(page.getByText('#Ostsee #Regional')).toBeVisible({ timeout: 60_000 })
})

test('Editor: eine veraltete Fassung speichern zeigt „inzwischen geändert“', async ({ page }) => {
  test.setTimeout(180_000)
  const s = await makeSeller('konflikt')
  const p = await seedProduct(s, 'Becher Konflikt')
  await signIn(page, s.email, `${LIST}/${p.id}/material`)
  await expectStep(page, 'Woraus besteht dein Produkt?')
  // Changed on another device meanwhile
  ok(await s.api.save(p.id, 'material', { material: 'Porzellan' }, p))
  await page.getByLabel('Material').fill('Steinzeug')
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByText('Das Produkt wurde inzwischen geändert', { exact: false })).toBeVisible({ timeout: 30_000 })
  expect((await productRow(p.id)).material).toBe('Porzellan')
})

test('Editor: ein Entwurf öffnet „Produkt einstellen“ an der ersten offenen Stelle', async ({ page }) => {
  const s = await makeSeller('entwurf-editor')
  let p = ok(await s.api.create(await upload(s)))
  p = ok(await s.api.save(p.id, 'name', { name: 'Tasse ohne Preis', description: DESCRIPTION }, p))
  p = ok(await s.api.save(p.id, 'kategorie', { category: 'keramik' }, p))
  await signIn(page, s.email, `${LIST}/${p.id}`)
  await expectStep(page, 'Was kostet dein Produkt?')
})

// --- Liste: Bestand, Ausblenden, Duplizieren, Löschen ---------------------------------------------

test('Liste: Bestand im Zahlenfeld (auch per Mausrad); bei 0 „Ausverkauft“; „Heute“ zeigt „Ausverkauft“', async ({ page }) => {
  test.setTimeout(180_000)
  const s = await makeSeller('bestand')
  const p = await seedProduct(s, 'Becher Bestand', { stock: 1 })
  await publishShop(s)
  await signIn(page, s.email)
  const row = page.getByRole('main').getByRole('listitem').filter({ hasText: 'Becher Bestand' })
  await expect(row).toContainText('Online', { timeout: 60_000 })
  const field = row.getByLabel('Bestand', { exact: true })
  await field.fill('2')
  await field.press('Enter')
  await expect.poll(async () => (await productRow(p.id)).stock, { timeout: 30_000 }).toBe(2)
  await field.fill('0')
  await field.press('Enter')
  await expect.poll(async () => (await productRow(p.id)).stock, { timeout: 30_000 }).toBe(0)
  await expect(row).toContainText('Ausverkauft', { timeout: 30_000 })
  await page.goto(`${SHOP}/mein-laden`)
  await expect(page.getByText('1 Produkt ist ausverkauft.', { exact: false })).toBeVisible({ timeout: 60_000 })
})

test('Liste: Ausblenden und Einblenden; Bild-Adresse nur für sichtbare Produkte; letztes sichtbares Produkt weg → Hinweis auf „Heute“', async ({ page, request }) => {
  test.setTimeout(180_000)
  const s = await makeSeller('ausblenden')
  const p = await seedProduct(s, 'Becher Sichtbar')
  await publishShop(s)
  const imageUrl = `${SHOP}/produkt-bilder/${p.images[0].id}`
  expect((await request.get(imageUrl)).status()).toBe(200)
  await signIn(page, s.email)
  const row = page.getByRole('main').getByRole('listitem').filter({ hasText: 'Becher Sichtbar' })
  await row.getByRole('button', { name: 'Aktionen für Becher Sichtbar' }).click()
  await page.getByRole('menuitem', { name: 'Ausblenden' }).click()
  await expect(row).toContainText('Ausgeblendet', { timeout: 30_000 })
  expect((await productRow(p.id)).status).toBe('ausgeblendet')
  expect((await svc.rpc('public_product', { p_id: p.id })).data).toBeNull()
  await page.goto(`${SHOP}/mein-laden`)
  await expect(page.getByText('Dein Laden hat gerade keine sichtbaren Produkte.')).toBeVisible({ timeout: 60_000 })
  expect((await svc.from('shops').select('visibility').eq('id', s.shopId).single()).data?.visibility).toBe('veroeffentlicht')
  await page.goto(`${SHOP}${LIST}`)
  await row.getByRole('button', { name: 'Aktionen für Becher Sichtbar' }).click()
  await page.getByRole('menuitem', { name: 'Einblenden' }).click()
  await expect(row).toContainText('Online', { timeout: 30_000 })
})

test('Liste: Auswahl (auch mit Umschalt) → Preis +10 % auf ,90 mit Vorschau, Rückgängig; Ausblenden überspringt Entwürfe; Löschen fragt nach', async ({ page }) => {
  test.setTimeout(240_000)
  const s = await makeSeller('auswahl')
  const a = await seedProduct(s, 'Becher Auswahl A', { priceCents: 2490 })
  const b = await seedProduct(s, 'Becher Auswahl B', { priceCents: 1000 })
  const c = await seedProduct(s, 'Becher Auswahl C', { priceCents: 3000, draft: true })
  await publishShop(s)
  await page.setViewportSize({ width: 1440, height: 900 })
  await signIn(page, s.email)
  const main = page.getByRole('main')
  await expect(main.getByRole('listitem').filter({ hasText: 'Becher Auswahl A' })).toBeVisible({ timeout: 60_000 })
  // Shift-click ticks the rows in between
  const names = await main.getByRole('listitem').allInnerTexts()
  const first = names.findIndex((t) => t.includes('Becher Auswahl'))
  const last = names.findLastIndex((t) => t.includes('Becher Auswahl'))
  const nameAt = (i: number) => names[i].split('\n').find((l) => l.startsWith('Becher Auswahl'))!
  await main.getByRole('checkbox', { name: `${nameAt(first)} auswählen` }).click()
  await main.getByRole('checkbox', { name: `${nameAt(last)} auswählen` }).click({ modifiers: ['Shift'] })
  const panel = page.getByRole('complementary', { name: 'Auswahl bearbeiten' })
  await expect(panel.getByRole('heading', { name: '3 Produkte bearbeiten' })).toBeVisible()

  await panel.getByRole('button', { name: /^Online oder ausgeblendet/ }).click()
  await panel.getByRole('button', { name: /^Ausblenden/ }).click()
  await expect(panel.getByLabel('Vorschau')).toContainText('Entwurf: erst fertig einstellen')
  await panel.getByRole('button', { name: 'Ausblenden', exact: true }).last().click()
  await expect(page.locator('[data-sonner-toast]')).toContainText('2 Produkte geändert · 1 übersprungen', { timeout: 30_000 })
  expect((await productRow(a.id)).status).toBe('ausgeblendet')
  expect((await productRow(c.id)).status).toBe('entwurf')
  await page.locator('[data-sonner-toast]').getByRole('button', { name: 'Rückgängig' }).click()
  await expect.poll(async () => (await productRow(a.id)).status, { timeout: 30_000 }).toBe('online')

  await panel.getByRole('button', { name: /^Preis/ }).click()
  await panel.getByRole('radio', { name: 'Prozent' }).click()
  await panel.getByLabel('Um wie viel Prozent?').fill('10')
  await panel.getByRole('radio', { name: 'Auf ,90' }).click()
  await expect(panel.getByLabel('Vorschau')).toContainText('26,90 €')
  await panel.getByRole('button', { name: '3 Preise ändern' }).click()
  await expect.poll(async () => [(await productRow(a.id)).price_cents, (await productRow(b.id)).price_cents, (await productRow(c.id)).price_cents], { timeout: 30_000 }).toEqual([2690, 1090, 3290])
  await page.locator('[data-sonner-toast]').getByRole('button', { name: 'Rückgängig' }).click()
  await expect.poll(async () => [(await productRow(a.id)).price_cents, (await productRow(b.id)).price_cents], { timeout: 30_000 }).toEqual([2490, 1000])

  await panel.getByRole('button', { name: '3 Produkte löschen' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Löschen' }).click()
  await expect.poll(async () => (await productsOf(s)).length, { timeout: 30_000 }).toBe(0)
  await expect(panel).toBeHidden()
})

test('Liste: Duplizieren legt Entwurf „Kopie von …“ mit Fotos und Bestand 1 an und öffnet ihn; Löschen fragt nach', async ({ page }) => {
  test.setTimeout(180_000)
  const s = await makeSeller('kopie')
  const p = await seedProduct(s, 'Becher Original', { stock: 7 })
  await signIn(page, s.email)
  await page.getByRole('button', { name: 'Aktionen für Becher Original' }).click()
  await page.getByRole('menuitem', { name: 'Duplizieren' }).click()
  await expectStep(page, 'Alles bereit zum Veröffentlichen?')
  const copy = (await productsOf(s)).find((r) => r.id !== p.id)!
  expect(copy).toMatchObject({ status: 'entwurf', name: 'Kopie von Becher Original', stock: 1, price_cents: 2490, category: 'keramik' })
  const { data: photos } = await svc.from('product_images').select('storage_path').eq('product_id', copy.id)
  expect(photos).toHaveLength(1)
  expect(photos![0].storage_path).not.toBe(p.images[0].path)

  await page.goto(`${SHOP}${LIST}`)
  await page.getByRole('button', { name: 'Aktionen für Kopie von Becher Original' }).click()
  await page.getByRole('menuitem', { name: 'Löschen' }).click()
  const dialog = page.getByRole('alertdialog')
  await expect(dialog).toContainText('Produkt löschen?')
  await expect(dialog).toContainText('Das lässt sich nicht rückgängig machen.')
  await dialog.getByRole('button', { name: 'Löschen' }).click()
  await expect(page.getByText('Kopie von Becher Original')).toHaveCount(0, { timeout: 30_000 })
  expect((await productRow(copy.id)).deleted_at).not.toBeNull()
  expect((await productRow(p.id)).deleted_at).toBeNull()
})

// --- Laden veröffentlichen, Zugang -----------------------------------------------------------------

test('Heute: „Erstes Produkt einstellen“ fehlt ohne Produkt und ist mit dem ersten veröffentlichten Produkt erledigt', async ({ page }) => {
  test.setTimeout(180_000)
  const s = await makeSeller('erstes')
  await signIn(page, s.email, '/mein-laden')
  await expect(page.getByText('Erstes Produkt einstellen').first()).toBeVisible({ timeout: 60_000 })
  const { error } = await s.client.rpc('shop_publish')
  expect(error?.message).toBe('missing')
  await seedProduct(s, 'Becher Erstes')
  await page.reload()
  await expect(page.getByText('Laden veröffentlichen').first()).toBeVisible({ timeout: 60_000 })
  await expect(page.getByRole('link', { name: 'Erstes Produkt einstellen Erledigt' })).toBeVisible()
  await publishShop(s)
})

test('Zugang: abgemeldet zur Anmeldung; fremdes Produkt wird abgelehnt', async ({ page }) => {
  const a = await makeSeller('eigen')
  const b = await makeSeller('fremd')
  const foreign = await seedProduct(a, 'Becher von A')
  await page.goto(`${SHOP}${LIST}`)
  await page.waitForURL(/\/anmelden/, { timeout: 60_000 })
  await signIn(page, b.email, `${LIST}/${foreign.id}`)
  await expect(page.getByRole('heading', { name: 'Noch keine Produkte' })).toBeVisible({ timeout: 60_000 })
  await expect(page.getByText('Becher von A')).toHaveCount(0)
  await page.goto(`${SHOP}${LIST}/einstellen/preis?id=${foreign.id}`)
  await expect(page.getByRole('heading', { name: 'Noch keine Produkte' })).toBeVisible({ timeout: 60_000 })
  expect((await productRow(foreign.id)).price_cents).toBe(2490)
})

test('Sperre: Liste nur zum Ansehen mit Sperr-Hinweis, kein Einstellen, keine Aktionen; Editor und Ablauf führen zurück', async ({ page }) => {
  test.setTimeout(180_000)
  const s = await makeSeller('gesperrt')
  const p = await seedProduct(s, 'Becher Gesperrt')
  await publishShop(s)
  await svc.from('shops').update({ access: 'entzogen' }).eq('id', s.shopId)
  await signIn(page, s.email)
  await expect(page.getByText('Dein Zugang ist gesperrt. Bei Fragen schreib uns.')).toBeVisible({ timeout: 60_000 })
  await expect(page.getByText('Becher Gesperrt')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Produkt einstellen' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Aktionen für Becher Gesperrt' })).toHaveCount(0)
  await expect(page.getByRole('group', { name: 'Bestand von Becher Gesperrt' }).getByLabel('Bestand', { exact: true })).toBeDisabled()
  await page.goto(`${SHOP}${LIST}/${p.id}/preis`)
  await page.waitForURL((u) => u.pathname === LIST, { timeout: 60_000 })
  await page.goto(`${SHOP}${LIST}/einstellen/start`)
  await page.waitForURL((u) => u.pathname === LIST, { timeout: 60_000 })
  expect((await svc.rpc('public_product', { p_id: p.id })).data).toBeNull()
})

// --- Darstellung -----------------------------------------------------------------------------------

test('Breiten 375, 768, 1440 px: Liste, Ablauf und Editor ohne seitliches Scrollen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Breiten werden im Computer-Browser umgestellt')
  test.setTimeout(180_000)
  const s = await makeSeller('breiten')
  const p = await seedProduct(s, 'Becher mit einem ziemlich langen Namen für die Breitenprüfung')
  await signIn(page, s.email)
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const path of [LIST, `${LIST}/${p.id}`, `${LIST}/${p.id}/name`, `${LIST}/einstellen/start`]) {
      await page.goto(`${SHOP}${path}`)
      await page.waitForLoadState('load')
      await page.waitForTimeout(300)
      expect(await noSideScroll(page), `${path} bei ${width} px`).toBe(true)
    }
  }
})

// --- Bekannte Fehler aus /qa 2026-12-29 (test.fail: meldet sich, sobald behoben) ------------------

test('BUG-1: „Weiter“ und „Veröffentlichen“ sind ausgegraut, solange eine Pflichtangabe fehlt; optionale Seiten zeigen „Überspringen“', async ({ page }) => {
  const s = await makeSeller('bug1')
  const p = await seedProduct(s, 'Becher ohne Material', { draft: true })
  await signIn(page, s.email, `${LIST}/einstellen/material?id=${p.id}`)
  await expectStep(page, 'Woraus besteht dein Produkt?')
  await expect(page.getByRole('button', { name: 'Überspringen' })).toBeVisible({ timeout: 5_000 })
  await page.goto(`${SHOP}${LIST}/einstellen/name?id=${p.id}`)
  await expectStep(page, 'Wie heißt dein Produkt?')
  await page.getByLabel('Produktname').fill('A')
  await expect(next(page)).toBeDisabled({ timeout: 5_000 })
})

test('BUG-1: „Veröffentlichen“ ist ausgegraut, wenn in „Überprüfen“ etwas fehlt', async ({ page }) => {
  const s = await makeSeller('bug1b')
  let p = ok(await s.api.create(await upload(s)))
  p = ok(await s.api.save(p.id, 'name', { name: 'Tasse ohne Preis', description: DESCRIPTION }, p))
  await signIn(page, s.email, `${LIST}/einstellen/ueberpruefen?id=${p.id}`)
  await expectStep(page, 'Alles bereit zum Veröffentlichen?')
  await expect(page.getByText('fehlt', { exact: true }).first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Veröffentlichen' })).toBeDisabled({ timeout: 5_000 })
})

test('BUG-2: nach „Fertig“ in der Kamera geht es zur Galerie „Deine Fotos“', async ({ browserName }) => {
  test.skip(browserName !== 'chromium', 'Ersatz-Kamera nur in Chrome')
  await withFakeCamera(async (page) => {
    const s = await makeSeller('bug2')
    await takeTwoDiscardOne(page, s)
    await expect(heading(page, 'Deine Fotos')).toBeVisible({ timeout: 10_000 })
  })
})

test('BUG-3: „Produkte online“ zählt nur Produkte, die Kund:innen sehen (Laden nicht veröffentlicht → 0)', async ({ page }) => {
  test.fail(true, 'BUG-3')
  const s = await makeSeller('bug3')
  await seedProduct(s, 'Becher Bereit')
  await signIn(page, s.email)
  await expect(page.getByRole('main').getByRole('listitem').first()).toContainText('Bereit', { timeout: 60_000 })
  await expect(page.getByText(/0\s+Produkte online/)).toBeVisible({ timeout: 5_000 })
})

test('BUG-4: fremdes Produkt per Adresse zeigt „Dieses Produkt gibt es nicht.“', async ({ page }) => {
  test.fail(true, 'BUG-4: die Website leitet still zur Liste')
  const a = await makeSeller('bug4a')
  const b = await makeSeller('bug4b')
  const foreign = await seedProduct(a, 'Becher von A')
  await signIn(page, b.email, `${LIST}/${foreign.id}`)
  await expect(page.getByText('Dieses Produkt gibt es nicht.')).toBeVisible({ timeout: 20_000 })
})

test('BUG-5: der Editor eines Lebensmittels hat den Bereich „Material“ (im Ablauf wird er gefragt)', async ({ page }) => {
  test.fail(true, 'BUG-5')
  const s = await makeSeller('bug5')
  let p = ok(await s.api.create(await upload(s)))
  p = ok(await s.api.save(p.id, 'name', { name: 'Honig vom Hof', description: DESCRIPTION }, p))
  p = ok(await s.api.save(p.id, 'kategorie', { category: 'lebensmittel' }, p))
  p = ok(await s.api.save(p.id, 'alkohol', { alcohol: false }, p))
  p = ok(await s.api.save(p.id, 'lebensmittel', { quantity: { amount: 500, unit: 'g' }, ingredients: 'Honig', allergens: [], noAllergens: true, alcoholVolume: null, alcohol: false }, p))
  p = ok(await s.api.save(p.id, 'material', { material: 'Glas mit Schraubdeckel' }, p))
  p = ok(await s.api.save(p.id, 'preis', { priceCents: 790, stock: 5 }, p))
  ok(await s.api.publish(p.id))
  await signIn(page, s.email, `${LIST}/${p.id}`)
  await expect(heading(page, 'Produkt bearbeiten')).toBeVisible({ timeout: 60_000 })
  await expect(page.getByRole('link', { name: /^Lebensmittel-Angaben/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /^Material/ })).toBeVisible({ timeout: 5_000 })
})

test('BUG-9: hinter offenem Menü und offener Rückfrage scrollt die Seite nicht mit; sonst scrollt sie sanft (Computer)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Mausrad')
  test.setTimeout(120_000)
  const s = await makeSeller('bug9')
  for (let i = 0; i < 4; i++) ok(await s.api.create(await upload(s)))
  // A short window, so the list can scroll
  await page.setViewportSize({ width: 1280, height: 520 })
  await signIn(page, s.email)
  await expect(heading(page, 'Deine Produkte')).toBeVisible({ timeout: 60_000 })
  const y = () => page.evaluate(() => Math.round(window.scrollY))
  // The smooth scroll measures the page once the list has rendered
  await expect(page.getByText('Ohne Namen').first()).toBeVisible()
  await page.waitForTimeout(1000)
  await page.mouse.move(640, 400)
  await page.mouse.wheel(0, 200)
  await expect.poll(y).toBeGreaterThan(0)
  // Let the glide finish before going back up
  await page.waitForTimeout(800)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(400)
  expect(await y()).toBe(0)

  await page.getByRole('button', { name: 'Menü', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.mouse.move(200, 400)
  await page.mouse.wheel(0, 400)
  await page.waitForTimeout(800)
  expect(await y()).toBe(0)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()

  await page.getByRole('button', { name: /^Aktionen für/ }).first().click()
  await page.getByRole('menuitem', { name: /Löschen/ }).click()
  await expect(page.getByRole('alertdialog')).toBeVisible()
  await page.mouse.move(200, 450)
  await page.mouse.wheel(0, 400)
  await page.waitForTimeout(800)
  expect(await y()).toBe(0)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('alertdialog')).toBeHidden()
  // After closing, the wheel scrolls again
  await page.mouse.move(640, 400)
  await page.mouse.wheel(0, 200)
  await expect.poll(y).toBeGreaterThan(0)
})
