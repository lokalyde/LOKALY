// @vitest-environment node
import crypto from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { productsApi, readOwnProduct, readOwnProducts } from '@shared/products/client'
import type { Product } from '@shared/products/product'
import { productMediaPath } from '@shared/products/state'

/**
 * PROJ-10: Integration tests of the product functions (product_*), the storage rule for
 * the subfolder "produkte", the public read functions and the additions to the shop
 * (publish needs a product, numbers in shop_editor_state). Through the same shared code
 * the website and the app use. Run against the TEST project only:
 *   DB_TESTS=1 npx vitest run src/lib/products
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
const DESCRIPTION = 'Handgedrehter Becher aus Steinzeug, innen glasiert, spülmaschinenfest.'
const JPG = Buffer.from(
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64',
)

let svc: SupabaseClient
const created: string[] = []

interface Seller {
  id: string
  client: SupabaseClient
  shopId: string
  api: ReturnType<typeof productsApi>
}

const word = (error: { code?: string; message?: string } | null) => (error?.code === 'P0001' ? error.message : (error?.message ?? null))

async function makeSeller(name: string, { ship = false } = {}): Promise<Seller> {
  const email = `qa-p10-${name}-${run}@example.com`
  const { data, error } = await svc.auth.admin.createUser({ email, password, email_confirm: true, app_metadata: { roles: ['merchant'] } })
  if (error) throw error
  const id = data.user.id
  created.push(id)
  const { data: app, error: appError } = await svc
    .from('seller_applications')
    .insert({ user_id: id, status: 'entwurf', business_name: `Töpferei ${name}`, phone: '+49451123456' })
    .select('id')
    .single()
  if (appError) throw appError
  await svc.from('seller_applications').update({ status: 'freigegeben', decided_at: new Date().toISOString() }).eq('id', app.id)
  const { data: shop, error: shopError } = await svc
    .from('shops')
    .insert({
      owner_id: id,
      application_id: app.id,
      name: `Töpferei ${name} ${run}`,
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
      pickup_enabled: !ship,
      pickup_ready_days: 1,
      ship_enabled: ship,
      ship_ready_from: ship ? 1 : null,
      ship_ready_to: ship ? 3 : null,
    })
    .select('id')
    .single()
  if (shopError) throw shopError
  const { error: payoutError } = await svc
    .from('shop_payouts')
    .insert({ shop_id: shop.id, stripe_account_id: `acct_qa${run}${shop.id.slice(0, 8)}`, charges_enabled: true, payouts_enabled: true, details_submitted: true })
  if (payoutError) throw payoutError
  // Publishing the shop needs a shop picture (PROJ-7)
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
  return { id, client, shopId: shop.id, api: productsApi(client, { newId: () => crypto.randomUUID() }) }
}

async function upload(s: Seller, folder: 'produkte' | null = 'produkte'): Promise<string> {
  const path = folder ? productMediaPath(s.id, 'image/jpeg', crypto.randomUUID()) : `${s.id}/${crypto.randomUUID()}.jpg`
  const { error } = await s.client.storage.from('shop-media').upload(path, JPG, { contentType: 'image/jpeg' })
  if (error) throw error
  return path
}

function ok<T>(result: { ok: true; value: T } | { ok: false; message: string }): T {
  if (!result.ok) throw new Error(result.message)
  return result.value
}

/** A complete pottery product, published. */
async function onlineProduct(s: Seller): Promise<Product> {
  let p = ok(await s.api.create(await upload(s)))
  p = ok(await s.api.save(p.id, 'name', { name: 'Becher Nordsee', description: DESCRIPTION }, p))
  p = ok(await s.api.save(p.id, 'kategorie', { category: 'keramik' }, p))
  p = ok(await s.api.save(p.id, 'preis', { priceCents: 2490, stock: 3 }, p))
  return ok(await s.api.publish(p.id))
}

const visitor = () => createClient(URL_, PUB, opts)

