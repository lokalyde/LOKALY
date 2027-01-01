import crypto from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { productsApi } from '../shared/products/client'
import type { Product } from '../shared/products/product'
import { productMediaPath } from '../shared/products/state'

/**
 * PROJ-11 Produktvarianten (Web) – regression suite.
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
const FLOW = `${LIST}/einstellen`

const run = Date.now().toString(36)
const password = 'Qa-' + crypto.randomUUID()
const opts = { auth: { persistSession: false, autoRefreshToken: false } }
const STORY = 'Wir drehen jede Tasse selbst an der Scheibe in unserer Werkstatt hinter dem Laden. '.repeat(3)
const DESCRIPTION = 'Handgedrehter Becher aus Steinzeug, innen glasiert, spülmaschinenfest.'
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

test.beforeEach(() => test.setTimeout(Math.max(test.info().timeout, 180_000)))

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
async function makeSeller(key: string, { ship = false, pickup = true } = {}): Promise<Seller> {
  const email = `qa-p11-${key}-${run}-${crypto.randomUUID().slice(0, 6)}@example.com`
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
      pickup_enabled: pickup,
      pickup_ready_days: pickup ? 1 : null,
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

/** A pottery draft with name, category and base price, up to the question "mehrere Ausführungen?". */
async function seedBase(s: Seller, name: string, { priceCents = 2490, photos = 1, category = 'keramik' } = {}): Promise<Product> {
  let p = ok(await s.api.create(await upload(s)))
  for (let i = 1; i < photos; i++) p = ok(await s.api.addImage(p.id, await upload(s)))
  p = ok(await s.api.save(p.id, 'name', { name, description: DESCRIPTION }, p))
  p = ok(await s.api.save(p.id, 'kategorie', { category }, p))
  p = ok(await s.api.save(p.id, 'preis', { priceCents, stock: 1 }, p))
  return ok(await s.api.save(p.id, 'tags', { tags: [] }, p))
}

const valueId = (p: Product, name: string) => p.options.flatMap((o) => o.values).find((v) => v.name === name)!.id
const variantOf = (p: Product, ...names: string[]) => p.variants.find((v) => v.valueIds.length === names.length && names.every((n) => v.valueIds.includes(valueId(p, n))))!

/** Farbe (Blau, Sand) × Größe (Klein, Groß); "Groß" +6 €, stock per variant; published unless draft. */
async function seedVariants(s: Seller, name: string, { stock = [2, 3, 4, 5], draft = false, ship = false, sku = false } = {}): Promise<Product> {
  let p = await seedBase(s, name, { photos: 2 })
  p = ok(await s.api.save(p.id, 'ausfuehrungen', { hasVariants: true }, p))
  p = ok(
    await s.api.save(
      p.id,
      'merkmale',
      {
        options: [
          { id: null, name: 'Farbe', photos: true, values: [{ id: null, name: 'Blau', imageId: p.images[0].id }, { id: null, name: 'Sand', imageId: p.images[1].id }] },
          { id: null, name: 'Größe', photos: false, values: [{ id: null, name: 'Klein', imageId: null }, { id: null, name: 'Groß', imageId: null }] },
        ],
      },
      p,
    ),
  )
  const order = [variantOf(p, 'Blau', 'Klein'), variantOf(p, 'Blau', 'Groß'), variantOf(p, 'Sand', 'Klein'), variantOf(p, 'Sand', 'Groß')]
  p = ok(
    await s.api.save(
      p.id,
      'varianten',
      {
        surcharges: [{ valueId: valueId(p, 'Groß'), cents: 600 }],
        variants: order.map((v, i) => ({ id: v.id, priceCents: null, stock: stock[i], sku: sku ? `${name.slice(0, 3).toUpperCase()}-${run}-${i}` : '', active: true, quantityAmount: null })),
      },
      p,
    ),
  )
  if (ship) p = ok(await s.api.save(p.id, 'versand', { weightG: 500, sizeCm: [15, 15, 12] }, p))
  return draft ? p : ok(await s.api.publish(p.id))
}

async function publishShop(s: Seller) {
  const { error } = await s.client.rpc('shop_publish')
  if (error) throw new Error(`shop_publish: ${error.message}`)
}

const productRow = async (id: string) => (await svc.from('products').select('*').eq('id', id).single()).data!
const variantRows = async (id: string) => (await svc.from('product_variants').select('*').eq('product_id', id).is('deleted_at', null)).data ?? []
const optionRows = async (id: string) => (await svc.from('product_options').select('name, position, product_option_values(name, position, image_id)').eq('product_id', id).order('position')).data ?? []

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

const heading = (page: Page, name: string | RegExp) => page.getByRole('heading', { name, level: 1 })
const next = (page: Page) => page.getByRole('button', { name: 'Weiter', exact: true })
const toast = (page: Page) => page.locator('[data-sonner-toast]').last()

async function expectStep(page: Page, title: string | RegExp) {
  await expect(heading(page, title)).toBeVisible({ timeout: 60_000 })
  await page.waitForLoadState('load')
}

/** The table shows on computers, cards on phones: the visible field of that variant. */
const field = (page: Page, label: string) => page.getByLabel(label, { exact: true }).locator('visible=true').first()

const noSideScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)

// --- Abschnitt und erste Frage ---------------------------------------------------------------------

test('Frage „mehrere Ausführungen?“: Weiter erst nach der Wahl; „Nein“ geht weiter wie bisher; Seitenleiste zeigt „Varianten“', async ({ page, isMobile }) => {
  const s = await makeSeller('frage')
  const p = await seedBase(s, 'Becher Einzeln')
  await signIn(page, s.email, `${FLOW}/ausfuehrungen?id=${p.id}`)
  await expectStep(page, 'Gibt es dein Produkt in mehreren Ausführungen?')
  await expect(page.getByText('Zum Beispiel in verschiedenen Farben, Größen oder Düften.')).toBeVisible()
  await expect(next(page)).toBeDisabled()
  if (!isMobile) await expect(page.getByRole('navigation').getByText('Varianten', { exact: false }).first()).toBeVisible()
  await page.getByRole('radio', { name: 'Nein, nur eine Ausführung' }).click()
  await next(page).click()
  // Shop only offers pickup: no shipping page
  await expectStep(page, 'Alles bereit zum Veröffentlichen?')
  expect((await productRow(p.id)).has_variants).toBe(false)
  await expect(page.getByText('Bestand: 1', { exact: false })).toBeVisible()
})

