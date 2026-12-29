// @vitest-environment node
import crypto from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { payoutsFromRow, payoutStatus, type PayoutRow } from '@shared/shop-editor/payouts'

/**
 * PROJ-9: Integration tests of the payout database functions (shop_payouts, shop_publish,
 * shop_editor_state, public_shop, payouts_* for the Edge Functions). Run against the TEST
 * project only:
 *   DB_TESTS=1 npx vitest run src/lib/shop-editor
 * No Stripe call: the state Stripe would report is handed to payouts_apply_account directly,
 * as the webhook does. Temporary accounts via the admin API (secret key from .env.local,
 * never printed); webhook event ids of a run stay in private.stripe_events (harmless).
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
const JPG = Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP////////////////////////////////////////////////////////////////////////////////////8AAAsIAAEAAQEBEQD/xAAUAAEAAAAAAAAAAAAAAAAAAAAD/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQAAPwA//9k=', 'base64')

let svc: SupabaseClient
const created: string[] = []

interface Seller {
  id: string
  client: SupabaseClient
  shopId: string
  account: string
}

const word = (error: { code?: string; message?: string } | null) => (error?.code === 'P0001' ? error.message : (error?.message ?? null))

/** A state as the webhook stores it (all off by default). */
const stripeState = (o: Partial<Record<string, unknown>> = {}) => ({
  charges_enabled: false, payouts_enabled: false, details_submitted: false, requirements: [], deadline: null,
  disabled_reason: null, bank_last4: null, ...o,
})

let clock = Date.now()
/** Every call a little later, like successive Stripe messages. */
const later = () => new Date((clock += 60_000)).toISOString()

async function makeSeller(key: string): Promise<Seller> {
  const email = `qa-p9-${key}-${run}@example.com`
  const { data, error } = await svc.auth.admin.createUser({ email, password, email_confirm: true, app_metadata: { roles: ['merchant'] } })
  if (error) throw error
  const id = data.user.id
  created.push(id)
  const name = `Auszahlung QA ${key} ${run}`
  const { data: app, error: appError } = await svc
    .from('seller_applications')
    .insert({ user_id: id, status: 'entwurf', business_name: name, phone: '+49451123456', owner_first_name: 'Kim', owner_last_name: 'Holm' })
    .select('id')
    .single()
  if (appError) throw appError
  await svc.from('seller_applications').update({ status: 'freigegeben', decided_at: new Date().toISOString() }).eq('id', app.id)
  const { data: shop, error: shopError } = await svc
    .from('shops')
    .insert({
      owner_id: id, application_id: app.id, name, street: 'Hauptstraße', house_number: '5', postal_code: '23552', city: 'Lübeck',
      phone: '+49451123456', main_craft: 'keramik', story: STORY, website: 'https://example.com', photo_paths: [],
      pickup_enabled: true, pickup_ready_days: 1,
    })
    .select('id')
    .single()
  if (shopError) throw shopError
  const client = createClient(URL_, PUB, opts)
  const { error: signInError } = await client.auth.signInWithPassword({ email, password })
  if (signInError) throw signInError
  // one gallery photo, as the editor adds it
  const path = `${id}/${crypto.randomUUID()}.jpg`
  const up = await client.storage.from('shop-media').upload(path, JPG, { contentType: 'image/jpeg' })
  if (up.error) throw up.error
  const { error: imageError } = await client.rpc('shop_add_image', { p_kind: 'galerie', p_path: path })
  if (imageError) throw imageError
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
  return { id, client, shopId: shop.id, account: `acct_qa${run}${key}` }
}

const apply = (s: Seller, state: Record<string, unknown>, eventId?: string, at = later()) =>
  svc.rpc('payouts_apply_account', { p_account: s.account, p_state: state, p_at: at, p_event_id: eventId ?? null, p_event_type: eventId ? 'account.updated' : null })

async function mails(s: Seller): Promise<{ template: string; payload: Record<string, unknown> }[]> {
  const { data, error } = await svc.from('email_outbox').select('template, payload, created_at').eq('user_id', s.id).order('created_at')
  if (error) throw error
  return data ?? []
}

