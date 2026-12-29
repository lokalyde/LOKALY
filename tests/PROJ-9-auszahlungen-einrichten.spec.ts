import crypto from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { addOnlineProduct } from './support/products'
import { readOwnShop } from '../shared/shop-editor/client'

/**
 * PROJ-9 Auszahlungen einrichten (Web) – regression suite.
 * Runs against the TEST project only, with temporary accounts (admin API, secret key from
 * .env.local, never printed), deleted afterwards together with their files.
 *
 * Stripe: the states Stripe reports (in Prüfung, braucht etwas, gestoppt …) are simulated by
 * answering the browser's call to the server function "payouts" (action "status") in the
 * test; the database side of these states is covered by src/lib/shop-editor/payouts.db.test.ts.
 * One test starts the real embedded Stripe form in Stripe's TEST mode (creates a Stripe test
 * account without any personal data; such accounts stay in the Stripe sandbox).
 * Not covered here: the App part, and everything inside Stripe's forms (prefill, payout list,
 * schedule, bank account with Stripe's code) – that lives in Stripe's own frames.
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
const HAS_STRIPE_KEY = Boolean(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
const SHOP = 'http://localhost:3000'
const ADMIN = (process.env.ADMIN_URL ?? 'http://admin.localhost:3000').replace(/\/$/, '')
const PAYMENTS = '/konto/einstellungen/zahlungen-und-auszahlungen'

const run = Date.now().toString(36)
const password = 'Qa-' + crypto.randomUUID()
const opts = { auth: { persistSession: false, autoRefreshToken: false } }
const STORY = 'Wir drehen jede Tasse selbst an der Scheibe in unserer Werkstatt hinter dem Laden. '.repeat(3)
const HOURS = Object.fromEntries(
  ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'].map((d) => [d, ['mo', 'di', 'mi', 'do', 'fr'].includes(d) ? { open: true, ranges: [{ from: '10:00', to: '18:00' }] } : { open: false, ranges: [] }]),
)
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64')
const READY = { ship_enabled: true, ship_ready_from: 1, ship_ready_to: 3 }

let svc: SupabaseClient
const created: string[] = []
const admins: string[] = []

test.describe.configure({ mode: 'serial', timeout: 180_000 })

test.beforeAll(() => {
  test.skip(!IS_TEST || !URL_ || !SECRET, 'Only against the test project with the secret key')
  svc = createClient(URL_, SECRET, opts)
})

test.afterAll(async () => {
  if (!svc) return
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

async function makeUser(key: string, roles: string[] = [], appMeta: Record<string, unknown> = {}) {
  const email = `qa-p9-${key}-${run}@example.com`
  const { data, error } = await svc.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { first_name: 'Kim' },
    app_metadata: { ...(roles.length ? { roles } : {}), ...appMeta },
  })
  if (error) throw error
  created.push(data.user.id)
  const client = createClient(URL_, PUB, opts)
  const { error: signInError } = await client.auth.signInWithPassword({ email, password })
  if (signInError) throw signInError
  return { id: data.user.id, email, client }
}

/**
 * An approved seller with everything for publishing except (by default) payouts.
 * `payouts` = null: no Stripe account yet; otherwise a row in shop_payouts (fake account id).
 */
async function makeSeller(key: string, shop: Record<string, unknown> = {}, payouts: Record<string, unknown> | null = null) {
  const { id, email, client } = await makeUser(key, ['merchant'])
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
      photo_paths: [photo],
      ...READY,
      ...shop,
    })
    .select('id')
    .single()
  if (shopError) throw shopError
  // PROJ-10: publishing needs a product online
  await addOnlineProduct(svc, row.id)
  if (payouts) {
    const { error } = await svc.from('shop_payouts').insert({ shop_id: row.id, stripe_account_id: `acct_qa${run}${row.id.slice(0, 8)}`, ...payouts })
    if (error) throw error
  }
  await readOwnShop(client, () => crypto.randomUUID()) // first open: copies the photo
  return { id, email, client, shopId: row.id, appId: app.id as string, name }
}