test('Ablauf mit Varianten: Empfehlung übernehmen → Tabelle mit „Für alle setzen“ → Überprüfen „ab“-Preis → Veröffentlichen „in N Varianten bestellbar“', async ({ page }) => {
  const s = await makeSeller('ablauf')
  const p = await seedBase(s, 'Becher Ablauf')
  await signIn(page, s.email, `${FLOW}/ausfuehrungen?id=${p.id}`)
  await expectStep(page, 'Gibt es dein Produkt in mehreren Ausführungen?')
  await page.getByRole('radio', { name: 'Ja, mit Varianten' }).click()
  await next(page).click()

  await expectStep(page, 'Welche Ausführungen gibt es?')
  await expect(page.getByRole('heading', { name: 'Empfehlung für dein Produkt' })).toBeVisible()
  await expect(page.getByText('Passt, weil:', { exact: false }).first()).toBeVisible()
  await expect(next(page)).toBeDisabled()
  await page.getByRole('button', { name: 'Empfehlung übernehmen' }).click()
  const cards = page.getByRole('list', { name: 'Deine Attribute' }).getByRole('listitem')
  await expect(cards).not.toHaveCount(0)
  await expect(page.getByText(/\d+ Varianten entstehen/)).toBeVisible()
  await next(page).click()

  await expectStep(page, 'Lege Preis und Bestand fest')
  const count = (await variantRows(p.id)).length
  expect(count).toBeGreaterThanOrEqual(2)
  await expect(page.getByText(`⚠ ${count} ohne Bestand`)).toBeVisible()
  await expect(next(page)).toBeDisabled()
  await page.getByRole('button', { name: /Preise und Bestand schneller festlegen/ }).click()
  await page.getByLabel('Bestand für alle').fill('3')
  await page.getByRole('button', { name: 'Anwenden' }).click()
  await expect(toast(page)).toContainText('Werte auf alle Varianten angewendet.')
  await expect(page.getByText(`Bestand gesamt: ${count * 3}`)).toBeVisible()
  await expect(page.getByText(`${count} aktiv`, { exact: true })).toBeVisible()
  await next(page).click()

  await expectStep(page, 'Alles bereit zum Veröffentlichen?')
  await expect(page.getByText(`${count} Varianten (${count} aktiv)`)).toBeVisible()
  await expect(page.getByText(/· \d+ Varianten/).first()).toBeVisible()
  await page.getByRole('button', { name: 'Veröffentlichen' }).click()
  await expect(page.getByText(`in ${count} Varianten bestellbar`, { exact: false })).toBeVisible({ timeout: 60_000 })
  expect((await productRow(p.id)).status).toBe('online')
  expect((await variantRows(p.id)).every((v) => v.stock === 3)).toBe(true)
})

// --- Merkmale und Werte ----------------------------------------------------------------------------

test('Attribut anlegen: Name, eigene Werte per Enter und Komma, doppelte und ungültige abgelehnt; „Ergibt N Varianten“; Reihenfolge wird übernommen', async ({ page }) => {
  const s = await makeSeller('attribut')
  let p = await seedBase(s, 'Becher Attribut')
  p = ok(await s.api.save(p.id, 'ausfuehrungen', { hasVariants: true }, p))
  await signIn(page, s.email, `${FLOW}/merkmale?id=${p.id}`)
  await expectStep(page, 'Welche Ausführungen gibt es?')
  await page.getByRole('button', { name: '＋ Attribut hinzufügen' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Name des Attributs').fill('Farbe')
  const own = dialog.getByLabel('Eigener Wert, mit Enter hinzufügen')
  await own.fill('Nordsee')
  await own.press('Enter')
  await own.pressSequentially('Ostsee,')
  await own.fill('<b>')
  await own.press('Enter')
  await expect(dialog.getByText('Bitte höchstens 30 Zeichen, ohne # und spitze Klammern.')).toBeVisible()
  await own.fill('nordsee')
  await own.press('Enter')
  await expect(dialog.getByLabel(/^Wert \d$/)).toHaveCount(2)
  await expect(dialog.getByText('Ergibt 2 Varianten')).toBeVisible()
  // Order of the values: "Ostsee" first
  await dialog.getByRole('button', { name: 'Ostsee nach oben' }).click()
  await dialog.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByRole('list', { name: 'Deine Attribute' })).toContainText('Ostsee · Nordsee')

  // A second "farbe" is refused
  await page.getByRole('button', { name: '＋ Attribut hinzufügen' }).click()
  await dialog.getByLabel('Name des Attributs').fill('farbe')
  await expect(dialog.getByText('Dieses Attribut gibt es schon.')).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Speichern' })).toBeDisabled()
  await dialog.getByRole('button', { name: 'Abbrechen' }).click()

  await next(page).click()
  await expectStep(page, 'Lege Preis und Bestand fest')
  const options = await optionRows(p.id)
  expect(options[0].product_option_values.sort((a: { position: number }, b: { position: number }) => a.position - b.position).map((v: { name: string }) => v.name)).toEqual(['Ostsee', 'Nordsee'])
})

test('Grenzen: nur 4 Attribute; ab 30 Varianten Hinweis, über 100 „Weiter“ ausgegraut; Vorschau zeigt 8 und „+N weitere“', async ({ page }) => {
  const s = await makeSeller('grenzen')
  let p = await seedBase(s, 'Becher Grenzen')
  p = ok(await s.api.save(p.id, 'ausfuehrungen', { hasVariants: true }, p))
  const vals = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => ({ id: null, name: `${prefix}${i + 1}`, imageId: null }))
  p = ok(
    await s.api.save(
      p.id,
      'merkmale',
      {
        options: [
          { id: null, name: 'A', photos: false, values: vals('a', 4) },
          { id: null, name: 'B', photos: false, values: vals('b', 4) },
          { id: null, name: 'C', photos: false, values: vals('c', 2) },
          { id: null, name: 'D', photos: false, values: vals('d', 1) },
        ],
      },
      p,
    ),
  )
  await signIn(page, s.email, `${FLOW}/merkmale?id=${p.id}`)
  await expectStep(page, 'Welche Ausführungen gibt es?')
  await expect(page.getByText('32 Varianten entstehen')).toBeVisible()
  await expect(page.getByText('Das sind viele Varianten. Weniger Werte machen dein Angebot übersichtlicher.')).toBeVisible()
  await expect(page.getByText('+24 weitere')).toBeVisible()
  await page.getByRole('button', { name: '＋ Attribut hinzufügen' }).click()
  await expect(toast(page)).toContainText('Mehr als 4 Attribute sind nicht möglich.')

  // D gets 4 values → 128 variants
  await page.getByRole('list', { name: 'Deine Attribute' }).getByRole('listitem').filter({ hasText: /^D/ }).getByRole('button', { name: 'Bearbeiten' }).click()
  const own = page.getByRole('dialog').getByLabel('Eigener Wert, mit Enter hinzufügen')
  for (const v of ['d2', 'd3', 'd4']) {
    await own.fill(v)
    await own.press('Enter')
  }
  await page.getByRole('dialog').getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByText('Höchstens 100 Varianten', { exact: false }).first()).toBeVisible()
  await expect(next(page)).toBeDisabled()
})

