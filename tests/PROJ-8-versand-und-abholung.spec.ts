import crypto from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { addOnlineProduct } from './support/products'
import { readOwnShop } from '../shared/shop-editor/client'

/**
 * PROJ-8 Versand- und Abholoptionen pro Shop (Web) – regression suite.
 * Runs against the TEST project only, with temporary accounts (admin API, secret key from
 * .env.local, never printed), deleted afterwards together with their files.
 * Needs the DHL price list in the test project (filled by the daily refresh).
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
const ADMIN = (process.env.ADMIN_URL ?? 'http://admin.localhost:3000').replace(/\/$/, '')

const run = Date.now().toString(36)
const password = 'Qa-' + crypto.randomUUID()
const opts = { auth: { persistSession: false, autoRefreshToken: false } }
const STORY = 'Wir drehen jede Tasse selbst an der Scheibe in unserer Werkstatt hinter dem Laden. '.repeat(3)
const HOURS = Object.fromEntries(
  ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'].map((d) => [d, ['mo', 'di', 'mi', 'do', 'fr'].includes(d) ? { open: true, ranges: [{ from: '10:00', to: '18:00' }] } : { open: false, ranges: [] }]),
)
// 1×1 PNG
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64')

let svc: SupabaseClient
const created: string[] = []
const admins: string[] = []

interface Seller {
  id: string
  email: string
  client: SupabaseClient
  shopId: string
  name: string
}

type ShopFields = Record<string, unknown>

/** A seller as PROJ-6 leaves them after approval, with one photo; extra shop columns via `shop`. */
async function makeSeller(key: string, shop: ShopFields = {}): Promise<Seller> {
  const email = `qa-p8-${key}-${run}@example.com`
  const { data, error } = await svc.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { first_name: 'Kim' },
    app_metadata: { roles: ['merchant'] },
  })
  if (error) throw error
  const id = data.user.id
  created.push(id)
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
  // PROJ-9: publishing needs payouts that Stripe accepts (no real Stripe account behind it)
  const { error: payoutError } = await svc
    .from('shop_payouts')
    .insert({ shop_id: row.id, stripe_account_id: `acct_qa${run}${row.id.slice(0, 8)}`, charges_enabled: true, payouts_enabled: true, details_submitted: true })
  if (payoutError) throw payoutError
  const client = createClient(URL_, PUB, opts)
  const { error: signInError } = await client.auth.signInWithPassword({ email, password })
  if (signInError) throw signInError
  await readOwnShop(client, () => crypto.randomUUID()) // first open: copies the photo
  return { id, email, client, shopId: row.id, name }
}

const shopRow = async (s: Seller) => (await svc.from('shops').select('*').eq('id', s.shopId).single()).data!
const main = (page: Page) => page.getByRole('main')

/** Phone (since PROJ-52): an open section fills the screen; the arrow leads back to the cards. */
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 1440) < 1024
const backArrow = (page: Page) => page.getByRole('link', { name: 'Zurück zu Shop bearbeiten' })
/** Shows the card "Versand & Abholung": on the phone via the arrow and the tab "Services". */
async function backToCards(page: Page) {
  if (!isPhone(page)) return
  await backArrow(page).click()
  // Right after the way back a tap can be lost: try until the tab is chosen
  const tab = page.getByRole('tab', { name: 'Services' })
  await expect(async () => {
    await tab.click()
    await expect(tab).toHaveAttribute('aria-selected', 'true', { timeout: 2_000 })
  }).toPass({ timeout: 60_000 })
}

/** PROJ-7 redesign: "Shop bearbeiten" lives in the seller area (PROJ-52). */
const EDITOR = '/mein-laden/shop'
/** Card "Versand & Abholung" in the column on the left (tab "Services"). */
const shippingCard = (page: Page, line: RegExp) => page.getByRole('link', { name: new RegExp(`^Versand & Abholung ${line.source}`) })

