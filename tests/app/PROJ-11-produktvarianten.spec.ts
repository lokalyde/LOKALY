import crypto from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { productsApi } from '../../shared/products/client'
import type { Product } from '../../shared/products/product'
import { productMediaPath } from '../../shared/products/state'

/**
 * PROJ-11 Produktvarianten – App (Expo web preview at phone size, npm run test:e2e:app).
 * TEST project only; temporary accounts and files are deleted afterwards.
 * Native-only parts are checked on a real phone: camera (expo-camera), photo library sheet,
 * dragging photos, swipe back.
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
const run = Date.now().toString(36)
const password = 'Qa-' + crypto.randomUUID()
const opts = { auth: { persistSession: false, autoRefreshToken: false } }
const STORY = 'Wir drehen jede Tasse selbst an der Scheibe in unserer Werkstatt hinter dem Laden. '.repeat(3)

let admin: SupabaseClient
const created: string[] = []

test.describe.configure({ mode: 'serial' })
test.beforeAll(() => {
  test.skip(!IS_TEST || !SECRET, 'nur gegen die Testumgebung')
  admin = createClient(URL_, SECRET, opts)
})
test.afterAll(async () => {
  if (!admin) return
  for (const id of created) {
    for (const bucket of ['shop-media', 'trade-documents']) {
      const { data: files } = await admin.storage.from(bucket).list(id)
      if (files?.length) await admin.storage.from(bucket).remove(files.map((f) => `${id}/${f.name}`))
    }
    const { data: productFiles } = await admin.storage.from('shop-media').list(`${id}/produkte`)
    if (productFiles?.length) await admin.storage.from('shop-media').remove(productFiles.map((f) => `${id}/produkte/${f.name}`))
    await admin.from('trade_document_retention').delete().eq('owner_id', id)
    await admin.auth.admin.deleteUser(id).catch(() => undefined)
  }
})

/** PNG in one colour, drawn by the browser. */
async function pngBytes(page: Page, color: string): Promise<Buffer> {
  const b64 = await page.evaluate((c) => {
    const canvas = document.createElement('canvas')
    canvas.width = 240
    canvas.height = 160
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = c
    ctx.fillRect(0, 0, 240, 160)
    return canvas.toDataURL('image/png').split(',')[1]
  }, color)
  return Buffer.from(b64, 'base64')
}

async function makeSeller(page: Page, key: string) {
  const email = `qa-p11app-${key}-${run}@example.com`
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { first_name: 'Testa' },
    app_metadata: { roles: ['merchant'] },
  })
  if (error) throw error
  const id = data.user.id
  created.push(id)
  const name = `Töpferei Produkte ${key} ${run}`
  const { data: app } = await admin.from('seller_applications').insert({ user_id: id, status: 'entwurf', business_name: name, phone: '+49451123456' }).select('id').single()
  await admin.from('seller_applications').update({ status: 'freigegeben', decided_at: new Date().toISOString() }).eq('id', app!.id)
  const photo = `${id}/${crypto.randomUUID()}-foto.png`
  const up = await admin.storage.from('trade-documents').upload(photo, await pngBytes(page, '#2a9eab'), { contentType: 'image/png' })
  if (up.error) throw up.error
  const { data: shop, error: shopError } = await admin
    .from('shops')
    .insert({
      owner_id: id,
      application_id: app!.id,
      name,
      street: 'Hauptstraße',
      house_number: '5',
      postal_code: '23552',
      city: 'Lübeck',
      phone: '+49451123456',
      main_craft: 'keramik',
      story: STORY,
      website: 'https://example.com',
      photo_paths: [photo],
      // PROJ-8: publishing needs shipping or pickup
      pickup_enabled: true,
      pickup_ready_days: 1,
    })
    .select('id')
    .single()
  if (shopError) throw shopError
  // PROJ-9: publishing needs payouts that Stripe accepts (no real Stripe account behind it)
  const { error: payoutError } = await admin
    .from('shop_payouts')
    .insert({ shop_id: shop.id, stripe_account_id: `acct_qa${run}${shop.id.slice(0, 8)}`, charges_enabled: true, payouts_enabled: true, details_submitted: true })
  if (payoutError) throw payoutError
  return { id, email, name, shopId: shop.id as string }
}

async function openApp(page: Page) {
  await page.goto('/konto')
  await page.getByText('Testumgebung', { exact: true }).waitFor({ timeout: 180_000 })
}

