import crypto from 'node:crypto'
import fs from 'node:fs'
import { expect, test, type Browser, type Page } from '@playwright/test'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * PROJ-6 Admin-Panel: Händler prüfen und freigeben – regression suite.
 * Runs against the TEST project only, with temporary accounts (admin API, secret key from
 * .env.local, never printed), deleted afterwards together with files, retention and log rows.
 * Needs the dev server with the admin panel at http://admin.localhost:3000; skipped otherwise.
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
const ADMIN = (process.env.ADMIN_URL ?? 'http://admin.localhost:3000').replace(/\/$/, '')
const SHOP = 'http://localhost:3000'
const AUTH_FILE = 'test-results/.auth-proj6-admin.json'

const run = Date.now().toString(36)
const password = 'Qa-' + crypto.randomUUID()
const mail = (name: string) => `qa-p6-${name}-${run}@example.com`
const opts = { auth: { persistSession: false, autoRefreshToken: false } }

let svc: SupabaseClient
const created: string[] = []
/** Second admin (API only, with two-factor) for "someone else was faster". */
let other: { id: string; client: SupabaseClient }
let adminId = ''

const JPG = Buffer.from(
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64',
)
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[]/Count 0>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n')
const ALL_CHECKS = ['nachweis', 'herstellung', 'laden', 'sortiment']
const STORY = 'Wir drehen jede Tasse selbst an der Scheibe in unserer Werkstatt hinter dem Laden. '.repeat(3)

function totp(secret: string) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let bits = ''
  for (const c of secret.replace(/=+$/, '').toUpperCase()) bits += alphabet.indexOf(c).toString(2).padStart(5, '0')
  const key = Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)))
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)))
  const h = crypto.createHmac('sha1', key).update(counter).digest()
  const o = h[h.length - 1] & 15
  return ((h.readUInt32BE(o) & 0x7fffffff) % 1e6).toString().padStart(6, '0')
}

async function makeUser(name: string, roles?: string[], firstName = 'Kim') {
  const { data, error } = await svc.auth.admin.createUser({
    email: mail(name),
    password,
    email_confirm: true,
    user_metadata: { first_name: firstName },
    app_metadata: roles ? { roles } : {},
  })
  if (error) throw error
  created.push(data.user.id)
  const client = createClient(URL_, PUB, opts)
  const { error: e2 } = await client.auth.signInWithPassword({ email: mail(name), password })
  if (e2) throw e2
  return { id: data.user.id, email: mail(name), client }
}
type Account = Awaited<ReturnType<typeof makeUser>>

/** A complete application; submitted unless `draft`. */
async function seed(name: string, o: { draft?: boolean; postal?: string; city?: string; daysAgo?: number; account?: Account } = {}) {
  const a = o.account ?? (await makeUser(name))
  const businessName = `${name} ${run}`
  const { data: app, error } = await svc
    .from('seller_applications')
    .insert({
      user_id: a.id,
      status: 'entwurf',
      business_name: businessName,
      owner_first_name: 'Kim',
      owner_last_name: `Inhaberin${name}`,
      street: 'Hauptstraße',
      house_number: '5',
      postal_code: o.postal ?? '23552',
      city: o.city ?? 'Lübeck',
      phone: '+49451123456',
      main_craft: 'keramik',
      highlights: ['familienbetrieb'],
      story: STORY,
      website: 'https://example.com',
      instagram: 'toepferei_qa',
      confirmed_own_production: true,
      accepted_terms: true,
    })
    .select('id')
    .single()
  if (error) throw error
  for (const [kind, file, type, body] of [
    ['foto', 'foto.jpg', 'image/jpeg', JPG],
    ['nachweis', 'nachweis.pdf', 'application/pdf', PDF],
  ] as const) {
    const path = `${a.id}/${crypto.randomUUID()}-${file}`
    const up = await svc.storage.from('trade-documents').upload(path, body, { contentType: type })
    if (up.error) throw up.error
    const ins = await svc.from('seller_application_files').insert({
      application_id: app.id,
      user_id: a.id,
      kind,
      storage_path: path,
      file_name: file,
      size_bytes: body.length,
      mime_type: type,
    })
    if (ins.error) throw ins.error
  }
  if (!o.draft) {
    const sub = await a.client.rpc('submit_seller_application')
    if (sub.error) throw sub.error
  }
  if (o.daysAgo) {
    const at = new Date(Date.now() - o.daysAgo * 86400_000).toISOString()
    await svc.from('seller_applications').update({ submitted_at: at }).eq('id', app.id)
  }
  return { ...a, appId: app.id as string, businessName }
}

const versionOf = async (id: string) => (await svc.from('seller_applications').select('version').eq('id', id).single()).data!.version as number
const appRow = async (id: string) => (await svc.from('seller_applications').select('*').eq('id', id).single()).data!
const roles = async (uid: string) => ((await svc.auth.admin.getUserById(uid)).data.user!.app_metadata.roles ?? []) as string[]
const mails = async (uid: string) => ((await svc.from('email_outbox').select('template, payload').eq('user_id', uid)).data ?? []) as { template: string; payload: Record<string, string> }[]
const logOf = async (objectId: string) =>
  ((await svc.from('admin_audit_log').select('action, admin_name, reason, details, at, object_type').eq('object_id', objectId).order('at')).data ?? []) as {
    action: string
    admin_name: string
    reason: string | null
    details: Record<string, unknown>
    object_type: string
  }[]