async function signIn(page: Page, email: string, next = PAYMENTS) {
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

/** Stripe's answer for action "status", as the server function would pass it on. */
type Reported = Partial<{
  payout_has_account: boolean
  payout_charges_enabled: boolean
  payout_payouts_enabled: boolean
  payout_details_submitted: boolean
  payout_requirements: string[]
  payout_deadline: string | null
  payout_disabled_reason: string | null
  payout_held_cents: number
}>

/** Answers "status" in the browser; "session" goes to the real server function (or `session`). */
async function stripeReports(page: Page, state: Reported | 'down', session?: 'down') {
  await page.route('**/functions/v1/payouts', async (route) => {
    const action = (route.request().postDataJSON() as { action?: string } | null)?.action
    if (action === 'status') {
      if (state === 'down') return route.fulfill({ status: 502, contentType: 'application/json', body: JSON.stringify({ error: 'stripe' }) })
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ payouts: { payout_has_account: true, ...state } }) })
    }
    if (session === 'down') return route.fulfill({ status: 502, contentType: 'application/json', body: JSON.stringify({ error: 'stripe' }) })
    return route.continue()
  })
}

const status = (page: Page) => page.getByRole('region', { name: 'Status' })
const badge = (page: Page, text: string) => status(page).getByText(text, { exact: true })

// ---------------------------------------------------------------------------
// Noch nicht eingerichtet, Veröffentlichen gesperrt
// ---------------------------------------------------------------------------

