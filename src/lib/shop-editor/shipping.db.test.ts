// @vitest-environment node
import crypto from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { ratesFromRow, sectionBase, shopFromState, type EditorStateRow } from '@shared/shop-editor/state'
import { sectionSchemas } from '@shared/shop-editor/schemas'

/**
 * PROJ-8: Integration tests of shipping and pickup in the shop editor database functions
 * (shop_save_section 'versand', shop_editor_state, shop_publish, public_shop) and of the
 * price list functions. Run against the TEST project only:
 *   DB_TESTS=1 npx vitest run src/lib/shop-editor
 * Temporary accounts via the admin API (secret key from .env.local, never printed).
 * The price list is written with the current DHL sandbox prices only, so a run leaves it
 * as the daily refresh would.
 */

try {
  process.loadEnvFile('.env.local')
} catch {
  // variables may come from the environment
}

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
const PUB = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ''
const SECRET = process.env.SUPABASE_SECRET_KEY ?? ''
const ENABLED = process.env.DB_TESTS === '1' && process.env.NEXT_PUBLIC_APP_ENV === 'test' && Boolean(URL_ && SECRET)

const opts = { auth: { persistSession: false, autoRefreshToken: false } }
const run = Date.now().toString(36)
const password = 'Qa-' + crypto.randomUUID()
const STORY = 'Wir drehen jede Tasse selbst an der Scheibe in unserer Werkstatt hinter dem Laden. '.repeat(3)

/** DHL sandbox prices as of 2026-12-17 (same as fetch-shipping-rates writes). */
const tier = (code: string, name: string, price: number, w: number, l: number, b: number, h: number) => ({
  code, kind: 'stufe', name, price_cents: price, max_weight_g: w, max_length_cm: l, max_width_cm: b, max_height_cm: h, source: 'dhl',
})
const RATES = [
  tier('PAECKS', 'Päckchen S', 449, 1000, 35, 25, 5),
  tier('PAECK', 'Päckchen M', 519, 1000, 60, 30, 15),
  tier('PAK02', 'Paket bis 2 kg', 619, 2000, 60, 30, 15),
  tier('PAK05', 'Paket bis 5 kg', 769, 5000, 120, 60, 60),
  tier('PAK10', 'Paket bis 10 kg', 1149, 10000, 120, 60, 60),
  tier('PAK20', 'Paket bis 20 kg', 1999, 20000, 120, 60, 60),
  tier('PAK31', 'Paket bis 31,5 kg', 2499, 31500, 120, 60, 60),
  { code: 'ASP', kind: 'service', name: 'Alterssichtprüfung', price_cents: 199, max_weight_g: null, max_length_cm: null,
    max_width_cm: null, max_height_cm: null, source: 'dhl' },
]

const SHIP = {
  shipEnabled: true, warensendung: false, readyFrom: 1, readyTo: 2, extraItemCents: 100, freeFromCents: 5000,
  pickupEnabled: false, pickupReadyDays: null, pickupHoldDays: 7, pickupNote: '',
}

let svc: SupabaseClient
const created: string[] = []

interface Seller {
  id: string
  client: SupabaseClient
  shopId: string
}

const word = (error: { code?: string; message?: string } | null) => (error?.code === 'P0001' ? error.message : (error?.message ?? null))

async function makeSeller(name: string): Promise<Seller> {
  const email = `qa-p8-${name}-${run}@example.com`
  const { data, error } = await svc.auth.admin.createUser({ email, password, email_confirm: true, app_metadata: { roles: ['merchant'] } })
  if (error) throw error
  const id = data.user.id
  created.push(id)
  const { data: app, error: appError } = await svc
    .from('seller_applications')
    .insert({ user_id: id, status: 'entwurf', business_name: `Versand QA ${name} ${run}`, phone: '+49451123456' })
    .select('id')
    .single()
  if (appError) throw appError
  await svc.from('seller_applications').update({ status: 'freigegeben', decided_at: new Date().toISOString() }).eq('id', app.id)
  const { data: shop, error: shopError } = await svc
    .from('shops')
    .insert({
      owner_id: id, application_id: app.id, name: `Versand QA ${name} ${run}`, street: 'Hauptstraße', house_number: '5',
      postal_code: '23552', city: 'Lübeck', phone: '+49451123456', main_craft: 'keramik', story: STORY,
      website: 'https://example.com', photo_paths: [],
    })
    .select('id')
    .single()
  if (shopError) throw shopError
  // PROJ-9: publishing needs payouts that Stripe accepts (no real Stripe account behind it)
  const { error: payoutError } = await svc
    .from('shop_payouts')
    .insert({ shop_id: shop.id, stripe_account_id: `acct_qa${run}${shop.id.slice(0, 8)}`, charges_enabled: true, payouts_enabled: true, details_submitted: true })
  if (payoutError) throw payoutError
  const client = createClient(URL_, PUB, opts)
  const { error: signInError } = await client.auth.signInWithPassword({ email, password })
  if (signInError) throw signInError
  // PROJ-10: publishing a shop needs at least one product online
  const { error: productError } = await svc.from('products').insert({
    shop_id: shop.id,
    status: 'online',
    name: 'Becher QA',
    description: 'Handgedrehter Becher aus Steinzeug, nur für den Test.',
    category: 'keramik',
    price_cents: 1500,
  })
  if (productError) throw productError
  return { id, client, shopId: shop.id }
}

