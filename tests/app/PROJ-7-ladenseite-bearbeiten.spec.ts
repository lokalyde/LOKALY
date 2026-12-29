import crypto from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { addOnlineProduct } from '../support/products'

/**
 * PROJ-7 Ladenseite bearbeiten – App (Expo web preview at phone size, npm run test:e2e:app).
 * TEST project only; temporary accounts and files are deleted afterwards.
 * Native-only parts are checked on a real phone: camera, photo library sheet, dragging photos.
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
  const email = `qa-p7app-${key}-${run}@example.com`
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
  const name = `Töpferei App ${key} ${run}`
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
  // PROJ-10: publishing needs a product online
  await addOnlineProduct(admin, shop.id)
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

const shopRow = async (shopId: string) => (await admin.from('shops').select('*').eq('id', shopId).single()).data!

test('Reiter „Laden“: Übersicht mit allen Bereichen und den Angaben aus dem Antrag', async ({ page }) => {
  await openApp(page)
  const s = await makeSeller(page, 'uebersicht')
  await openShopTab(page, s.email)
  await expect(page.getByText('Nicht veröffentlicht').first()).toBeVisible()
  for (const group of ['Dein Laden', 'Bilder', 'Was du machst', 'Zeiten', 'Kontakt und Sichtbarkeit']) {
    await expect(page.getByRole('heading', { name: group })).toBeVisible()
  }
  await expect(page.getByRole('button', { name: `Ladenname: ${s.name}` })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Fotos: 1 Foto/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Gewerk: Keramik/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Kontakt für Kund:innen: Eingetragen, aber nicht sichtbar/ })).toBeVisible()
  await expect(page.getByText('example.com')).toHaveCount(0)
})

test('Bereiche: Speichern, Rückfrage beim Verlassen, Prüfregeln wie im Web', async ({ page }) => {
  await openApp(page)
  const s = await makeSeller(page, 'bereiche')
  await openShopTab(page, s.email)
  // Name: too short, then saved; leaving with changes asks
  await page.getByRole('button', { name: /^Ladenname:/ }).click()
  const name = page.getByRole('textbox', { name: 'Ladenname' })
  await name.fill('A')
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByText('Der Name braucht mindestens 2 Zeichen.')).toBeVisible({ timeout: 30_000 })
  await name.fill(`App Name ${run}`)
  await page.getByRole('button', { name: 'Zur Übersicht' }).first().click()
  await expect(page.getByText('Änderungen verwerfen?')).toBeVisible()
  await page.getByRole('button', { name: 'Weiter bearbeiten' }).click()
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByLabel('Gespeichert', { exact: true })).toBeVisible({ timeout: 30_000 })
  expect((await shopRow(s.shopId)).name).toBe(`App Name ${run}`)
  await page.getByRole('button', { name: 'Zur Übersicht' }).last().click()
  // Opening hours: typed times, end before begin refused
  await page.getByRole('button', { name: /^Öffnungszeiten:/ }).click()
  await page.getByRole('switch', { name: 'Montag geöffnet' }).click()
  const from = page.getByRole('textbox', { name: 'Montag 1. Zeitspanne von' })
  await from.fill('1900')
  await from.blur()
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByText('Das Ende muss nach dem Beginn liegen.')).toBeVisible({ timeout: 30_000 })
  await from.fill('930')
  await from.blur()
  await expect(from).toHaveValue('09:30')
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByLabel('Gespeichert', { exact: true })).toBeVisible({ timeout: 30_000 })
  await page.getByRole('button', { name: 'Zur Übersicht' }).last().click()
  await expect(page.getByRole('button', { name: /Mo 9:30–18 Uhr/ })).toBeVisible()
  // Contact: invalid number refused
  await page.getByRole('button', { name: /^Kontakt für Kund:innen:/ }).click()
  await page.getByRole('textbox', { name: 'Telefonnummer' }).fill('12')
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByText('Bitte gib eine gültige deutsche Telefonnummer ein, z. B. 0451 123456.')).toBeVisible({ timeout: 30_000 })
})

test('Sonderzeiten mit Kalender; Fotos aus der Galerie, Titelfoto und Reihenfolge per Menü; Veröffentlichen', async ({ page }) => {
  await openApp(page)
  const s = await makeSeller(page, 'fotos')
  await openShopTab(page, s.email)
  // Special day tomorrow, closed
  await page.getByRole('button', { name: /^Sonderzeiten:/ }).click()
  await page.getByRole('button', { name: 'Einzeltag hinzufügen' }).click()
  await page.getByRole('button', { name: /^Datum:/ }).click()
  const tomorrow = new Date(Date.now() + 86_400_000)
  const label = new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Berlin' }).format(tomorrow)
  if (!(await page.getByRole('button', { name: label, exact: true }).isVisible())) await page.getByRole('button', { name: 'Nächster Monat' }).click()
  await page.getByRole('button', { name: label, exact: true }).click()
  await page.getByRole('textbox', { name: 'Hinweis (optional)' }).fill('Inventur')
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByText('Geschlossen · Inventur')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('button', { name: 'Fertig' }).click()
  // Photo from the library (file chooser in the web preview)
  await page.getByRole('button', { name: /^Fotos:/ }).click()
  const bytes = await pngBytes(page, '#e0a040')
  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Aus Galerie wählen' }).click()
  await (await chooser).setFiles({ name: 'laden.png', mimeType: 'image/png', buffer: bytes })
  await expect(page.getByText('2 von 10 Fotos')).toBeVisible({ timeout: 60_000 })
  await page.getByRole('button', { name: 'Aktionen für Foto 2 von 2', exact: true }).click()
  await page.getByRole('button', { name: 'Als Titelfoto' }).click()
  await expect(page.getByLabel('Foto 2 von 2, Titelfoto', { exact: true })).toBeVisible({ timeout: 30_000 })
  await page.getByRole('button', { name: 'Aktionen für Foto 2 von 2, Titelfoto' }).click()
  await page.getByRole('button', { name: 'Nach vorn' }).click()
  await expect(page.getByLabel('Foto 1 von 2, Titelfoto', { exact: true })).toBeVisible({ timeout: 30_000 })
  await page.getByRole('button', { name: 'Fertig' }).click()
  // Publish
  await page.getByRole('button', { name: 'Laden veröffentlichen' }).click()
  await expect(page.getByText('Dein Laden ist veröffentlicht.')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByText(/lokaly\.de\/laden\/toepferei-app-fotos/)).toBeVisible()
})

test('Änderung im Web ist in der App zu sehen; Sperre zeigt den Hinweis', async ({ page }) => {
  await openApp(page)
  const s = await makeSeller(page, 'sync')
  await openShopTab(page, s.email)
  // A change from another device (as the website does it, through the same database function)
  const web = createClient(URL_, PUB, opts)
  await web.auth.signInWithPassword({ email: s.email, password })
  expect((await web.rpc('shop_save_section', { p_section: 'name', p_values: { name: `Im Web geändert ${run}` }, p_before: { name: s.name } })).error).toBeNull()
  await page.reload()
  await page.getByRole('tab', { name: 'Laden' }).click()
  await expect(page.getByRole('button', { name: `Ladenname: Im Web geändert ${run}` })).toBeVisible({ timeout: 60_000 })
  await admin.from('shops').update({ access: 'entzogen' }).eq('id', s.shopId)
  await page.reload()
  await page.getByRole('tab', { name: 'Laden' }).click()
  await expect(page.getByText('Dein Zugang ist gesperrt. Bei Fragen schreib uns.')).toBeVisible({ timeout: 60_000 })
})
