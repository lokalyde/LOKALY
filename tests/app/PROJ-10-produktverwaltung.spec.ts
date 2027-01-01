import crypto from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { productsApi } from '../../shared/products/client'
import { productMediaPath } from '../../shared/products/state'

/**
 * PROJ-10 Produktverwaltung – App (Expo web preview at phone size, npm run test:e2e:app).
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
  const email = `qa-p10app-${key}-${run}@example.com`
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

/** Sign in, switch to "Mein Laden", open the tab "Laden". */
/** Sign in and switch to "Mein Laden" (a locked shop shows its lock there). */
async function openShopTabLocked(page: Page, email: string) {
  await page.getByRole('button', { name: 'Anmelden oder registrieren' }).click()
  await page.getByLabel('E-Mail-Adresse').fill(email)
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByLabel('Passwort', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
  await page.getByRole('button', { name: 'Zu Mein Laden wechseln' }).click()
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



test('App: Produkt einstellen, Liste, Bestand, Editor, Duplizieren, Löschen', async ({ page }) => {
  test.setTimeout(240_000)
  await openApp(page)
  const s = await makeSeller(page, 'flow')
  await openShopTab(page, s.email)
  await page.getByRole('tab', { name: 'Produkte' }).click()
  await expect(page.getByText('Noch keine Produkte')).toBeVisible({ timeout: 60_000 })
  await page.getByRole('button', { name: 'Produkt einstellen' }).click()
  await expect(page.getByText('Stelle dein Produkt ein')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('button', { name: 'Loslegen' }).click()
  await expect(page.getByText('Füge Fotos deines Produkts hinzu')).toBeVisible()
  const bytes = await pngBytes(page, '#c08040')
  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Aus Galerie wählen' }).click()
  await (await chooser).setFiles({ name: 'becher.png', mimeType: 'image/png', buffer: bytes })
  await expect(page.getByText('Deine Fotos')).toBeVisible({ timeout: 60_000 })
  await expect(page.getByLabel(/^Foto 1 von 1, Titelfoto/)).toBeVisible({ timeout: 30_000 })
  await page.waitForTimeout(2000)
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.getByText('Wie heißt dein Produkt?')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByRole('button', { name: 'Weiter' })).toBeDisabled()
  await page.getByRole('textbox', { name: 'Produktname' }).fill('A')
  await expect(page.getByText('Bitte schreib mindestens 3 Zeichen.')).toBeVisible()
  await page.getByRole('textbox', { name: 'Produktname' }).fill('App Becher Nordsee')
  await page.getByRole('textbox', { name: 'Beschreibung' }).fill('Handgedrehter Becher aus Steinzeug mit blauer Glasur, spülmaschinenfest.')
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.getByText('In welche Kategorie gehört dein Produkt?')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByRole('radio', { name: 'Keramik und Töpferei' })).toBeChecked()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.getByText('Woraus besteht dein Produkt?')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByRole('button', { name: 'Überspringen' })).toBeVisible()
  await page.getByRole('textbox', { name: 'Material' }).fill('Steinzeug')
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.getByText('Was kostet dein Produkt?')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('textbox', { name: 'Preis' }).fill('24,90')
  await page.getByRole('button', { name: 'Weiter' }).click()
  // Tags are optional (page since 2026-12-30)
  await expect(page.getByText('Welche Tags passen zu deinem Produkt?')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('button', { name: 'Überspringen' }).click()
  // PROJ-11: the question about several versions comes next
  await expect(page.getByText('Gibt es dein Produkt in mehreren Ausführungen?')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByRole('button', { name: 'Weiter' })).toBeDisabled()
  await page.getByRole('radio', { name: 'Nein, nur eine Ausführung' }).click()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.getByText('Alles bereit zum Veröffentlichen?')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('button', { name: 'Vorschau ansehen' }).click()
  await expect(page.getByText('In den Warenkorb')).toBeVisible()
  await page.getByRole('button', { name: 'Vorschau schließen' }).click()
  await page.getByRole('button', { name: 'Veröffentlichen' }).click()
  await expect(page.getByText('Dein Produkt ist bereit')).toBeVisible({ timeout: 30_000 })
  const { data: rows } = await admin.from('products').select('*').eq('shop_id', s.shopId)
  expect(rows).toHaveLength(1)
  expect(rows![0]).toMatchObject({ status: 'online', name: 'App Becher Nordsee', price_cents: 2490, stock: 1, category: 'keramik', material: 'Steinzeug' })
  const productId = rows![0].id as string

  // List: status "Bereit" (shop not published), stock +1
  await page.getByRole('button', { name: 'Zu meinen Produkten' }).click()
  await expect(page.getByRole('button', { name: /^App Becher Nordsee, Bereit, bearbeiten/ })).toBeVisible({ timeout: 30_000 })
  await page.getByRole('button', { name: 'Einen mehr' }).click()
  await expect.poll(async () => (await admin.from('products').select('stock').eq('id', productId).single()).data?.stock, { timeout: 30_000 }).toBe(2)
  // The list keeps the answer (new version) before the editor opens, else its base is old
  await expect(page.getByRole('button', { name: 'Einen mehr' })).toBeEnabled({ timeout: 30_000 })

  // Editor: price
  await page.getByRole('button', { name: /^App Becher Nordsee, Bereit, bearbeiten/ }).click()
  await expect(page.getByText('Produkt bearbeiten')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('button', { name: /^Preis und Bestand:/ }).click()
  await page.getByRole('textbox', { name: 'Preis' }).fill('26,00')
  await page.getByRole('button', { name: 'Zur Übersicht des Produkts' }).click()
  await expect(page.getByText('Änderungen verwerfen?')).toBeVisible()
  await page.getByRole('button', { name: 'Weiter bearbeiten' }).click()
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByText('26,00 € inkl. USt.')).toBeVisible({ timeout: 30_000 })
  expect((await admin.from('products').select('price_cents').eq('id', productId).single()).data?.price_cents).toBe(2600)

  // Duplicate from the list, then delete the copy
  await page.getByRole('button', { name: 'Zurück zu Produkte' }).click()
  await page.getByRole('button', { name: 'Aktionen für App Becher Nordsee' }).click()
  await page.getByRole('button', { name: 'Duplizieren' }).click()
  await expect(page.getByText('Alles bereit zum Veröffentlichen?')).toBeVisible({ timeout: 60_000 })
  await page.getByRole('button', { name: 'Speichern und beenden' }).click()
  await expect(page.getByRole('button', { name: /^Kopie von App Becher Nordsee, Entwurf, weiter einstellen/ })).toBeVisible({ timeout: 30_000 })
  await page.getByRole('button', { name: 'Aktionen für Kopie von App Becher Nordsee' }).click()
  await page.getByRole('button', { name: 'Löschen' }).click()
  await expect(page.getByText('Produkt löschen?')).toBeVisible()
  await page.getByRole('button', { name: 'Löschen' }).last().click()
  await expect(page.getByRole('button', { name: /^Kopie von App Becher Nordsee, / })).toHaveCount(0, { timeout: 30_000 })
  const { data: left } = await admin.from('products').select('id, deleted_at').eq('shop_id', s.shopId)
  expect(left!.filter((p) => !p.deleted_at)).toHaveLength(1)
})

test('App: Getränk mit Alkohol – Alkohol-Frage und Lebensmittel-Angaben', async ({ page }) => {
  test.setTimeout(240_000)
  await openApp(page)
  const s = await makeSeller(page, 'wein')
  await openShopTab(page, s.email)
  await page.getByRole('tab', { name: 'Produkte' }).click()
  await page.getByRole('button', { name: 'Produkt einstellen' }).click()
  await page.getByRole('button', { name: 'Loslegen' }).click()
  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Aus Galerie wählen' }).click()
  await (await chooser).setFiles({ name: 'wein.png', mimeType: 'image/png', buffer: await pngBytes(page, '#802040') })
  await expect(page.getByText('Deine Fotos')).toBeVisible({ timeout: 60_000 })
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByRole('textbox', { name: 'Produktname' }).fill('Holunderlikör')
  await page.getByRole('textbox', { name: 'Beschreibung' }).fill('Likör aus Holunderblüten vom eigenen Hof, mild und blumig im Geschmack.')
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByRole('radio', { name: 'Getränke (auch alkoholisch)' }).click()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.getByText('Enthält dein Produkt Alkohol?')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('radio', { name: 'Ja, enthält Alkohol' }).click()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.getByText('Angaben zu Lebensmitteln')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('textbox', { name: 'Füllmenge' }).fill('500')
  await page.getByRole('textbox', { name: 'Zutaten' }).fill('Holunderblüten, Zucker, Weingeist, Wasser')
  await page.getByRole('checkbox', { name: 'Schwefeldioxid und Sulfite' }).click()
  await expect(page.getByRole('checkbox', { name: 'Schwefeldioxid und Sulfite' })).toBeChecked()
  await page.getByRole('textbox', { name: 'Alkoholgehalt' }).fill('18')
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.getByText('Woraus besteht dein Produkt?')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('button', { name: 'Überspringen' }).click()
  await expect(page.getByText('Was kostet dein Produkt?')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('textbox', { name: 'Preis' }).fill('14,50')
  await expect(page.getByText('Grundpreis: 29,00 €/l')).toBeVisible()
  await page.getByRole('button', { name: 'Speichern und beenden' }).click()
  await expect(page.getByRole('button', { name: /^Holunderlikör, Entwurf, weiter einstellen/ })).toBeVisible({ timeout: 30_000 })
  await expect(page.getByText('Ab 18').first()).toBeVisible()
  const { data: row } = await admin.from('products').select('*').eq('shop_id', s.shopId).single()
  expect(row).toMatchObject({ status: 'entwurf', category: 'getraenke', alcohol: true, quantity_unit: 'ml', allergens: ['sulfite'], price_cents: 1450 })
  expect(Number(row!.alcohol_volume)).toBe(18)
  // The draft continues at the first missing page (review: all there)
  await page.getByRole('button', { name: /^Holunderlikör, Entwurf, weiter einstellen/ }).click()
  await expect(page.getByText('Alles bereit zum Veröffentlichen?')).toBeVisible({ timeout: 30_000 })
})

/** The seller's own sign-in, to prepare products through the shared code (as the app does). */
async function sellerApi(email: string, sellerId: string) {
  const client = createClient(URL_, PUB, opts)
  const { error } = await client.auth.signInWithPassword({ email, password })
  if (error) throw error
  const api = productsApi(client, { newId: () => crypto.randomUUID() })
  const JPG = Buffer.from(
    '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
    'base64',
  )
  async function online(name: string) {
    const path = productMediaPath(sellerId, 'image/jpeg', crypto.randomUUID())
    const up = await client.storage.from('shop-media').upload(path, JPG, { contentType: 'image/jpeg' })
    if (up.error) throw up.error
    const step = <T,>(r: { ok: true; value: T } | { ok: false; message: string }) => {
      if (!r.ok) throw new Error(r.message)
      return r.value
    }
    let p = step(await api.create(path))
    p = step(await api.save(p.id, 'name', { name, description: 'Handgedrehter Becher aus Steinzeug, innen glasiert, spülmaschinenfest.' }, p))
    p = step(await api.save(p.id, 'kategorie', { category: 'keramik' }, p))
    p = step(await api.save(p.id, 'preis', { priceCents: 1990, stock: 2 }, p))
    return step(await api.publish(p.id))
  }
  return { online }
}

test('App: gesperrter Laden – Liste nur zum Ansehen mit Sperr-Hinweis, ohne „Produkt einstellen“ und ohne Aktionen', async ({ page }) => {
  test.setTimeout(240_000)
  await openApp(page)
  const s = await makeSeller(page, 'sperre')
  await (await sellerApi(s.email, s.id)).online('App Becher Gesperrt')
  await admin.from('shops').update({ access: 'entzogen' }).eq('id', s.shopId)
  await openShopTabLocked(page, s.email)
  await page.getByRole('tab', { name: 'Produkte' }).click()
  await expect(page.getByText('App Becher Gesperrt').first()).toBeVisible({ timeout: 60_000 })
  await expect(page.getByText('Dein Zugang ist gesperrt. Bei Fragen schreib uns.').first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Produkt einstellen' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Aktionen für App Becher Gesperrt' })).toHaveCount(0)
})

test('App: Web-Änderungen sind nach dem Neuladen zu sehen (gemeinsame Daten)', async ({ page }) => {
  test.setTimeout(240_000)
  await openApp(page)
  const s = await makeSeller(page, 'sync')
  const p = await (await sellerApi(s.email, s.id)).online('App Becher Sync')
  await openShopTab(page, s.email)
  await page.getByRole('tab', { name: 'Produkte' }).click()
  await expect(page.getByText('App Becher Sync').first()).toBeVisible({ timeout: 60_000 })
  // Changed on the website meanwhile (same database functions)
  await admin.from('products').update({ name: 'App Becher Geändert' }).eq('id', p.id)
  await page.reload()
  await page.getByRole('tab', { name: 'Produkte' }).click()
  await expect(page.getByText('App Becher Geändert').first()).toBeVisible({ timeout: 60_000 })
})