async function state(s: Seller): Promise<EditorStateRow> {
  const { data, error } = await s.client.rpc('shop_editor_state')
  if (error) throw error
  return data as EditorStateRow
}

/** Saves like the devices do: values checked by the shared schema, "before" from the state. */
async function save(s: Seller, values: Record<string, unknown>, before?: unknown) {
  const shop = shopFromState(await state(s), (p) => p)
  const parsed = sectionSchemas.versand.parse(values)
  return s.client.rpc('shop_save_section', {
    p_section: 'versand', p_values: parsed, p_before: before === undefined ? sectionBase(shop, 'versand') : before, p_force: false,
  })
}

/** Saves raw values (what a manipulated device could send). */
const saveRaw = (s: Seller, values: Record<string, unknown>) =>
  s.client.rpc('shop_save_section', { p_section: 'versand', p_values: values, p_before: null, p_force: true })

async function addPhoto(s: Seller) {
  const path = `${s.id}/${crypto.randomUUID()}.png`
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64')
  const up = await s.client.storage.from('shop-media').upload(path, png, { contentType: 'image/png' })
  if (up.error) throw up.error
  const { error } = await s.client.rpc('shop_add_image', { p_kind: 'galerie', p_path: path })
  if (error) throw error
}

describe.skipIf(!ENABLED)('PROJ-8 shipping and pickup database', () => {
  let a: Seller
  let b: Seller

  beforeAll(async () => {
    svc = createClient(URL_, SECRET, opts)
    a = await makeSeller('a')
    b = await makeSeller('b')
  }, 60_000)

  afterAll(async () => {
    if (!svc) return
    for (const id of created) {
      const { data: files } = await svc.storage.from('shop-media').list(id)
      if (files?.length) await svc.storage.from('shop-media').remove(files.map((f) => `${id}/${f.name}`))
      await svc.auth.admin.deleteUser(id).catch(() => undefined)
    }
  }, 60_000)

  it('price list: only the refresh may write it; same prices change nothing; everyone can read it', async () => {
    expect((await a.client.rpc('shipping_rates_apply', { p_rates: RATES })).error).not.toBeNull()
    expect((await a.client.rpc('shipping_rates_failed', { p_message: 'x' })).error).not.toBeNull()
    expect((await a.client.from('shipping_rates').select('code')).data ?? []).toEqual([])

    const first = await svc.rpc('shipping_rates_apply', { p_rates: RATES })
    expect(first.error).toBeNull()
    const again = await svc.rpc('shipping_rates_apply', { p_rates: RATES })
    expect(again.data).toEqual({ changed: 0 })
    expect(word((await svc.rpc('shipping_rates_apply', { p_rates: [] })).error)).toBe('invalid')

    const anon = createClient(URL_, PUB, opts)
    const rates = ratesFromRow((await anon.rpc('public_shipping_rates')).data)
    expect(rates.tiers.map((t) => t.code)).toEqual(['PAECKS', 'PAECK', 'PAK02', 'PAK05', 'PAK10', 'PAK20', 'PAK31'])
    expect(rates.tiers[2]).toMatchObject({ name: 'Paket bis 2 kg', priceCents: 619, maxWeightG: 2000, maxCm: [60, 30, 15] })
    expect(rates.ageCheckCents).toBe(199)
    expect(rates.updatedAt).not.toBeNull()
  })

  it('a new shop starts with everything off; the editor gets the price list', async () => {
    const st = await state(a)
    expect(st.shop).toMatchObject({
      ship_enabled: false, ship_warensendung: false, ship_ready_from: null, ship_ready_to: null, ship_extra_item_cents: 0,
      ship_free_from_cents: null, pickup_enabled: false, pickup_ready_days: null, pickup_hold_days: 7, pickup_note: '',
    })
    expect(ratesFromRow(st.shipping_rates).tiers).toHaveLength(7)
  })

  it('saves shipping and pickup, and notices a change on another device', async () => {
    expect((await save(a, SHIP)).error).toBeNull()
    let shop = shopFromState(await state(a), (p) => p)
    expect(shop.shipping).toMatchObject({ shipEnabled: true, readyFrom: 1, readyTo: 2, extraItemCents: 100, freeFromCents: 5000 })

    const stale = sectionBase(shop, 'versand')
    expect((await save(a, { ...SHIP, pickupEnabled: true, pickupReadyDays: 0, pickupNote: '  Bitte klingeln  ' })).error).toBeNull()
    shop = shopFromState(await state(a), (p) => p)
    expect(shop.shipping).toMatchObject({ pickupEnabled: true, pickupReadyDays: 0, pickupNote: 'Bitte klingeln' })

    // The other device still has the old state.
    expect(word((await save(a, { ...SHIP, extraItemCents: 0 }, stale)).error)).toBe('conflict')

    // Switched-off options keep their choices.
    expect((await save(a, { ...SHIP, shipEnabled: false, pickupEnabled: true, pickupReadyDays: 0 })).error).toBeNull()
    shop = shopFromState(await state(a), (p) => p)
    expect(shop.shipping).toMatchObject({ shipEnabled: false, readyFrom: 1, readyTo: 2, freeFromCents: 5000 })
  })

  it('refuses values outside the rules (checked on the server, not only on the device)', async () => {
    const bad: Record<string, unknown>[] = [
      { ...SHIP, readyFrom: null },
      { ...SHIP, readyFrom: 3, readyTo: 2 },
      { ...SHIP, readyFrom: 0 },
      { ...SHIP, readyTo: 11 },
      { ...SHIP, readyFrom: 1.5 },
      { ...SHIP, extraItemCents: 501 },
      { ...SHIP, extraItemCents: -1 },
      { ...SHIP, extraItemCents: null },
      { ...SHIP, freeFromCents: 999 },
      { ...SHIP, freeFromCents: 50001 },
      { ...SHIP, pickupEnabled: true, pickupReadyDays: null },
      { ...SHIP, pickupReadyDays: 11 },
      { ...SHIP, pickupHoldDays: 2 },
      { ...SHIP, pickupHoldDays: 15 },
      { ...SHIP, pickupNote: 'x'.repeat(201) },
      { ...SHIP, pickupNote: null },
      { ...SHIP, shipEnabled: 'ja' },
      { ...SHIP, readyFrom: '1' },
      // No Warensendung price yet: cannot be switched on.
      { ...SHIP, warensendung: true },
    ]
    for (const values of bad) expect(word((await saveRaw(b, values)).error), JSON.stringify(values)).toBe('invalid')
    expect((await state(b)).shop.ship_enabled).toBe(false)
  })

  it('publishing needs shipping or pickup; a published shop keeps at least one', async () => {
    await addPhoto(b)
    expect(word((await b.client.rpc('shop_publish')).error)).toBe('missing')
    expect((await save(b, { ...SHIP, shipEnabled: false, pickupEnabled: true, pickupReadyDays: 1 })).error).toBeNull()
    expect((await b.client.rpc('shop_publish')).error).toBeNull()

    expect(word((await save(b, { ...SHIP, shipEnabled: false, pickupEnabled: false })).error)).toBe('needs_option')
    expect((await save(b, { ...SHIP, pickupEnabled: false })).error).toBeNull() // switch over to shipping only
    expect((await state(b)).shop).toMatchObject({ ship_enabled: true, pickup_enabled: false })
  })

  it('public page shows shipping and pickup only when switched on', async () => {
    const slug = (await state(b)).shop.slug as string
    const anon = createClient(URL_, PUB, opts)
    let pub = (await anon.rpc('public_shop', { p_slug: slug })).data
    expect(pub.shipping).toEqual({ warensendung: false, ready_from: 1, ready_to: 2, extra_item_cents: 100, free_from_cents: 5000 })
    expect(pub.pickup).toBeNull()

    expect((await save(b, { ...SHIP, pickupEnabled: true, pickupReadyDays: 2, pickupHoldDays: 10, pickupNote: 'Hintereingang' })).error).toBeNull()
    pub = (await anon.rpc('public_shop', { p_slug: slug })).data
    expect(pub.pickup).toEqual({ ready_days: 2, hold_days: 10, note: 'Hintereingang' })
  })

  it('a shop published before PROJ-8 stays published and can set up an option', async () => {
    // Simulates the old state: published, nothing set up.
    await svc.from('shops').update({ ship_enabled: false, pickup_enabled: false }).eq('id', b.shopId)
    expect((await state(b)).shop.visibility).toBe('veroeffentlicht')
    expect((await save(b, { ...SHIP, pickupEnabled: false })).error).toBeNull()
  })

  it('locked access and other people cannot change shipping', async () => {
    await svc.from('shops').update({ access: 'entzogen' }).eq('id', a.shopId)
    expect(word((await saveRaw(a, SHIP)).error)).toBe('gesperrt')
    await svc.from('shops').update({ access: 'aktiv' }).eq('id', a.shopId)

    const anon = createClient(URL_, PUB, opts)
    expect((await anon.rpc('shop_save_section', { p_section: 'versand', p_values: SHIP, p_before: null, p_force: true })).error).not.toBeNull()
    expect((await a.client.rpc('admin_shipping_rates_status')).error).not.toBeNull()
  })
})
