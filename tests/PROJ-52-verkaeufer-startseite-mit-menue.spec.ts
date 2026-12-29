import crypto from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { addOnlineProduct } from './support/products'
import { readOwnShop } from '../shared/shop-editor/client'

/**
 * PROJ-52 Verkäufer-Startseite mit Menü (Web) – regression suite.
 * Runs against the TEST project only, with temporary accounts (admin API, secret key from
 * .env.local, never printed), deleted afterwards together with their files.
 * Not covered here (not built yet / needs approval): App part, remembered mode on "/" and after login.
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

const run = Date.now().toString(36)
const password = 'Qa-' + crypto.randomUUID()
const opts = { auth: { persistSession: false, autoRefreshToken: false } }
const STORY = 'Wir drehen jede Tasse selbst an der Scheibe in unserer Werkstatt hinter dem Laden. '.repeat(3)
const HOURS = Object.fromEntries(
  ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'].map((d) => [d, ['mo', 'di', 'mi', 'do', 'fr'].includes(d) ? { open: true, ranges: [{ from: '10:00', to: '18:00' }] } : { open: false, ranges: [] }]),
)
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64')
const READY = { ship_enabled: true, ship_ready_from: 1, ship_ready_to: 3 }
const PUBLISHED = (name: string) => ({ ...READY, visibility: 'veroeffentlicht', slug: `qa52-${name}-${Date.now()}`, published_since: new Date().toISOString() })

let svc: SupabaseClient
const created: string[] = []

test.describe.configure({ mode: 'serial' })

test.beforeAll(() => {
  test.skip(!IS_TEST || !URL_ || !SECRET, 'Only against the test project with the secret key')
  svc = createClient(URL_, SECRET, opts)
})

test.afterAll(async () => {
  if (!svc) return
  for (const id of created) {
    for (const bucket of ['shop-media', 'trade-documents']) {
      const { data: files } = await svc.storage.from(bucket).list(id)
      if (files?.length) await svc.storage.from(bucket).remove(files.map((f) => `${id}/${f.name}`))
    }
    await svc.from('trade_document_retention').delete().eq('owner_id', id)
    await svc.auth.admin.deleteUser(id).catch(() => undefined)
  }
})

async function makeUser(key: string, roles: string[] = []) {
  const email = `qa-p52-${key}-${run}@example.com`
  const { data, error } = await svc.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { first_name: 'Kim' },
    app_metadata: roles.length ? { roles } : {},
  })
  if (error) throw error
  created.push(data.user.id)
  return { id: data.user.id, email }
}

/** An approved seller with one photo and payouts Stripe accepts; extra columns via `shop` / `payouts`. */
async function makeSeller(key: string, shop: Record<string, unknown> = {}, payouts: Record<string, unknown> = {}) {
  const { id, email } = await makeUser(key, ['merchant'])
  const name = `Töpferei ${key} ${run}`
  const { data: app, error: appError } = await svc
    .from('seller_applications')
    .insert({ user_id: id, status: 'entwurf', business_name: name, phone: '+49451123456' })
    .select('id')
    .single()
  if (appError) throw appError
  await svc.from('seller_applications').update({ status: 'freigegeben', decided_at: new Date().toISOString() }).eq('id', app.id)
  const photo = `${id}/${crypto.randomUUID()}-foto.png`
  const up = await svc.storage.from('trade-documents').upload(photo, PNG, { contentType: 'image/png' })
  if (up.error) throw up.error
  const { data: row, error: shopError } = await svc
    .from('shops')
    .insert({
      owner_id: id,
      application_id: app.id,
      name,
      street: 'Hauptstraße',
      house_number: '5',
      postal_code: '23552',
      city: 'Lübeck',
      phone: '+49451123456',
      main_craft: 'keramik',
      opening_hours: HOURS,
      story: STORY,
      website: 'https://example.com',
      photo_paths: [photo],
      ...shop,
    })
    .select('id')
    .single()
  if (shopError) throw shopError
  // PROJ-10: publishing needs a product online
  await addOnlineProduct(svc, row.id)
  const { error: payoutError } = await svc.from('shop_payouts').insert({
    shop_id: row.id,
    stripe_account_id: `acct_qa${run}${row.id.slice(0, 8)}`,
    charges_enabled: true,
    payouts_enabled: true,
    details_submitted: true,
    ...payouts,
  })
  if (payoutError) throw payoutError
  const client = createClient(URL_, PUB, opts)
  const { error: signInError } = await client.auth.signInWithPassword({ email, password })
  if (signInError) throw signInError
  await readOwnShop(client, () => crypto.randomUUID()) // first open: copies the photo
  return { id, email, shopId: row.id, name }
}