async function setUpAdmin(browser: Browser) {
  const a = await makeUser('admin', ['admin'], 'Prüfa')
  adminId = a.id
  const context = await browser.newContext()
  const page = await context.newPage()
  await page.goto(ADMIN + '/')
  // Typing before the page is interactive can be lost (seen in WebKit): retry until it signs in.
  await expect(async () => {
    await page.getByLabel('E-Mail-Adresse').fill(a.email)
    await page.getByLabel('Passwort', { exact: true }).fill(password)
    await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
    await expect(page).toHaveURL(/\/zwei-faktor-einrichten/, { timeout: 5_000 })
  }).toPass({ timeout: 40_000 })
  await expect(page.getByAltText('QR-Code zum Einrichten der Authenticator-App')).toBeVisible({ timeout: 15_000 })
  const key = page.getByLabel('Schlüssel', { exact: true })
  await expect(async () => {
    await page.getByRole('button', { name: /Schlüssel anzeigen/ }).click({ timeout: 2000 })
    await expect(key).toBeVisible({ timeout: 2000 })
  }).toPass({ timeout: 30_000 })
  await page.getByLabel('6-stelliger Code').fill(totp((await key.textContent())!.replace(/\s/g, '')))
  await expect(page).toHaveURL(ADMIN + '/', { timeout: 20_000 })
  await context.storageState({ path: AUTH_FILE })
  await context.close()
}

test.describe.configure({ mode: 'serial' })
test.skip(({ browserName }) => browserName !== 'chromium' && !process.env.PROJ6_ALL_BROWSERS, 'Admin-Panel: volle Reihe in Chromium; PROJ6_ALL_BROWSERS=1 für Firefox/Safari')

test.beforeAll(async ({ browser, request }) => {
  test.skip(!IS_TEST || !URL_ || !SECRET, 'Nur gegen das Testprojekt (NEXT_PUBLIC_APP_ENV=test) mit geheimem Schlüssel')
  const res = await request.get(ADMIN + '/anmelden', { maxRedirects: 0 }).catch(() => null)
  test.skip(!res || res.status() !== 200, `Admin-Panel nicht erreichbar unter ${ADMIN}`)
  test.setTimeout(120_000)
  svc = createClient(URL_, SECRET, opts)
  await setUpAdmin(browser)
  const o = await makeUser('admin2', ['admin'], 'Zweita')
  const { data, error } = await o.client.auth.mfa.enroll({ factorType: 'totp' })
  if (error) throw error
  const v = await o.client.auth.mfa.challengeAndVerify({ factorId: data.id, code: totp(data.totp.secret) })
  if (v.error) throw v.error
  other = o
})

test.afterAll(async () => {
  if (!svc) return
  await svc.rpc('delete_test_audit_entries', { p_admin_ids: created })
  for (const id of created) {
    const { data: files } = await svc.storage.from('trade-documents').list(id)
    if (files?.length) await svc.storage.from('trade-documents').remove(files.map((f) => `${id}/${f.name}`))
    await svc.from('trade_document_retention').delete().eq('owner_id', id)
    await svc.auth.admin.deleteUser(id).catch(() => undefined)
  }
  fs.rmSync(AUTH_FILE, { force: true })
})

test.use({ storageState: async ({}, provide) => provide(fs.existsSync(AUTH_FILE) ? AUTH_FILE : undefined) })

/** Opens an application and waits until the page is interactive (WebKit drops earlier typing). */
async function openDetail(page: Page, id: string) {
  await page.goto(`${ADMIN}/verkaeuferinnen/${id}`)
  await page.waitForLoadState('networkidle')
}
const panel = (page: Page) => page.getByRole('complementary', { name: 'Entscheidung' })
const dialog = (page: Page) => page.getByRole('dialog')

async function checkAll(page: Page) {
  for (const t of ['Gewerbenachweis passt', 'Eigene Herstellung glaubhaft', 'Laden oder Werkstatt mit Verkauf', 'Sortiment passt zu LOKALY'])
    await panel(page).getByText(t).click()
}

// ---------------------------------------------------------------- Übersicht

test('Startseite: Kachel „Verkäufer:innen prüfen“ mit Anzahl und überfälligen, Klick führt zur Übersicht', async ({ page }) => {
  await seed('Kachel', { daysAgo: 10 })
  await page.goto(ADMIN + '/')
  const tile = page.getByRole('link', { name: /^Verkäufer:innen prüfen: \d+ offen, davon \d+ überfällig/ })
  await expect(tile).toBeVisible()
  await tile.click()
  await expect(page).toHaveURL(ADMIN + '/verkaeuferinnen')
  await expect(page.getByRole('heading', { name: 'Verkäufer:innen', level: 1 })).toBeVisible()
})

test('Übersicht: sechs Reiter mit Anzahl, „Zu prüfen“ voreingestellt', async ({ page }) => {
  await page.goto(ADMIN + '/verkaeuferinnen')
  const tabs = page.getByRole('tablist', { name: 'Status' }).getByRole('tab')
  await expect(tabs).toHaveCount(6)
  for (const [i, name] of ['Zu prüfen', 'Rückfrage', 'Entwürfe', 'Freigegeben', 'Abgelehnt', 'Zurückgezogen'].entries())
    await expect(tabs.nth(i)).toContainText(new RegExp(`${name}\\s*\\d+`))
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
})