describe.skipIf(!ENABLED)('PROJ-10 Produktverwaltung (Datenbank)', { timeout: 60_000 }, () => {
  let a: Seller
  let b: Seller

  beforeAll(async () => {
    svc = createClient(URL_, SECRET, opts)
    a = await makeSeller('a')
    b = await makeSeller('b', { ship: true })
  }, 60_000)

  afterAll(async () => {
    if (!svc) return
    for (const id of created) {
      for (const folder of [id, `${id}/produkte`]) {
        const { data } = await svc.storage.from('shop-media').list(folder, { limit: 1000 })
        const paths = (data ?? []).filter((f) => f.id).map((f) => `${folder}/${f.name}`)
        if (paths.length) await svc.storage.from('shop-media').remove(paths)
      }
      await svc.auth.admin.deleteUser(id)
    }
  }, 60_000)

  it('creates a draft at the first photo, only in the own subfolder "produkte"', async () => {
    const draft = ok(await a.api.create(await upload(a)))
    expect(draft.status).toBe('entwurf')
    expect(draft.images).toHaveLength(1)
    expect(draft.images[0].url).toContain('token=')
    expect(draft.stock).toBe(1)

    // Not into someone else's folder, not deeper than "produkte"
    const foreign = await a.client.storage.from('shop-media').upload(`${b.id}/produkte/${crypto.randomUUID()}.jpg`, JPG, { contentType: 'image/jpeg' })
    expect(foreign.error).not.toBeNull()
    const deep = await a.client.storage.from('shop-media').upload(`${a.id}/produkte/x/${crypto.randomUUID()}.jpg`, JPG, { contentType: 'image/jpeg' })
    expect(deep.error).not.toBeNull()
    // A shop picture path (outside "produkte") is not a product photo
    const { error } = await a.client.rpc('product_create', { p_path: await upload(a, null) })
    expect(word(error)).toBe('invalid_file')
  })

  it('shows each seller only their own products', async () => {
    const mine = ok(await a.api.create(await upload(a)))
    const list = await readOwnProducts(b.client)
    expect(list.kind === 'ok' && list.products.some((p) => p.id === mine.id)).toBe(false)
    expect((await readOwnProduct(b.client, mine.id)).kind).toBe('weg')
    expect((await b.api.save(mine.id, 'material', { material: 'Ton' }, mine)).ok).toBe(false)
    // Tables are not readable directly by others, and not writable at all
    const { data } = await b.client.from('products').select('id').eq('id', mine.id)
    expect(data).toEqual([])
    const { error } = await a.client.from('products').update({ status: 'online' }).eq('id', mine.id)
    expect(error).not.toBeNull()
    const still = await readOwnProduct(a.client, mine.id)
    expect(still.kind === 'ok' && still.product.status).toBe('entwurf')
  })

  it('saves pages, checks the rules and notices changes from elsewhere', async () => {
    let p = ok(await a.api.create(await upload(a)))
    const opened = p
    p = ok(await a.api.save(p.id, 'name', { name: 'Becher', description: DESCRIPTION }, p))
    expect(p.name).toBe('Becher')
    expect(p.lastStep).toBe('name')
    // Opened before the change: "inzwischen geändert", with the fresh product
    const stale = await a.api.save(p.id, 'name', { name: 'Tasse', description: DESCRIPTION }, opened)
    expect(stale.ok === false && stale.code).toBe('conflict')
    expect(stale.ok === false && stale.product?.name).toBe('Becher')
    // Rules in the database too (bypassing the device check)
    const { error } = await a.client.rpc('product_save', { p_id: p.id, p_step: 'preis', p_values: { priceCents: 10, stock: 1 }, p_before: { priceCents: null, stock: 1 } })
    expect(word(error)).toBe('invalid')
    const unknown = await a.client.rpc('product_save', { p_id: p.id, p_step: 'kategorie', p_values: { category: 'waffen' }, p_before: { category: null } })
    expect(word(unknown.error)).toBe('invalid')
  })

  it('stores food information with allergens and alcohol content', async () => {
    let p = ok(await a.api.create(await upload(a)))
    p = ok(await a.api.save(p.id, 'kategorie', { category: 'getraenke' }, p))
    p = ok(await a.api.save(p.id, 'alkohol', { alcohol: true }, p))
    const food = { quantity: { amount: 0.5, unit: 'l' }, ingredients: 'Äpfel, Hefe', allergens: ['sulfite'], noAllergens: false, alcoholVolume: 6.5, alcohol: true }
    p = ok(await a.api.save(p.id, 'lebensmittel', food, p))
    expect(p.quantity).toEqual({ amount: 0.5, unit: 'l' })
    expect(p.allergens).toEqual(['sulfite'])
    expect(p.alcoholVolume).toBe(6.5)
    // Saving again with what was loaded is no conflict (numbers compare by value)
    p = ok(await a.api.save(p.id, 'lebensmittel', { ...food, ingredients: 'Äpfel, Hefe, Wasser' }, p))
    expect(p.ingredients).toBe('Äpfel, Hefe, Wasser')
    // Pottery drops the food answers
    p = ok(await a.api.save(p.id, 'kategorie', { category: 'keramik' }, p))
    expect([p.alcohol, p.quantity, p.ingredients, p.allergens]).toEqual([null, null, '', []])
  })

  it('publishes only complete products', async () => {
    let p = ok(await a.api.create(await upload(a)))
    const early = await a.api.publish(p.id)
    expect(early.ok === false && early.code).toBe('regel')
    p = ok(await a.api.save(p.id, 'name', { name: 'Becher Nordsee', description: DESCRIPTION }, p))
    p = ok(await a.api.save(p.id, 'kategorie', { category: 'keramik' }, p))
    p = ok(await a.api.save(p.id, 'preis', { priceCents: 2490, stock: 3 }, p))
    p = ok(await a.api.publish(p.id))
    expect(p.status).toBe('online')
    expect(p.firstPublishedAt).not.toBeNull()
  })

  it('needs shipping data when the shop ships', async () => {
    let p = ok(await b.api.create(await upload(b)))
    p = ok(await b.api.save(p.id, 'name', { name: 'Vase Ostsee', description: DESCRIPTION }, p))
    p = ok(await b.api.save(p.id, 'kategorie', { category: 'keramik' }, p))
    p = ok(await b.api.save(p.id, 'preis', { priceCents: 4900, stock: 2 }, p))
    expect((await b.api.publish(p.id)).ok).toBe(false)
    p = ok(await b.api.save(p.id, 'versand', { weightG: 800, sizeCm: [30, 20, 15] }, p))
    expect(p.sizeCm).toEqual([30, 20, 15])
    expect(ok(await b.api.publish(p.id)).status).toBe('online')
  })

  it('keeps at least one photo on a published product, orders and removes photos', async () => {
    let p = await onlineProduct(a)
    const only = await a.api.removeImage(p.id, p.images[0].id)
    expect(only.ok === false && only.code).toBe('regel')
    p = ok(await a.api.addImage(p.id, await upload(a)))
    p = ok(await a.api.addImage(p.id, await upload(a)))
    const [first, second, third] = p.images.map((i) => i.id)
    p = ok(await a.api.reorderImages(p.id, [third, first, second]))
    expect(p.images.map((i) => i.id)).toEqual([third, first, second])
    expect((await a.api.reorderImages(p.id, [third, first])).ok).toBe(false)
    const removedPath = p.images[0].path
    p = ok(await a.api.removeImage(p.id, third))
    expect(p.images.map((i) => i.id)).toEqual([first, second])
    const { data } = await a.client.storage.from('shop-media').list(`${a.id}/produkte`, { search: removedPath.split('/').pop() })
    expect(data ?? []).toHaveLength(0)
  })

  it('allows at most 10 photos', async () => {
    let p = ok(await a.api.create(await upload(a)))
    for (let i = 0; i < 9; i++) p = ok(await a.api.addImage(p.id, await upload(a)))
    expect(p.images).toHaveLength(10)
    const full = await a.api.addImage(p.id, await upload(a))
    expect(full.ok === false && full.message).toMatch(/höchstens 10/)
  })

  it('hides, shows again and changes the stock', async () => {
    let p = await onlineProduct(a)
    p = ok(await a.api.setHidden(p.id, true))
    expect(p.status).toBe('ausgeblendet')
    p = ok(await a.api.setHidden(p.id, false))
    expect(p.status).toBe('online')
    p = ok(await a.api.setStock(p.id, 0))
    expect(p.stock).toBe(0)
    const { error } = await a.client.rpc('product_set_stock', { p_id: p.id, p_stock: 10000 })
    expect(word(error)).toBe('invalid')
  })

  it('duplicates with copies of the photos', async () => {
    const original = await onlineProduct(a)
    const copy = ok(await a.api.duplicate(original))
    expect(copy.status).toBe('entwurf')
    expect(copy.name).toBe('Kopie von Becher Nordsee')
    expect(copy.stock).toBe(1)
    expect(copy.images).toHaveLength(1)
    expect(copy.images[0].path).not.toBe(original.images[0].path)
    // Deleting the original leaves the copy's photo
    ok(await a.api.remove(original.id))
    const again = await readOwnProduct(a.client, copy.id)
    expect(again.kind === 'ok' && again.product.images).toHaveLength(1)
  })

  it('turns a published product into a draft when the new category asks for more', async () => {
    const p = await onlineProduct(a)
    const changed = ok(await a.api.save(p.id, 'kategorie', { category: 'lebensmittel' }, p))
    expect(changed.status).toBe('entwurf')
  })

  it('shows public photos only for online products of a published, active shop', async () => {
    const p = await onlineProduct(a)
    const imageId = p.images[0].id
    const ask = async () => (await visitor().rpc('public_product_image', { p_id: imageId })).data
    expect(await ask()).toBeNull() // shop not published yet

    // The shop now has a product online: publishing works
    const counts = (await a.client.rpc('shop_editor_state')).data as { products: { online: number } }
    expect(counts.products.online).toBeGreaterThan(0)
    const { error: publishError } = await a.client.rpc('shop_publish')
    expect(publishError).toBeNull()
    expect(await ask()).toMatchObject({ mime: 'image/jpeg' })
    expect((await visitor().rpc('public_product', { p_id: p.id })).data).toMatchObject({ name: 'Becher Nordsee', price_cents: 2490 })

    ok(await a.api.setHidden(p.id, true))
    expect(await ask()).toBeNull()
    ok(await a.api.setHidden(p.id, false))
    ok(await a.api.remove(p.id))
    expect(await ask()).toBeNull()
    expect((await readOwnProduct(a.client, p.id)).kind).toBe('weg')
  })

  it('does not publish a shop without a product online', async () => {
    const { error } = await b.client.rpc('shop_publish')
    // b has an online product from the shipping test; hide it to test the rule
    expect(error).toBeNull()
    await b.client.rpc('shop_unpublish')
    const list = await readOwnProducts(b.client)
    for (const p of list.kind === 'ok' ? list.products : []) if (p.status === 'online') ok(await b.api.setHidden(p.id, true))
    const again = await b.client.rpc('shop_publish')
    expect(word(again.error)).toBe('missing')
    const state = (await b.client.rpc('shop_editor_state')).data as { products: { online: number; need_shipping: number } }
    expect(state.products.online).toBe(0)
  })

  it('refuses changes of a locked shop but still lists its products', async () => {
    const p = ok(await a.api.create(await upload(a)))
    await svc.from('shops').update({ access: 'entzogen' }).eq('id', a.shopId)
    try {
      const refused = await a.api.save(p.id, 'material', { material: 'Ton' }, p)
      expect(refused.ok === false && refused.code).toBe('gesperrt')
      const list = await readOwnProducts(a.client)
      expect(list.kind === 'ok' && list.products.length).toBeGreaterThan(0)
      expect((await visitor().rpc('public_product_image', { p_id: p.images[0].id })).data).toBeNull()
    } finally {
      await svc.from('shops').update({ access: 'aktiv' }).eq('id', a.shopId)
    }
  })
})