async function signIn(page: Page, email: string, next = '/mein-laden') {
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

const topNav = (page: Page) => page.getByRole('navigation', { name: 'Verkaufs-Bereich' }).first()

// ---------------------------------------------------------------------------
// Verkaufs-Bereich und Wechsel
// ---------------------------------------------------------------------------

test('Wechsel: „Zu Mein Laden wechseln“ öffnet „Heute“, „Zum Einkaufen wechseln“ die Startseite', async ({ page }) => {
  const s = await makeSeller('wechsel')
  await page.setViewportSize({ width: 1440, height: 900 })
  await signIn(page, s.email, '/')
  await page.getByRole('button', { name: 'Zu Mein Laden wechseln' }).first().click()
  await page.waitForURL(`${SHOP}/mein-laden`, { timeout: 30_000 })
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Kim')
  await page.getByRole('button', { name: 'Zum Einkaufen wechseln' }).first().click()
  await page.waitForURL(`${SHOP}/`, { timeout: 30_000 })
  const cookie = (await page.context().cookies()).find((c) => c.name === 'lokaly-modus')
  expect(cookie?.value).toBe('einkaufen')
  expect(cookie?.httpOnly).toBe(true)
})

test('Obere Leiste: Logo, Reiter mit Markierung, Wechsel-Knopf, Profilbild und Menü', async ({ page }) => {
  const s = await makeSeller('leiste')
  await page.setViewportSize({ width: 1440, height: 900 })
  await signIn(page, s.email)
  await expect(page.getByRole('link', { name: /LOKALY/ }).first()).toBeVisible({ timeout: 30_000 })
  const nav = topNav(page)
  await expect(nav.getByRole('link')).toHaveText(['Heute', 'Produkte', 'Laden', 'Erlebnisse', 'Nachrichten'])
  await expect(nav.getByRole('link', { name: 'Heute' })).toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('button', { name: 'Zum Einkaufen wechseln' }).first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Menü', exact: true })).toBeVisible()
})

test('Reiter: Laden öffnet „Shop bearbeiten“, Produkte zeigt die Produktliste, alter Link „Bestellungen“ führt zu „Heute“', async ({ page }) => {
  const s = await makeSeller('reiter')
  await page.setViewportSize({ width: 1440, height: 900 })
  await signIn(page, s.email)
  await topNav(page).getByRole('link', { name: 'Laden' }).click()
  await expect(page.getByRole('heading', { name: 'Shop bearbeiten' })).toBeVisible({ timeout: 30_000 })
  await page.goto(`${SHOP}/mein-laden/produkte`)
  // makeSeller adds one online product (PROJ-10), so the list shows it
  await expect(page.getByText('Becher Nordsee').first()).toBeVisible({ timeout: 30_000 })
  await page.goto(`${SHOP}/mein-laden/bestellungen`)
  await expect.poll(() => { const u = new URL(page.url()); return u.pathname + u.hash }, { timeout: 30_000 }).toBe('/mein-laden#bestellungen')
})

// ---------------------------------------------------------------------------
// Zugang
// ---------------------------------------------------------------------------

test('Zugang: Kund:in sieht „Verkäufer:in werden“ statt des Wechsels und landet bei /mein-laden auf der Startseite', async ({ page }) => {
  const c = await makeUser('kunde')
  await page.setViewportSize({ width: 1440, height: 900 })
  await signIn(page, c.email, '/')
  await expect(page.getByRole('button', { name: 'Zu Mein Laden wechseln' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Verkäufer:in werden' }).first()).toBeVisible()
  await page.goto(`${SHOP}/mein-laden`)
  await page.waitForURL(`${SHOP}/`, { timeout: 30_000 })
})

test('Zugang: ein gefälschtes Modus-Cookie öffnet für Kund:innen nichts', async ({ page }) => {
  const c = await makeUser('cookie')
  await signIn(page, c.email, '/')
  await page.context().addCookies([{ name: 'lokaly-modus', value: 'laden', url: SHOP }])
  await page.goto(`${SHOP}/mein-laden/shop`)
  await page.waitForURL(`${SHOP}/`, { timeout: 30_000 })
})

test('Zugang: Abgemeldete werden zur Anmeldung geführt und danach in den Verkaufs-Bereich', async ({ page }) => {
  const s = await makeSeller('abgemeldet')
  await page.goto(`${SHOP}/mein-laden`)
  await page.waitForURL((url) => url.pathname === '/anmelden' && url.searchParams.get('weiter') === '/mein-laden', { timeout: 30_000 })
  await signIn(page, s.email)
  await expect(page).toHaveURL(`${SHOP}/mein-laden`)
})

test('Sonderfall: Verkäufer:in ohne Laden-Datensatz sieht „Dein Laden wird gerade vorbereitet“', async ({ page }) => {
  const u = await makeUser('ohne-laden', ['merchant'])
  await signIn(page, u.email)
  await expect(page.getByText('Dein Laden wird gerade vorbereitet')).toBeVisible({ timeout: 30_000 })
})

// ---------------------------------------------------------------------------
// Aufgaben-Karten und Schritte auf „Heute“
// ---------------------------------------------------------------------------

test('Heute: unveröffentlicht mit offenen Schritten – „Richte jetzt deinen Shop ein.“, Schritte-Karte führt zum Bereich', async ({ page }) => {
  const s = await makeSeller('offen')
  await page.setViewportSize({ width: 1440, height: 900 })
  await signIn(page, s.email)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Richte jetzt deinen Shop ein.', { timeout: 30_000 })
  await page.getByRole('link', { name: /Versand und Abholung festlegen/ }).click()
  await page.waitForURL(`${SHOP}/mein-laden/shop/versand`, { timeout: 30_000 })
})

test('Heute: alles erledigt – Karte „Laden veröffentlichen“ veröffentlicht den Laden', async ({ page }) => {
  const s = await makeSeller('bereit', READY)
  await page.setViewportSize({ width: 1440, height: 900 })
  await signIn(page, s.email)
  const card = page.getByRole('button', { name: /Laden veröffentlichen/ })
  await expect(card).toBeVisible({ timeout: 30_000 })
  await card.click()
  await expect.poll(async () => (await svc.from('shops').select('visibility').eq('id', s.shopId).single()).data?.visibility, { timeout: 30_000 }).toBe('veroeffentlicht')
  await expect(page.getByRole('button', { name: /Laden veröffentlichen/ })).toHaveCount(0, { timeout: 30_000 })
})

test('Heute: Stripe braucht etwas – Karte mit Frist führt zu den Auszahlungen', async ({ page }) => {
  const s = await makeSeller('stripe', PUBLISHED('x'), { requirements: ['external_account'], deadline: '2027-01-15T12:00:00Z' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await signIn(page, s.email)
  const card = page.getByRole('link', { name: /Stripe braucht etwas von dir/ })
  await expect(card).toBeVisible({ timeout: 30_000 })
  await expect(card).toContainText('15.')
  await expect(card).toContainText('Bankkonto (IBAN)')
  await card.click()
  await page.waitForURL(/\/konto\/einstellungen\/zahlungen-und-auszahlungen/, { timeout: 30_000 })
})

test('Heute: Zahlungen gestoppt – Karte sagt, was gestoppt ist', async ({ page }) => {
  const s = await makeSeller('gestoppt', PUBLISHED('x'), { charges_enabled: false, requirements: ['external_account'], disabled_reason: 'requirements.past_due' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await signIn(page, s.email)
  await expect(page.getByText('Zahlungen gestoppt').first()).toBeVisible({ timeout: 30_000 })
  await expect(page.getByText(/Stripe nimmt gerade keine Zahlungen an/)).toBeVisible()
})

test('Heute: veröffentlicht und nichts offen – keine Aufgaben-Karten, leere Bestellungen mit vier Filtern', async ({ page }) => {
  const s = await makeSeller('fertig', PUBLISHED('x'))
  await page.setViewportSize({ width: 1440, height: 900 })
  await signIn(page, s.email)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 30_000 })
  await expect(page.getByRole('heading', { level: 1 })).not.toContainText('Richte jetzt deinen Shop ein.')
  for (const title of ['Laden veröffentlichen', 'Laden fertigstellen', 'Stripe braucht etwas von dir', 'Zahlungen gestoppt', 'Dein Laden ist gesperrt']) {
    await expect(page.getByText(title, { exact: true })).toHaveCount(0)
  }
  for (const label of ['Neu', 'Vergangen', 'In Zustellung', 'Storniert']) {
    await expect(page.getByRole('tab', { name: new RegExp(`^${label}`) })).toBeVisible()
  }
  await expect(page.getByText('Du hast keine neuen Bestellungen')).toBeVisible()
})

// ---------------------------------------------------------------------------
// Menü
// ---------------------------------------------------------------------------

test('Menü (Verkaufs-Bereich): Seitenleiste mit „Menü“, Glocke, Einträgen; Esc schließt, Fokus zurück zum Knopf', async ({ page }) => {
  const s = await makeSeller('menue')
  await page.setViewportSize({ width: 1440, height: 900 })
  await signIn(page, s.email)
  const trigger = page.getByRole('button', { name: 'Menü', exact: true })
  await trigger.click()
  const panel = page.getByRole('dialog')
  await expect(panel.getByRole('heading', { name: 'Menü' })).toBeVisible()
  await expect(panel.getByText('Neu auf LOKALY?')).toBeVisible()
  await expect(panel.getByRole('link', { name: /Kontoeinstellungen/ })).toBeVisible()
  await expect(panel.getByRole('button', { name: /Abmelden/ })).toBeVisible()
  await panel.getByRole('button', { name: 'Benachrichtigungen' }).click()
  await expect(panel.getByText('Noch keine Benachrichtigungen')).toBeVisible({ timeout: 5_000 })
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  await expect(trigger).toBeFocused()
})

test('Menü (Einkaufs-Modus): mit Laden „Zu Mein Laden wechseln“, abgemeldet Anmelden/Registrieren/Verkäufer:in werden', async ({ page }) => {
  const s = await makeSeller('menue-einkauf')
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(`${SHOP}/`)
  await page.getByRole('button', { name: 'Menü', exact: true }).click()
  const anon = page.getByRole('dialog')
  for (const name of ['Anmelden', 'Registrieren', 'Verkäufer:in werden']) await expect(anon.getByRole('link', { name: new RegExp(name) })).toBeVisible()
  await page.keyboard.press('Escape')
  await signIn(page, s.email, '/')
  await page.getByRole('button', { name: 'Menü', exact: true }).click()
  const menu = page.getByRole('dialog')
  await expect(menu.getByRole('button', { name: /Zu Mein Laden wechseln/ })).toBeVisible()
  await expect(menu.getByRole('link', { name: /Kontoeinstellungen/ })).toBeVisible()
})

test('Bewegung reduzieren: das Menü erscheint ohne Animation', async ({ page }) => {
  const s = await makeSeller('ruhig')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await signIn(page, s.email)
  await page.getByRole('button', { name: 'Menü', exact: true }).click()
  const running = await page.getByRole('dialog').evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running' && !(a instanceof CSSTransition && /color/.test(a.transitionProperty))).length)
  expect(running).toBe(0)
})

// ---------------------------------------------------------------------------
// Handy-Browser
// ---------------------------------------------------------------------------

test('Handy: Leiste unten mit Heute · Produkte · Laden · Menü; „Menü“ ist eine eigene Seite', async ({ page }) => {
  const s = await makeSeller('handy')
  await page.setViewportSize({ width: 375, height: 812 })
  await signIn(page, s.email)
  const bottom = page.getByRole('navigation', { name: 'Verkaufs-Bereich' }).last()
  await expect(bottom.getByRole('link')).toHaveText(['Heute', 'Produkte', 'Laden', 'Menü'], { timeout: 30_000 })
  await bottom.getByRole('link', { name: 'Menü' }).click()
  await page.waitForURL(`${SHOP}/mein-laden/menue`, { timeout: 30_000 })
  await expect(page.getByRole('heading', { name: 'Menü' })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

// ---------------------------------------------------------------------------
// Revoked sellers lose the role but still reach the seller area with the red card (BUG-1, fixed)
// ---------------------------------------------------------------------------

test('Sperre: nach entzogener Freigabe zeigt der Verkaufs-Bereich „Dein Laden ist gesperrt“ (BUG-1)', async ({ page }) => {
  const s = await makeSeller('gesperrt')
  await svc.from('shops').update({ access: 'entzogen' }).eq('id', s.shopId)
  await svc.auth.admin.updateUserById(s.id, { app_metadata: { roles: [] } })
  await signIn(page, s.email)
  await expect(page.getByText('Dein Laden ist gesperrt')).toBeVisible({ timeout: 30_000 })
  await expect(page).toHaveURL(/\/mein-laden$/)
})

test('Kund:in ohne Laden kommt weiterhin nicht in den Verkaufs-Bereich (BUG-1 Gegenprobe)', async ({ page }) => {
  const s = await makeSeller('kein-laden')
  await svc.from('shops').delete().eq('id', s.shopId)
  await svc.auth.admin.updateUserById(s.id, { app_metadata: { roles: [] } })
  await signIn(page, s.email)
  await page.goto(`${SHOP}/mein-laden`)
  await expect.poll(() => new URL(page.url()).pathname, { timeout: 30_000 }).toBe('/')
})