test('„Zu prüfen“: älteste zuerst mit Ort, Gewerk, Region bzw. „Außerhalb der Startregion“, Datum; „Überfällig“ nach 3 Werktagen', async ({ page }) => {
  const old = await seed('Alt', { daysAgo: 9, postal: '10115', city: 'Berlin' })
  const fresh = await seed('Neu')
  await page.goto(`${ADMIN}/verkaeuferinnen?suche=${run}`)
  const rows = page.getByRole('row').filter({ hasText: run })
  await expect(page.getByRole('link', { name: fresh.businessName })).toBeVisible()
  await expect(page.getByRole('link', { name: old.businessName })).toBeVisible()
  const names = await rows.getByRole('link').allTextContents()
  expect(names.indexOf(old.businessName)).toBeLessThan(names.indexOf(fresh.businessName))
  const oldRow = rows.filter({ hasText: old.businessName })
  await expect(oldRow).toContainText('Berlin')
  await expect(oldRow).toContainText('Keramik')
  await expect(oldRow).toContainText('Außerhalb der Startregion')
  await expect(oldRow.getByText('Überfällig')).toBeVisible()
  const freshRow = rows.filter({ hasText: fresh.businessName })
  await expect(freshRow).toContainText('Lübeck')
  await expect(freshRow.getByText('Überfällig')).toHaveCount(0)
  await expect(freshRow).toContainText(new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Berlin' }).format(new Date()))
})

test('Suche: nach Ladenname, Ort, Name der Inhaber:in und E-Mail über alle Reiter', async ({ page }) => {
  const s = await seed('Suchbar')
  await svc.from('seller_applications').update({ status: 'abgelehnt', decided_at: new Date().toISOString() }).eq('id', s.appId)
  for (const q of [s.businessName, `InhaberinSuchbar`, s.email]) {
    await page.goto(`${ADMIN}/verkaeuferinnen?suche=${encodeURIComponent(q)}`)
    await expect(page.getByRole('link', { name: s.businessName })).toBeVisible()
    await expect(page.getByRole('tab', { name: /Abgelehnt/ })).toHaveAttribute('aria-selected', 'true')
  }
  await page.goto(`${ADMIN}/verkaeuferinnen?suche=gibtsganzsichernicht${run}`)
  await expect(page.getByText('Nichts gefunden')).toBeVisible()
  await expect(page.getByText('Keine Treffer')).toBeVisible()
})

test('Leerer Reiter: freundlicher Leerzustand', async ({ page }) => {
  // Search narrows "Zurückgezogen" to nothing; the tab's own empty state shows without a search.
  await page.goto(`${ADMIN}/verkaeuferinnen?reiter=zurueckgezogen`)
  const count = Number((await page.getByRole('tab', { name: /Zurückgezogen/ }).textContent())!.replace(/\D/g, ''))
  if (count === 0) await expect(page.getByText('Nichts zurückgezogen')).toBeVisible()
  else await expect(page.getByRole('row').nth(1)).toBeVisible()
})

test('„Entwürfe“: noch nicht abgesendete Anträge mit Änderungsdatum, nur ansehen', async ({ page }) => {
  const d = await seed('Entwurf', { draft: true })
  await page.goto(`${ADMIN}/verkaeuferinnen?reiter=entwuerfe&suche=${run}`)
  await expect(page.getByRole('columnheader', { name: /geändert/i })).toBeVisible()
  await page.getByRole('link', { name: d.businessName }).click()
  await expect(panel(page).getByText('Dieser Antrag ist noch ein Entwurf.')).toBeVisible()
  await expect(panel(page).getByRole('button', { name: /Freigeben|Rückfrage stellen|Ablehnen/ })).toHaveCount(0)
})

// ---------------------------------------------------------------- Antrag ansehen

test('Antrag ansehen: alle Angaben, Status mit Datum und Verlauf', async ({ page }) => {
  const s = await seed('Ansicht')
  await openDetail(page, s.appId)
  await expect(page.getByRole('heading', { name: s.businessName, level: 1 })).toBeVisible()
  await expect(page.getByText(/In Prüfung/).first()).toBeVisible()
  await expect(page.getByText(/seit \d+\. \w+ \d{4}/)).toBeVisible()
  for (const t of ['Kim InhaberinAnsicht', 'Hauptstraße 5, 23552 Lübeck', '+49451123456', s.email, 'Keramik und Töpferei', 'Wir drehen jede Tasse', 'Eigene Herstellung bestätigt'])
    await expect(page.getByText(t).first()).toBeVisible()
  await expect(page.getByRole('region', { name: 'Verlauf' }).getByText('Antrag abgesendet')).toBeVisible()
  // Proof in disputes: when each confirmation was given and which terms version.
  const confirmations = page.getByRole('region', { name: 'Bestätigungen' })
  await expect(confirmations.getByText(/^am \d{2}\.\d{2}\.\d{4}, \d{2}:\d{2} Uhr$/)).toBeVisible()
  await expect(confirmations.getByText(/^am .* Uhr · Fassung entwurf-2026-12$/)).toBeVisible()
})

test('Fotos groß ansehen und Gewerbenachweis (PDF) im Browser, ohne Download', async ({ page }) => {
  const s = await seed('Dateien')
  await openDetail(page, s.appId)
  await page.getByRole('button', { name: /foto\.jpg/i }).first().click()
  await expect(dialog(page).getByRole('img', { name: 'foto.jpg' })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: /nachweis\.pdf/ }).click()
  const frame = dialog(page).locator('iframe')
  await expect(frame).toBeVisible()
  const src = (await frame.getAttribute('src'))!
  expect(src).toContain('/storage/v1/object/sign/trade-documents/')
  const res = await page.request.get(src)
  expect(res.status()).toBe(200)
  expect(res.headers()['content-type']).toBe('application/pdf')
  expect(res.headers()['x-frame-options']).toBeUndefined()
  await expect(dialog(page).getByRole('link', { name: /In neuem Tab öffnen/ })).toBeVisible()
})