async function signIn(page: Page, email: string, next = EDITOR) {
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

async function openShipping(page: Page) {
  await page.goto(`${SHOP}${EDITOR}/versand`)
  await expect(page.getByRole('heading', { name: 'Versand und Abholung', level: 1 })).toBeVisible({ timeout: 60_000 })
  await page.waitForLoadState('load')
  await page.waitForTimeout(500)
}

const shipSwitch = (page: Page) => page.getByRole('switch', { name: 'Versand mit DHL' })
const pickupSwitch = (page: Page) => page.getByRole('switch', { name: 'Abholung im Laden' })
const save = (page: Page) => page.getByRole('button', { name: 'Speichern' }).click()
const saved = (page: Page) => expect(page.getByText('Gespeichert', { exact: true })).toBeVisible({ timeout: 30_000 })

async function choose(page: Page, label: string | RegExp, option: string) {
  await page.getByLabel(label).click()
  await page.getByRole('option', { name: option, exact: true }).click()
}

test.describe.configure({ timeout: 180_000 })

test.beforeAll(async () => {
  test.skip(!IS_TEST || !SECRET, 'nur gegen die Testumgebung')
  svc = createClient(URL_, SECRET, opts)
})

test.afterAll(async () => {
  if (!svc) return
  // Log entries of temporary admin accounts (allowed in the test project only)
  if (admins.length) await svc.rpc('delete_test_audit_entries', { p_admin_ids: admins })
  for (const id of created) {
    for (const bucket of ['shop-media', 'trade-documents']) {
      const { data: files } = await svc.storage.from(bucket).list(id)
      if (files?.length) await svc.storage.from(bucket).remove(files.map((f) => `${id}/${f.name}`))
    }
    await svc.from('trade_document_retention').delete().eq('owner_id', id)
    await svc.auth.admin.deleteUser(id).catch(() => undefined)
  }
})

// ---------------------------------------------------------------------------
// Bereich im Laden-Editor, Pflicht zum Veröffentlichen
// ---------------------------------------------------------------------------

test('Übersicht: Karte „Versand & Abholung“ unter „Services“, anfangs „Fehlt noch“, Veröffentlichen gesperrt', async ({ page }) => {
  const s = await makeSeller('uebersicht')
  await signIn(page, s.email)
  await page.getByRole('tab', { name: 'Services' }).click({ timeout: 60_000 })
  await expect(shippingCard(page, /Fehlt noch/)).toBeVisible()
  // The list of open steps names it and leads there
  await page.getByRole('button', { name: /^Laden fertigstellen, \d+ Schritte? offen/ }).click()
  const panel = page.getByRole('dialog', { name: 'Erforderlich zum Veröffentlichen' })
  await expect(panel.getByRole('link', { name: /^Versand und Abholung/ })).toBeVisible()
  // Also past the interface
  expect((await s.client.rpc('shop_publish')).error?.message).toBe('missing')

  // First open: both off, nothing pre-filled
  await panel.getByRole('link', { name: /^Versand und Abholung/ }).click()
  await expect(page).toHaveURL(/\/mein-laden\/shop\/versand$/, { timeout: 60_000 })
  await expect(shipSwitch(page)).toHaveAttribute('aria-checked', 'false')
  await expect(pickupSwitch(page)).toHaveAttribute('aria-checked', 'false')
  await expect(page.getByText('Wir liefern zurzeit nur innerhalb Deutschlands.')).toBeVisible()
  await expect(page.getByText('Für Kund:innen kostenlos.')).toBeVisible()
  await page.goto(`${SHOP}${EDITOR}/einstellungen/sichtbarkeit`)
  await expect(main(page).getByRole('button', { name: 'Laden veröffentlichen' })).toBeDisabled({ timeout: 60_000 })
})

test('Versand: DHL-Preise nur zur Ansicht, Pflicht „versandfertig“, Lieferzeit-Vorschau, Beträge geprüft', async ({ page }) => {
  const s = await makeSeller('versand')
  await signIn(page, s.email)
  await openShipping(page)
  await shipSwitch(page).click()

  // Price list from DHL, read only, with the hint and age check
  await expect(page.getByRole('heading', { name: 'Aktuelle DHL-Preise' })).toBeVisible()
  await expect(page.getByText('Du legst bei jedem Produkt fest, in welcher Größe es verschickt wird. Kund:innen zahlen genau den DHL-Preis pro Produkt.')).toBeVisible()
  const table = page.getByRole('table')
  await expect(table.getByRole('row')).toHaveCount(8) // header + 7 tiers
  for (const tier of ['Päckchen S', 'Päckchen M', 'Paket bis 2 kg', 'Paket bis 5 kg', 'Paket bis 10 kg', 'Paket bis 20 kg', 'Paket bis 31,5 kg']) {
    await expect(table.getByRole('cell', { name: tier })).toBeVisible()
  }
  await expect(table.getByRole('textbox')).toHaveCount(0)
  await expect(page.getByText(/Altersprüfung bei Alkohol: \d+,\d{2} € einmal pro Bestellung/)).toBeVisible()
  await expect(page.getByText(/^Stand: \d{2}\.\d{2}\.\d{4}$/)).toBeVisible()

  // Warensendung: no Deutsche Post price yet → greyed out with hint
  await expect(page.getByRole('switch', { name: 'Kleine Produkte als Warensendung verschicken' })).toBeDisabled()
  await expect(page.getByText(/Noch nicht verfügbar: Der Preis der Deutschen Post/)).toBeVisible()

  // "versandfertig" is required
  await save(page)
  await expect(page.getByText('Bitte wähle, ab wann versandfertig.')).toBeVisible({ timeout: 30_000 })
  expect((await shopRow(s)).ship_enabled).toBe(false)

  // "bis" not smaller than "von"
  await choose(page, 'Versandfertig von Werktagen', '3')
  await choose(page, 'Versandfertig bis Werktagen', '2')
  await save(page)
  await expect(page.getByText('„Bis“ darf nicht kleiner sein als „von“.')).toBeVisible({ timeout: 30_000 })
  await choose(page, 'Versandfertig von Werktagen', '1')
  // Preview: ready time + 1–2 working days DHL
  await expect(page.getByText('Lieferung in 2–4 Werktagen')).toBeVisible()

  // Every further product: 0–5 €
  await page.getByLabel('Jedes weitere Produkt (€)').fill('6')
  await save(page)
  await expect(page.getByText('Bitte gib einen Betrag von 0 bis 5 € ein.')).toBeVisible({ timeout: 30_000 })
  await page.getByLabel('Jedes weitere Produkt (€)').fill('abc')
  await save(page)
  await expect(page.getByText('Bitte gib einen Betrag ein, z. B. 1,50.')).toBeVisible({ timeout: 30_000 })
  await page.getByLabel('Jedes weitere Produkt (€)').fill('1,50')

  // Free shipping from: off by default, then 10–500 € required
  const freeSwitch = page.getByRole('switch', { name: 'Versandkostenfrei ab einem Bestellwert' })
  await expect(freeSwitch).toHaveAttribute('aria-checked', 'false')
  await freeSwitch.click()
  await save(page)
  await expect(page.getByText('Bitte gib einen Betrag von 10 bis 500 € ein.')).toBeVisible({ timeout: 30_000 })
  await page.getByLabel('Versandkostenfrei ab (€)').fill('9,99')
  await save(page)
  await expect(page.getByText('Bitte gib einen Betrag von 10 bis 500 € ein.')).toBeVisible({ timeout: 30_000 })
  await page.getByLabel('Versandkostenfrei ab (€)').fill('49,90')

  await save(page)
  await saved(page)
  expect(await shopRow(s)).toMatchObject({
    ship_enabled: true, ship_ready_from: 1, ship_ready_to: 2, ship_extra_item_cents: 150, ship_free_from_cents: 4990, ship_warensendung: false,
  })
  await backToCards(page)
  await expect(shippingCard(page, /Nur Versand \(DHL\)/)).toBeVisible({ timeout: 60_000 })

  // Reloading shows the saved values in euros
  await openShipping(page)
  await expect(page.getByLabel('Jedes weitere Produkt (€)')).toHaveValue('1,50')
  await expect(page.getByLabel('Versandkostenfrei ab (€)')).toHaveValue('49,90')
})

test('Abholung: Adresse und Öffnungszeiten aus der Ladenseite, „abholbereit“ Pflicht, Frist 7, Hinweis als reiner Text', async ({ page }) => {
  const s = await makeSeller('abholung', { opening_hours: null })
  await signIn(page, s.email)
  await openShipping(page)
  await pickupSwitch(page).click()

  // Read-only place with links; hint when there are no opening hours
  await expect(main(page).getByText('Hauptstraße 5, 23552 Lübeck')).toBeVisible()
  await expect(page.getByText('Trag deine Öffnungszeiten ein, damit Kund:innen wissen, wann sie abholen können.')).toBeVisible()
  await expect(page.getByRole('link', { name: /Ändern/ })).toHaveCount(2)
  await expect(page.getByLabel('Abholfrist')).toHaveText('7 Tage')

  // "abholbereit" is required
  await save(page)
  await expect(page.getByText('Bitte wähle, wann Bestellungen meist abholbereit sind.')).toBeVisible({ timeout: 30_000 })

  await choose(page, 'Abholbereit meist', 'nach 2 Werktagen')
  await choose(page, 'Abholfrist', '14 Tage')
  const note = page.getByLabel(/Hinweis zur Abholung/)
  await expect(note).toHaveAttribute('maxlength', '200')
  const html = '<b>Klingeln</b> <script>alert(1)</script> & Hof'
  await note.fill(html)
  await save(page)
  await saved(page)
  expect(await shopRow(s)).toMatchObject({ pickup_enabled: true, pickup_ready_days: 2, pickup_hold_days: 14, pickup_note: html })

  // Shown as plain text after reloading
  await openShipping(page)
  await expect(page.getByLabel(/Hinweis zur Abholung/)).toHaveValue(html)
  await backToCards(page)
  await expect(shippingCard(page, /Nur Abholung/)).toBeVisible({ timeout: 60_000 })

  // Link to the opening hours section
  await openShipping(page)
  await page.getByRole('link', { name: /Ändern/ }).last().click()
  await expect(page).toHaveURL(/\/mein-laden\/shop\/oeffnungszeiten$/, { timeout: 30_000 })
})

test('Ungespeicherte Änderungen: Rückfrage beim Verlassen', async ({ page }) => {
  const s = await makeSeller('verlassen')
  await signIn(page, s.email)
  await openShipping(page)
  await pickupSwitch(page).click()
  // Leaving asks first (computer: another card; phone: the arrow back to the cards)
  const kontakt = page.getByRole('link', { name: /^Kontakt / })
  const leave = async () => {
    if (isPhone(page)) return backArrow(page).click()
    await page.getByRole('tab', { name: 'Rechtliches' }).click()
    await kontakt.click()
  }
  await leave()
  await expect(page.getByRole('alertdialog', { name: 'Änderungen verwerfen?' })).toBeVisible()
  await page.getByRole('button', { name: 'Weiter bearbeiten' }).click()
  await expect(pickupSwitch(page)).toHaveAttribute('aria-checked', 'true')
  await (isPhone(page) ? backArrow(page) : kontakt).click()
  await page.getByRole('alertdialog').getByRole('button', { name: /verwerfen/i }).click()
  if (isPhone(page)) {
    await expect(page).toHaveURL(/\/mein-laden\/shop$/, { timeout: 30_000 })
    await page.getByRole('tab', { name: 'Rechtliches' }).click()
    await kontakt.click()
  }
  await expect(page).toHaveURL(/\/mein-laden\/shop\/kontakt$/, { timeout: 30_000 })
  expect((await shopRow(s)).pickup_enabled).toBe(false)
})

test('Veröffentlichen mit einer Option; die letzte Option lässt sich nicht abschalten; Änderung gilt sofort öffentlich', async ({ page }) => {
  const s = await makeSeller('pub')
  await signIn(page, s.email)
  await openShipping(page)
  await pickupSwitch(page).click()
  await choose(page, 'Abholbereit meist', 'am selben Tag')
  await save(page)
  await saved(page)

  await page.goto(`${SHOP}${EDITOR}/einstellungen/sichtbarkeit`)
  await main(page).getByRole('button', { name: 'Laden veröffentlichen' }).click({ timeout: 60_000 })
  await expect(page.getByText('Dein Laden ist veröffentlicht.')).toBeVisible({ timeout: 30_000 })
  const slug = (await shopRow(s)).slug as string
  const anon = createClient(URL_, PUB, opts)
  expect((await anon.rpc('public_shop', { p_slug: slug })).data).toMatchObject({ shipping: null, pickup: { ready_days: 0, hold_days: 7, note: null } })

  // The only option cannot be switched off
  await openShipping(page)
  await pickupSwitch(page).click()
  await save(page)
  await expect(page.getByText('Ein veröffentlichter Laden braucht Versand oder Abholung.')).toBeVisible({ timeout: 30_000 })
  expect((await shopRow(s)).pickup_enabled).toBe(true)
  // Also past the interface
  const { error } = await s.client.rpc('shop_save_section', {
    p_section: 'versand',
    p_values: { shipEnabled: false, warensendung: false, readyFrom: null, readyTo: null, extraItemCents: 0, freeFromCents: null, pickupEnabled: false, pickupReadyDays: 0, pickupHoldDays: 7, pickupNote: '' },
    p_before: null,
    p_force: true,
  })
  expect(error?.message).toBe('needs_option')

  // Switching over to shipping works and is public right away
  await pickupSwitch(page).click() // back on
  await shipSwitch(page).click()
  await choose(page, 'Versandfertig von Werktagen', '2')
  await choose(page, 'Versandfertig bis Werktagen', '3')
  await pickupSwitch(page).click() // off: shipping remains
  await save(page)
  await saved(page)
  expect((await anon.rpc('public_shop', { p_slug: slug })).data).toMatchObject({
    shipping: { ready_from: 2, ready_to: 3, extra_item_cents: 0, free_from_cents: null, warensendung: false },
    pickup: null,
  })
})

test('Laden schon vor PROJ-8 veröffentlicht: bleibt online, zeigt „Fehlt noch“, bis eine Option eingerichtet ist', async ({ page }) => {
  const s = await makeSeller('alt', { visibility: 'veroeffentlicht', slug: `qa-p8-alt-${run}`, published_since: new Date().toISOString() })
  await signIn(page, s.email)
  await page.getByRole('tab', { name: 'Services' }).click({ timeout: 60_000 })
  await expect(shippingCard(page, /Fehlt noch/)).toBeVisible({ timeout: 60_000 })
  expect((await shopRow(s)).visibility).toBe('veroeffentlicht')
  await openShipping(page)
  await shipSwitch(page).click()
  await choose(page, 'Versandfertig von Werktagen', '1')
  await choose(page, 'Versandfertig bis Werktagen', '1')
  await expect(page.getByText('Lieferung in 2–3 Werktagen')).toBeVisible()
  await save(page)
  await saved(page)
  await backToCards(page)
  await expect(shippingCard(page, /Nur Versand \(DHL\)/)).toBeVisible({ timeout: 60_000 })
})

test('Gleichzeitig auf zwei Geräten: Hinweis, neuen Stand laden oder trotzdem speichern', async ({ browser }) => {
  const s = await makeSeller('konflikt')
  const a = await (await browser.newContext()).newPage()
  const b = await (await browser.newContext()).newPage()
  await signIn(a, s.email)
  await signIn(b, s.email)
  await openShipping(a)
  await openShipping(b)
  await pickupSwitch(a).click()
  await choose(a, 'Abholbereit meist', 'nach 1 Werktag')
  await save(a)
  await saved(a)
  await shipSwitch(b).click()
  await choose(b, 'Versandfertig von Werktagen', '1')
  await choose(b, 'Versandfertig bis Werktagen', '2')
  await save(b)
  await expect(b.getByText('Dieser Bereich wurde inzwischen geändert, zum Beispiel auf einem anderen Gerät.')).toBeVisible({ timeout: 30_000 })
  await b.getByRole('button', { name: 'Neuen Stand laden' }).click()
  await expect(pickupSwitch(b)).toHaveAttribute('aria-checked', 'true')
  await expect(shipSwitch(b)).toHaveAttribute('aria-checked', 'false')
  expect(await shopRow(s)).toMatchObject({ pickup_enabled: true, ship_enabled: false })
  await a.context().close()
  await b.context().close()
})

test('Gesperrter Zugang: Speichern wird verweigert, die Eingabe bleibt', async ({ page }) => {
  const s = await makeSeller('gesperrt')
  await signIn(page, s.email)
  await openShipping(page)
  await svc.from('shops').update({ access: 'entzogen' }).eq('id', s.shopId)
  await pickupSwitch(page).click()
  await choose(page, 'Abholbereit meist', 'am selben Tag')
  await save(page)
  await expect(page.getByRole('alert').filter({ hasText: 'Dein Zugang ist gesperrt. Bei Fragen schreib uns.' })).toBeVisible({ timeout: 30_000 })
  await expect(pickupSwitch(page)).toHaveAttribute('aria-checked', 'true')
  expect((await shopRow(s)).pickup_enabled).toBe(false)
})

test('Fremde Konten: niemand sonst kann Versand oder Abholung eines Ladens ändern', async () => {
  const owner = await makeSeller('besitz')
  const other = await makeSeller('fremd')
  const values = { shipEnabled: false, warensendung: false, readyFrom: null, readyTo: null, extraItemCents: 0, freeFromCents: null, pickupEnabled: true, pickupReadyDays: 1, pickupHoldDays: 7, pickupNote: 'fremd' }
  // Another seller only ever changes their own shop
  expect((await other.client.rpc('shop_save_section', { p_section: 'versand', p_values: values, p_before: null, p_force: true })).error).toBeNull()
  expect((await shopRow(owner)).pickup_note).toBe('')
  // Direct table writes are not possible
  expect((await other.client.from('shops').update({ pickup_note: 'x' }).eq('id', owner.shopId).select()).data ?? []).toEqual([])
  expect((await owner.client.from('shops').update({ ship_enabled: true }).eq('id', owner.shopId).select()).error).not.toBeNull()
  // Visitors cannot call it, and cannot touch the price list
  const anon = createClient(URL_, PUB, opts)
  expect((await anon.rpc('shop_save_section', { p_section: 'versand', p_values: values, p_before: null, p_force: true })).error).not.toBeNull()
  expect((await anon.rpc('shipping_rates_apply', { p_rates: [] })).error).not.toBeNull()
  expect((await anon.from('shipping_rates').select('code')).data ?? []).toEqual([])
  // Everyone may read the current prices
  const rates = (await anon.rpc('public_shipping_rates')).data as { tiers: unknown[]; age_check_cents: number | null }
  expect(rates.tiers).toHaveLength(7)
  expect(rates.age_check_cents).not.toBeNull()
})

// ---------------------------------------------------------------------------
// Admin-Startseite: Stand der DHL-Preise
// ---------------------------------------------------------------------------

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

test('Admin-Startseite zeigt, wann die DHL-Preise zuletzt aktualisiert wurden', async ({ page, request }) => {
  const res = await request.get(ADMIN + '/anmelden', { maxRedirects: 0 }).catch(() => null)
  test.skip(!res || res.status() !== 200, `Admin-Panel nicht erreichbar unter ${ADMIN}`)
  const email = `qa-p8-admin-${run}@example.com`
  const { data, error } = await svc.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { first_name: 'Ada' }, app_metadata: { roles: ['admin'] } })
  if (error) throw error
  created.push(data.user.id)
  admins.push(data.user.id)
  await page.goto(ADMIN + '/')
  // Typing before the page is interactive can be lost in WebKit: try again until it signs in
  await expect(async () => {
    await page.getByLabel('E-Mail-Adresse').fill(email)
    await page.getByLabel('Passwort', { exact: true }).fill(password)
    await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
    await expect(page).toHaveURL(/\/zwei-faktor-einrichten/, { timeout: 10_000 })
  }).toPass({ timeout: 60_000 })
  const key = page.getByLabel('Schlüssel', { exact: true })
  await expect(async () => {
    await page.getByRole('button', { name: /Schlüssel anzeigen/ }).click({ timeout: 2000 })
    await expect(key).toBeVisible({ timeout: 2000 })
  }).toPass({ timeout: 30_000 })
  await page.getByLabel('6-stelliger Code').fill(totp((await key.textContent())!.replace(/\s/g, '')))
  await expect(page.getByText(/DHL-Preise zuletzt aktualisiert am \d{1,2}\. \S+ \d{4} um \d{2}:\d{2} Uhr\./)).toBeVisible({ timeout: 60_000 })
  await expect(page.getByText('DHL-Preise sind nicht aktuell')).toHaveCount(0)
})
