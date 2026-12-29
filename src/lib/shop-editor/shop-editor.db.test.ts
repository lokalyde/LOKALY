// @vitest-environment node
import crypto from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * PROJ-7: Integration tests of the shop editor database functions (shop_*), the storage
 * rules of shop-media and the public read functions. Run against the TEST project only:
 *   DB_TESTS=1 npx vitest run src/lib/shop-editor
 * Temporary accounts via the admin API (secret key from .env.local, never printed),
 * deleted afterwards together with their files.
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
// 1×1 pixel pictures
const JPG = Buffer.from(
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64',
)
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64')

let svc: SupabaseClient
const created: string[] = []

interface Seller {
  id: string
  client: SupabaseClient
  shopId: string
  appId: string
}

const word = (error: { code?: string; message?: string } | null) => (error?.code === 'P0001' ? error.message : (error?.message ?? null))

async function makeSeller(name: string, shopName: string, city = 'Lübeck'): Promise<Seller> {
  const email = `qa-p7-${name}-${run}@example.com`
  const { data, error } = await svc.auth.admin.createUser({ email, password, email_confirm: true, app_metadata: { roles: ['merchant'] } })
  if (error) throw error
  const id = data.user.id
  created.push(id)
  const { data: app, error: appError } = await svc
    .from('seller_applications')
    .insert({ user_id: id, status: 'entwurf', business_name: shopName, phone: '+49451123456' })
    .select('id')
    .single()
  if (appError) throw appError
  await svc.from('seller_applications').update({ status: 'freigegeben', decided_at: new Date().toISOString() }).eq('id', app.id)
  const photo = `${id}/${crypto.randomUUID()}-foto.jpg`
  const up = await svc.storage.from('trade-documents').upload(photo, JPG, { contentType: 'image/jpeg' })
  if (up.error) throw up.error
  const { data: shop, error: shopError } = await svc
    .from('shops')
    .insert({
      owner_id: id,
      application_id: app.id,
      name: shopName,
      street: 'Hauptstraße',
      house_number: '5',
      postal_code: '23552',
      city,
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
  return { id, client, shopId: shop.id, appId: app.id }
}

type State = {
  shop: Record<string, unknown> & { name: string; public_phone: string; slug: string | null; visibility: string }
  images: { id: string; kind: string; storage_path: string; position: number; is_cover: boolean }[]
  special_days: { id: string; from: string; to: string }[]
  pending_photos: string[] | null
  today: string
}

async function state(s: Seller): Promise<State> {
  const { data, error } = await s.client.rpc('shop_editor_state')
  if (error) throw error
  return data as State
}

async function upload(s: Seller, body: Buffer = PNG, type = 'image/png'): Promise<string> {
  const path = `${s.id}/${crypto.randomUUID()}.${type === 'image/png' ? 'png' : 'jpg'}`
  const { error } = await s.client.storage.from('shop-media').upload(path, body, { contentType: type })
  if (error) throw error
  return path
}

const events = async (appId: string) =>
  ((await svc.from('seller_review_events').select('kind, text').eq('application_id', appId).order('at')).data ?? []) as { kind: string; text: string | null }[]

const nameBase = (st: State) => ({ name: st.shop.name })
const day = (today: string, plus: number) => {
  const d = new Date(`${today}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + plus)
  return d.toISOString().slice(0, 10)
}

describe.skipIf(!ENABLED)('PROJ-7 shop editor database', () => {
  let a: Seller
  let b: Seller

  beforeAll(async () => {
    svc = createClient(URL_, SECRET, opts)
    a = await makeSeller('a', `Töpferei QA ${run}`)
    b = await makeSeller('b', `Töpferei QA ${run}`, 'Eutin')
  }, 60_000)

  afterAll(async () => {
    if (!svc) return
    for (const id of created) {
      for (const bucket of ['shop-media', 'trade-documents']) {
        const { data: files } = await svc.storage.from(bucket).list(id)
        if (files?.length) await svc.storage.from(bucket).remove(files.map((f) => `${id}/${f.name}`))
      }
      await svc.from('trade_document_retention').delete().eq('owner_id', id)
      await svc.auth.admin.deleteUser(id).catch(() => undefined)
    }
  }, 60_000)

  it('first open: copies the application photos once and suggests the application phone', async () => {
    let st = await state(a)
    expect(st.pending_photos).toHaveLength(1)
    expect(st.shop.public_phone).toBe('')
    const target = `${a.id}/${crypto.randomUUID()}.jpg`
    const copy = await a.client.storage.from('trade-documents').copy(st.pending_photos![0], target, { destinationBucket: 'shop-media' })
    expect(copy.error).toBeNull()
    // Someone else's application photo is refused.
    const foreign = await a.client.rpc('shop_init_images', { p_items: [{ source: `${b.id}/x.jpg`, path: target }] })
    expect(word(foreign.error)).toBe('invalid')
    const init = await a.client.rpc('shop_init_images', { p_items: [{ source: st.pending_photos![0], path: target }] })
    expect(init.data).toBe(true)
    st = await state(a)
    expect(st.pending_photos).toBeNull()
    expect(st.images).toMatchObject([{ kind: 'galerie', position: 0, is_cover: true, storage_path: target }])
    expect(st.shop.public_phone).toBe('+49451123456')
    expect(st.shop.show_phone).toBe(false)
    expect((await a.client.rpc('shop_init_images', { p_items: [] })).data).toBe(false)
    // b starts without photos
    expect((await b.client.rpc('shop_init_images', { p_items: [] })).data).toBe(true)
  })

  it('saves a section, notices a change on another device, and records name changes', async () => {
    const st = await state(a)
    const newName = `Töpferei Holm QA ${run}`
    expect((await a.client.rpc('shop_save_section', { p_section: 'name', p_values: { name: newName }, p_before: nameBase(st) })).error).toBeNull()
    // Same old base again: changed in between.
    const stale = await a.client.rpc('shop_save_section', { p_section: 'name', p_values: { name: 'Anders' }, p_before: nameBase(st) })
    expect(word(stale.error)).toBe('conflict')
    const forced = await a.client.rpc('shop_save_section', { p_section: 'name', p_values: { name: newName }, p_before: nameBase(st), p_force: true })
    expect(forced.error).toBeNull()
    const ev = await events(a.appId)
    expect(ev.filter((e) => e.kind === 'laden_name_geaendert')).toHaveLength(1)
    expect(ev.find((e) => e.kind === 'laden_name_geaendert')!.text).toBe(`${st.shop.name} → ${newName}`)
    const shop = (await svc.from('shops').select('name_address_changed_at').eq('id', a.shopId).single()).data!
    expect(shop.name_address_changed_at).not.toBeNull()
  })

  it('moves the region with the postcode and records address changes', async () => {
    const st = await state(a)
    const before = { street: st.shop.street, houseNumber: st.shop.house_number, postalCode: st.shop.postal_code, city: st.shop.city }
    const res = await a.client.rpc('shop_save_section', {
      p_section: 'adresse',
      p_values: { street: 'Am Markt', houseNumber: '1a', postalCode: '20095', city: 'Hamburg' },
      p_before: before,
    })
    expect(res.error).toBeNull()
    expect((await state(a)).shop.region).toBeNull()
    expect((await events(a.appId)).some((e) => e.kind === 'laden_adresse_geaendert' && e.text!.endsWith('→ Am Markt 1a, 20095 Hamburg'))).toBe(true)
    await a.client.rpc('shop_save_section', {
      p_section: 'adresse',
      p_values: { street: 'Hauptstraße', houseNumber: '5', postalCode: '23552', city: 'Lübeck' },
      p_before: null,
      p_force: true,
    })
    expect((await state(a)).shop.region).toBe('luebeck')
  })

  it('refuses invalid values', async () => {
    const save = (p_section: string, p_values: unknown) => a.client.rpc('shop_save_section', { p_section, p_values, p_before: null, p_force: true })
    expect(word((await save('geschichte', { story: 'zu kurz' })).error)).toBe('invalid')
    expect(word((await save('name', { name: 'A' })).error)).toBe('invalid')
    expect(word((await save('gewerk', { mainCraft: 'gibtsnicht', extraCrafts: [], otherCraft: '' })).error)).toBe('invalid')
    expect(word((await save('gewerk', { mainCraft: 'sonstiges', extraCrafts: [], otherCraft: '' })).error)).toBe('invalid')
    expect(word((await save('highlights', { highlights: ['gibtsnicht'] })).error)).toBe('invalid')
    expect(word((await save('kontakt', { publicPhone: '12345', showPhone: false, publicEmail: '', showEmail: false })).error)).toBe('invalid')
    expect(word((await save('kontakt', { publicPhone: '', showPhone: true, publicEmail: '', showEmail: false })).error)).toBe('invalid')
    const badHours = { mo: { open: true, ranges: [{ from: '18:00', to: '10:00' }] } }
    expect(word((await save('oeffnungszeiten', { openingHours: badHours, openingHoursNote: '' })).error)).toBe('invalid')
    expect(word((await save('website', { website: 'x' })).error)).toBe('invalid')
    const ok = await save('kontakt', { publicPhone: '+49451999999', showPhone: true, publicEmail: 'Laden@Example.com', showEmail: true })
    expect(ok.error).toBeNull()
    expect((await state(a)).shop.public_email).toBe('laden@example.com')
  })

  it('adds, sorts and removes pictures; the cover moves on', async () => {
    const p2 = await upload(a)
    const p3 = await upload(a, JPG, 'image/jpeg')
    expect((await a.client.rpc('shop_add_image', { p_kind: 'galerie', p_path: p2 })).error).toBeNull()
    expect((await a.client.rpc('shop_add_image', { p_kind: 'galerie', p_path: p3 })).error).toBeNull()
    let st = await state(a)
    const [first, second, third] = st.images.filter((i) => i.kind === 'galerie').sort((x, y) => x.position - y.position)
    expect(third.storage_path).toBe(p3)
    // Reorder needs exactly the gallery's pictures.
    expect(word((await a.client.rpc('shop_reorder_images', { p_ids: [third.id, first.id] })).error)).toBe('conflict')
    expect((await a.client.rpc('shop_reorder_images', { p_ids: [third.id, first.id, second.id] })).error).toBeNull()
    expect((await a.client.rpc('shop_set_cover', { p_id: second.id })).error).toBeNull()
    st = await state(a)
    expect(st.images.find((i) => i.id === third.id)!.position).toBe(0)
    expect(st.images.filter((i) => i.is_cover).map((i) => i.id)).toEqual([second.id])
    // Removing the cover: the first photo becomes the cover, positions close up.
    const removed = await a.client.rpc('shop_remove_image', { p_id: second.id })
    expect(removed.data).toBe(second.storage_path)
    st = await state(a)
    const gal = st.images.filter((i) => i.kind === 'galerie').sort((x, y) => x.position - y.position)
    expect(gal.map((i) => [i.id, i.position, i.is_cover])).toEqual([
      [third.id, 0, true],
      [first.id, 1, false],
    ])
    expect(word((await a.client.rpc('shop_set_cover', { p_id: crypto.randomUUID() })).error)).toBe('not_found')
  })

  it('keeps one portrait and one logo; replacing gives back the old file', async () => {
    const l1 = await upload(a)
    const l2 = await upload(a)
    const r1 = await a.client.rpc('shop_add_image', { p_kind: 'logo', p_path: l1 })
    expect(r1.data).toMatchObject({ removed: null })
    const r2 = await a.client.rpc('shop_add_image', { p_kind: 'logo', p_path: l2 })
    expect(r2.data).toMatchObject({ removed: l1 })
    expect(r2.data.id).not.toBe(r1.data.id)
    expect((await state(a)).images.filter((i) => i.kind === 'logo')).toHaveLength(1)
    // The same file cannot be registered twice.
    expect(word((await a.client.rpc('shop_add_image', { p_kind: 'portraet', p_path: l2 })).error)).toBe('invalid_file')
  })

  it('storage: only the own folder, only active sellers, files in use stay', async () => {
    const foreign = await a.client.storage.from('shop-media').upload(`${b.id}/${crypto.randomUUID()}.png`, PNG, { contentType: 'image/png' })
    expect(foreign.error).not.toBeNull()
    const pdf = await a.client.storage.from('shop-media').upload(`${a.id}/${crypto.randomUUID()}.png`, Buffer.from('%PDF-1.4'), { contentType: 'application/pdf' })
    expect(pdf.error).not.toBeNull()
    // Registering a file that does not exist or lies in another folder fails.
    expect(word((await a.client.rpc('shop_add_image', { p_kind: 'galerie', p_path: `${a.id}/${crypto.randomUUID()}.png` })).error)).toBe('invalid_file')
    const bFile = await upload(b)
    expect(word((await a.client.rpc('shop_add_image', { p_kind: 'galerie', p_path: bFile })).error)).toBe('invalid_file')
    // b cannot read a's pictures, neither the files nor the rows.
    const st = await state(a)
    const used = st.images[0].storage_path
    expect((await b.client.storage.from('shop-media').createSignedUrl(used, 60)).error).not.toBeNull()
    expect((await b.client.from('shop_images').select('id').eq('shop_id', a.shopId)).data).toEqual([])
    // A file in use cannot be deleted directly.
    await a.client.storage.from('shop-media').remove([used])
    expect((await svc.storage.from('shop-media').list(a.id, { search: used.split('/')[1] })).data).toHaveLength(1)
    // Unused files can.
    await b.client.storage.from('shop-media').remove([bFile])
    expect((await svc.storage.from('shop-media').list(b.id, { search: bFile.split('/')[1] })).data).toHaveLength(0)
  })

  it('special days: overlap, past and holiday rules', async () => {
    const st = await state(a)
    const t = st.today
    const save = (entry: Record<string, unknown>) => a.client.rpc('shop_save_special_day', { p_entry: entry })
    const vac = await save({ kind: 'urlaub', from: day(t, 10), to: day(t, 14), closed: false, ranges: [{ from: '10:00', to: '12:00' }], note: 'Betriebsferien' })
    expect(vac.error).toBeNull()
    expect(word((await save({ kind: 'tag', from: day(t, 12), to: day(t, 12), closed: true, ranges: [], note: '' })).error)).toBe('special_overlap')
    expect(word((await save({ kind: 'tag', from: day(t, -1), to: day(t, -1), closed: true, ranges: [], note: '' })).error)).toBe('special_past')
    expect(word((await save({ kind: 'tag', from: day(t, 3), to: day(t, 4), closed: true, ranges: [], note: '' })).error)).toBe('special_invalid')
    expect(word((await save({ kind: 'tag', from: day(t, 3), to: day(t, 3), closed: false, ranges: [], note: '' })).error)).toBe('special_invalid')
    expect(word((await save({ kind: 'tag', from: day(t, 3), to: day(t, 3), closed: true, ranges: [], note: 'x'.repeat(81) })).error)).toBe('special_invalid')
    const sunday = await save({ kind: 'tag', from: day(t, 3), to: day(t, 3), closed: false, ranges: [{ from: '12:00', to: '17:00' }], note: 'Verkaufsoffen' })
    expect(sunday.error).toBeNull()
    // Editing keeps its own dates out of the overlap check.
    expect((await save({ id: vac.data, kind: 'urlaub', from: day(t, 10), to: day(t, 15), closed: true, ranges: [], note: '' })).error).toBeNull()
    const days = (await state(a)).special_days
    expect(days.map((d) => d.from)).toEqual([day(t, 3), day(t, 10)])
    // The holiday is stored closed and without hours.
    const row = (await svc.from('shop_special_days').select('closed, ranges, date_to').eq('id', vac.data).single()).data!
    expect(row).toMatchObject({ closed: true, ranges: [], date_to: day(t, 15) })
    // Running holiday (started yesterday) can be ended today.
    const running = (await svc
      .from('shop_special_days')
      .insert({ shop_id: a.shopId, kind: 'urlaub', date_from: day(t, -1), date_to: day(t, 1), closed: true })
      .select('id')
      .single()).data!
    expect((await save({ id: running.id, kind: 'urlaub', from: day(t, -1), to: t, closed: true, ranges: [], note: '' })).error).toBeNull()
    expect((await a.client.rpc('shop_delete_special_day', { p_id: sunday.data })).error).toBeNull()
    expect((await state(a)).special_days).toHaveLength(2)
  })

  it('at most 30 upcoming special days', async () => {
    const t = (await state(b)).today
    const rows = Array.from({ length: 30 }, (_, i) => ({ shop_id: b.shopId, kind: 'tag', date_from: day(t, 40 + i), date_to: day(t, 40 + i), closed: true }))
    expect((await svc.from('shop_special_days').insert(rows)).error).toBeNull()
    const res = await b.client.rpc('shop_save_special_day', { p_entry: { kind: 'tag', from: day(t, 100), to: day(t, 100), closed: true, ranges: [], note: '' } })
    expect(word(res.error)).toBe('special_max')
  })

  it('publishes with a fixed address, public fields only, and goes offline', async () => {
    expect(word((await b.client.rpc('shop_publish')).error)).toBe('missing') // b has no photo
    expect((await a.client.rpc('shop_publish')).error).toBeNull()
    let st = await state(a)
    expect(st.shop.visibility).toBe('veroeffentlicht')
    const slug = st.shop.slug!
    expect(slug).toBe(`toepferei-holm-qa-${run}`)

    // Visitors: public fields only, internal phone and website never.
    const anon = createClient(URL_, PUB, opts)
    const pub = (await anon.rpc('public_shop', { p_slug: slug })).data
    expect(pub).toMatchObject({ name: st.shop.name, phone: '+49451999999', email: 'laden@example.com', region: 'luebeck' })
    expect(JSON.stringify(pub)).not.toContain('example.com/')
    expect(JSON.stringify(pub)).not.toContain('+49451123456')
    expect(pub.images.length).toBeGreaterThan(0)
    const img = (await anon.rpc('public_shop_image', { p_id: pub.images[0].id })).data
    expect(img).toMatchObject({ mime: expect.stringMatching(/^image\//) })

    // BUG-3: no direct reading of the shop table without sign-in.
    const direct = await anon.from('shops').select('phone').eq('id', a.shopId)
    expect(direct.data ?? []).toEqual([])

    // A published shop keeps at least one photo; a required field cannot be emptied.
    const gal = st.images.filter((i) => i.kind === 'galerie')
    for (const g of gal.slice(1)) await a.client.rpc('shop_remove_image', { p_id: g.id })
    expect(word((await a.client.rpc('shop_remove_image', { p_id: gal[0].id })).error)).toBe('needs_photo')

    // Renaming keeps the address; a second shop with the same name gets the city.
    await a.client.rpc('shop_save_section', { p_section: 'name', p_values: { name: 'Ganz Anders' }, p_before: null, p_force: true })
    expect((await state(a)).shop.slug).toBe(slug)
    await b.client.rpc('shop_save_section', { p_section: 'name', p_values: { name: `Töpferei Holm QA ${run}` }, p_before: null, p_force: true })
    await b.client.rpc('shop_add_image', { p_kind: 'galerie', p_path: await upload(b) })
    expect((await b.client.rpc('shop_publish')).error).toBeNull()
    expect((await state(b)).shop.slug).toBe(`toepferei-holm-qa-${run}-eutin`)

    expect((await a.client.rpc('shop_unpublish')).error).toBeNull()
    st = await state(a)
    expect(st.shop.visibility).toBe('entwurf')
    expect(st.shop.slug).toBe(slug)
    expect((await anon.rpc('public_shop', { p_slug: slug })).data).toBeNull()
    expect((await anon.rpc('public_shop_image', { p_id: pub.images[0].id })).data).toBeNull()
    const kinds = (await events(a.appId)).map((e) => e.kind)
    expect(kinds).toContain('laden_veroeffentlicht')
    expect(kinds).toContain('laden_offline')
  })

  it('locked access: nothing can be read or changed, nothing is public', async () => {
    const st = await state(b)
    await svc.from('shops').update({ access: 'entzogen' }).eq('id', b.shopId)
    expect(word((await b.client.rpc('shop_editor_state')).error)).toBe('gesperrt')
    expect(word((await b.client.rpc('shop_save_section', { p_section: 'name', p_values: { name: 'Neu' }, p_before: null, p_force: true })).error)).toBe('gesperrt')
    expect(word((await b.client.rpc('shop_unpublish')).error)).toBe('gesperrt')
    const anon = createClient(URL_, PUB, opts)
    expect((await anon.rpc('public_shop', { p_slug: st.shop.slug })).data).toBeNull()
    const up = await b.client.storage.from('shop-media').upload(`${b.id}/${crypto.randomUUID()}.png`, PNG, { contentType: 'image/png' })
    expect(up.error).not.toBeNull()
    // Reinstated: back in the previous state.
    await svc.from('shops').update({ access: 'aktiv' }).eq('id', b.shopId)
    expect((await anon.rpc('public_shop', { p_slug: st.shop.slug })).data).not.toBeNull()
  })

  it('someone without a shop gets nothing; another seller cannot change this shop', async () => {
    const email = `qa-p7-c-${run}@example.com`
    const { data } = await svc.auth.admin.createUser({ email, password, email_confirm: true })
    created.push(data.user!.id)
    const c = createClient(URL_, PUB, opts)
    await c.auth.signInWithPassword({ email, password })
    expect((await c.rpc('shop_editor_state')).data).toBeNull()
    expect(word((await c.rpc('shop_publish')).error)).toBe('no_shop')
    const anon = createClient(URL_, PUB, opts)
    expect((await anon.rpc('shop_editor_state')).error).not.toBeNull()
    // b's functions only ever touch b's shop: a's picture id is unknown to b.
    const aImage = (await state(a)).images[0].id
    expect(word((await b.client.rpc('shop_remove_image', { p_id: aImage })).error)).toBe('not_found')
    expect(word((await b.client.rpc('shop_set_cover', { p_id: aImage })).error)).toBe('not_found')
  })

  it('cleanup helper lists only for the secret key', async () => {
    expect((await a.client.rpc('shop_media_orphans', { p_limit: 5 })).error).not.toBeNull()
    expect((await svc.rpc('shop_media_orphans', { p_limit: 5 })).error).toBeNull()
  })
})
