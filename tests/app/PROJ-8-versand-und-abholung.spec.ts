import crypto from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * PROJ-8 Versand- und Abholoptionen pro Shop – App (Expo web preview at phone size,
 * npm run test:e2e:app). TEST project only; temporary accounts are deleted afterwards.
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
    const { data: files } = await admin.storage.from('shop-media').list(id)
    if (files?.length) await admin.storage.from('shop-media').remove(files.map((f) => `${id}/${f.name}`))
    await admin.auth.admin.deleteUser(id).catch(() => undefined)
  }
})

async function makeSeller(key: string) {
  const email = `qa-p8app-${key}-${run}@example.com`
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
  const { data: shop, error: shopError } = await admin
    .from('shops')
    .insert({
      owner_id: id, application_id: app!.id, name, street: 'Hauptstraße', house_number: '5', postal_code: '23552', city: 'Lübeck',
      phone: '+49451123456', main_craft: 'keramik', story: STORY, website: 'https://example.com', photo_paths: [],
    })
    .select('id')
    .single()
  if (shopError) throw shopError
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

const shopRow = async (shopId: string) => (await admin.from('shops').select('*').eq('id', shopId).single()).data!

/** The "+" of a − / + stepper (the buttons are hidden from screen readers, the stepper is adjustable). */
const plus = (page: Page, label: string) => page.getByRole('slider', { name: label }).locator('[tabindex]').last()

test('Bereich „Versand und Abholung“: gleiche Regeln wie im Web, Speichern, DHL-Preise', async ({ page }) => {
  await openApp(page)
  const s = await makeSeller('versand')
  await openShopTab(page, s.email)
  await expect(page.getByRole('heading', { name: 'Verkauf' })).toBeVisible()
  await page.getByRole('button', { name: /^Versand und Abholung: fehlt noch/ }).click()

  // Both off at first
  const ship = page.getByRole('switch', { name: 'Versand mit DHL' })
  const pickup = page.getByRole('switch', { name: 'Abholung im Laden' })
  await expect(ship).not.toBeChecked()
  await expect(pickup).not.toBeChecked()
  await expect(page.getByText('Wir liefern zurzeit nur innerhalb Deutschlands.')).toBeVisible()

  // Shipping: required ready time, DHL prices read only
  await ship.click()
  await expect(page.getByText('Paket bis 2 kg')).toBeVisible()
  await expect(page.getByText('Paket bis 31,5 kg')).toBeVisible()
  await expect(page.getByText(/Altersprüfung bei Alkohol: \d+,\d{2} €/)).toBeVisible()
  await expect(page.getByRole('switch', { name: 'Kleine Produkte als Warensendung verschicken' })).toBeDisabled()
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByText('Bitte wähle, ab wann versandfertig.')).toBeVisible({ timeout: 30_000 })
  await plus(page, 'Versandfertig frühestens in Werktagen').click()
  await plus(page, 'Versandfertig spätestens in Werktagen').click()
  await plus(page, 'Versandfertig spätestens in Werktagen').click()
  await expect(page.getByText('Lieferung in 2–4 Werktagen')).toBeVisible()
  await page.getByRole('textbox', { name: 'Jedes weitere Produkt (€)' }).fill('7')
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByText('Bitte gib einen Betrag von 0 bis 5 € ein.')).toBeVisible({ timeout: 30_000 })
  await page.getByRole('textbox', { name: 'Jedes weitere Produkt (€)' }).fill('0,50')

  // Pickup: ready time required, hold 7 by default
  await pickup.click()
  await expect(page.getByText('Hauptstraße 5, 23552 Lübeck').last()).toBeVisible()
  await expect(page.getByText('Trag deine Öffnungszeiten ein, damit Kund:innen wissen, wann sie abholen können.')).toBeVisible()
  await expect(page.getByRole('slider', { name: 'Abholfrist in Tagen' })).toContainText('7 Tage')
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByText('Bitte wähle, wann Bestellungen meist abholbereit sind.')).toBeVisible({ timeout: 30_000 })
  await plus(page, 'Abholbereit meist').click()
  await expect(page.getByRole('slider', { name: 'Abholbereit meist' })).toContainText('am selben Tag')
  await page.getByRole('textbox', { name: 'Hinweis zur Abholung (optional)' }).fill('Hinten im Hof')

  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByLabel('Gespeichert', { exact: true })).toBeVisible({ timeout: 30_000 })
  expect(await shopRow(s.shopId)).toMatchObject({
    ship_enabled: true, ship_ready_from: 1, ship_ready_to: 2, ship_extra_item_cents: 50,
    pickup_enabled: true, pickup_ready_days: 0, pickup_hold_days: 7, pickup_note: 'Hinten im Hof',
  })
  await page.getByRole('button', { name: 'Zur Übersicht' }).last().click()
  await expect(page.getByRole('button', { name: /^Versand und Abholung: Versand \(DHL\) und Abholung/ })).toBeVisible({ timeout: 30_000 })
})

test('Änderung im Web ist nach dem Neuladen in der App zu sehen', async ({ page }) => {
  await openApp(page)
  const s = await makeSeller('sync')
  await openShopTab(page, s.email)
  const web = createClient(URL_, PUB, opts)
  await web.auth.signInWithPassword({ email: s.email, password })
  const values = { shipEnabled: false, warensendung: false, readyFrom: null, readyTo: null, extraItemCents: 0, freeFromCents: null, pickupEnabled: true, pickupReadyDays: 3, pickupHoldDays: 10, pickupNote: '' }
  expect((await web.rpc('shop_save_section', { p_section: 'versand', p_values: values, p_before: null, p_force: true })).error).toBeNull()
  await page.reload()
  await page.getByRole('tab', { name: 'Laden' }).click()
  await expect(page.getByRole('button', { name: /^Versand und Abholung: Nur Abholung/ })).toBeVisible({ timeout: 60_000 })
  await page.getByRole('button', { name: /^Versand und Abholung:/ }).click()
  await expect(page.getByRole('slider', { name: 'Abholbereit meist' })).toContainText('nach 3 Werktagen')
  await expect(page.getByRole('slider', { name: 'Abholfrist in Tagen' })).toContainText('10 Tage')
})