async function editorPayouts(s: Seller) {
  const { data, error } = await s.client.rpc('shop_editor_state')
  if (error) throw error
  return payoutsFromRow((data as { shop: PayoutRow }).shop)
}

describe.skipIf(!ENABLED)('PROJ-9 payouts database', () => {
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

  it('without payouts the editor shows "fehlt" and publishing is refused', async () => {
    const p = await editorPayouts(a)
    expect(p.hasAccount).toBe(false)
    expect(payoutStatus(p)).toBe('fehlt')
    expect(word((await a.client.rpc('shop_publish')).error)).toBe('missing')
  })

  it('only the server knows the account: no reading, no writing, no payouts_* for users or guests', async () => {
    const anon = createClient(URL_, PUB, opts)
    for (const client of [a.client, anon]) {
      expect((await client.from('shop_payouts').select('*')).data ?? []).toEqual([])
      expect((await client.from('shop_payouts').insert({ shop_id: a.shopId, stripe_account_id: 'acct_fake' })).error).not.toBeNull()
      expect((await client.rpc('payouts_owner_context', { p_user: a.id })).error).not.toBeNull()
      expect((await client.rpc('payouts_link_account', { p_shop: a.shopId, p_account: 'acct_fake' })).error).not.toBeNull()
      expect((await client.rpc('payouts_apply_account', { p_account: 'acct_fake', p_state: stripeState(), p_at: later() })).error).not.toBeNull()
      expect((await client.rpc('payouts_payout_failed', { p_account: 'acct_fake', p_amount_cents: 1, p_event_id: 'evt_x' })).error).not.toBeNull()
    }
  })

  it('owner context: prefill for the own shop, refusals for others and locked shops', async () => {
    const { data } = await svc.rpc('payouts_owner_context', { p_user: a.id })
    expect(data).toMatchObject({ shop_id: a.shopId, stripe_account_id: null, prefill: { name: `Auszahlung QA a ${run}`, first_name: 'Kim', last_name: 'Holm', website: 'https://example.com' } })
    expect((data as { prefill: { email: string } }).prefill.email).toContain('qa-p9-a-')
    expect((await svc.rpc('payouts_owner_context', { p_user: crypto.randomUUID() })).data).toEqual({ error: 'kein-zugang' })
    await svc.from('shops').update({ access: 'entzogen' }).eq('id', b.shopId)
    expect((await svc.rpc('payouts_owner_context', { p_user: b.id })).data).toEqual({ error: 'gesperrt' })
    await svc.from('shops').update({ access: 'aktiv' }).eq('id', b.shopId)
  })

  it('one account per shop: two devices at once, the first account wins', async () => {
    expect((await svc.rpc('payouts_link_account', { p_shop: a.shopId, p_account: a.account })).data).toBe(a.account)
    expect((await svc.rpc('payouts_link_account', { p_shop: a.shopId, p_account: `acct_qa${run}zweit` })).data).toBe(a.account)
    expect((await svc.rpc('payouts_link_account', { p_shop: b.shopId, p_account: b.account })).data).toBe(b.account)
    // unknown account: nothing happens
    expect((await svc.rpc('payouts_apply_account', { p_account: 'acct_unknown', p_state: stripeState(), p_at: later() })).data).toBeNull()
  })

  it('sent but not checked yet: "in Prüfung", still not publishable', async () => {
    expect((await apply(a, stripeState({ details_submitted: true }))).error).toBeNull()
    expect(payoutStatus(await editorPayouts(a))).toBe('in_pruefung')
    expect(word((await a.client.rpc('shop_publish')).error)).toBe('missing')
  })

  it('Stripe accepts payments: publishable, public page says can_sell, no mail yet', async () => {
    const { data, error } = await apply(a, stripeState({ charges_enabled: true, payouts_enabled: true, details_submitted: true, bank_last4: '3000' }))
    expect(error).toBeNull()
    expect(data).toMatchObject({ payout_has_account: true, payout_charges_enabled: true, payout_payouts_enabled: true })
    expect(payoutStatus(await editorPayouts(a))).toBe('eingerichtet')
    expect((await a.client.rpc('shop_publish')).error).toBeNull()
    const { data: slug } = await svc.from('shops').select('slug').eq('id', a.shopId).single()
    const { data: page } = await createClient(URL_, PUB, opts).rpc('public_shop', { p_slug: slug!.slug })
    expect((page as { can_sell: boolean }).can_sell).toBe(true)
    expect(await mails(a)).toEqual([])
  })

  it('mails on changes: needs something (with deadline), bank account changed, payouts paused, payments stopped', async () => {
    await apply(a, stripeState({ charges_enabled: true, payouts_enabled: true, details_submitted: true, bank_last4: '3000', requirements: ['individual.verification.document'], deadline: '2027-01-15T00:00:00Z' }))
    // same requirement again: no second mail
    await apply(a, stripeState({ charges_enabled: true, payouts_enabled: true, details_submitted: true, bank_last4: '3000', requirements: ['individual.verification.document'], deadline: '2027-01-15T00:00:00Z' }))
    await apply(a, stripeState({ charges_enabled: true, payouts_enabled: true, details_submitted: true, bank_last4: '1234' }))
    await apply(a, stripeState({ charges_enabled: true, payouts_enabled: false, details_submitted: true, bank_last4: '1234' }))
    await apply(a, stripeState({ charges_enabled: false, payouts_enabled: false, details_submitted: true, bank_last4: '1234', disabled_reason: 'requirements.past_due' }))
    const list = await mails(a)
    expect(list.map((m) => m.template)).toEqual(['payout_braucht_etwas', 'payout_bankkonto_geaendert', 'payout_auszahlungen_pausiert', 'payout_zahlungen_gestoppt'])
    expect(list[0].payload).toMatchObject({ first_name: 'Kim', business_name: `Auszahlung QA a ${run}` })
    expect(String(list[0].payload.deadline)).toMatch(/^2027-01-15/)
    expect(list[1].payload.last4).toBe('1234')
    expect(payoutStatus(await editorPayouts(a))).toBe('gestoppt')
    // a published shop stays visible, but can no longer sell
    const { data: shop } = await svc.from('shops').select('visibility, slug').eq('id', a.shopId).single()
    expect(shop!.visibility).toBe('veroeffentlicht')
    const { data: page } = await createClient(URL_, PUB, opts).rpc('public_shop', { p_slug: shop!.slug })
    expect((page as { can_sell: boolean }).can_sell).toBe(false)
  })

  it('every Stripe message counts once, and a late older state changes nothing', async () => {
    const ready = stripeState({ charges_enabled: true, payouts_enabled: true, details_submitted: true, bank_last4: '5555' })
    const evt = `evt_qa_${run}_b1`
    await apply(b, ready, evt)
    await apply(b, stripeState({ details_submitted: true }), evt) // same id again: ignored
    expect(payoutStatus(await editorPayouts(b))).toBe('eingerichtet')
    await apply(b, stripeState({ details_submitted: true }), undefined, new Date(clock - 3_600_000).toISOString()) // older
    expect(payoutStatus(await editorPayouts(b))).toBe('eingerichtet')
    expect(await mails(b)).toEqual([])
  })

  it('failed payout: one mail with the amount, also when Stripe sends it twice', async () => {
    const evt = `evt_qa_${run}_po1`
    expect((await svc.rpc('payouts_payout_failed', { p_account: b.account, p_amount_cents: 12345, p_event_id: evt })).data).toBe(true)
    expect((await svc.rpc('payouts_payout_failed', { p_account: b.account, p_amount_cents: 12345, p_event_id: evt })).data).toBe(false)
    const list = await mails(b)
    expect(list.map((m) => m.template)).toEqual(['payout_fehlgeschlagen'])
    expect(list[0].payload.amount_cents).toBe(12345)
  })

  it('the answer has exactly the payout fields the devices read (no bank or ID data)', async () => {
    const { data: fields, error } = await apply(b, stripeState({ charges_enabled: true, payouts_enabled: true, details_submitted: true, bank_last4: '5555' }))
    expect(error).toBeNull()
    expect(Object.keys(fields as object).sort()).toEqual(
      ['payout_charges_enabled', 'payout_deadline', 'payout_details_submitted', 'payout_disabled_reason', 'payout_has_account', 'payout_held_cents', 'payout_payouts_enabled', 'payout_requirements', 'payout_updated_at'],
    )
  })
})