test('Fehlt noch: „Das brauchst du“, Knopf „Auszahlungen einrichten“, Aufgabe auf „Heute“, Veröffentlichen gesperrt', async ({ page }) => {
  const s = await makeSeller('fehlt')
  await signIn(page, s.email, '/mein-laden')
  // "Heute" lists the step and leads to the payouts area
  const step = page.getByRole('link', { name: /Auszahlungen einrichten/ }).first()
  await expect(step).toBeVisible({ timeout: 60_000 })
  await step.click()
  await expect(page).toHaveURL(new RegExp(`${PAYMENTS}$`), { timeout: 60_000 })
  await expect(page.getByRole('heading', { name: 'Zahlungen & Auszahlungen', level: 2 })).toBeVisible()
  await expect(badge(page, 'Fehlt noch')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByRole('heading', { name: 'Das brauchst du' })).toBeVisible()
  for (const need of ['Ausweis oder Reisepass', 'Firmenangaben', 'IBAN']) await expect(page.getByText(need, { exact: true })).toBeVisible()
  await expect(page.getByText(/Stripe ist unser Zahlungspartner und prüft die Angaben/)).toBeVisible()
  // BUG-2: only what really goes to Stripe is promised
  await expect(page.getByText(/Deinen Ladennamen und deine E-Mail-Adresse haben wir schon eingetragen\./)).toBeVisible()
  await expect(page.getByText(/Adresse und E-Mail aus deinem Antrag/)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Auszahlungen einrichten' })).toBeEnabled({ timeout: 30_000 })
  // Publishing is refused, also past the interface
  expect((await s.client.rpc('shop_publish')).error?.message).toBe('missing')
  await page.goto(`${SHOP}/mein-laden/shop/einstellungen/sichtbarkeit`)
  await expect(page.getByRole('main').getByRole('button', { name: 'Laden veröffentlichen' })).toBeDisabled({ timeout: 60_000 })
})

test('Einrichtung: Stripe-Formular eingebettet in LOKALY, „Später weitermachen“, danach „Einrichtung fortsetzen“', async ({ page }) => {
  test.skip(!HAS_STRIPE_KEY, 'Stripe-Schlüssel fehlt in .env.local')
  const s = await makeSeller('einrichtung')
  await signIn(page, s.email)
  await page.getByRole('button', { name: 'Auszahlungen einrichten' }).click({ timeout: 60_000 })
  // Stripe's form runs in a frame inside LOKALY (no new page, no redirect to stripe.com)
  await expect(page.locator('iframe[src*="stripe.com"]').first()).toBeAttached({ timeout: 60_000 })
  await expect(page).toHaveURL(new RegExp(`${PAYMENTS}$`))
  expect(page.context().pages()).toHaveLength(1)
  // The account exists now (only the server knows its id)
  await expect.poll(async () => (await svc.from('shop_payouts').select('stripe_account_id').eq('shop_id', s.shopId).maybeSingle()).data?.stripe_account_id ?? '', { timeout: 30_000 }).toMatch(/^acct_/)
  await page.getByRole('button', { name: 'Später weitermachen' }).click()
  await expect(page.getByRole('button', { name: 'Einrichtung fortsetzen' })).toBeVisible({ timeout: 60_000 })
  // Coming back later: same place, still one account
  const first = (await svc.from('shop_payouts').select('stripe_account_id').eq('shop_id', s.shopId).single()).data!.stripe_account_id
  await page.reload()
  await expect(page.getByRole('button', { name: 'Einrichtung fortsetzen' })).toBeVisible({ timeout: 60_000 })
  await page.getByRole('button', { name: 'Einrichtung fortsetzen' }).click()
  await expect(page.locator('iframe[src*="stripe.com"]').first()).toBeAttached({ timeout: 60_000 })
  expect((await svc.from('shop_payouts').select('stripe_account_id').eq('shop_id', s.shopId).single()).data!.stripe_account_id).toBe(first)
})

// ---------------------------------------------------------------------------
// Zustände, die Stripe meldet
// ---------------------------------------------------------------------------

test('In Prüfung: Hinweis, dass es meist schnell geht; Laden noch nicht veröffentlichbar', async ({ page }) => {
  const s = await makeSeller('pruefung', {}, { details_submitted: true })
  await stripeReports(page, { payout_details_submitted: true })
  await signIn(page, s.email)
  await expect(badge(page, 'In Prüfung')).toBeVisible({ timeout: 60_000 })
  await expect(status(page)).toContainText(/meist/)
  await expect(page.getByRole('button', { name: /Auszahlungen einrichten|Einrichtung fortsetzen/ })).toHaveCount(0)
  expect((await s.client.rpc('shop_publish')).error?.message).toBe('missing')
})

test('Stripe braucht etwas: Liste in einfachen Worten mit Frist, „Fehlende Angaben nachreichen“; Laden verkauft weiter', async ({ page }) => {
  const s = await makeSeller('braucht', {}, { details_submitted: true, charges_enabled: true, payouts_enabled: true })
  await stripeReports(
    page,
    {
      payout_details_submitted: true,
      payout_charges_enabled: true,
      payout_payouts_enabled: true,
      payout_requirements: ['individual.verification.document', 'external_account'],
      payout_deadline: '2027-01-31T12:00:00Z',
    },
    'down',
  )
  await signIn(page, s.email)
  await expect(badge(page, 'Stripe braucht etwas von dir')).toBeVisible({ timeout: 60_000 })
  await expect(status(page).getByText('Stripe braucht bis 31. Januar 2027:')).toBeVisible()
  await expect(status(page).getByRole('listitem')).toHaveText(['Ausweis oder Reisepass', 'Bankkonto (IBAN)'])
  await expect(page.getByRole('button', { name: 'Fehlende Angaben nachreichen' })).toBeVisible()
  // Still sells: publishing works with payments accepted
  expect((await s.client.rpc('shop_publish')).error).toBeNull()
})

test('Zahlungen gestoppt, Auszahlungen pausiert, abgelehnt: deutlicher Hinweis und Aufgabe auf „Heute“', async ({ page }) => {
  const s = await makeSeller('gestoppt', {}, { details_submitted: true })
  // Payments stopped (something is missing)
  await stripeReports(page, { payout_details_submitted: true, payout_requirements: ['company.tax_id'], payout_disabled_reason: 'requirements.past_due' }, 'down')
  await signIn(page, s.email)
  await expect(badge(page, 'Zahlungen gestoppt')).toBeVisible({ timeout: 60_000 })
  await expect(status(page).getByRole('listitem')).toHaveText(['Steuernummer'])
  await expect(page.getByRole('button', { name: 'Fehlende Angaben nachreichen' })).toBeVisible()
  // Payouts paused only (bank account invalid): orders go on
  await page.unroute('**/functions/v1/payouts')
  await stripeReports(page, { payout_details_submitted: true, payout_charges_enabled: true, payout_payouts_enabled: false }, 'down')
  await page.reload()
  await expect(badge(page, 'Auszahlungen pausiert')).toBeVisible({ timeout: 60_000 })
  // Rejected by Stripe
  await page.unroute('**/functions/v1/payouts')
  await stripeReports(page, { payout_details_submitted: true, payout_disabled_reason: 'rejected.other' }, 'down')
  await page.reload()
  await expect(badge(page, 'Stripe kann dein Konto nicht freischalten')).toBeVisible({ timeout: 60_000 })
  await expect(page.getByRole('button', { name: 'Fehlende Angaben nachreichen' })).toHaveCount(0)
  // "Heute" shows the task card for a stored stop (as the webhook would store it)
  await page.unroute('**/functions/v1/payouts')
  await svc.from('shop_payouts').update({ requirements: ['company.tax_id'], disabled_reason: 'requirements.past_due' }).eq('shop_id', s.shopId)
  await page.goto(`${SHOP}/mein-laden`)
  await expect(page.getByText('Zahlungen gestoppt').first()).toBeVisible({ timeout: 60_000 })
})

test('Eingerichtet: Guthaben „Wartet auf Versand oder Abholung“, Stripe-Auszahlungen und Firmendaten; Laden veröffentlichbar', async ({ page }) => {
  const s = await makeSeller('eingerichtet', {}, { details_submitted: true, charges_enabled: true, payouts_enabled: true })
  await stripeReports(page, { payout_details_submitted: true, payout_charges_enabled: true, payout_payouts_enabled: true, payout_held_cents: 0 }, 'down')
  await signIn(page, s.email)
  await expect(badge(page, 'Eingerichtet')).toBeVisible({ timeout: 60_000 })
  await expect(page.getByRole('heading', { name: 'Guthaben und Auszahlungen' })).toBeVisible()
  await expect(page.getByText('Wartet auf Versand oder Abholung:')).toContainText('0,00')
  await expect(page.getByText(/Auszahlungsrhythmus \(Standard: täglich\)/)).toBeVisible()
  await expect(page.getByText(/bestätigt Stripe zuerst mit einem Code, dass du es bist/)).toBeVisible()
  await expect(page.getByText(/Die allererste Auszahlung kann bei Stripe ein paar Tage länger dauern/)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Firmendaten bei Stripe' })).toBeVisible()
  // No bank or ID data in LOKALY's own answer to the device
  const { data } = await s.client.rpc('shop_editor_state')
  expect(JSON.stringify(data)).not.toMatch(/iban|acct_|bank_last4|last4/i)
  expect((await s.client.rpc('shop_publish')).error).toBeNull()
})

test('Stripe nicht erreichbar: letzter bekannter Status, Hinweis mit „Erneut versuchen“, Einrichten gesperrt', async ({ page }) => {
  const s = await makeSeller('down', {}, { details_submitted: false })
  await stripeReports(page, 'down', 'down')
  await signIn(page, s.email)
  await expect(page.getByRole('alert').filter({ hasText: 'Stripe ist gerade nicht erreichbar, bitte versuch es gleich noch einmal.' })).toBeVisible({ timeout: 60_000 })
  await expect(badge(page, 'Fehlt noch')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Einrichtung fortsetzen' })).toBeDisabled()
  // Stripe is back: one click and it works again
  await page.unroute('**/functions/v1/payouts')
  await stripeReports(page, { payout_details_submitted: true })
  await page.getByRole('button', { name: 'Erneut versuchen' }).click()
  await expect(badge(page, 'In Prüfung')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByRole('alert').filter({ hasText: 'Stripe ist gerade nicht erreichbar' })).toHaveCount(0)
})

test('Laden schon vor PROJ-9 veröffentlicht: bleibt online, aber „noch nicht bestellbar“, bis Auszahlungen eingerichtet sind', async ({ page }) => {
  const slug = `qa-p9-alt-${run}`
  const s = await makeSeller('alt', { visibility: 'veroeffentlicht', slug, published_since: new Date().toISOString() })
  const anon = createClient(URL_, PUB, opts)
  const pub = (await anon.rpc('public_shop', { p_slug: slug })).data as { can_sell?: boolean } | null
  expect(pub).not.toBeNull()
  expect(pub?.can_sell).toBe(false)
  await signIn(page, s.email)
  await expect(page.getByText('Dein Laden ist veröffentlicht, aber noch nicht bestellbar.', { exact: false })).toBeVisible({ timeout: 60_000 })
  expect((await svc.from('shops').select('visibility').eq('id', s.shopId).single()).data!.visibility).toBe('veroeffentlicht')
})

// ---------------------------------------------------------------------------
// Zugang und Rechte
// ---------------------------------------------------------------------------

test('Gesperrter Zugang: nichts einrichten, Hinweis zum Guthaben; Server verweigert mit „gesperrt“', async ({ page }) => {
  const s = await makeSeller('gesperrt', { access: 'entzogen' })
  await signIn(page, s.email)
  await expect(page.getByText('Dein Laden ist gesperrt. Dein Guthaben zahlt Stripe trotzdem wie gewohnt aus. Bei Fragen schreib uns.')).toBeVisible({ timeout: 60_000 })
  await expect(page.getByRole('button', { name: /Auszahlungen einrichten|Einrichtung fortsetzen/ })).toHaveCount(0)
  for (const action of ['status', 'session']) {
    const { error } = await s.client.functions.invoke('payouts', { body: { action } })
    expect(await (error as { context?: Response }).context?.json()).toEqual({ error: 'gesperrt' })
  }
})

test('Freigabe entzogen (ohne Händler-Rolle): Bereich bleibt erreichbar, Guthaben nur zum Ansehen (BUG-1)', async ({ page }) => {
  test.skip(!HAS_STRIPE_KEY, 'Stripe-Schlüssel fehlt in .env.local')
  const s = await makeSeller('entzogen')
  // A real Stripe test account (created while the shop was still active)
  const { error: sessionError } = await s.client.functions.invoke('payouts', { body: { action: 'session' } })
  expect(sessionError).toBeNull()
  // Approval withdrawn: role gone, access withdrawn (as admin_revoke_seller does)
  await svc.from('shops').update({ access: 'entzogen' }).eq('id', s.shopId)
  await svc.auth.admin.updateUserById(s.id, { app_metadata: { roles: [] } })
  await signIn(page, s.email)
  await expect(page).toHaveURL(new RegExp(`${PAYMENTS}$`), { timeout: 60_000 })
  await expect(page.getByRole('heading', { name: 'Zahlungen & Auszahlungen', level: 2 })).toBeVisible()
  await expect(page.getByText('Dein Laden ist gesperrt. Dein Guthaben zahlt Stripe trotzdem wie gewohnt aus. Bei Fragen schreib uns.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Guthaben und Auszahlungen' })).toBeVisible()
  await expect(page.getByText('Ändern kannst du gerade nichts.', { exact: false })).toBeVisible()
  await expect(page.locator('iframe[src*="stripe.com"]').first()).toBeAttached({ timeout: 60_000 })
  await expect(page.getByRole('button', { name: /Auszahlungen einrichten|Einrichtung fortsetzen|Fehlende Angaben/ })).toHaveCount(0)
  // Server: only looking is allowed; setting up and the status update stay refused
  const fresh = createClient(URL_, PUB, opts)
  await fresh.auth.signInWithPassword({ email: s.email, password })
  const view = await fresh.functions.invoke('payouts', { body: { action: 'view' } })
  expect(view.error).toBeNull()
  expect(typeof (view.data as { clientSecret?: unknown }).clientSecret).toBe('string')
  for (const action of ['status', 'session']) {
    const { error } = await fresh.functions.invoke('payouts', { body: { action } })
    expect(await (error as { context?: Response }).context?.json()).toEqual({ error: 'gesperrt' })
  }
})

test('Nur ansehen ohne Stripe-Konto oder ohne eigenen Laden: „kein-konto“ bzw. „kein-zugang“', async () => {
  const s = await makeSeller('ohne-konto', { access: 'entzogen' })
  const none = await s.client.functions.invoke('payouts', { body: { action: 'view' } })
  expect(await (none.error as { context?: Response }).context?.json()).toEqual({ error: 'kein-konto' })
  const kunde = await makeUser('kunde-view')
  const other = await kunde.client.functions.invoke('payouts', { body: { action: 'view' } })
  expect(await (other.error as { context?: Response }).context?.json()).toEqual({ error: 'kein-zugang' })
})

test('Fremde und Kund:innen: kein Zugriff auf Auszahlungen, weder auf der Seite noch am Server', async ({ page }) => {
  const kunde = await makeUser('kunde')
  await signIn(page, kunde.email)
  await expect(page).toHaveURL(/\/konto\/einstellungen\/persoenliche-daten$/, { timeout: 60_000 })
  for (const action of ['status', 'session']) {
    const { error } = await kunde.client.functions.invoke('payouts', { body: { action } })
    expect(await (error as { context?: Response }).context?.json()).toEqual({ error: 'kein-zugang' })
  }
  // Unknown action, no sign-in
  const owner = await makeSeller('besitz', {}, { details_submitted: true })
  const bad = await owner.client.functions.invoke('payouts', { body: { action: 'delete' } })
  expect((bad.error as { context?: Response }).context?.status).toBe(400)
  const anon = createClient(URL_, PUB, opts)
  expect((await anon.functions.invoke('payouts', { body: { action: 'status' } })).error).not.toBeNull()
  // Nobody reads or writes shop_payouts directly, not even the owner
  expect((await owner.client.from('shop_payouts').select('*')).data ?? []).toEqual([])
  expect((await kunde.client.from('shop_payouts').select('*')).data ?? []).toEqual([])
  expect((await owner.client.from('shop_payouts').update({ charges_enabled: true }).eq('shop_id', owner.shopId).select()).data ?? []).toEqual([])
  // The server-only functions are closed to signed-in users
  expect((await owner.client.rpc('payouts_apply_account', { p_account: 'acct_x', p_state: {}, p_at: new Date().toISOString() })).error).not.toBeNull()
  expect((await owner.client.rpc('payouts_owner_context', { p_user: owner.id })).error).not.toBeNull()
  // The webhook only takes Stripe-signed messages
  const hook = await fetch(`${URL_}/functions/v1/stripe-webhook`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ type: 'account.updated', data: { object: { id: 'acct_x', charges_enabled: true } } }) })
  expect(hook.status).toBe(400)
})