test('Früherer abgelehnter Antrag desselben Kontos: Hinweis mit Ergebnis', async ({ page }) => {
  const first = await seed('Frueher')
  const v = await versionOf(first.appId)
  const r = await other.client.rpc('admin_reject_seller_application', { p_id: first.appId, p_version: v, p_reason: 'sortiment', p_text: 'Passt nicht.' })
  expect(r.error).toBeNull()
  const second = await seed('Frueher2', { account: first })
  await openDetail(page, second.appId)
  const earlier = page.getByRole('region', { name: 'Frühere Anträge' })
  await expect(earlier).toContainText(first.businessName)
  await expect(earlier).toContainText('Abgelehnt')
  await page.goto(`${ADMIN}/verkaeuferinnen?suche=${encodeURIComponent(second.businessName)}`)
  await expect(page.getByText('Früherer Antrag')).toBeVisible()
})

test('Region einstellen: gespeichert und im Protokoll; andere Angaben nicht änderbar', async ({ page }) => {
  const s = await seed('Region')
  await openDetail(page, s.appId)
  await page.getByLabel('Region').click()
  await page.getByRole('option', { name: 'Ostholstein' }).click()
  await expect(page.getByRole('status').filter({ hasText: /gespeichert/i })).toBeVisible()
  const { data: region } = await svc.from('regions').select('slug').eq('id', (await appRow(s.appId)).region_id).single()
  expect(region!.slug).toBe('ostholstein')
  expect((await logOf(s.appId)).map((l) => l.action)).toContain('Region geändert')
  // Only region, note and decision texts are editable on the page
  await expect(page.locator('main input:not([type=hidden]):not([role=combobox]), main textarea')).toHaveCount(1)
})

// ---------------------------------------------------------------- Entscheiden

test('Freigeben erst mit vollständiger Prüfliste, Hinweis erklärt warum', async ({ page }) => {
  const s = await seed('Pruefliste')
  await openDetail(page, s.appId)
  const approve = panel(page).getByRole('button', { name: 'Freigeben' })
  await expect(approve).toBeDisabled()
  await expect(panel(page).getByText('Freigeben geht erst, wenn alle vier Punkte der Prüfliste abgehakt sind.')).toBeVisible()
  await panel(page).getByText('Gewerbenachweis passt').click()
  await expect(approve).toBeDisabled()
})

