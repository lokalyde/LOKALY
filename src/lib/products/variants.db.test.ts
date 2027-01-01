// @vitest-environment node
import crypto from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { productsApi, readOwnProduct } from '@shared/products/client'
import type { Product, Variant } from '@shared/products/product'
import { productMediaPath } from '@shared/products/state'
import { tableValues } from '@shared/products/variants'

/**
 * PROJ-11: Integration tests of the variants (options, values, variants) through the same
 * shared code the website and the app use. Run against the TEST project only:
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

async function makeSeller(name: string): Promise<Seller> {
  const email = `qa-p11-${name}-${run}@example.com`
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
      pickup_enabled: true,
      pickup_ready_days: 1,
      ship_enabled: false,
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
  return { id, client, shopId: shop.id, api: productsApi(client, { newId: () => crypto.randomUUID() }) }
}

async function upload(s: Seller): Promise<string> {
  const path = productMediaPath(s.id, 'image/jpeg', crypto.randomUUID())
  const { error } = await s.client.storage.from('shop-media').upload(path, JPG, { contentType: 'image/jpeg' })
  if (error) throw error
  return path
}

function ok<T>(result: { ok: true; value: T } | { ok: false; message: string }): T {
  if (!result.ok) throw new Error(result.message)
  return result.value
}

/** Options as the options page sends them (ids of existing options and values kept). */
interface OptionInput {
  id: string | null
  name: string
  photos: boolean
  values: { id: string | null; name: string; imageId: string | null }[]
}
const optionsOf = (p: Product): { options: OptionInput[] } => ({
  options: p.options.map((o) => ({ id: o.id, name: o.name, photos: o.photos, values: o.values.map((v) => ({ id: v.id, name: v.name, imageId: v.imageId })) })),
})

/** The table as the table page sends it, with changes per variant. */
function tableOf(p: Product, change: (v: Variant, i: number) => Partial<Variant> = () => ({}), surcharges: { valueId: string; cents: number | null }[] = []) {
  return {
    surcharges,
    variants: p.variants.map((v, i) => {
      const c = { ...v, ...change(v, i) }
      return { id: c.id, priceCents: c.priceCustom ? c.priceCents : null, stock: c.stock, sku: c.sku, active: c.active, quantityAmount: c.quantityAmount }
    }),
  }
}

const valueId = (p: Product, name: string) => p.options.flatMap((o) => o.values).find((v) => v.name === name)!.id
const variantOf = (p: Product, ...names: string[]) =>
  p.variants.find((v) => names.every((n) => v.valueIds.includes(valueId(p, n))) && v.valueIds.length === names.length)!

/** A pottery draft with name, category and base price 24,90 €, sold in variants Farbe × Größe (2 × 2). */
async function variantDraft(s: Seller): Promise<Product> {
  let p = ok(await s.api.create(await upload(s)))
  p = ok(await s.api.save(p.id, 'name', { name: 'Becher Nordsee', description: DESCRIPTION }, p))
  p = ok(await s.api.save(p.id, 'kategorie', { category: 'keramik' }, p))
  p = ok(await s.api.save(p.id, 'preis', { priceCents: 2490, stock: 1 }, p))
  p = ok(await s.api.save(p.id, 'ausfuehrungen', { hasVariants: true }, p))
  const options = {
    options: [
      { id: null, name: 'Farbe', photos: true, values: [{ id: null, name: 'Blau', imageId: p.images[0].id }, { id: null, name: 'Sand', imageId: null }] },
      { id: null, name: 'Größe', photos: false, values: [{ id: null, name: 'Klein', imageId: null }, { id: null, name: 'Groß', imageId: null }] },
    ],
  }
  return ok(await s.api.save(p.id, 'merkmale', options, p))
}

/** variantDraft with stock 2 everywhere and 3 € surcharge for "Groß", published. */
async function variantOnline(s: Seller): Promise<Product> {
  let p = await variantDraft(s)
  p = ok(await s.api.save(p.id, 'varianten', tableOf(p, () => ({ stock: 2 }), [{ valueId: valueId(p, 'Groß'), cents: 300 }]), p))
  return ok(await s.api.publish(p.id))
}