test('Bildschirmbreiten 375, 768 und 1440 px: kein seitliches Überlaufen, vor und nach der Einrichtung', async ({ page }) => {
  const s = await makeSeller('breiten', {}, { details_submitted: true, charges_enabled: true, payouts_enabled: true })
  await stripeReports(page, { payout_details_submitted: true, payout_requirements: ['external_account'], payout_deadline: '2027-01-31T12:00:00Z' }, 'down')
  await signIn(page, s.email)
  await expect(badge(page, 'Zahlungen gestoppt')).toBeVisible({ timeout: 60_000 })
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.waitForTimeout(300)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow, `Überlauf bei ${width} px`).toBeLessThanOrEqual(0)
    await expect(status(page)).toBeInViewport({ ratio: 0.3 })
  }
})

// ---------------------------------------------------------------------------
// Admin-Panel: Status nur lesend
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

test('Admin: Detailseite zeigt „Auszahlungen: <Status>“ nur lesend, ohne Bank- oder Ausweisdaten', async ({ page, request }, info) => {
  // The admin panel is a desktop tool (web only); WebKit keeps no session on admin.localhost
  test.skip(info.project.name !== 'chromium', 'Admin-Panel nur am Computer (Chrome)')
  const res = await request.get(ADMIN + '/anmelden', { maxRedirects: 0 }).catch(() => null)
  test.skip(!res || res.status() !== 200, `Admin-Panel nicht erreichbar unter ${ADMIN}`)
  const s = await makeSeller('admin-sicht', {}, { details_submitted: true, charges_enabled: true, payouts_enabled: true, requirements: ['external_account'], bank_last4: '4321' })
  const email = `qa-p9-admin-${run}@example.com`
  const { data, error } = await svc.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { first_name: 'Ada' }, app_metadata: { roles: ['admin'] } })
  if (error) throw error
  created.push(data.user.id)
  admins.push(data.user.id)
  await page.goto(ADMIN + '/')
  await page.getByLabel('E-Mail-Adresse').fill(email)
  await page.getByLabel('Passwort', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
  await expect(page).toHaveURL(/\/zwei-faktor-einrichten/, { timeout: 60_000 })
  const key = page.getByLabel('Schlüssel', { exact: true })
  await expect(async () => {
    await page.getByRole('button', { name: /Schlüssel anzeigen/ }).click({ timeout: 2000 })
    await expect(key).toBeVisible({ timeout: 2000 })
  }).toPass({ timeout: 30_000 })
  await page.getByLabel('6-stelliger Code').fill(totp((await key.textContent())!.replace(/\s/g, '')))
  await page.waitForURL((u) => !u.pathname.includes('zwei-faktor'), { timeout: 60_000 })
  await page.goto(`${ADMIN}/verkaeuferinnen/${s.appId}`)
  await expect(page.getByText('Auszahlungen:', { exact: false })).toContainText('Stripe braucht etwas', { timeout: 60_000 })
  const html = await page.content()
  expect(html).not.toContain('4321')
  expect(html).not.toMatch(/acct_qa/)
})