test('Freigeben: Status, Händler-Rolle, Laden-Entwurf aus dem Antrag, Willkommens-Mail, Protokoll mit Prüfliste', async ({ page }) => {
  const s = await seed('Freigabe')
  await openDetail(page, s.appId)
  await checkAll(page)
  await panel(page).getByRole('button', { name: 'Freigeben' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Freigeben' }).click()
  await expect(panel(page).getByRole('status')).toContainText(/freigegeben/i)
  expect((await appRow(s.appId)).status).toBe('freigegeben')
  expect(await roles(s.id)).toContain('merchant')
  const { data: shop } = await svc.from('shops').select('*').eq('owner_id', s.id).single()
  expect(shop).toMatchObject({ name: s.businessName, visibility: 'entwurf', access: 'aktiv', phone: '+49451123456', website: 'https://example.com', instagram: 'toepferei_qa' })
  expect(shop!.story).toContain('Wir drehen')
  expect(shop!.photo_paths.length).toBe(1)
  expect(shop!.region_id).not.toBeNull()
  const welcome = (await mails(s.id)).find((m) => m.template === 'verkaeufer_freigegeben')
  expect(welcome?.payload.business_name).toBe(s.businessName)
  const log = (await logOf(s.appId)).find((l) => l.action === 'Freigegeben')!
  expect(log.admin_name).toBe('Prüfa')
  expect(log.details.pruefliste).toEqual(ALL_CHECKS)
  // Public: nobody else sees the draft shop
  // Visitors never read the shop table directly (PROJ-7 fixed BUG-3: access refused, public pages use public_shop).
  expect((await createClient(URL_, PUB, opts).from('shops').select('id').eq('owner_id', s.id)).data ?? []).toEqual([])
})

// PROJ-52: after approval the seller area "Mein Laden" opens with its start page "Heute".
test('Freigegebene Verkäufer:in kommt in „Mein Laden“ und richtet dort den Shop ein', async ({ page }) => {
  const s = await seed('Konto')
  const v = await versionOf(s.appId)
  expect((await other.client.rpc('admin_approve_seller_application', { p_id: s.appId, p_version: v, p_checklist: ALL_CHECKS })).error).toBeNull()
  await page.context().clearCookies()
  await page.goto(SHOP + '/anmelden?weiter=' + encodeURIComponent('/mein-laden'))
  await expect(async () => {
    await page.getByLabel('E-Mail-Adresse').fill(s.email)
    await page.getByRole('button', { name: 'Weiter' }).click()
    await expect(page.getByLabel('Passwort', { exact: true })).toBeVisible({ timeout: 3_000 })
  }).toPass({ timeout: 30_000 })
  await page.getByLabel('Passwort', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
  await expect.poll(() => new URL(page.url()).pathname, { timeout: 30_000 }).toBe('/mein-laden')
  await expect(page.getByText('Richte jetzt deinen Shop ein.')).toBeVisible({ timeout: 15_000 })
})

test('Rückfrage: Text Pflicht und höchstens 2000 Zeichen; danach Status, Text beim Antrag, Mail, Protokoll', async ({ page }) => {
  const s = await seed('Rueckfrage')
  await openDetail(page, s.appId)
  await panel(page).getByRole('button', { name: 'Rückfrage stellen' }).click()
  await dialog(page).getByRole('button', { name: 'Rückfrage senden' }).click()
  await expect(dialog(page).getByRole('alert')).toHaveText('Bitte schreib einen Text.')
  await dialog(page).getByLabel('Deine Rückfrage').fill('x'.repeat(2001))
  await expect(dialog(page).getByText('2001 / 2000')).toBeVisible()
  await dialog(page).getByRole('button', { name: 'Rückfrage senden' }).click()
  await expect(dialog(page).getByRole('alert')).toHaveText('Höchstens 2000 Zeichen.')
  await dialog(page).getByLabel('Deine Rückfrage').fill('Bitte lade ein Foto vom Laden hoch.\nDanke!')
  await dialog(page).getByRole('button', { name: 'Rückfrage senden' }).click()
  await expect(dialog(page)).toHaveCount(0)
  await expect(page.getByText('Offene Rückfrage')).toBeVisible()
  const row = await appRow(s.appId)
  expect(row.status).toBe('rueckfrage')
  expect(row.review_question).toBe('Bitte lade ein Foto vom Laden hoch.\nDanke!')
  // The applicant reads the question in her own application (PROJ-5)
  const own = await s.client.from('seller_applications').select('review_question').eq('id', s.appId).single()
  expect(own.data!.review_question).toContain('Foto vom Laden')
  expect((await mails(s.id)).map((m) => m.template)).toContain('antrag_rueckfrage')
  expect((await logOf(s.appId)).map((l) => l.action)).toContain('Rückfrage gestellt')
})

test('Erneut abgesendet: Admin sieht, was sich geändert hat; Prüfliste beginnt leer', async ({ page }) => {
  const s = await seed('Erneut')
  await openDetail(page, s.appId)
  await panel(page).getByText('Gewerbenachweis passt').click()
  const v = await versionOf(s.appId)
  expect((await other.client.rpc('admin_ask_seller_question', { p_id: s.appId, p_version: v, p_text: 'Telefon?' })).error).toBeNull()
  await svc.from('seller_applications').update({ phone: '+49451999999' }).eq('id', s.appId)
  expect((await s.client.rpc('submit_seller_application')).error).toBeNull()
  await openDetail(page, s.appId)
  await expect(page.getByText(/Geändert seit der Rückfrage:.*Kontakt/)).toBeVisible()
  await expect(page.getByRole('region', { name: 'Verlauf' }).getByText('Erneut abgesendet')).toBeVisible()
  await expect(panel(page).getByRole('checkbox', { checked: true })).toHaveCount(0)
})

test('Ablehnen aus „Rückfrage“: Grund und Text Pflicht; Status, Text, Mail, Löschung in 30 Tagen, Protokoll mit Grund', async ({ page }) => {
  const s = await seed('Ablehnen')
  const v = await versionOf(s.appId)
  expect((await other.client.rpc('admin_ask_seller_question', { p_id: s.appId, p_version: v, p_text: 'Noch da?' })).error).toBeNull()
  await openDetail(page, s.appId)
  await panel(page).getByRole('button', { name: 'Ablehnen' }).click()
  await dialog(page).getByLabel('Persönlicher Text').fill('Leider fehlt uns ein Ladengeschäft.')
  await dialog(page).getByRole('button', { name: 'Ablehnen' }).click()
  await expect(dialog(page).getByRole('alert')).toHaveText('Bitte wähle einen Grund aus.')
  await dialog(page).getByLabel('Grund').click()
  await expect(page.getByRole('option')).toHaveCount(5)
  await page.getByRole('option', { name: 'Kein Ladengeschäft und keine Werkstatt mit Verkauf' }).click()
  await dialog(page).getByRole('button', { name: 'Ablehnen' }).click()
  await expect(dialog(page)).toHaveCount(0)
  await expect(page.getByText('Text an die Verkäufer:in')).toBeVisible()
  const row = await appRow(s.appId)
  expect(row.status).toBe('abgelehnt')
  expect(row.rejection_reason).toBe('Leider fehlt uns ein Ladengeschäft.')
  expect((await mails(s.id)).map((m) => m.template)).toContain('antrag_abgelehnt')
  const { data: plan } = await svc.from('trade_document_retention').select('reason, delete_after').eq('owner_id', s.id)
  expect(plan!.length).toBe(2)
  for (const p of plan!) {
    expect(p.reason).toBe('rejected')
    const days = (new Date(p.delete_after).getTime() - Date.now()) / 86400_000
    expect(days).toBeGreaterThan(29)
    expect(days).toBeLessThan(31)
  }
  const log = (await logOf(s.appId)).find((l) => l.action === 'Abgelehnt')!
  expect(log.reason).toBe('Kein Ladengeschäft und keine Werkstatt mit Verkauf')
  expect(log.details.grund).toBe('kein_laden')
})

// ---------------------------------------------------------------- Nach der Freigabe

test('Freigabe entziehen (Begründung Pflicht) und wieder freischalten: Rolle, Sichtbarkeit, Mails, Protokoll', async ({ page }) => {
  const s = await seed('Entzug')
  const v = await versionOf(s.appId)
  expect((await other.client.rpc('admin_approve_seller_application', { p_id: s.appId, p_version: v, p_checklist: ALL_CHECKS })).error).toBeNull()
  // Shop was published before (PROJ-7 later): it must come back published
  const slug = `entzug-${run}`
  await svc.from('shops').update({ visibility: 'veroeffentlicht', slug, published_since: new Date().toISOString() }).eq('owner_id', s.id)
  // Visitors read published shops only through public_shop (PROJ-7).
  const anon = createClient(URL_, PUB, opts)
  const publicShop = async () => (await anon.rpc('public_shop', { p_slug: slug })).data
  expect(await publicShop()).not.toBeNull()

  await openDetail(page, s.appId)
  await panel(page).getByRole('button', { name: 'Freigabe entziehen' }).click()
  await dialog(page).getByRole('button', { name: 'Freigabe entziehen' }).click()
  await expect(dialog(page).getByRole('alert')).toHaveText('Bitte schreib einen Text.')
  await dialog(page).getByLabel('Begründung').fill('Wiederverkauf festgestellt.')
  await dialog(page).getByRole('button', { name: 'Freigabe entziehen' }).click()
  await expect(dialog(page)).toHaveCount(0)
  // Shown twice (notice and panel text): any of them is enough
  await expect(page.getByText('Die Freigabe ist entzogen.').first()).toBeVisible({ timeout: 20_000 })
  expect(await roles(s.id)).not.toContain('merchant')
  expect(await publicShop()).toBeNull()
  // Still signed in with the old role: the shop is hidden right away
  expect((await s.client.from('shops').select('id')).data).toEqual([])

  await panel(page).getByRole('button', { name: 'Wieder freischalten' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Wieder freischalten' }).click()
  await expect(panel(page).getByRole('button', { name: 'Freigabe entziehen' })).toBeVisible()
  expect(await roles(s.id)).toContain('merchant')
  const { data: shop } = await svc.from('shops').select('visibility, access').eq('owner_id', s.id).single()
  expect(shop).toEqual({ visibility: 'veroeffentlicht', access: 'aktiv' })
  expect(await publicShop()).not.toBeNull()
  const templates = (await mails(s.id)).map((m) => m.template)
  expect(templates).toEqual(expect.arrayContaining(['freigabe_entzogen', 'wieder_freigeschaltet']))
  const actions = (await logOf(s.appId)).map((l) => l.action)
  expect(actions).toEqual(expect.arrayContaining(['Freigabe entzogen', 'Wieder freigeschaltet']))
  await page.goto(`${ADMIN}/verkaeuferinnen?reiter=freigegeben&suche=${encodeURIComponent(s.businessName)}`)
  await expect(page.getByRole('link', { name: s.businessName })).toBeVisible()
})

// ---------------------------------------------------------------- Notizen

test('Notizen: mit Name und Datum, nur für Admins, nicht änderbar oder löschbar, nach Freigabe weiter sichtbar', async ({ page }) => {
  const s = await seed('Notiz')
  await openDetail(page, s.appId)
  const notes = page.getByRole('region', { name: 'Interne Notizen' })
  await notes.getByLabel('Notiz hinzufügen').fill('Laden besucht, alles passt. <b>fett</b>')
  await notes.getByRole('button', { name: 'Notiz hinzufügen' }).click()
  await expect(notes.getByText('Laden besucht, alles passt. <b>fett</b>')).toBeVisible()
  await expect(notes.getByText(/Prüfa · /)).toBeVisible()
  await expect(notes.getByRole('button', { name: /Bearbeiten|Löschen/ })).toHaveCount(0)
  expect((await s.client.from('seller_review_notes').select('id')).data).toEqual([])
  const { data: note } = await svc.from('seller_review_notes').select('id').eq('user_id', s.id).single()
  expect((await svc.from('seller_review_notes').update({ text: 'x' }).eq('id', note!.id)).error).not.toBeNull()
  expect((await other.client.from('seller_review_notes').delete().eq('id', note!.id).select()).data ?? []).toEqual([])
  const v = await versionOf(s.appId)
  expect((await other.client.rpc('admin_approve_seller_application', { p_id: s.appId, p_version: v, p_checklist: ALL_CHECKS })).error).toBeNull()
  await openDetail(page, s.appId)
  await expect(notes.getByText('Laden besucht, alles passt.', { exact: false })).toBeVisible()
})

// ---------------------------------------------------------------- Schutz

test('Ohne Admin-Rolle oder ohne Zwei-Faktor: Anträge, Nachweise, Notizen und Entscheidungen verweigert', async () => {
  const s = await seed('Schutz')
  const noTwoFactor = await makeUser('ohne2fa', ['admin'])
  const anon = createClient(URL_, PUB, opts)
  for (const c of [s.client, noTwoFactor.client, anon]) {
    expect((await c.rpc('admin_seller_review_list', { p_status: 'in_pruefung', p_query: '', p_page: 1 })).error).not.toBeNull()
    expect((await c.rpc('admin_seller_review_detail', { p_id: s.appId })).error).not.toBeNull()
    expect((await c.rpc('admin_add_seller_note', { p_id: s.appId, p_text: 'x' })).error).not.toBeNull()
    expect((await c.rpc('admin_approve_seller_application', { p_id: s.appId, p_version: 1, p_checklist: ALL_CHECKS })).error).not.toBeNull()
    expect((await c.from('seller_review_notes').select('id')).data ?? []).toEqual([])
    expect((await c.from('seller_review_events').select('id')).data ?? []).toEqual([])
  }
  // Another account cannot open the applicant's trade licence
  const stranger = await makeUser('fremd')
  const { data: files } = await svc.from('seller_application_files').select('storage_path').eq('application_id', s.appId)
  const signed = await stranger.client.storage.from('trade-documents').createSignedUrls(files!.map((f) => f.storage_path), 60)
  expect(signed.error || signed.data!.every((x) => !x.signedUrl)).toBeTruthy()
  expect((await appRow(s.appId)).status).toBe('in_pruefung')
})

test('An der Oberfläche vorbei: Freigabe ohne Prüfliste, aus dem Entwurf oder mit falschem Grund wird abgelehnt', async () => {
  const s = await seed('Vorbei')
  const d = await seed('VorbeiEntwurf', { draft: true })
  const v = await versionOf(s.appId)
  let r = await other.client.rpc('admin_approve_seller_application', { p_id: s.appId, p_version: v, p_checklist: ['nachweis'] })
  expect(r.error?.message).toBe('checklist_incomplete')
  r = await other.client.rpc('admin_approve_seller_application', { p_id: s.appId, p_version: v, p_checklist: ['nachweis', 'nachweis', 'nachweis', 'nachweis'] })
  expect(r.error).not.toBeNull()
  r = await other.client.rpc('admin_approve_seller_application', { p_id: d.appId, p_version: await versionOf(d.appId), p_checklist: ALL_CHECKS })
  expect(r.error?.message).toBe('invalid_status')
  r = await other.client.rpc('admin_reject_seller_application', { p_id: s.appId, p_version: v, p_reason: 'erfunden', p_text: 'x' })
  expect(r.error?.message).toBe('invalid_reason')
  r = await other.client.rpc('admin_ask_seller_question', { p_id: s.appId, p_version: v, p_text: 'x'.repeat(2001) })
  expect(r.error?.message).toBe('invalid_text')
  r = await other.client.rpc('admin_revoke_seller', { p_id: s.appId, p_version: v, p_text: 'x' })
  expect(r.error).not.toBeNull()
  r = await other.client.rpc('admin_reinstate_seller', { p_id: s.appId, p_version: v })
  expect(r.error).not.toBeNull()
  expect((await appRow(s.appId)).status).toBe('in_pruefung')
  expect(await roles(s.id)).not.toContain('merchant')
})

// ---------------------------------------------------------------- Edge cases

test('Zwei Admins: wer zuerst entscheidet, gewinnt; Meldung mit Name im Dialog, Text bleibt', async ({ page }) => {
  const s = await seed('Konflikt')
  await openDetail(page, s.appId)
  await panel(page).getByRole('button', { name: 'Rückfrage stellen' }).click()
  await dialog(page).getByLabel('Deine Rückfrage').fill('Meine wichtige Frage')
  const v = await versionOf(s.appId)
  expect((await other.client.rpc('admin_ask_seller_question', { p_id: s.appId, p_version: v, p_text: 'Schneller' })).error).toBeNull()
  await dialog(page).getByRole('button', { name: 'Rückfrage senden' }).click()
  await expect(dialog(page).getByRole('alert')).toContainText('Zweita')
  await expect(dialog(page).getByLabel('Deine Rückfrage')).toHaveValue('Meine wichtige Frage')
  expect((await appRow(s.appId)).review_question).toBe('Schneller')
})

test('Zurückgezogen während der Prüfung: Entscheidung abgelehnt mit Hinweis', async ({ page }) => {
  const s = await seed('Rueckzug')
  await openDetail(page, s.appId)
  await checkAll(page)
  expect((await s.client.rpc('withdraw_seller_application')).error).toBeNull()
  await panel(page).getByRole('button', { name: 'Freigeben' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Freigeben' }).click()
  await expect(page.getByRole('alertdialog').getByRole('alert')).toContainText('zurückgezogen')
  expect(await roles(s.id)).not.toContain('merchant')
})

test('Konto während der Prüfung gelöscht: „Diesen Antrag gibt es nicht mehr“', async ({ page }) => {
  const s = await seed('Geloescht')
  await openDetail(page, s.appId)
  await panel(page).getByRole('button', { name: 'Rückfrage stellen' }).click()
  await dialog(page).getByLabel('Deine Rückfrage').fill('Hallo?')
  const { data: files } = await svc.storage.from('trade-documents').list(s.id)
  if (files?.length) await svc.storage.from('trade-documents').remove(files.map((f) => `${s.id}/${f.name}`))
  expect((await svc.auth.admin.deleteUser(s.id)).error).toBeNull()
  await dialog(page).getByRole('button', { name: 'Rückfrage senden' }).click()
  // The dialog says so briefly, then the page loads the new state and shows it in full
  await expect(page.getByRole('heading', { name: 'Diesen Antrag gibt es nicht mehr' })).toBeVisible({ timeout: 15_000 })
  await page.goto(`${ADMIN}/verkaeuferinnen?suche=${encodeURIComponent(s.businessName)}`)
  await expect(page.getByText('Nichts gefunden')).toBeVisible()
})

test('Eingangsbestätigung nicht zugestellt: Hinweis schon in „Zu prüfen“', async ({ page }) => {
  const s = await seed('Eingangsfehler')
  const { data } = await svc.from('email_outbox').select('application_id').eq('user_id', s.id).eq('template', 'antrag_eingegangen')
  expect(data).toEqual([{ application_id: s.appId }])
  await svc.from('email_outbox').update({ status: 'fehlgeschlagen', last_error: 'Brevo 400' }).eq('user_id', s.id).eq('template', 'antrag_eingegangen')
  await page.goto(`${ADMIN}/verkaeuferinnen?suche=${encodeURIComponent(s.businessName)}`)
  await expect(page.getByText('Mail nicht zugestellt')).toBeVisible()
})

test('Mail nicht zugestellt: Hinweis mit Telefonnummer in Liste und Antrag', async ({ page }) => {
  const s = await seed('Mailfehler')
  const v = await versionOf(s.appId)
  expect((await other.client.rpc('admin_ask_seller_question', { p_id: s.appId, p_version: v, p_text: 'Frage' })).error).toBeNull()
  await svc.from('email_outbox').update({ status: 'fehlgeschlagen', last_error: 'Brevo 400' }).eq('user_id', s.id).eq('template', 'antrag_rueckfrage')
  await page.goto(`${ADMIN}/verkaeuferinnen?reiter=rueckfrage&suche=${encodeURIComponent(s.businessName)}`)
  await expect(page.getByText('Mail nicht zugestellt')).toBeVisible()
  await openDetail(page, s.appId)
  await expect(page.getByText(/Mail nicht zugestellt\..*\+49451123456/)).toBeVisible()
})

test('Unklare PLZ: „Region zuordnen“, Freigabe trotzdem möglich', async ({ page }) => {
  const s = await seed('Ausserhalb', { postal: '80331', city: 'München' })
  await openDetail(page, s.appId)
  await expect(page.getByText(/Region zuordnen/)).toBeVisible()
  await checkAll(page)
  await panel(page).getByRole('button', { name: 'Freigeben' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Freigeben' }).click()
  await expect(panel(page).getByRole('button', { name: 'Freigabe entziehen' })).toBeVisible()
  expect((await appRow(s.appId)).status).toBe('freigegeben')
})

test('Eigener Antrag eines Admins: prüfbar, Protokoll vermerkt „eigener Antrag“', async ({ page }) => {
  const me = { id: adminId } as Account
  // The admin's own account applies (via the API, signed in as the admin)
  const client = createClient(URL_, PUB, opts)
  await client.auth.signInWithPassword({ email: mail('admin'), password })
  const s = await seed('Eigen', { account: { ...me, email: mail('admin'), client } })
  await openDetail(page, s.appId)
  await expect(panel(page).getByText('Das ist dein eigener Antrag.')).toBeVisible()
  await panel(page).getByRole('button', { name: 'Rückfrage stellen' }).click()
  await dialog(page).getByLabel('Deine Rückfrage').fill('Test')
  await dialog(page).getByRole('button', { name: 'Rückfrage senden' }).click()
  await expect(dialog(page)).toHaveCount(0)
  const log = (await logOf(s.appId)).find((l) => l.action === 'Rückfrage gestellt')!
  expect(log.details.eigener_antrag).toBe(true)
  await expect(page.getByRole('region', { name: 'Verlauf' }).getByText(/eigener Antrag/)).toBeVisible()
})

test('Protokoll: Einträge verlinken auf den Antrag', async ({ page }) => {
  await page.goto(ADMIN + '/protokoll')
  const link = page.getByRole('link', { name: new RegExp(`Notiz ${run}`) }).first()
  await expect(link).toBeVisible()
  await link.click()
  await expect(page).toHaveURL(/\/verkaeuferinnen\/[0-9a-f-]{36}$/)
})

test('Mobil (375 px): Übersicht und Antrag ohne seitliches Überlaufen', async ({ page }) => {
  const s = await seed('Mobil')
  await page.setViewportSize({ width: 375, height: 800 })
  for (const url of [`${ADMIN}/verkaeuferinnen?suche=${run}`, `${ADMIN}/verkaeuferinnen/${s.appId}`]) {
    await page.goto(url)
    await expect(page.locator('main')).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  }
  await expect(page.getByRole('button', { name: 'Rückfrage stellen' })).toBeVisible()
})
