import crypto from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { addOnlineProduct } from './support/products'
import { readOwnShop } from '../shared/shop-editor/client'

/**
 * PROJ-7 Ladenseite bearbeiten (Web) – regression suite.
 * Runs against the TEST project only, with temporary accounts (admin API, secret key from
 * .env.local, never printed), deleted afterwards together with their files.
 * The shop draft is created the way PROJ-6 leaves it after approval (merchant role + shop row).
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

let svc: SupabaseClient
const created: string[] = []

interface Seller {
  id: string
  email: string
  client: SupabaseClient
  shopId: string
  appId: string
  name: string
}

/** A seller as PROJ-6 leaves them after approval: merchant role, shop draft from the application. */
async function makeSeller(
  key: string,
  o: { name?: string; city?: string; postal?: string; story?: string; photos?: number; roles?: string[]; firstOpen?: boolean } = {},
): Promise<Seller> {
  const email = `qa-p7-${key}-${run}@example.com`
  const { data, error } = await svc.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { first_name: 'Kim' },
    app_metadata: { roles: o.roles ?? ['merchant'] },
  })
  if (error) throw error
  const id = data.user.id
  created.push(id)
  const name = o.name ?? `Töpferei ${key} ${run}`
  const { data: app, error: appError } = await svc
    .from('seller_applications')
    .insert({ user_id: id, status: 'entwurf', business_name: name, phone: '+49451123456' })
    .select('id')
    .single()
  if (appError) throw appError
  await svc.from('seller_applications').update({ status: 'freigegeben', decided_at: new Date().toISOString() }).eq('id', app.id)
  const photos: string[] = []
  for (let i = 0; i < (o.photos ?? 1); i++) {
    const path = `${id}/${crypto.randomUUID()}-foto.png`
    const up = await svc.storage.from('trade-documents').upload(path, await png(['#2a9eab', '#e0a040', '#6a6a6a'][i % 3]), { contentType: 'image/png' })
    if (up.error) throw up.error
    photos.push(path)
  }
  const { data: shop, error: shopError } = await svc
    .from('shops')
    .insert({
      owner_id: id,
      application_id: app.id,
      name,
      street: 'Hauptstraße',
      house_number: '5',
      postal_code: o.postal ?? '23552',
      city: o.city ?? 'Lübeck',
      phone: '+49451123456',
      main_craft: 'keramik',
      highlights: ['familienbetrieb'],
      opening_hours: HOURS,
      opening_hours_note: 'Termine nach Vereinbarung',
      story: o.story ?? STORY,
      website: 'https://example.com',
      instagram: 'toepferei_qa',
      photo_paths: photos,
      // PROJ-8: publishing needs shipping or pickup
      pickup_enabled: true,
      pickup_ready_days: 1,
    })
    .select('id')
    .single()
  if (shopError) throw shopError
  // PROJ-10: publishing needs a product online
  await addOnlineProduct(svc, shop.id)
  // PROJ-9: publishing needs payouts that Stripe accepts (no real Stripe account behind it)
  const { error: payoutError } = await svc
    .from('shop_payouts')
    .insert({ shop_id: shop.id, stripe_account_id: `acct_qa${run}${shop.id.slice(0, 8)}`, charges_enabled: true, payouts_enabled: true, details_submitted: true })
  if (payoutError) throw payoutError
  const client = createClient(URL_, PUB, opts)
  const { error: signInError } = await client.auth.signInWithPassword({ email, password })
  if (signInError) throw signInError
  // First open of the editor (copies the application photos), unless the test does it itself
  if (!o.firstOpen) await readOwnShop(client, () => crypto.randomUUID())
  return { id, email, client, shopId: shop.id, appId: app.id, name }
}

/** 240×160 PNG in one colour (made in Node, no extra package). */
async function png(color: string): Promise<Buffer> {
  const zlib = await import('node:zlib')
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
  const w = 240
  const h = 160
  const row = Buffer.alloc(1 + w * 3)
  for (let x = 0; x < w; x++) row.set([r, g, b], 1 + x * 3)
  const raw = Buffer.concat(Array.from({ length: h }, () => row))
  const crc = (buf: Buffer) => {
    let c = ~0
    for (const byte of buf) {
      c ^= byte
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1))
    }
    return ~c >>> 0
  }
  const chunk = (type: string, body: Buffer) => {
    const len = Buffer.alloc(4)
    len.writeUInt32BE(body.length)
    const tb = Buffer.concat([Buffer.from(type), body])
    const c = Buffer.alloc(4)
    c.writeUInt32BE(crc(tb))
    return Buffer.concat([len, tb, c])
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0)
  ihdr.writeUInt32BE(h, 4)
  ihdr.set([8, 2, 0, 0, 0], 8)
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}

const shopRow = async (s: Seller) => (await svc.from('shops').select('*').eq('id', s.shopId).single()).data!
const images = async (s: Seller) =>
  ((await svc.from('shop_images').select('id, kind, position, is_cover, storage_path').eq('shop_id', s.shopId).order('position')).data ?? []) as {
    id: string
    kind: string
    position: number
    is_cover: boolean
    storage_path: string
  }[]
const events = async (s: Seller) =>
  ((await svc.from('seller_review_events').select('kind, text').eq('application_id', s.appId).order('at')).data ?? []) as { kind: string; text: string | null }[]
const anon = () => createClient(URL_, PUB, opts)
const publicShop = async (slug: string) => (await anon().rpc('public_shop', { p_slug: slug })).data as Record<string, unknown> | null
const imageStatus = async (page: Page, id: string) => (await page.request.get(`${SHOP}/laden-bilder/${id}`)).status()

/** Signs in on the website (retries: typing before the page is interactive can be lost in WebKit). */
/** PROJ-7 redesign: "Shop bearbeiten" lives in the seller area (PROJ-52). */
const EDITOR = '/mein-laden/shop'
const sectionPath = (section: string) => (section === 'sichtbarkeit' ? `${EDITOR}/einstellungen/sichtbarkeit` : `${EDITOR}/${section}`)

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