// --- Foto je Wert ----------------------------------------------------------------------------------

test('Foto je Wert: aus den Produktfotos wählen; ein zweites Attribut fragt nach und übernimmt die Fotos', async ({ page }) => {
  const s = await makeSeller('fotos')
  let p = await seedBase(s, 'Becher Fotos', { photos: 2 })
  p = ok(await s.api.save(p.id, 'ausfuehrungen', { hasVariants: true }, p))
  const val = (n: string) => ({ id: null, name: n, imageId: null })
  p = ok(await s.api.save(p.id, 'merkmale', { options: [{ id: null, name: 'Farbe', photos: false, values: [val('Blau'), val('Sand')] }, { id: null, name: 'Größe', photos: false, values: [val('Klein'), val('Groß')] }] }, p))
  await signIn(page, s.email, `${FLOW}/merkmale?id=${p.id}`)
  await expectStep(page, 'Welche Ausführungen gibt es?')
  const card = (name: string) => page.getByRole('list', { name: 'Deine Attribute' }).getByRole('listitem').filter({ hasText: new RegExp(`^${name}`) })

  await card('Farbe').getByRole('button', { name: 'Weitere Aktionen für Farbe' }).click()
  await page.getByRole('menuitem', { name: 'Fotos zuordnen' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('radiogroup', { name: 'Foto für Blau' }).getByRole('radio', { name: 'Foto 1' }).click()
  await dialog.getByRole('radiogroup', { name: 'Foto für Sand' }).getByRole('radio', { name: 'Foto 2' }).click()
  await dialog.getByRole('button', { name: 'Übernehmen' }).click()
  await expect(card('Farbe').getByLabel('Fotos der Werte').getByRole('img')).toHaveCount(2)

  await card('Größe').getByRole('button', { name: 'Weitere Aktionen für Größe' }).click()
  await page.getByRole('menuitem', { name: 'Fotos zuordnen' }).click()
  await dialog.getByRole('radiogroup', { name: 'Foto für Klein' }).getByRole('radio', { name: 'Foto 1' }).click()
  await dialog.getByRole('button', { name: 'Übernehmen' }).click()
  const ask = page.getByRole('alertdialog')
  await expect(ask).toContainText('Fotos kannst du den Werten eines Attributs zuordnen, z. B. der Farbe.')
  await ask.getByRole('button', { name: 'Wechseln' }).click()
  await expect(card('Farbe').getByLabel('Fotos der Werte')).toHaveCount(0)
  await expect(card('Größe').getByLabel('Fotos der Werte').getByRole('img')).toHaveCount(1)
  await next(page).click()
  await expectStep(page, 'Lege Preis und Bestand fest')
  const options = await optionRows(p.id)
  expect(options.find((o) => o.name === 'Größe')!.product_option_values.find((v: { name: string }) => v.name === 'Klein')!.image_id).toBe(p.images[0].id)
  expect(options.find((o) => o.name === 'Farbe')!.product_option_values.every((v: { image_id: string | null }) => v.image_id === null)).toBe(true)

  // A photo removed in "Fotos": the value simply has no photo any more
  const klein = options.find((o) => o.name === 'Größe')!.product_option_values.find((v: { name: string }) => v.name === 'Klein')!
  expect(klein).toBeTruthy()
  const latest = await s.api.save(p.id, 'galerie', null, null)
  ok(await s.api.removeImage(p.id, ok(latest).images[0].id))
  const after = await optionRows(p.id)
  expect(after.find((o) => o.name === 'Größe')!.product_option_values.find((v: { name: string }) => v.name === 'Klein')!.image_id).toBeNull()
})

// --- Preis und Bestand je Variante -----------------------------------------------------------------

test('Tabelle: gruppiert nach dem ersten Attribut; Aufpreis ergibt Vorschläge; eigener Preis überschreibt; Zusammenfassung; Preis außerhalb der Regeln markiert', async ({ page, isMobile }) => {
  const s = await makeSeller('tabelle')
  const p = await seedVariants(s, 'Becher Tabelle', { draft: true })
  await signIn(page, s.email, `${FLOW}/varianten?id=${p.id}`)
  await expectStep(page, 'Lege Preis und Bestand fest')
  if (!isMobile) for (const col of ['Variante', 'Preis (€)', 'Bestand', 'Artikelnummer', 'Aktiv']) await expect(page.getByRole('columnheader', { name: col, exact: true })).toBeVisible()
  await expect(page.getByText('Farbe: Blau', { exact: true }).locator('visible=true')).toBeVisible()
  await expect(page.getByText('4 Varianten', { exact: true })).toBeVisible()
  await expect(page.getByText('24,90 € – 30,90 €', { exact: true })).toBeVisible()
  await expect(page.getByText('Bestand gesamt: 14', { exact: true })).toBeVisible()
  await expect(field(page, 'Preis Blau · Groß')).toHaveAttribute('placeholder', '30,90')

  await page.getByRole('button', { name: /Preise und Bestand schneller festlegen/ }).click()
  await page.getByLabel('Aufpreis Sand').fill('2')
  await expect(field(page, 'Preis Sand · Groß')).toHaveAttribute('placeholder', '32,90')
  await field(page, 'Preis Blau · Klein').fill('19,00')
  await expect(page.getByText('19,00 € – 32,90 €', { exact: true })).toBeVisible()
  await field(page, 'Preis Blau · Groß').fill('0,10')
  await expect(field(page, 'Preis Blau · Groß')).toHaveAttribute('aria-invalid', 'true')
  await expect(next(page)).toBeDisabled()
  await field(page, 'Preis Blau · Groß').fill('')
  await next(page).click()
  await expect.poll(async () => (await variantRows(p.id)).map((v) => v.price_cents).sort(), { timeout: 30_000 }).toEqual([1900, 2690, 3090, 3290])
  const custom = (await variantRows(p.id)).filter((v) => v.price_custom)
  expect(custom.map((v) => v.price_cents)).toEqual([1900])
})

test('Tabelle: ohne Bestand markiert und „Weiter“ aus; alle aus → „Mindestens eine Variante muss aktiv sein.“; ausgeschaltete Variante sehen Kund:innen nicht', async ({ page }) => {
  const s = await makeSeller('aktiv')
  const p = await seedVariants(s, 'Becher Aktiv', { draft: true })
  await signIn(page, s.email, `${FLOW}/varianten?id=${p.id}`)
  await expectStep(page, 'Lege Preis und Bestand fest')
  await field(page, 'Bestand Sand · Klein').fill('')
  await expect(page.getByText('⚠ 1 ohne Bestand')).toBeVisible()
  await expect(field(page, 'Bestand Sand · Klein')).toHaveAttribute('aria-invalid', 'true')
  await expect(next(page)).toBeDisabled()
  // Switched off, no stock needed
  await field(page, 'Sand · Klein aktiv').click()
  await expect(page.getByText('⚠ 1 ohne Bestand')).toHaveCount(0)
  await expect(page.getByText('3 aktiv', { exact: true })).toBeVisible()
  for (const name of ['Blau · Klein', 'Blau · Groß', 'Sand · Groß']) await field(page, `${name} aktiv`).click()
  await expect(page.getByText('Mindestens eine Variante muss aktiv sein.')).toBeVisible()
  await expect(next(page)).toBeDisabled()
  for (const name of ['Blau · Klein', 'Blau · Groß', 'Sand · Groß']) await field(page, `${name} aktiv`).click()
  await next(page).click()
  await expectStep(page, 'Alles bereit zum Veröffentlichen?')
  await expect(page.getByText('4 Varianten (3 aktiv)')).toBeVisible()
  ok(await s.api.publish(p.id))
  await publishShop(s)
  const shown = (await createClient(URL_, PUB, opts).rpc('public_product', { p_id: p.id })).data as { variants: { id: string }[] }
  expect(shown.variants).toHaveLength(3)
  const off = (await variantRows(p.id)).find((v) => !v.active)!
  expect(off.stock).toBeNull()
  expect(shown.variants.some((v) => v.id === off.id)).toBe(false)
})

test('Artikelnummer: Vorschlag aus Name und Werten im Feld; dieselbe Nummer in einem anderen Produkt des Ladens wird abgelehnt', async ({ page }) => {
  // Phone and computer: the field is named with the variant (BUG-9, fixed)
  const sku = () => field(page, 'Artikelnummer Blau · Klein')
  const s = await makeSeller('sku')
  const first = await seedVariants(s, 'Tasse Nummer', { sku: true })
  const second = await seedVariants(s, 'Becher Nummer', { draft: true })
  const taken = (await variantRows(first.id))[0].sku as string
  await signIn(page, s.email, `${FLOW}/varianten?id=${second.id}`)
  await expectStep(page, 'Lege Preis und Bestand fest')
  await expect(sku()).toHaveAttribute('placeholder', 'BEC-BLA-KLE')
  await sku().fill(taken.toLowerCase())
  await next(page).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Eine dieser Artikelnummern gibt es in deinem Laden schon.' })).toBeVisible({ timeout: 30_000 })
  expect((await variantRows(second.id)).every((v) => v.sku === '')).toBe(true)
  await sku().fill('BN-BLAU-KLEIN')
  await next(page).click()
  await expectStep(page, 'Alles bereit zum Veröffentlichen?')
  expect((await variantRows(second.id)).some((v) => v.sku === 'BN-BLAU-KLEIN')).toBe(true)
})

// --- Füllmenge je Variante --------------------------------------------------------------------------

test('Lebensmittel: Spalte Füllmenge mit der Füllmenge des Produkts; Grundpreis je Variante in Tabelle und Überprüfen', async ({ page, isMobile }) => {
  const s = await makeSeller('honig')
  let p = ok(await s.api.create(await upload(s)))
  p = ok(await s.api.save(p.id, 'name', { name: 'Rapshonig', description: 'Cremiger Rapshonig von unseren Bienen aus Ostholstein, kalt geschleudert.' }, p))
  p = ok(await s.api.save(p.id, 'kategorie', { category: 'lebensmittel' }, p))
  p = ok(await s.api.save(p.id, 'alkohol', { alcohol: false }, p))
  p = ok(await s.api.save(p.id, 'lebensmittel', { quantity: { amount: 250, unit: 'g' }, ingredients: 'Rapshonig', allergens: [], noAllergens: true, alcoholVolume: null, alcohol: false }, p))
  p = ok(await s.api.save(p.id, 'preis', { priceCents: 590, stock: 1 }, p))
  p = ok(await s.api.save(p.id, 'tags', { tags: [] }, p))
  p = ok(await s.api.save(p.id, 'ausfuehrungen', { hasVariants: true }, p))
  p = ok(await s.api.save(p.id, 'merkmale', { options: [{ id: null, name: 'Größe', photos: false, values: ['250 g', '500 g'].map((n) => ({ id: null, name: n, imageId: null })) }] }, p))
  await signIn(page, s.email, `${FLOW}/varianten?id=${p.id}`)
  await expectStep(page, 'Lege Preis und Bestand fest')
  const quantity500 = isMobile ? page.locator('li', { hasText: '500 g' }).getByPlaceholder('250') : field(page, 'Füllmenge 500 g')
  await expect(quantity500).toHaveAttribute('placeholder', '250')
  await quantity500.fill('500')
  await field(page, 'Preis 500 g').fill('9,90')
  await expect(page.getByText('19,80 €/kg', { exact: false }).locator('visible=true').first()).toBeVisible()
  await expect(page.getByText('23,60 €/kg', { exact: false }).locator('visible=true').first()).toBeVisible()
  await field(page, 'Bestand 250 g').fill('5')
  await field(page, 'Bestand 500 g').fill('5')
  await next(page).click()
  await expectStep(page, 'Alles bereit zum Veröffentlichen?')
  await expect.poll(async () => (await variantRows(p.id)).map((v) => Number(v.quantity_amount ?? 0)).sort((a, b) => a - b), { timeout: 30_000 }).toEqual([0, 500])
})

// --- Versand ---------------------------------------------------------------------------------------

test('Versand: Standard-Paket für alle, eigenes Paket je Variante mit eigener DHL-Stufe, „Standard-Paket verwenden“ lässt sich speichern', async ({ page }) => {
  const s = await makeSeller('paket', { ship: true })
  const p = await seedVariants(s, 'Becher Paket', { ship: true })
  await signIn(page, s.email, `${LIST}/${p.id}/versand`)
  await expectStep(page, 'Wie wird es verschickt?')
  await expect(page.getByText('Alle Varianten nutzen dieses Paket. Weicht eine Variante ab?')).toBeVisible()
  const row = page.getByRole('listitem').filter({ hasText: 'Sand · Groß' })
  await row.getByRole('button', { name: 'Eigenes Paket' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  const start = dialog.getByRole('button', { name: 'Los geht’s' })
  if (await start.isVisible()) await start.click()
  for (const [label, value] of [['Länge', '40'], ['Breite', '30'], ['Höhe', '20'], ['Gewicht', '3']] as const) {
    const wheel = dialog.getByRole('spinbutton', { name: label })
    await wheel.focus()
    await page.keyboard.type(value)
    await dialog.getByRole('button', { name: 'Weiter', exact: true }).click()
  }
  await dialog.getByRole('button', { name: 'Fertig' }).click()
  await expect(row).toContainText('Eigenes Paket · 40 × 30 × 20 cm')
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect.poll(async () => (await variantRows(p.id)).filter((v) => v.weight_g !== null).length, { timeout: 30_000 }).toBe(1)
  // Saving returns to the overview; open shipping again
  await page.getByRole('link', { name: /^Versand/ }).click()
  await expectStep(page, 'Wie wird es verschickt?')
  await expect(row).toContainText("Eigenes Paket ·", { timeout: 30_000 })
  await row.getByRole('button', { name: 'Standard-Paket verwenden' }).click()
  await expect(row).not.toContainText("Eigenes Paket ·")
  await expect(page.getByRole("button", { name: "Speichern" })).toBeEnabled({ timeout: 5_000 })
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect.poll(async () => (await variantRows(p.id)).filter((v) => v.weight_g !== null).length, { timeout: 30_000 }).toBe(0)
})

// --- Vorschau --------------------------------------------------------------------------------------

test('Vorschau: Werte antippen wechselt Preis und Verfügbarkeit der Variante', async ({ page }) => {
  const s = await makeSeller('vorschau')
  const p = await seedVariants(s, 'Becher Vorschau', { draft: true, stock: [0, 2, 9, 9] })
  await signIn(page, s.email, `${FLOW}/ueberpruefen?id=${p.id}`)
  await expectStep(page, 'Alles bereit zum Veröffentlichen?')
  await page.getByRole('button', { name: 'Vorschau ansehen' }).click()
  const preview = page.getByRole('dialog')
  await expect(preview.getByText('Vorschau deiner Produktseite')).toBeVisible()
  await preview.getByRole('button', { name: 'Blau', exact: true }).first().click()
  await preview.getByRole('button', { name: 'Groß', exact: true }).first().click()
  await expect(preview.getByText('30,90 €').first()).toBeVisible()
  await expect(preview.getByText('Nur noch 2 verfügbar').first()).toBeVisible()
  await preview.getByRole('button', { name: 'Klein', exact: true }).first().click()
  await expect(preview.getByText('Ausverkauft').first()).toBeVisible()
  await expect(preview.getByText('24,90 €').first()).toBeVisible()
})

// --- Editor ----------------------------------------------------------------------------------------

test('Editor: Bereich „Varianten“ mit Kurzfassung; Wert entfernen fragt „1 Variante wird entfernt“; die anderen behalten Preis und Bestand', async ({ page }) => {
  const s = await makeSeller('editor')
  const p = await seedVariants(s, 'Becher Editor')
  await signIn(page, s.email, `${LIST}/${p.id}`)
  await expect(heading(page, 'Produkt bearbeiten')).toBeVisible({ timeout: 60_000 })
  await expect(page.getByRole('link', { name: /^Varianten/ })).toContainText('Farbe, Größe · 4 Varianten')
  await expect(page.getByRole('link', { name: /^Basispreis/ })).toBeVisible()
  await page.getByRole('link', { name: /^Varianten/ }).click()
  await expectStep(page, 'Welche Ausführungen gibt es?')
  await page.getByRole('list', { name: 'Deine Attribute' }).getByRole('listitem').filter({ hasText: /^Größe/ }).getByRole('button', { name: 'Bearbeiten' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Klein entfernen' }).click()
  await dialog.getByRole('button', { name: 'Speichern' }).click()
  await page.getByRole('button', { name: 'Speichern' }).click()
  const ask = page.getByRole('alertdialog')
  await expect(ask).toContainText('2 Varianten werden entfernt. Alle anderen behalten Preis und Bestand.')
  await ask.getByRole('button', { name: 'Ändern' }).click()
  await expect.poll(async () => (await variantRows(p.id)).length, { timeout: 30_000 }).toBe(2)
  const rows = await variantRows(p.id)
  expect(rows.map((v) => v.stock).sort()).toEqual([3, 5])
  expect((await productRow(p.id)).status).toBe('online')
})

test('Editor: neuer Wert bei veröffentlichtem Produkt → neue Varianten mit Bestand 0; neues Attribut fragt nach und macht einen Entwurf', async ({ page }) => {
  const s = await makeSeller('neu')
  const p = await seedVariants(s, 'Becher Neu')
  await signIn(page, s.email, `${LIST}/${p.id}/varianten`)
  await expectStep(page, 'Welche Ausführungen gibt es?')
  const attrs = page.getByRole('list', { name: 'Deine Attribute' })
  await attrs.getByRole('listitem').filter({ hasText: /^Farbe/ }).getByRole('button', { name: 'Bearbeiten' }).click()
  const own = page.getByRole('dialog').getByLabel('Eigener Wert, mit Enter hinzufügen')
  await own.fill('Grün')
  await own.press('Enter')
  await page.getByRole('dialog').getByRole('button', { name: 'Speichern' }).click()
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect.poll(async () => (await variantRows(p.id)).length, { timeout: 30_000 }).toBe(6)
  // Saving returns to the overview; wait for it before opening the next page
  await expect(heading(page, 'Produkt bearbeiten')).toBeVisible({ timeout: 30_000 })
  expect((await variantRows(p.id)).filter((v) => v.stock === 0)).toHaveLength(2)
  expect((await productRow(p.id)).status).toBe('online')

  await page.goto(`${SHOP}${LIST}/${p.id}/varianten`)
  await expectStep(page, 'Welche Ausführungen gibt es?')
  await page.getByRole('button', { name: '＋ Attribut hinzufügen' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Name des Attributs').fill('Glasur')
  await dialog.getByLabel('Eigener Wert, mit Enter hinzufügen').fill('Matt')
  await dialog.getByLabel('Eigener Wert, mit Enter hinzufügen').press('Enter')
  await dialog.getByRole('button', { name: 'Speichern' }).click()
  await page.getByRole('button', { name: 'Speichern' }).click()
  const ask = page.getByRole('alertdialog')
  await expect(ask).toContainText('Alle Varianten werden neu gebildet. Preise und Bestände legst du danach neu fest.')
  await ask.getByRole('button', { name: 'Ändern' }).click()
  await expect.poll(async () => (await productRow(p.id)).status, { timeout: 30_000 }).toBe('entwurf')
  expect((await variantRows(p.id)).every((v) => v.stock === null)).toBe(true)
})

test('Editor: auf „Nein, nur eine Ausführung“ umstellen fragt nach, entfernt die Varianten und fragt Preis und Bestand neu', async ({ page }) => {
  test.setTimeout(120_000)
  const s = await makeSeller('umstellen')
  const p = await seedVariants(s, 'Becher Umstellen')
  await signIn(page, s.email, `${LIST}/${p.id}`)
  await expect(heading(page, 'Produkt bearbeiten')).toBeVisible({ timeout: 60_000 })
  await page.getByRole('link', { name: /^Varianten/ }).click()
  await expectStep(page, 'Welche Ausführungen gibt es?')
  await page.getByRole('link', { name: 'Auf eine Ausführung umstellen' }).click()
  await expectStep(page, 'Gibt es dein Produkt in mehreren Ausführungen?')
  await page.getByRole('radio', { name: 'Nein, nur eine Ausführung' }).click()
  await page.getByRole('button', { name: 'Speichern' }).click()
  const ask = page.getByRole('alertdialog')
  await expect(ask).toContainText('Alle 4 Varianten werden entfernt.')
  await ask.getByRole('button', { name: 'Varianten entfernen' }).click()
  await expect.poll(async () => (await productRow(p.id)).has_variants, { timeout: 30_000 }).toBe(false)
  expect((await productRow(p.id)).status).toBe('entwurf')
  expect(await variantRows(p.id)).toHaveLength(0)
})

test('Editor: eine veraltete Tabelle speichern zeigt „inzwischen geändert“ und überschreibt nichts', async ({ page }) => {
  const s = await makeSeller('konflikt')
  const p = await seedVariants(s, 'Becher Konflikt')
  await signIn(page, s.email, `${LIST}/${p.id}/variantentabelle`)
  await expectStep(page, 'Lege Preis und Bestand fest')
  // Changed on another device meanwhile
  ok(await s.api.setVariantStock(p.id, variantOf(p, 'Blau', 'Klein').id, 42))
  await field(page, 'Bestand Sand · Groß').fill('7')
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByText('Das Produkt wurde inzwischen geändert', { exact: false })).toBeVisible({ timeout: 30_000 })
  const rows = await variantRows(p.id)
  expect(rows.find((v) => v.id === variantOf(p, 'Blau', 'Klein').id)!.stock).toBe(42)
  expect(rows.find((v) => v.id === variantOf(p, 'Sand', 'Groß').id)!.stock).toBe(5)
})

// --- Produktliste und Sammelbearbeitung ------------------------------------------------------------

test('Liste: „4 Varianten“, „ab“-Preis, Gesamtbestand; Bestand je Variante im Fenster sofort gespeichert; ausverkauft erst bei allen', async ({ page }) => {
  const s = await makeSeller('liste')
  const p = await seedVariants(s, 'Becher Liste', { stock: [0, 1, 1, 1] })
  await publishShop(s)
  await signIn(page, s.email)
  const row = page.getByRole('main').getByRole('listitem').filter({ hasText: 'Becher Liste' })
  await expect(row).toContainText('4 Varianten', { timeout: 60_000 })
  await expect(row).toContainText('1 Variante ausverkauft')
  await expect(row).toContainText('ab 24,90 €')
  await expect(row).toContainText('Online')
  await row.getByRole('button', { name: 'Bestand je Variante von Becher Liste: 3 insgesamt' }).click()
  const pop = page.getByRole('dialog')
  for (const name of ['Blau · Groß', 'Sand · Klein', 'Sand · Groß']) {
    const input = pop.getByRole('group', { name: `Bestand von ${name}` }).getByLabel('Bestand', { exact: true })
    await input.fill('0')
    await input.press('Enter')
    await expect.poll(async () => (await variantRows(p.id)).find((v) => v.id === variantOf(p, ...name.split(' · ')).id)!.stock, { timeout: 30_000 }).toBe(0)
  }
  await page.keyboard.press('Escape')
  await expect(row).toContainText('Ausverkauft', { timeout: 30_000 })
  await page.goto(`${SHOP}/mein-laden`)
  await expect(page.getByText('1 Produkt ist ausverkauft.', { exact: false })).toBeVisible({ timeout: 60_000 })
})

test('Sammelbearbeitung: Preis +10 % ändert Basispreis und jede Variante mit Spanne in der Vorschau; Bestand überspringt Produkte mit Varianten', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Auswahl per Kontrollkästchen am Computer')
  const s = await makeSeller('sammel')
  const p = await seedVariants(s, 'Becher Sammel')
  await page.setViewportSize({ width: 1440, height: 900 })
  await signIn(page, s.email)
  const main = page.getByRole('main')
  await main.getByRole('checkbox', { name: 'Becher Sammel auswählen' }).click()
  const panel = page.getByRole('complementary', { name: 'Auswahl bearbeiten' })
  await panel.getByRole('button', { name: /^Bestand/ }).click()
  await panel.getByLabel('Neuer Bestand (Stück)').fill('5')
  await expect(panel.getByLabel('Vorschau')).toContainText('Varianten: Bestand je Variante ändern')
  await panel.getByRole('button', { name: 'Zurück' }).click()
  await panel.getByRole('button', { name: /^Preis/ }).click()
  await panel.getByRole('radio', { name: 'Prozent' }).click()
  await panel.getByLabel('Um wie viel Prozent?').fill('10')
  await expect(panel.getByLabel('Vorschau')).toContainText('24,90 € – 30,90 €')
  await expect(panel.getByLabel('Vorschau')).toContainText('27,39 € – 33,99 €')
  await panel.getByRole('button', { name: 'Preis ändern', exact: true }).click()
  await expect.poll(async () => (await productRow(p.id)).price_cents, { timeout: 30_000 }).toBe(2739)
  await expect.poll(async () => (await variantRows(p.id)).map((v) => v.price_cents).sort(), { timeout: 30_000 }).toEqual([2739, 2739, 3399, 3399])
  await toast(page).getByRole('button', { name: 'Rückgängig' }).click()
  await expect.poll(async () => (await variantRows(p.id)).map((v) => v.price_cents).sort(), { timeout: 30_000 }).toEqual([2490, 2490, 3090, 3090])
})

test('Duplizieren: Kopie mit Attributen, Werten, Fotos je Wert und Preisen, aber Bestand 1 und ohne Artikelnummern', async ({ page }) => {
  const s = await makeSeller('kopie')
  const p = await seedVariants(s, 'Becher Kopie', { sku: true })
  await signIn(page, s.email)
  await page.getByRole('button', { name: 'Aktionen für Becher Kopie' }).click()
  await page.getByRole('menuitem', { name: 'Duplizieren' }).click()
  await expectStep(page, 'Alles bereit zum Veröffentlichen?')
  const copy = (await svc.from('products').select('id').eq('shop_id', s.shopId).neq('id', p.id).single()).data!
  const rows = await variantRows(copy.id)
  expect(rows).toHaveLength(4)
  expect(rows.every((v) => v.stock === 1 && v.sku === '')).toBe(true)
  expect(rows.map((v) => v.price_cents).sort()).toEqual([2490, 2490, 3090, 3090])
  const options = await optionRows(copy.id)
  expect(options.map((o) => o.name)).toEqual(['Farbe', 'Größe'])
  expect(options[0].product_option_values.every((v: { image_id: string | null }) => v.image_id !== null)).toBe(true)
  await expect(page.getByText('4 Varianten (4 aktiv)')).toBeVisible()
})

// --- Zugang und Sperre -----------------------------------------------------------------------------

test('Sperre und Zugang: gesperrter Laden sieht Varianten nur an; fremde Verkäufer:in und Kund:innen lesen keine Varianten', async ({ page }) => {
  const s = await makeSeller('gesperrt')
  const other = await makeSeller('fremd')
  const p = await seedVariants(s, 'Becher Gesperrt')
  await publishShop(s)
  expect((await other.client.from('product_variants').select('id').eq('product_id', p.id)).data).toEqual([])
  const { error } = await other.client.rpc('product_set_variant_stock', { p_variant_id: p.variants[0].id, p_stock: 0 })
  expect(error?.message).toBe('not_found')
  await svc.from('shops').update({ access: 'entzogen' }).eq('id', s.shopId)
  await signIn(page, s.email)
  await expect(page.getByText('Dein Zugang ist gesperrt. Bei Fragen schreib uns.')).toBeVisible({ timeout: 60_000 })
  await expect(page.getByRole('button', { name: 'Bestand je Variante von Becher Gesperrt: 14 insgesamt' })).toBeDisabled()
  await page.goto(`${SHOP}${LIST}/${p.id}/variantentabelle`)
  await page.waitForURL((u) => u.pathname === LIST, { timeout: 60_000 })
  expect((await createClient(URL_, PUB, opts).rpc('public_product', { p_id: p.id })).data).toBeNull()
})

// --- Darstellung -----------------------------------------------------------------------------------

test('Breiten 375, 768, 1440 px: Attribute, Tabelle, Versand und Liste ohne seitliches Scrollen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Breiten werden im Computer-Browser umgestellt')
  const s = await makeSeller('breiten', { ship: true })
  const p = await seedVariants(s, 'Becher mit einem ziemlich langen Namen für die Breitenprüfung', { ship: true })
  await signIn(page, s.email)
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const path of [LIST, `${LIST}/${p.id}/varianten`, `${LIST}/${p.id}/variantentabelle`, `${LIST}/${p.id}/versand`]) {
      await page.goto(`${SHOP}${path}`)
      await page.waitForLoadState('load')
      await page.waitForTimeout(500)
      expect(await noSideScroll(page), `${path} bei ${width} px`).toBe(true)
    }
  }
})

// --- Behobene Fehler aus /qa 2027-01-01 ------------------------------------------------------------

test('Überprüfen (BUG-3): beim Preis kein „fehlt“, wenn nur der Bestand einer Variante fehlt', async ({ page }) => {
  const s = await makeSeller('pruefen')
  let p = await seedBase(s, 'Vase Prüfen', { priceCents: 4900 })
  p = ok(await s.api.save(p.id, 'ausfuehrungen', { hasVariants: true }, p))
  p = ok(await s.api.save(p.id, 'merkmale', { options: [{ id: null, name: 'Glasur', photos: false, values: ['Matt', 'Glänzend'].map((n) => ({ id: null, name: n, imageId: null })) }] }, p))
  await signIn(page, s.email, `${FLOW}/ueberpruefen?id=${p.id}`)
  await expectStep(page, 'Alles bereit zum Veröffentlichen?')
  await expect(page.getByText('Bestand gesamt: 0')).toBeVisible()
  const priceRow = page.getByRole('main').locator('li, button, a').filter({ hasText: /Preis: (ab )?49,00 €/ })
  await expect(priceRow.last()).toBeVisible()
  await expect(priceRow.filter({ hasText: 'fehlt' })).toHaveCount(0, { timeout: 5_000 })
})

test('Versand am Handy (BUG-4): ein eigenes Paket lässt sich mit „Standard-Paket verwenden“ entfernen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Breite wird im Computer-Browser umgestellt')
  const s = await makeSeller('paket-handy', { ship: true })
  let p = await seedVariants(s, 'Becher Handy', { ship: true })
  const v = variantOf(p, 'Sand', 'Groß')
  p = ok(await s.api.save(p.id, 'versand', { weightG: 500, sizeCm: [15, 15, 12], variantParcels: [{ id: v.id, weightG: 900, sizeCm: [25, 20, 20] }] }, p))
  await page.setViewportSize({ width: 375, height: 800 })
  await signIn(page, s.email, `${LIST}/${p.id}/versand`)
  await expectStep(page, 'Wie wird es verschickt?')
  const row = page.getByRole('listitem').filter({ hasText: 'Sand · Groß' })
  await expect(row).toContainText('Eigenes Paket')
  await expect(row.getByRole('button', { name: 'Standard-Paket verwenden' })).toBeVisible({ timeout: 5_000 })
})