async function openShopTab(page: Page, email: string) {
  await page.getByRole('button', { name: 'Anmelden oder registrieren' }).click()
  await page.getByLabel('E-Mail-Adresse').fill(email)
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByLabel('Passwort', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
  await page.getByRole('button', { name: 'Zu Mein Laden wechseln' }).click()
  await page.getByRole('tab', { name: 'Laden' }).click()
  await expect(page.getByRole('heading', { name: 'Meine Ladenseite' })).toBeVisible({ timeout: 60_000 })
}




async function sellerApi(email: string, sellerId: string) {
  const client = createClient(URL_, PUB, opts)
  const { error } = await client.auth.signInWithPassword({ email, password })
  if (error) throw error
  const api = productsApi(client, { newId: () => crypto.randomUUID() })
  const JPG = Buffer.from(
    '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
    'base64',
  )
  const ok = <T,>(r: { ok: true; value: T } | { ok: false; message: string }) => {
    if (!r.ok) throw new Error(r.message)
    return r.value
  }
  async function upload() {
    const path = productMediaPath(sellerId, 'image/jpeg', crypto.randomUUID())
    const up = await client.storage.from('shop-media').upload(path, JPG, { contentType: 'image/jpeg' })
    if (up.error) throw up.error
    return path
  }
  /** A draft up to "Tags" (the variant question is next). */
  async function base(name: string, withPrice = true): Promise<Product> {
    let p = ok(await api.create(await upload()))
    p = ok(await api.addImage(p.id, await upload()))
    p = ok(await api.save(p.id, 'name', { name, description: 'Handgedrehter Becher aus Steinzeug, innen glasiert, spülmaschinenfest.' }, p))
    p = ok(await api.save(p.id, 'kategorie', { category: 'keramik' }, p))
    p = ok(await api.save(p.id, 'material', { material: 'Steinzeug' }, p))
    if (!withPrice) return p
    p = ok(await api.save(p.id, 'preis', { priceCents: 2490, stock: 1 }, p))
    return ok(await api.save(p.id, 'tags', { tags: [] }, p))
  }
  /** Farbe (Blau, Sand) × Größe (Klein, Groß); "Groß" +6 €; stock 2, 3, 4, 5; published. */
  async function variants(name: string): Promise<Product> {
    let p = await base(name)
    p = ok(await api.save(p.id, 'ausfuehrungen', { hasVariants: true }, p))
    p = ok(
      await api.save(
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
    const id = (n: string) => p.options.flatMap((o) => o.values).find((v) => v.name === n)!.id
    const of = (a: string, b: string) => p.variants.find((v) => v.valueIds.includes(id(a)) && v.valueIds.includes(id(b)))!
    const order = [of('Blau', 'Klein'), of('Blau', 'Groß'), of('Sand', 'Klein'), of('Sand', 'Groß')]
    p = ok(
      await api.save(
        p.id,
        'varianten',
        { surcharges: [{ valueId: id('Groß'), cents: 600 }], variants: order.map((v, i) => ({ id: v.id, priceCents: null, stock: [2, 3, 4, 5][i], sku: '', active: true, quantityAmount: null })) },
        p,
      ),
    )
    return ok(await api.publish(p.id))
  }
  return { base, variants }
}

const productRow = async (id: string) => (await admin.from('products').select('*').eq('id', id).single()).data!
const variantRows = async (id: string) => (await admin.from('product_variants').select('*').eq('product_id', id).is('deleted_at', null)).data ?? []

test('App: Frage „mehrere Ausführungen?“, Empfehlung übernehmen, Tabelle mit „Für alle setzen“, Überprüfen und Veröffentlichen', async ({ page }) => {
  test.setTimeout(240_000)
  await openApp(page)
  const s = await makeSeller(page, 'ablauf')
  const p = await (await sellerApi(s.email, s.id)).base('App Vase Varianten', false)
  await openShopTab(page, s.email)
  // The draft opens at the price (missing); after "Tags" comes the new question
  await page.getByRole('tab', { name: 'Produkte' }).click()
  await page.getByRole('button', { name: /^App Vase Varianten, Entwurf, weiter einstellen/ }).click()
  await expect(page.getByText('Was kostet dein Produkt?')).toBeVisible({ timeout: 60_000 })
  await page.getByRole('textbox', { name: 'Preis' }).fill('24,90')
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.getByText('Welche Tags passen zu deinem Produkt?')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('button', { name: 'Überspringen' }).click()
  await expect(page.getByText('Gibt es dein Produkt in mehreren Ausführungen?')).toBeVisible({ timeout: 60_000 })
  await expect(page.getByText('Varianten', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Weiter' })).toBeDisabled()
  await page.getByRole('radio', { name: 'Ja, mit Varianten' }).click()
  await page.getByRole('button', { name: 'Weiter' }).click()

  await expect(page.getByText('Welche Ausführungen gibt es?')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByText('Empfehlung für dein Produkt')).toBeVisible()
  await page.getByRole('button', { name: 'Empfehlung übernehmen' }).click()
  await expect(page.getByText(/^Ergibt \d+ Varianten$/)).toBeVisible()
  // Own attribute with values by comma; a duplicate is refused
  await page.getByRole('button', { name: '＋ Attribut hinzufügen' }).click()
  await page.getByRole('textbox', { name: 'Name des Attributs' }).fill('Henkel')
  await page.getByRole('textbox', { name: 'Eigener Wert' }).fill('Mit,')
  await page.getByRole('textbox', { name: 'Eigener Wert' }).fill('mit,')
  await expect(page.getByText('„mit“ gibt es schon.')).toBeVisible()
  await page.getByRole('textbox', { name: 'Eigener Wert' }).fill('Ohne')
  await page.getByRole('button', { name: 'Übernehmen' }).click()
  await expect(page.getByText('2 Werte').last()).toBeVisible()
  await page.getByRole('button', { name: 'Henkel entfernen' }).click()
  await page.getByRole('button', { name: 'Weiter' }).click()

  await expect(page.getByText('Lege Preis und Bestand fest')).toBeVisible({ timeout: 30_000 })
  const count = (await variantRows(p.id)).length
  expect(count).toBeGreaterThanOrEqual(2)
  await expect(page.getByText(`⚠ ${count} ohne Bestand`, { exact: false })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Weiter' })).toBeDisabled()
  await page.getByRole('button', { name: /Preise und Bestand schneller festlegen/ }).click()
  await page.getByRole('textbox', { name: 'Bestand für alle' }).fill('3')
  await page.getByRole('button', { name: 'Anwenden' }).click()
  await expect(page.getByText('Werte auf alle Varianten angewendet.')).toBeVisible()
  await page.getByRole('button', { name: 'Weiter' }).click()

  await expect(page.getByText('Alles bereit zum Veröffentlichen?')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByText(`${count} Varianten (${count} aktiv)`).last()).toBeVisible()
  await expect(page.getByText(`Bestand gesamt: ${count * 3}`).last()).toBeVisible()
  await page.getByRole('button', { name: 'Veröffentlichen' }).click()
  await expect(page.getByText('Dein Produkt ist bereit')).toBeVisible({ timeout: 30_000 })
  expect((await productRow(p.id)).has_variants).toBe(true)
  expect((await variantRows(p.id)).every((v) => v.stock === 3)).toBe(true)
})

test('App: Liste mit „ab“-Preis und Bestand je Variante; Vorschau wechselt den Preis; Tabelle im Editor; zurück auf eine Ausführung', async ({ page }) => {
  test.setTimeout(240_000)
  await openApp(page)
  const s = await makeSeller(page, 'liste')
  const p = await (await sellerApi(s.email, s.id)).variants('App Becher Varianten')
  await openShopTab(page, s.email)
  await page.getByRole('tab', { name: 'Produkte' }).click()
  await expect(page.getByText('ab 24,90 € · 4 Varianten')).toBeVisible({ timeout: 60_000 })
  await page.getByRole('button', { name: 'Bestand je Variante von App Becher Varianten: 14 insgesamt' }).click()
  await expect(page.getByText('Blau · Klein')).toBeVisible()
  // Blau · Klein has 2: two taps on "Einen weniger" (saved right away)
  const less = page.getByRole('button', { name: 'Einen weniger' }).first()
  await less.click()
  await expect.poll(async () => (await variantRows(p.id)).some((v) => v.stock === 1), { timeout: 30_000 }).toBe(true)
  await expect(less).toBeEnabled({ timeout: 30_000 })
  await less.click()
  await expect.poll(async () => (await variantRows(p.id)).filter((v) => v.stock === 0).length, { timeout: 30_000 }).toBe(1)
  await expect(page.getByText('1 Variante ausverkauft')).toBeVisible({ timeout: 30_000 })

  // Editor: areas "Varianten" and "Preise und Bestand der Varianten"
  await page.getByRole('button', { name: /^App Becher Varianten, Bereit, bearbeiten/ }).click()
  await expect(page.getByText('Produkt bearbeiten')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByText('Farbe, Größe · 4 Varianten')).toBeVisible()
  await page.getByRole('button', { name: 'Vorschau ansehen' }).click()
  await expect(page.getByText(/^24,90\s€/).first()).toBeVisible()
  await page.getByRole('radio', { name: 'Groß' }).click()
  await expect(page.getByText(/^30,90\s€/).first()).toBeVisible()
  await page.getByRole('button', { name: 'Vorschau schließen' }).click()

  await page.getByRole('button', { name: /^Preise und Bestand der Varianten/ }).click()
  await expect(page.getByText('Lege Preis und Bestand fest')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('textbox', { name: 'Preis Sand · Groß' }).fill('35')
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByText('Produkt bearbeiten')).toBeVisible({ timeout: 30_000 })
  await expect.poll(async () => (await variantRows(p.id)).some((v) => v.price_cents === 3500 && v.price_custom), { timeout: 30_000 }).toBe(true)

  // Back to one version: asks, removes the variants, then price and stock again
  await page.getByRole('button', { name: /^Varianten: Farbe, Größe/ }).click()
  await expect(page.getByText('Welche Ausführungen gibt es?')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('link', { name: 'Auf eine Ausführung umstellen' }).click()
  await expect(page.getByText('Gibt es dein Produkt in mehreren Ausführungen?')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('radio', { name: 'Nein, nur eine Ausführung' }).click()
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByText('Alle 4 Varianten werden entfernt.', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Varianten entfernen' }).click()
  await expect.poll(async () => (await productRow(p.id)).has_variants, { timeout: 30_000 }).toBe(false)
  expect((await productRow(p.id)).status).toBe('entwurf')
  // The draft opens where something is missing; price and stock are still there, so at the review
  await expect(page.getByText('Alles bereit zum Veröffentlichen?')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByText('Preis: 24,90 €')).toBeVisible()
  await expect(page.getByText('Bestand: 1')).toBeVisible()
})