/** Opens a section and waits until the form can be used (hydrated). */
async function openSection(page: Page, section: string, heading: string) {
  await page.goto(`${SHOP}${sectionPath(section)}`)
  await expect(page.getByRole('heading', { name: heading, level: 1 })).toBeVisible({ timeout: 60_000 })
  // The map keeps loading tiles, so "networkidle" never comes; wait until the page is interactive.
  await page.waitForLoadState('load')
  await page.waitForTimeout(500)
}

async function save(page: Page) {
  await page.getByRole('button', { name: 'Speichern' }).click()
}

const main = (page: Page) => page.getByRole('main')

/** Phone (since PROJ-52): an open section fills the screen; the arrow leads back to the cards. */
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 1440) < 1024
const backArrow = (page: Page) => page.getByRole('link', { name: 'Zurück zu Shop bearbeiten' })
/** Shows the card list: on the phone via the arrow, on the computer it is always there. */
async function backToCards(page: Page) {
  if (isPhone(page)) await backArrow(page).click()
}


test.beforeAll(async () => {
  test.skip(!IS_TEST || !SECRET, 'nur gegen die Testumgebung')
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

// ---------------------------------------------------------------------------
// Zugang und Einstieg
// ---------------------------------------------------------------------------

test('Einstieg: „Laden“ in der oberen Leiste öffnet „Shop bearbeiten“ mit allen Angaben aus dem Antrag', async ({ page }) => {
  const s = await makeSeller('einstieg', { firstOpen: true })
  await signIn(page, s.email, '/mein-laden')
  await page.getByRole('navigation', { name: 'Verkaufs-Bereich' }).first().getByRole('link', { name: 'Laden', exact: true }).click()
  await expect(page).toHaveURL(/\/mein-laden\/shop/, { timeout: 60_000 })
  await expect(page.getByRole('heading', { name: 'Shop bearbeiten' })).toBeVisible({ timeout: 60_000 })
  for (const tab of ['Dein Shop', 'Services', 'Rechtliches']) await expect(page.getByRole('tab', { name: tab })).toBeVisible()
  // Cards of "Dein Shop" with the details from the application
  await expect(page.getByRole('link', { name: new RegExp(`^Ladenname ${s.name}`) })).toBeVisible()
  await expect(page.getByRole('link', { name: /^Ort (Map )?Hauptstraße 5, 23552 Lübeck/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /^Geschichte Wir drehen jede Tasse/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /^Öffnungszeiten Mo–Fr 10–18 Uhr/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /^Über dich .*Porträt hinzufügen$/ })).toBeVisible()
  await page.getByRole('tab', { name: 'Rechtliches' }).click()
  await expect(page.getByRole('link', { name: /^Kontakt Eingetragen, aber nicht sichtbar/ })).toBeVisible()
  // Application phone as suggestion for the public number; photo copied into the shop's own storage
  expect((await shopRow(s)).public_phone).toBe('+49451123456')
  expect((await images(s)).map((i) => i.kind)).toEqual(['galerie'])
  // Website and Instagram never appear in the editor
  await expect(page.getByText('example.com')).toHaveCount(0)
  await expect(page.getByText('toepferei_qa')).toHaveCount(0)
})

test('Abweisung: ohne Anmeldung zur Anmeldung, ohne Händler-Rolle zur Startseite', async ({ page }) => {
  await page.goto(`${SHOP}${EDITOR}`)
  await expect(page).toHaveURL(/\/anmelden\?weiter=(%2F|\/)mein-laden/, { timeout: 60_000 })
  const { data } = await svc.auth.admin.createUser({ email: `qa-p7-kunde-${run}@example.com`, password, email_confirm: true, user_metadata: { first_name: 'Kim' } })
  created.push(data.user!.id)
  await signIn(page, `qa-p7-kunde-${run}@example.com`, `${EDITOR}/name`)
  // PROJ-52: without the role (and without a withdrawn shop) the seller area leads to the start page
  await expect.poll(() => new URL(page.url()).pathname, { timeout: 60_000 }).toBe('/')
})

test('Gesperrter Zugang: Hinweis statt Editor, Speichern wird abgelehnt, sofort', async ({ browser }) => {
  const s = await makeSeller('gesperrt')
  const page = await (await browser.newContext()).newPage()
  await signIn(page, s.email)
  await openSection(page, 'name', 'Wie heißt dein Laden?')
  await page.getByLabel('Ladenname').fill('Neuer Name trotz Sperre')
  await svc.from('shops').update({ access: 'entzogen' }).eq('id', s.shopId)
  // Still signed in, form open: saving is refused and the input stays. If the page already
  // re-rendered (layout reads the lock on every server render), the locked view shows instead.
  const lockedText = page.getByText('Dein Zugang ist gesperrt. Bei Fragen schreib uns.').first()
  await page.getByRole('button', { name: 'Speichern' }).click({ timeout: 5_000 }).catch(() => undefined)
  await expect(lockedText).toBeVisible({ timeout: 30_000 })
  if (await page.getByLabel('Ladenname').count()) await expect(page.getByLabel('Ladenname')).toHaveValue('Neuer Name trotz Sperre')
  expect((await shopRow(s)).name).toBe(s.name)
  // Opening again shows the locked view
  await page.goto(`${SHOP}${EDITOR}`)
  await expect(page.getByText('Dein Zugang ist gesperrt. Bei Fragen schreib uns.')).toBeVisible({ timeout: 60_000 })
  await expect(page.getByRole('link', { name: 'Zu Heute', exact: true })).toBeVisible()
  // Also past the interface
  const { error } = await s.client.rpc('shop_save_section', { p_section: 'name', p_values: { name: 'API' }, p_before: { name: s.name } })
  expect(error?.message).toBe('gesperrt')
  await page.context().close()
})

test('Fremder Laden: andere Verkäufer:in oder Kund:in kann nichts ändern, auch an der Oberfläche vorbei', async () => {
  const owner = await makeSeller('besitzerin')
  const other = await makeSeller('fremde')
  const ownerImage = (await owner.client.rpc('shop_editor_state')).data.images[0]
  // The shop functions only ever act on the caller's own shop: no parameter names a shop
  await other.client.rpc('shop_save_section', { p_section: 'name', p_values: { name: 'Gekapert' }, p_before: { name: other.name } })
  expect((await shopRow(owner)).name).toBe(owner.name)
  // Foreign picture ids are "not found"
  expect((await other.client.rpc('shop_set_cover', { p_id: ownerImage.id })).error?.message).toBe('not_found')
  expect((await other.client.rpc('shop_remove_image', { p_id: ownerImage.id })).error?.message).toBe('not_found')
  // Storage: no upload into, no reading from, no deleting in the other folder
  const foreign = `${owner.id}/${crypto.randomUUID()}.png`
  expect((await other.client.storage.from('shop-media').upload(foreign, await png('#000000'), { contentType: 'image/png' })).error).not.toBeNull()
  expect((await other.client.storage.from('shop-media').createSignedUrl(ownerImage.storage_path, 60)).error).not.toBeNull()
  await other.client.storage.from('shop-media').remove([ownerImage.storage_path])
  expect((await images(owner)).length).toBe(1)
  // Registering a file of another account is refused
  expect((await other.client.rpc('shop_add_image', { p_kind: 'galerie', p_path: ownerImage.storage_path })).error?.message).toBe('invalid_file')
  // No direct table writes
  expect((await other.client.from('shops').update({ name: 'Direkt' }).eq('id', owner.shopId).select()).data ?? []).toEqual([])
  expect((await owner.client.from('shops').update({ visibility: 'veroeffentlicht' }).eq('id', owner.shopId).select()).error).not.toBeNull()
  // Visitors without an account
  expect((await anon().rpc('shop_editor_state')).error).not.toBeNull()
  expect((await anon().rpc('shop_publish')).error).not.toBeNull()
})

// ---------------------------------------------------------------------------
// Übersicht
// ---------------------------------------------------------------------------

test('Übersicht: „Fehlt noch“ an den Karten, Liste „Erforderlich zum Veröffentlichen“ führt in den Bereich', async ({ page }) => {
  const s = await makeSeller('fehlt', { story: 'Zu kurz.', photos: 0 })
  await signIn(page, s.email)
  await expect(page.getByRole('heading', { name: 'Shop bearbeiten' })).toBeVisible({ timeout: 60_000 })
  await expect(page.getByRole('link', { name: /^Fotos Mindestens 1 Foto fehlt/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /^Geschichte Noch \d+ Zeichen/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /^Logo Hinzufügen/ })).toBeVisible()
  // Not ready: the top card opens the list of open steps instead of publishing
  await page.getByRole('button', { name: /^Laden fertigstellen, \d+ Schritte offen/ }).click()
  const panel = page.getByRole('dialog', { name: 'Erforderlich zum Veröffentlichen' })
  await expect(panel).toBeVisible()
  await panel.getByRole('link', { name: /^Fotos/ }).click()
  await expect(page).toHaveURL(/\/mein-laden\/shop\/fotos$/, { timeout: 30_000 })
  await expect(page.getByRole('heading', { name: 'Fotos von Laden und Werkstatt', level: 1 })).toBeVisible()
  // The publish button on "Sichtbarkeit" stays off
  await openSection(page, 'sichtbarkeit', 'Sichtbarkeit')
  await expect(page.getByRole('main').getByRole('button', { name: 'Laden veröffentlichen' })).toBeDisabled()
})

// ---------------------------------------------------------------------------
// Bereiche bearbeiten
// ---------------------------------------------------------------------------

test('Ladenname: 2–80 Zeichen, Rückfrage beim Verlassen, Protokoll und Admin-Hinweis', async ({ page }) => {
  const s = await makeSeller('name')
  await signIn(page, s.email)
  await openSection(page, 'name', 'Wie heißt dein Laden?')
  await page.getByLabel('Ladenname').fill('A')
  await save(page)
  await expect(page.getByText('Der Name braucht mindestens 2 Zeichen.')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByLabel('Ladenname')).toHaveAttribute('maxlength', '80')
  await page.getByLabel('Ladenname').fill(`Neue Töpferei ${run}`)
  // Unsaved: leaving asks first (computer: another card; phone: the arrow back to the cards)
  await (isPhone(page) ? backArrow(page) : page.getByRole('link', { name: /^Geschichte / })).click()
  await expect(page.getByRole('alertdialog', { name: 'Änderungen verwerfen?' })).toBeVisible()
  await page.getByRole('button', { name: 'Weiter bearbeiten' }).click()
  await save(page)
  await expect(page.getByText('Gespeichert', { exact: true })).toBeVisible({ timeout: 30_000 })
  // The card shows the new name
  await backToCards(page)
  await expect(page.getByRole('link', { name: new RegExp(`^Ladenname Neue Töpferei ${run}`) })).toBeVisible({ timeout: 30_000 })
  const row = await shopRow(s)
  expect(row.name).toBe(`Neue Töpferei ${run}`)
  expect(row.name_address_changed_at).not.toBeNull()
  const log = (await events(s)).find((e) => e.kind === 'laden_name_geaendert')
  expect(log?.text).toContain(s.name)
  expect(log?.text).toContain(`Neue Töpferei ${run}`)
})

test('Adresse (Bereich „Ort“): Pflichtfelder, PLZ mit 5 Ziffern, Region aus der PLZ, außerhalb trotzdem speicherbar', async ({ page }) => {
  const s = await makeSeller('adresse')
  await signIn(page, s.email)
  await openSection(page, 'adresse', 'Ort')
  const openAddress = async () => {
    await page.getByRole('main').getByRole('button', { name: /^Adresse/ }).click()
    const panel = page.getByRole('dialog', { name: 'Adresse' })
    await expect(panel).toBeVisible()
    return panel
  }
  let panel = await openAddress()
  await panel.getByLabel('Straße', { exact: true }).fill('')
  await panel.getByLabel('PLZ', { exact: true }).fill('123')
  await panel.getByRole('button', { name: 'Speichern' }).click()
  await expect(panel.getByText('Bitte gib die Straße ein.')).toBeVisible({ timeout: 30_000 })
  await expect(panel.getByText('Bitte gib eine 5-stellige Postleitzahl ein.')).toBeVisible()
  await panel.getByLabel('Straße', { exact: true }).fill('Markt')
  await panel.getByLabel('PLZ', { exact: true }).fill('23701')
  await panel.getByLabel('Ort', { exact: true }).fill('Eutin')
  await panel.getByRole('button', { name: 'Speichern' }).click()
  // "Speichern" closes the panel; the row shows the new address once saved
  await expect(page.getByRole('main').getByRole('button', { name: /^Adresse Markt 5, 23701 Eutin/ })).toBeVisible({ timeout: 30_000 })
  panel = await openAddress()
  await expect(panel.getByText('Region: Ostholstein', { exact: false })).toBeVisible()
  await panel.getByLabel('PLZ', { exact: true }).fill('80331')
  await panel.getByLabel('Ort', { exact: true }).fill('München')
  await panel.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByRole('main').getByRole('button', { name: /^Adresse Markt 5, 80331 München/ })).toBeVisible({ timeout: 30_000 })
  panel = await openAddress()
  await expect(panel.getByText('Außerhalb der Startregion', { exact: true })).toBeVisible()
  expect((await events(s)).filter((e) => e.kind === 'laden_adresse_geaendert').length).toBe(2)
})

test('Geschichte: 150–3000 Zeichen mit Zähler; HTML und Adressen bleiben reiner Text', async ({ page }) => {
  const s = await makeSeller('geschichte')
  let dialog = false
  page.on('dialog', async (d) => {
    dialog = true
    await d.dismiss()
  })
  await signIn(page, s.email)
  await openSection(page, 'geschichte', 'Erzähl deine Geschichte')
  const box = page.getByLabel('Deine Geschichte')
  await expect(box).toHaveAttribute('maxlength', '3000')
  await box.fill('Zu kurz')
  await expect(page.getByText('Noch 143 Zeichen')).toBeVisible()
  await save(page)
  await expect(page.getByText(/mindestens 150 Zeichen/).first()).toBeVisible({ timeout: 30_000 })
  const text = `<script>alert(1)</script><img src=x onerror=alert(2)> Besuch www.example-shop.de. ${STORY}`
  await box.fill(text)
  await save(page)
  await expect(page.getByText('Gespeichert', { exact: true })).toBeVisible({ timeout: 30_000 })
  expect((await shopRow(s)).story).toBe(text.trim())
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Erzähl deine Geschichte', level: 1 })).toBeVisible({ timeout: 60_000 })
  await backToCards(page)
  const cards = page.getByRole('complementary', { name: 'Bereiche deines Ladens' })
  await expect(cards.getByRole('link', { name: /^Geschichte <script>alert\(1\)<\/script>/ })).toBeVisible({ timeout: 60_000 })
  await expect(cards.locator('a[href^="http"]')).toHaveCount(0)
  expect(dialog).toBe(false)
})

/** "+" next to the heading (or the empty state) opens the upload window; files go up with "Hochladen". */
async function addPhotos(page: Page, files: { name: string; mimeType: string; buffer: Buffer }[]) {
  await page.getByRole('main').getByRole('button', { name: 'Fotos hinzufügen' }).first().click()
  const dialog = page.getByRole('dialog', { name: 'Fotos hinzufügen' })
  await dialog.locator('input[type=file][multiple]').setInputFiles(files)
  await dialog.getByRole('button', { name: 'Hochladen' }).click()
  await expect(dialog).toHaveCount(0)
}

test('Fotos: hinzufügen, Titelfoto, Reihenfolge per Menü und Tastatur, Entfernen mit Nachrücken', async ({ page }) => {
  // Many uploads and waits for the cover: more than the default 30 s on a busy machine
  test.setTimeout(120_000)
  const s = await makeSeller('fotos')
  await signIn(page, s.email)
  await openSection(page, 'fotos', 'Fotos von Laden und Werkstatt')
  await expect(page.getByText('1 von 10 Fotos')).toBeVisible()
  await addPhotos(page, [
    { name: 'a.png', mimeType: 'image/png', buffer: await png('#e0a040') },
    { name: 'b.png', mimeType: 'image/png', buffer: await png('#6a6a6a') },
  ])
  await expect(page.getByText('3 von 10 Fotos')).toBeVisible({ timeout: 60_000 })
  // Wrong type is refused (nothing is stored)
  await addPhotos(page, [{ name: 'x.gif', mimeType: 'image/gif', buffer: Buffer.from('GIF89a') }])
  await expect(page.getByText('Bitte lade ein Foto als JPG, PNG, WebP oder HEIC hoch.')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('button', { name: 'x.gif verwerfen' }).click()
  // First photo is the cover by default
  let list = await images(s)
  expect(list.map((i) => i.is_cover)).toEqual([true, false, false])
  const third = list[2].id
  // "Als Titelfoto (nach vorn)": the third photo moves to the front and becomes the cover
  await page.getByRole('button', { name: 'Aktionen für Foto 3 von 3' }).click()
  await page.getByRole('menuitem', { name: 'Als Titelfoto (nach vorn)' }).click()
  await expect.poll(async () => (await images(s))[0]?.id, { timeout: 30_000 }).toBe(third)
  await expect(page.getByRole('button', { name: 'Foto 1 von 3, Titelfoto', exact: true })).toBeVisible()
  // "Nach hinten": the cover moves to place 2, the next photo becomes the cover
  await page.getByRole('button', { name: 'Aktionen für Foto 1 von 3, Titelfoto' }).click()
  await page.getByRole('menuitem', { name: 'Nach hinten' }).click()
  await expect.poll(async () => (await images(s))[1]?.id, { timeout: 30_000 }).toBe(third)
  // Keyboard: pick up photo 2, move it left, drop it – it is the cover again.
  // First the cover follows place 1 (second step), so the tiles no longer change under the keys.
  await expect.poll(async () => (await images(s)).map((i) => i.is_cover), { timeout: 30_000 }).toEqual([true, false, false])
  await expect(page.getByRole('button', { name: 'Foto 2 von 3', exact: true })).toBeVisible()
  await page.waitForTimeout(500)
  const tile = page.getByRole('button', { name: 'Foto 2 von 3', exact: true })
  await tile.focus()
  await page.keyboard.press('Space')
  await page.waitForTimeout(300)
  await page.keyboard.press('ArrowLeft')
  await page.waitForTimeout(300)
  await page.keyboard.press('Space')
  await expect.poll(async () => (await images(s))[0]?.id, { timeout: 30_000 }).toBe(third)
  // The cover follows the first place in a second step (image-sections.tsx)
  await expect.poll(async () => (await images(s))[0]?.is_cover, { timeout: 30_000 }).toBe(true)
  // Remove the cover: the next photo becomes the cover
  await page.getByRole('button', { name: 'Aktionen für Foto 1 von 3, Titelfoto' }).click()
  await page.getByRole('menuitem', { name: 'Entfernen' }).click()
  await expect(page.getByText('2 von 10 Fotos')).toBeVisible({ timeout: 30_000 })
  await expect.poll(async () => (await images(s))[0]?.is_cover, { timeout: 30_000 }).toBe(true)
  list = await images(s)
  expect(list.map((i) => i.id)).not.toContain(third)
  expect(list.map((i) => i.position)).toEqual([0, 1])
  // The removed file is gone from storage
  const { data: files } = await svc.storage.from('shop-media').list(s.id)
  expect(files?.length).toBe(2)
})

/** Portrait or logo: "Hinzufügen"/"Ändern" opens the upload window for one picture. */
async function uploadSingle(page: Page, what: 'Porträt' | 'Logo', file: { name: string; mimeType: string; buffer: Buffer }) {
  await page.getByRole('main').getByRole('button', { name: /^(Hinzufügen|Ändern)$/ }).click()
  const dialog = page.getByRole('dialog', { name: new RegExp(`^${what} (hinzufügen|ändern)$`) })
  await dialog.locator('input[type=file]:not([capture])').setInputFiles(file)
  await dialog.getByRole('button', { name: 'Hochladen' }).click()
  await expect(dialog).toHaveCount(0)
}

test('Über dich und Logo: je ein Bild, Logo nur JPG/PNG/WebP bis 5 MB, Vorschau rund und quadratisch', async ({ page }) => {
  const s = await makeSeller('logo')
  await signIn(page, s.email)
  await openSection(page, 'portraet', 'Über dich')
  await expect(page.getByText('Zeig dich gern bei der Arbeit, so lernen Kund:innen dich kennen.')).toBeVisible()
  await uploadSingle(page, 'Porträt', { name: 'ich.png', mimeType: 'image/png', buffer: await png('#2a9eab') })
  await expect(page.getByRole('img', { name: 'Dein Porträt' })).toBeVisible({ timeout: 60_000 })
  await openSection(page, 'logo', 'Logo')
  await expect(page.getByText('Noch kein Logo. Das ist freiwillig.')).toBeVisible()
  await uploadSingle(page, 'Logo', { name: 'logo.heic', mimeType: 'image/heic', buffer: Buffer.from('x') })
  await expect(page.getByText('Bitte lade dein Logo als JPG, PNG oder WebP hoch.')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('button', { name: 'logo.heic verwerfen' }).click()
  await uploadSingle(page, 'Logo', { name: 'big.png', mimeType: 'image/png', buffer: Buffer.alloc(5 * 1024 * 1024 + 1) })
  await expect(page.getByText('Das Logo ist größer als 5 MB. Bitte wähle ein kleineres.')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('button', { name: 'big.png verwerfen' }).click()
  await uploadSingle(page, 'Logo', { name: 'logo.png', mimeType: 'image/png', buffer: await png('#222222') })
  await expect(page.getByRole('img', { name: 'Dein Logo, rund' })).toBeVisible({ timeout: 60_000 })
  await expect(page.getByRole('img', { name: 'Dein Logo, quadratisch' })).toBeVisible()
  // A second logo replaces the first
  const first = (await images(s)).find((i) => i.kind === 'logo')!
  await uploadSingle(page, 'Logo', { name: 'logo2.png', mimeType: 'image/png', buffer: await png('#e0a040') })
  await expect.poll(async () => (await images(s)).find((i) => i.kind === 'logo')?.id, { timeout: 60_000 }).not.toBe(first.id)
  expect((await images(s)).filter((i) => i.kind === 'logo').length).toBe(1)
  await expect(page.getByRole('img', { name: 'Dein Logo, rund' })).toBeVisible({ timeout: 60_000 })
  await page.getByRole('button', { name: 'Logo entfernen' }).click()
  await expect(page.getByText('Noch kein Logo. Das ist freiwillig.')).toBeVisible({ timeout: 30_000 })
})

test('Gewerk: Haupt-Gewerk plus höchstens zwei; „Sonstiges“ braucht einen Text', async ({ page }) => {
  const s = await makeSeller('gewerk')
  await signIn(page, s.email)
  await openSection(page, 'gewerk', 'Was stellst du her?')
  await page.getByRole('main').getByRole('button', { name: 'Bearbeiten' }).click()
  const panel = page.getByRole('dialog', { name: 'Was stellst du her?' })
  await expect(panel).toBeVisible()
  const off = panel.getByRole('listitem').getByRole('button', { pressed: false })
  await off.nth(0).click()
  await off.nth(0).click()
  await expect(panel.getByRole('button', { pressed: true })).toHaveCount(3)
  await off.nth(0).click()
  await expect(panel.getByText('Du kannst höchstens 2 weitere Gewerke wählen.')).toBeVisible()
  // Replace one extra craft with "Sonstiges Handwerk"
  await panel.getByRole('button', { pressed: true }).nth(1).click()
  await panel.getByRole('button', { name: /Sonstiges Handwerk/ }).click()
  await panel.getByRole('button', { name: 'Fertig' }).click()
  await expect(panel.getByText('Bitte beschreibe kurz dein Handwerk.')).toBeVisible({ timeout: 30_000 })
  await expect(panel.getByLabel(/Welches Handwerk/)).toHaveAttribute('maxlength', '80')
  await panel.getByLabel(/Welches Handwerk/).fill('Korbflechterei')
  await panel.getByRole('button', { name: 'Fertig' }).click()
  await expect(panel).toHaveCount(0, { timeout: 30_000 })
  await expect(page.getByRole('main').getByText('Korbflechterei')).toBeVisible()
  const row = await shopRow(s)
  expect(row.main_craft).toBe('keramik')
  expect(row.extra_crafts).toHaveLength(2)
  expect(row.extra_crafts).toContain('sonstiges')
  expect(row.other_craft).toBe('Korbflechterei')
})

test('Highlights: Auswahl aus der Liste des Antrags wird gespeichert', async ({ page }) => {
  const s = await makeSeller('highlights')
  await signIn(page, s.email)
  await openSection(page, 'highlights', 'Was macht deinen Laden besonders?')
  await page.getByRole('main').getByRole('button', { name: 'Highlights hinzufügen' }).first().click()
  const panel = page.getByRole('dialog', { name: 'Highlights hinzufügen' })
  await panel.getByRole('listitem').getByRole('button', { pressed: false }).first().click()
  await expect(panel.getByText('2 ausgewählt')).toBeVisible()
  await panel.getByRole('button', { name: 'Fertig' }).click()
  await expect(panel).toHaveCount(0, { timeout: 30_000 })
  expect((await shopRow(s)).highlights.length).toBe(2)
})

test('Öffnungszeiten: Ende vor Beginn abgelehnt, für alle Werktage übernehmen, Hinweis bis 200 Zeichen', async ({ page }) => {
  const s = await makeSeller('zeiten')
  await signIn(page, s.email)
  await openSection(page, 'oeffnungszeiten', 'Öffnungszeiten')
  await page.getByLabel('Montag 1. Zeitspanne von').fill('19:00')
  await save(page)
  await expect(page.getByText('Das Ende muss nach dem Beginn liegen.')).toBeVisible({ timeout: 30_000 })
  await page.getByLabel('Montag 1. Zeitspanne von').fill('09:00')
  await page.getByLabel('Montag 1. Zeitspanne bis').fill('13:00')
  await page.getByRole('button', { name: 'Montag: zweite Zeitspanne hinzufügen (z. B. nach der Mittagspause)' }).click()
  await page.getByRole('button', { name: 'Zeiten von Montag für alle Werktage übernehmen' }).click()
  await expect(page.getByLabel('Hinweis (optional)')).toHaveAttribute('maxlength', '200')
  await save(page)
  await expect(page.getByText('Gespeichert', { exact: true })).toBeVisible({ timeout: 30_000 })
  const hours = (await shopRow(s)).opening_hours
  expect(hours.sa).toEqual({ open: true, ranges: [{ from: '09:00', to: '13:00' }, { from: '14:00', to: '18:00' }] })
})

test('Kontakt: Nummer und E-Mail werden geprüft und sind nur mit Schalter öffentlich', async ({ page }) => {
  const s = await makeSeller('kontakt')
  await signIn(page, s.email)
  await openSection(page, 'kontakt', 'Kontakt für Kund:innen')
  await expect(page.getByLabel('Telefonnummer')).toHaveValue('0451 123456')
  await expect(page.getByRole('switch', { name: /Telefon|Auf der Ladenseite zeigen/ }).first()).not.toBeChecked()
  await page.getByLabel('Telefonnummer').fill('12')
  await page.getByLabel('E-Mail-Adresse').fill('keine-mail')
  await save(page)
  await expect(page.getByText('Bitte gib eine gültige deutsche Telefonnummer ein, z. B. 0451 123456.')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByText('Bitte gib eine gültige E-Mail-Adresse ein, z. B. laden@beispiel.de.')).toBeVisible()
  await page.getByLabel('Telefonnummer').fill('04521 7788')
  await page.getByLabel('E-Mail-Adresse').fill('Laden@Example.com')
  await page.getByRole('switch').first().click()
  await save(page)
  await expect(page.getByText('Gespeichert', { exact: true })).toBeVisible({ timeout: 30_000 })
  const row = await shopRow(s)
  expect(row.public_phone).toBe('+4945217788')
  expect(row.public_email).toBe('laden@example.com')
  expect([row.show_phone, row.show_email]).toEqual([true, false])
  // Public view: phone only (switch on), never the application phone, website or Instagram
  await svc.from('shops').update({ visibility: 'veroeffentlicht', slug: `qa-kontakt-${run}`, published_since: new Date().toISOString() }).eq('id', s.shopId)
  const pub = await publicShop(`qa-kontakt-${run}`)
  const json = JSON.stringify(pub)
  expect(json).toContain('+4945217788')
  expect(json).not.toContain('laden@example.com')
  expect(json).not.toContain('+49451123456')
  expect(json).not.toContain('example.com"')
  expect(json).not.toContain('toepferei_qa')
})

test('Gleichzeitig auf zwei Geräten: Hinweis, neuen Stand laden oder trotzdem speichern', async ({ browser }) => {
  const s = await makeSeller('konflikt')
  const a = await (await browser.newContext()).newPage()
  const b = await (await browser.newContext()).newPage()
  await signIn(a, s.email)
  await signIn(b, s.email)
  await openSection(a, 'name', 'Wie heißt dein Laden?')
  await openSection(b, 'name', 'Wie heißt dein Laden?')
  await a.getByLabel('Ladenname').fill('Stand von Gerät A')
  await save(a)
  await expect(a.getByText('Gespeichert', { exact: true })).toBeVisible({ timeout: 30_000 })
  await b.getByLabel('Ladenname').fill('Stand von Gerät B')
  await save(b)
  await expect(b.getByText('Dieser Bereich wurde inzwischen geändert, zum Beispiel auf einem anderen Gerät.')).toBeVisible({ timeout: 30_000 })
  await b.getByRole('button', { name: 'Trotzdem speichern' }).click()
  await expect(b.getByText('Gespeichert', { exact: true })).toBeVisible({ timeout: 30_000 })
  expect((await shopRow(s)).name).toBe('Stand von Gerät B')
  await a.getByLabel('Ladenname').fill('Wieder A')
  await save(a)
  await a.getByRole('button', { name: 'Neuen Stand laden' }).click()
  await expect(a.getByLabel('Ladenname')).toHaveValue('Stand von Gerät B')
  await a.context().close()
  await b.context().close()
})

// ---------------------------------------------------------------------------
// Sonderzeiten
// ---------------------------------------------------------------------------

const berlinDay = (plus: number) => {
  const d = new Date(Date.now() + plus * 86_400_000)
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(d)
}

test('Sonderzeiten: Einzeltag, Urlaub, Überschneidung, Vergangenes, höchstens 30', async ({ page }) => {
  const s = await makeSeller('sonder')
  // Past entry: never listed
  await svc.from('shop_special_days').insert({ shop_id: s.shopId, kind: 'tag', date_from: berlinDay(-3), date_to: berlinDay(-3), closed: true, ranges: [], note: 'Alt' })
  await signIn(page, s.email)
  await openSection(page, 'sonderzeiten', 'Sonderzeiten')
  await expect(page.getByText('Keine Sonderzeiten geplant')).toBeVisible()
  // Single day with different hours
  await page.getByRole('button', { name: 'Einzeltag hinzufügen' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Datum').fill(berlinDay(2))
  await dialog.getByText('Andere Öffnungszeiten').click()
  await dialog.getByLabel('Hinweis (optional)').fill('Verkaufsoffener Sonntag')
  await expect(dialog.getByLabel('Hinweis (optional)')).toHaveAttribute('maxlength', '80')
  await dialog.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByText(/10–18 Uhr · Verkaufsoffener Sonntag/)).toBeVisible({ timeout: 30_000 })
  // Holiday: "Bis" before "Von" is refused; overlapping is refused and names the entry
  await page.getByRole('button', { name: 'Urlaub hinzufügen' }).click()
  await dialog.getByLabel('Von').fill(berlinDay(5))
  await dialog.getByLabel('Bis').fill(berlinDay(4))
  await dialog.getByRole('button', { name: 'Speichern' }).click()
  await expect(dialog.getByText('Das Bis-Datum darf nicht vor dem Von-Datum liegen.')).toBeVisible()
  await dialog.getByLabel('Von').fill(berlinDay(1))
  await dialog.getByLabel('Bis').fill(berlinDay(4))
  await dialog.getByRole('button', { name: 'Speichern' }).click()
  await expect(dialog.getByText(/überschneidet sich mit dem Eintrag für/)).toBeVisible()
  await dialog.getByLabel('Von').fill(berlinDay(3))
  await dialog.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByText(/^Urlaub: /)).toBeVisible({ timeout: 30_000 })
  // Past start of a new holiday is refused (also past the interface)
  const { error: past } = await s.client.rpc('shop_save_special_day', {
    p_entry: { kind: 'urlaub', from: berlinDay(-1), to: berlinDay(10), closed: true, ranges: [], note: '' },
  })
  expect(past?.message).toBe('special_past')
  // At most 30 upcoming entries
  const rows = Array.from({ length: 28 }, (_, i) => ({ shop_id: s.shopId, kind: 'tag', date_from: berlinDay(20 + i), date_to: berlinDay(20 + i), closed: true, ranges: [], note: '' }))
  expect((await svc.from('shop_special_days').insert(rows)).error).toBeNull()
  await page.reload()
  await expect(page.getByText('30 von 30 kommenden Einträgen')).toBeVisible({ timeout: 60_000 })
  // After reloading, a tap before the page is interactive is lost (WebKit): try until the window opens
  await expect(async () => {
    await page.getByRole('button', { name: 'Einzeltag hinzufügen' }).click()
    await expect(dialog.getByLabel('Datum')).toBeVisible({ timeout: 3_000 })
  }).toPass({ timeout: 30_000 })
  await dialog.getByLabel('Datum').fill(berlinDay(70))
  await dialog.getByRole('button', { name: 'Speichern' }).click()
  await expect(dialog.getByText(/höchstens 30 kommende Sonderzeiten/)).toBeVisible()
  await dialog.getByRole('button', { name: 'Abbrechen' }).click()
  // Delete asks first
  await page.getByRole('button', { name: /löschen$/ }).first().click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Löschen' }).click()
  await expect(page.getByText('29 von 30 kommenden Einträgen')).toBeVisible({ timeout: 30_000 })
})

test('Laufender Urlaub bleibt sichtbar und lässt sich heute beenden', async ({ page }) => {
  const s = await makeSeller('urlaub')
  await svc.from('shop_special_days').insert({ shop_id: s.shopId, kind: 'urlaub', date_from: berlinDay(-2), date_to: berlinDay(5), closed: true, ranges: [], note: 'Betriebsferien' })
  await signIn(page, s.email)
  await openSection(page, 'sonderzeiten', 'Sonderzeiten')
  await expect(page.getByText(/Läuft gerade · Geschlossen · Betriebsferien/)).toBeVisible()
  await page.getByRole('button', { name: /bearbeiten$/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Urlaub heute beenden' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 30_000 })
  const { data } = await svc.from('shop_special_days').select('date_to').eq('shop_id', s.shopId).single()
  expect(data?.date_to).toBe(berlinDay(0))
})

// ---------------------------------------------------------------------------
// Veröffentlichen und offline nehmen
// ---------------------------------------------------------------------------

test('Veröffentlichen: feste Adresse, Bilder erst dann öffentlich, offline nehmen, Protokoll', async ({ page }) => {
  const s = await makeSeller('pub', { name: `Töpferei Größe & Söhne ${run}`, city: 'Eutin', postal: '23701' })
  const imageId = (await images(s))[0].id
  expect(await imageStatus(page, imageId)).toBe(404)
  await signIn(page, s.email)
  await openSection(page, 'sichtbarkeit', 'Sichtbarkeit')
  await main(page).getByRole('button', { name: 'Laden veröffentlichen' }).click()
  await expect(page.getByText('Dein Laden ist veröffentlicht.')).toBeVisible({ timeout: 30_000 })
  const slug = `toepferei-groesse-soehne-${run}`
  await expect(page.getByText(`lokaly.de/laden/${slug}`)).toBeVisible()
  await expect(page.getByText(/Veröffentlicht seit/).first()).toBeVisible()
  expect((await publicShop(slug))?.name).toBe(s.name)
  expect(await imageStatus(page, imageId)).toBe(200)
  expect((await events(s)).map((e) => e.kind)).toContain('laden_veroeffentlicht')
  // Change is public right away; the address stays fixed after a rename
  await openSection(page, 'name', 'Wie heißt dein Laden?')
  await page.getByLabel('Ladenname').fill(`Ganz anders ${run}`)
  await save(page)
  await expect(page.getByText('Gespeichert', { exact: true })).toBeVisible({ timeout: 30_000 })
  expect((await publicShop(slug))?.name).toBe(`Ganz anders ${run}`)
  expect((await shopRow(s)).slug).toBe(slug)
  // Published: a required field cannot be shortened
  await openSection(page, 'geschichte', 'Erzähl deine Geschichte')
  await page.getByLabel('Deine Geschichte').fill('Kurz')
  await save(page)
  await expect(page.getByText(/mindestens 150 Zeichen/).first()).toBeVisible({ timeout: 30_000 })
  // The last photo cannot be removed while published
  await openSection(page, 'fotos', 'Fotos von Laden und Werkstatt')
  await page.getByRole('button', { name: /^Aktionen für Foto 1 von 1/ }).click()
  await page.getByRole('menuitem', { name: 'Entfernen' }).click()
  await expect(page.getByText('Ein veröffentlichter Laden braucht mindestens ein Foto.')).toBeVisible({ timeout: 30_000 })
  // Offline: asks first, then nothing is public, all data stays
  await openSection(page, 'sichtbarkeit', 'Sichtbarkeit')
  await page.getByRole('button', { name: 'Laden offline nehmen' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Offline nehmen' }).click()
  await expect(page.getByText('Dein Laden ist offline. Deine Angaben bleiben erhalten.')).toBeVisible({ timeout: 30_000 })
  expect(await publicShop(slug)).toBeNull()
  expect(await imageStatus(page, imageId)).toBe(404)
  expect((await shopRow(s)).story).toBe(STORY)
  expect((await events(s)).map((e) => e.kind)).toContain('laden_offline')
  // And back online with the same address
  await page.getByRole('button', { name: 'Laden veröffentlichen' }).click()
  await expect(page.getByText('Dein Laden ist veröffentlicht.')).toBeVisible({ timeout: 30_000 })
  expect((await shopRow(s)).slug).toBe(slug)
})

test('Gleicher Name: Adresse mit Ort, dann mit laufender Nummer', async () => {
  const name = `Werkstatt Gleich ${run}`
  const slugs: string[] = []
  for (const key of ['g1', 'g2', 'g3']) {
    const s = await makeSeller(key, { name, city: 'Eutin', postal: '23701' })
    expect((await s.client.rpc('shop_publish')).error).toBeNull()
    slugs.push((await shopRow(s)).slug)
  }
  const base = `werkstatt-gleich-${run}`
  expect(slugs).toEqual([base, `${base}-eutin`, `${base}-eutin-2`])
})

// ---------------------------------------------------------------------------
// Konto und Daten
// ---------------------------------------------------------------------------

test('Zugang entzogen: sofort nicht mehr öffentlich, nach Freischalten wie vorher', async ({ page }) => {
  const s = await makeSeller('entzug')
  expect((await s.client.rpc('shop_publish')).error).toBeNull()
  const slug = (await shopRow(s)).slug
  const imageId = (await images(s))[0].id
  expect(await imageStatus(page, imageId)).toBe(200)
  await svc.from('shops').update({ access: 'entzogen' }).eq('id', s.shopId)
  expect(await publicShop(slug)).toBeNull()
  // The picture address may be cached for up to 5 minutes by browsers; the server answers 404 at once
  expect(await imageStatus(page, imageId)).toBe(404)
  await svc.from('shops').update({ access: 'aktiv' }).eq('id', s.shopId)
  expect((await publicShop(slug))?.name).toBe(s.name)
  expect(await imageStatus(page, imageId)).toBe(200)
})

test('Konto gelöscht: Laden und alle Bilder verschwinden', async ({ page }) => {
  const s = await makeSeller('loeschen')
  expect((await s.client.rpc('shop_publish')).error).toBeNull()
  const slug = (await shopRow(s)).slug
  const imageId = (await images(s))[0].id
  const { data, error } = await s.client.functions.invoke('delete-account', { body: { password } })
  expect(error).toBeNull()
  expect(data).toEqual({ ok: true })
  expect(await publicShop(slug)).toBeNull()
  expect(await imageStatus(page, imageId)).toBe(404)
  const { data: files } = await svc.storage.from('shop-media').list(s.id)
  expect(files ?? []).toEqual([])
})