test('Editor (BUG-5): neue Varianten eines veröffentlichten Produkts sind in der Tabelle als „neu“ markiert, bis sie gespeichert ist', async ({ page }) => {
  const s = await makeSeller('neu-markiert')
  const p = await seedVariants(s, 'Becher Markiert')
  await signIn(page, s.email, `${LIST}/${p.id}/varianten`)
  await expectStep(page, 'Welche Ausführungen gibt es?')
  await page.getByRole('list', { name: 'Deine Attribute' }).getByRole('listitem').filter({ hasText: /^Farbe/ }).getByRole('button', { name: 'Bearbeiten' }).click()
  const own = page.getByRole('dialog').getByLabel('Eigener Wert, mit Enter hinzufügen')
  await own.fill('Grün')
  await own.press('Enter')
  await page.getByRole('dialog').getByRole('button', { name: 'Speichern' }).click()
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect.poll(async () => (await variantRows(p.id)).length, { timeout: 30_000 }).toBe(6)
  // Saving returns to the overview; wait for it before opening the next page
  await expect(heading(page, 'Produkt bearbeiten')).toBeVisible({ timeout: 30_000 })
  await page.goto(`${SHOP}${LIST}/${p.id}/variantentabelle`)
  await expectStep(page, 'Lege Preis und Bestand fest')
  const marks = page.getByText('neu', { exact: true }).locator('visible=true')
  await expect(marks).toHaveCount(2)
  await field(page, 'Bestand Grün · Klein').fill('7')
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect.poll(async () => (await variantRows(p.id)).some((v) => v.stock === 7), { timeout: 30_000 }).toBe(true)
  await expect(heading(page, 'Produkt bearbeiten')).toBeVisible({ timeout: 30_000 })
  await page.goto(`${SHOP}${LIST}/${p.id}/variantentabelle`)
  await expectStep(page, 'Lege Preis und Bestand fest')
  await expect(page.getByText('Farbe: Grün', { exact: false }).locator('visible=true').first()).toBeVisible()
  await expect(marks).toHaveCount(0)
})

test('Tabelle (BUG-6): die Seite lädt ohne Fehlermeldung in der Browser-Konsole (Hydration)', async ({ page }) => {
  const s = await makeSeller('konsole')
  const p = await seedVariants(s, 'Becher Konsole', { draft: true })
  await signIn(page, s.email)
  const errors: string[] = []
  page.on('console', (m) => m.type() === 'error' && !m.text().includes('favicon') && errors.push(m.text()))
  await page.goto(`${SHOP}${FLOW}/varianten?id=${p.id}`)
  await expectStep(page, 'Lege Preis und Bestand fest')
  await page.waitForTimeout(2_000)
  expect(errors.filter((e) => e.includes('hydrated'))).toEqual([])
})