const visitor = () => createClient(URL_, PUB, opts)

describe.skipIf(!ENABLED)('PROJ-11 Produktvarianten (Datenbank)', { timeout: 90_000 }, () => {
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
      for (const folder of [id, `${id}/produkte`]) {
        const { data } = await svc.storage.from('shop-media').list(folder, { limit: 1000 })
        const paths = (data ?? []).filter((f) => f.id).map((f) => `${folder}/${f.name}`)
        if (paths.length) await svc.storage.from('shop-media').remove(paths)
      }
      await svc.auth.admin.deleteUser(id)
    }
  }, 60_000)

  it('makes the variants from the options: base price, empty stock, photo per value', async () => {
    const p = await variantDraft(a)
    expect(p.hasVariants).toBe(true)
    expect(p.options.map((o) => o.name)).toEqual(['Farbe', 'Größe'])
    expect(p.options[0].values.map((v) => v.name)).toEqual(['Blau', 'Sand'])
    expect(p.options[0].values[0].imageId).toBe(p.images[0].id)
    expect(p.variants).toHaveLength(4)
    expect(p.variants.every((v) => v.priceCents === 2490 && !v.priceCustom && v.stock === null && v.active && v.sku === '')).toBe(true)
    // value ids in the order of the options
    expect(variantOf(p, 'Sand', 'Groß').valueIds).toEqual([valueId(p, 'Sand'), valueId(p, 'Groß')])
    // Not complete yet: stock missing
    const early = await a.api.publish(p.id)
    expect(early.ok === false && early.code).toBe('regel')
  })

  it('saves the table: surcharges, own prices, stock, article numbers; the base price moves only suggested prices', async () => {
    let p = await variantDraft(a)
    const big = valueId(p, 'Groß')
    p = ok(
      await a.api.save(
        p.id,
        'varianten',
        tableOf(p, (v, i) => ({ stock: i, sku: `BN-${i}`, ...(v.valueIds.includes(valueId(p, 'Sand')) && v.valueIds.includes(big) ? { priceCents: 3500, priceCustom: true } : {}) }), [
          { valueId: big, cents: 300 },
        ]),
        p,
      ),
    )
    expect(p.options[1].values.find((v) => v.id === big)!.surchargeCents).toBe(300)
    expect(variantOf(p, 'Blau', 'Groß').priceCents).toBe(2790)
    expect(variantOf(p, 'Blau', 'Klein').priceCents).toBe(2490)
    expect(variantOf(p, 'Sand', 'Groß')).toMatchObject({ priceCents: 3500, priceCustom: true })
    expect(p.variants.map((v) => v.sku).sort()).toEqual(['BN-0', 'BN-1', 'BN-2', 'BN-3'])

    // Saving again with what was loaded is no conflict; a table opened before is one
    const opened = p
    p = ok(await a.api.save(p.id, 'preis', { priceCents: 2990, stock: p.stock }, p))
    expect(variantOf(p, 'Blau', 'Klein').priceCents).toBe(2990)
    expect(variantOf(p, 'Blau', 'Groß').priceCents).toBe(3290)
    expect(variantOf(p, 'Sand', 'Groß').priceCents).toBe(3500)
    const stale = await a.api.save(p.id, 'varianten', tableOf(opened), opened)
    expect(stale.ok === false && stale.code).toBe('conflict')
    p = ok(await a.api.save(p.id, 'varianten', tableOf(p, () => ({ stock: 5 })), p))
    expect(p.variants.every((v) => v.stock === 5)).toBe(true)

    // The bulk price change of the list (tableValues) sends the same table
    const table = tableValues(p)
    expect(table.variants).toHaveLength(4)
    expect(ok(await a.api.save(p.id, 'varianten', table, p)).variants).toHaveLength(4)
  })

  it('checks the table in the database too', async () => {
    const p = await variantDraft(a)
    const rpc = (values: unknown) => a.client.rpc('product_save', { p_id: p.id, p_step: 'varianten', p_values: values, p_before: null, p_force: true })
    const base = tableOf(p, () => ({ stock: 1 }))
    // none active, active without stock, same article number twice, a variant missing, a foreign id
    expect(word((await rpc({ ...base, variants: base.variants.map((v) => ({ ...v, active: false })) })).error)).toBe('invalid')
    expect(word((await rpc({ ...base, variants: base.variants.map((v, i) => (i ? v : { ...v, stock: null })) })).error)).toBe('invalid')
    expect(word((await rpc({ ...base, variants: base.variants.map((v) => ({ ...v, sku: 'gleich' })) })).error)).toBe('invalid')
    expect(word((await rpc({ ...base, variants: base.variants.slice(1) })).error)).toBe('conflict')
    expect(word((await rpc({ ...base, variants: base.variants.map((v, i) => (i ? v : { ...v, id: crypto.randomUUID() })) })).error)).toBe('conflict')
    expect(word((await rpc({ ...base, variants: base.variants.map((v, i) => (i ? v : { ...v, sku: '<b>' })) })).error)).toBe('invalid')
    // Direct changes of the tables are not allowed
    const { error } = await a.client.from('product_variants').update({ stock: 99 }).eq('product_id', p.id)
    const after = await readOwnProduct(a.client, p.id)
    expect(error !== null || (after.kind === 'ok' && after.product.variants.every((v) => v.stock === null))).toBe(true)
    const insert = await a.client.from('product_options').insert({ product_id: p.id, name: 'Muster' })
    expect(insert.error).not.toBeNull()
  })

  it('keeps article numbers unique within the shop, ignoring case', async () => {
    let first = await variantOnline(a)
    first = ok(await a.api.save(first.id, 'varianten', tableOf(first, (_v, i) => ({ sku: `TASSE-${run}-${i}` })), first))
    // Two variants swap their numbers in one save
    const [x, y] = [first.variants[0], first.variants[1]]
    first = ok(await a.api.save(first.id, 'varianten', tableOf(first, (v) => (v.id === x.id ? { sku: y.sku } : v.id === y.id ? { sku: x.sku } : {})), first))
    expect(first.variants.find((v) => v.id === x.id)!.sku).toBe(y.sku)
    const second = await variantDraft(a)
    const taken = await a.api.save(second.id, 'varianten', tableOf(second, (_v, i) => ({ stock: 1, sku: i ? '' : `tasse-${run}-0` })), second)
    expect(taken.ok === false && taken.message).toMatch(/Artikelnummer/)
    // Another shop may use the same number
    const other = await variantDraft(b)
    expect((await b.api.save(other.id, 'varianten', tableOf(other, (_v, i) => ({ stock: 1, sku: i ? '' : `TASSE-${run}-0` })), other)).ok).toBe(true)
    // Deleting the product frees its numbers
    ok(await a.api.remove(first.id))
    expect((await a.api.save(second.id, 'varianten', tableOf(second, (_v, i) => ({ stock: 1, sku: i ? '' : `tasse-${run}-0` })), second)).ok).toBe(true)
  })

  it('publishes with variants, counts sold out only when every active variant is at 0', async () => {
    let p = await variantOnline(a)
    expect(p.status).toBe('online')
    const counts = async () => ((await a.client.rpc('shop_editor_state')).data as { products: { sold_out: number } }).products.sold_out
    const before = await counts()
    for (const v of p.variants.slice(0, 3)) p = ok(await a.api.setVariantStock(p.id, v.id, 0))
    expect(await counts()).toBe(before)
    // an inactive variant with stock does not count
    p = ok(await a.api.save(p.id, 'varianten', tableOf(p, (_v, i) => (i === 3 ? { active: false } : {})), p))
    expect(await counts()).toBe(before + 1)
    const { error } = await a.client.rpc('product_set_variant_stock', { p_variant_id: p.variants[0].id, p_stock: -1 })
    expect(word(error)).toBe('invalid')
  })

  it('adds new values with stock 0 and keeps the others; a new option makes all variants new and the product a draft', async () => {
    let p = await variantOnline(a)
    const kept = variantOf(p, 'Blau', 'Klein')
    const options = optionsOf(p)
    options.options[1].values.push({ id: null, name: 'Mittel', imageId: null })
    p = ok(await a.api.save(p.id, 'merkmale', options, p))
    expect(p.status).toBe('online')
    expect(p.variants).toHaveLength(6)
    expect(p.variants.find((v) => v.id === kept.id)).toMatchObject({ stock: 2 })
    expect(variantOf(p, 'Sand', 'Mittel')).toMatchObject({ stock: 0, priceCents: 2490 })

    // Reordering the options keeps the variants (value ids follow the new order)
    const swapped = optionsOf(p)
    swapped.options.reverse()
    p = ok(await a.api.save(p.id, 'merkmale', swapped, p))
    expect(p.variants.find((v) => v.id === kept.id)!.valueIds).toEqual([valueId(p, 'Klein'), valueId(p, 'Blau')])

    // Removing a value removes its variants
    const fewer = optionsOf(p)
    fewer.options[0].values = fewer.options[0].values.filter((v) => v.name !== 'Mittel')
    p = ok(await a.api.save(p.id, 'merkmale', fewer, p))
    expect(p.variants).toHaveLength(4)

    // A new option: all variants new, stock empty, product back to draft
    const more = optionsOf(p)
    more.options.push({ id: null, name: 'Glasur', photos: false, values: [{ id: null, name: 'Matt', imageId: null }] })
    p = ok(await a.api.save(p.id, 'merkmale', more, p))
    expect(p.status).toBe('entwurf')
    expect(p.variants.some((v) => v.id === kept.id)).toBe(false)
    expect(p.variants.every((v) => v.stock === null && v.valueIds.length === 3)).toBe(true)
  })

  it('checks the options in the database too', async () => {
    const p = await variantDraft(a)
    const rpc = (options: unknown) => a.client.rpc('product_save', { p_id: p.id, p_step: 'merkmale', p_values: { options }, p_before: null, p_force: true })
    const one = (name: string, values: string[], photos = false) => ({ id: null, name, photos, values: values.map((v) => ({ id: null, name: v, imageId: null })) })
    expect(word((await rpc([one('Farbe', ['Blau'])])).error)).toBe('invalid') // only 1 variant
    expect(word((await rpc([one('Farbe', ['Blau', 'blau'])])).error)).toBe('invalid') // same value twice
    expect(word((await rpc([one('Farbe', ['A', 'B']), one('farbe', ['C'])])).error)).toBe('invalid') // same option twice
    expect(word((await rpc([one('Farbe', ['A', 'B'], true), one('Form', ['C'], true)])).error)).toBe('invalid') // photos on two options
    const many = Array.from({ length: 11 }, (_, i) => `W${i}`)
    expect(word((await rpc([one('A', many), one('B', many)])).error)).toBe('invalid') // 121 variants
    expect(word((await rpc([one('<script>', ['A', 'B'])])).error)).toBe('invalid')
    // A photo of another product
    const foreign = await variantDraft(b)
    const withForeign = [{ id: null, name: 'Farbe', photos: true, values: [{ id: null, name: 'A', imageId: foreign.images[0].id }, { id: null, name: 'B', imageId: null }] }]
    expect(word((await rpc(withForeign)).error)).toBe('invalid')
  })

  it('takes variants away again: draft at the price page when published', async () => {
    let p = await variantOnline(a)
    p = ok(await a.api.save(p.id, 'ausfuehrungen', { hasVariants: false }, p))
    expect(p.hasVariants).toBe(false)
    expect(p.options).toEqual([])
    expect(p.variants).toEqual([])
    expect(p.status).toBe('entwurf')
    expect(p.lastStep).toBe('preis')
    expect(ok(await a.api.publish(p.id)).status).toBe('online')
  })

  it('saves an own parcel per variant and removes it again', async () => {
    let p = await variantDraft(a)
    p = ok(await a.api.save(p.id, 'versand', { weightG: 400, sizeCm: [15, 15, 12] }, p))
    const big = variantOf(p, 'Blau', 'Groß')
    p = ok(await a.api.save(p.id, 'versand', { weightG: 400, sizeCm: [15, 15, 12], variantParcels: [{ id: big.id, weightG: 900, sizeCm: [25, 20, 20] }] }, p))
    expect(p.variants.find((v) => v.id === big.id)).toMatchObject({ weightG: 900, sizeCm: [25, 20, 20] })
    expect(p.variants.filter((v) => v.weightG !== null)).toHaveLength(1)
    // A device from before PROJ-11 (without variantParcels) saves without touching them
    const old = await a.client.rpc('product_save', {
      p_id: p.id,
      p_step: 'versand',
      p_values: { weightG: 500, sizeCm: [15, 15, 12] },
      p_before: { weightG: 400, sizeCm: [15, 15, 12] },
    })
    expect(old.error).toBeNull()
    p = ok(await readOwnProduct(a.client, p.id).then((r) => (r.kind === 'ok' ? { ok: true as const, value: r.product } : { ok: false as const, message: r.kind })))
    expect(p.variants.find((v) => v.id === big.id)!.weightG).toBe(900)
    p = ok(await a.api.save(p.id, 'versand', { weightG: 500, sizeCm: [15, 15, 12], variantParcels: [] }, p))
    expect(p.variants.every((v) => v.weightG === null)).toBe(true)
  })

  it('duplicates options, values with the copied photos and variants (stock 1, no article numbers)', async () => {
    let original = await variantOnline(a)
    original = ok(await a.api.save(original.id, 'varianten', tableOf(original, (_v, i) => ({ sku: `DUP-${run}-${i}` })), original))
    const copy = ok(await a.api.duplicate(original))
    expect(copy.status).toBe('entwurf')
    expect(copy.hasVariants).toBe(true)
    expect(copy.options.map((o) => o.name)).toEqual(['Farbe', 'Größe'])
    expect(copy.options[0].values[0].imageId).toBe(copy.images[0].id)
    expect(copy.options[0].values[0].imageId).not.toBe(original.images[0].id)
    expect(copy.variants).toHaveLength(4)
    expect(copy.variants.every((v) => v.stock === 1 && v.sku === '')).toBe(true)
    expect(copy.variants.map((v) => v.priceCents).sort()).toEqual(original.variants.map((v) => v.priceCents).sort())
    expect(copy.options[1].values.find((v) => v.name === 'Groß')!.surchargeCents).toBe(300)
    expect(ok(await a.api.publish(copy.id)).status).toBe('online')
  })

  it('shows customers only active variants, without article numbers and parcels; sellers see only their own', async () => {
    let p = await variantOnline(a)
    p = ok(await a.api.save(p.id, 'varianten', tableOf(p, (_v, i) => ({ sku: `PUB-${run}-${i}`, active: i !== 0 })), p))
    const { error: publishError } = await a.client.rpc('shop_publish')
    expect(publishError).toBeNull()
    const shown = (await visitor().rpc('public_product', { p_id: p.id })).data as {
      has_variants: boolean
      options: { name: string }[]
      variants: Record<string, unknown>[]
    }
    expect(shown.has_variants).toBe(true)
    expect(shown.options.map((o) => o.name)).toEqual(['Farbe', 'Größe'])
    expect(shown.variants).toHaveLength(3)
    expect(Object.keys(shown.variants[0]).sort()).toEqual(['id', 'price_cents', 'quantity_amount', 'stock', 'value_ids'])

    // Other sellers and visitors read none of the rows directly, nor change the stock
    for (const table of ['product_variants', 'product_options', 'product_option_values']) {
      expect((await b.client.from(table).select('id').eq('product_id', p.id)).data).toEqual([])
      expect((await visitor().from(table).select('id').eq('product_id', p.id)).data ?? []).toEqual([])
    }
    expect((await a.client.from('product_variants').select('id').eq('product_id', p.id)).data).toHaveLength(4)
    const { error } = await b.client.rpc('product_set_variant_stock', { p_variant_id: p.variants[1].id, p_stock: 0 })
    expect(word(error)).toBe('not_found')
  })
})
