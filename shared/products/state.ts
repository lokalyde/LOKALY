import { FAILED_MESSAGE, LOCKED_MESSAGE, type Shop } from '../shop-editor/shop'
import { PHOTOS_MAX, UNITS, type Product, type ProductShop, type ProductStatus, type Quantity, type Unit, type Variant, type VariantOption } from './product'

/**
 * PROJ-10: What the database functions product_* answer, turned into the types of
 * product.ts, plus the refusals they raise. Shared by website and app.
 */

// --- Answers of the database ----------------------------------------------------------------

export interface ProductRow {
  id: string
  status: ProductStatus
  name: string | null
  description: string | null
  category: string | null
  material: string | null
  tags?: string[] | null
  price_cents: number | null
  stock: number | null
  alcohol: boolean | null
  alcohol_volume: number | string | null
  quantity_amount: number | string | null
  quantity_unit: string | null
  ingredients: string | null
  allergens: string[] | null
  no_allergens: boolean | null
  weight_g: number | null
  length_cm: number | null
  width_cm: number | null
  height_cm: number | null
  last_step: string | null
  first_published_at: string | null
  updated_at: string
  /** In order; the first is the title photo */
  images: { id: string; storage_path: string }[] | null
  /** PROJ-11 (missing before the variants were built) */
  has_variants?: boolean | null
  options?: OptionRow[] | null
  variants?: VariantRow[] | null
}

/** PROJ-11: an option with its values, in order */
export interface OptionRow {
  id: string
  name: string
  photos: boolean
  values: { id: string; name: string; surcharge_cents: number | null; image_id: string | null }[] | null
}

/** PROJ-11: a variant (not deleted); value_ids one per option, in the order of the options */
export interface VariantRow {
  id: string
  value_ids: string[]
  price_cents: number | null
  price_custom: boolean
  stock: number | null
  sku: string | null
  active: boolean
  quantity_amount: number | string | null
  weight_g: number | null
  length_cm: number | null
  width_cm: number | null
  height_cm: number | null
}

const sidesOf = (l: number | null, w: number | null, h: number | null): [number, number, number] | null =>
  typeof l === 'number' && typeof w === 'number' && typeof h === 'number' ? [l, w, h] : null

/** product_list() → the own products, newest first (also for a locked shop, to look at) */
export type ProductListRow = ProductRow[]

/** product_state(p_id) → one own product */
export type ProductStateRow = ProductRow

const num = (v: number | string | null | undefined) => (v === null || v === undefined || v === '' ? null : Number(v))

export function productFromRow(row: ProductRow, urlFor: (path: string) => string): Product {
  const amount = num(row.quantity_amount)
  const unit = UNITS.includes(row.quantity_unit as Unit) ? (row.quantity_unit as Unit) : null
  const quantity: Quantity | null = amount !== null && unit ? { amount, unit } : null
  const sides = [row.length_cm, row.width_cm, row.height_cm]
  return {
    id: row.id,
    status: row.status,
    name: row.name ?? '',
    description: row.description ?? '',
    category: row.category,
    material: row.material ?? '',
    tags: row.tags ?? [],
    priceCents: row.price_cents,
    stock: row.stock,
    alcohol: row.alcohol,
    alcoholVolume: num(row.alcohol_volume),
    quantity,
    ingredients: row.ingredients ?? '',
    allergens: row.allergens ?? [],
    noAllergens: row.no_allergens ?? false,
    weightG: row.weight_g,
    sizeCm: sides.every((s): s is number => typeof s === 'number') ? (sides as [number, number, number]) : null,
    images: (row.images ?? []).slice(0, PHOTOS_MAX).map((i) => ({ id: i.id, path: i.storage_path, url: urlFor(i.storage_path) })),
    hasVariants: row.has_variants ?? null,
    options: (row.options ?? []).map(
      (o): VariantOption => ({
        id: o.id,
        name: o.name,
        photos: o.photos,
        values: (o.values ?? []).map((v) => ({ id: v.id, name: v.name, surchargeCents: v.surcharge_cents, imageId: v.image_id })),
      }),
    ),
    variants: (row.variants ?? []).map(
      (v): Variant => ({
        id: v.id,
        valueIds: v.value_ids,
        priceCents: v.price_cents,
        priceCustom: v.price_custom,
        stock: v.stock,
        sku: v.sku ?? '',
        active: v.active,
        quantityAmount: num(v.quantity_amount),
        weightG: v.weight_g,
        sizeCm: sidesOf(v.length_cm, v.width_cm, v.height_cm),
      }),
    ),
    lastStep: row.last_step,
    firstPublishedAt: row.first_published_at,
    updatedAt: row.updated_at,
  }
}

/** What the product pages need to know about the shop (from the shop editor's state). */
export function productShopOf(shop: Shop): ProductShop {
  return {
    published: shop.visibility === 'veroeffentlicht',
    shipEnabled: shop.shipping.shipEnabled,
    pickupEnabled: shop.shipping.pickupEnabled,
    warensendung: shop.shipping.warensendung,
    rates: shop.rates,
    mainCraft: shop.mainCraft,
  }
}

/**
 * The values of a saving page as the database compares them (stand when the page opened),
 * so "inzwischen geändert" is noticed per page.
 */
export function stepBase(product: Product, step: string): Record<string, unknown> | null {
  switch (step) {
    case 'name':
      return { name: product.name, description: product.description }
    case 'kategorie':
      return { category: product.category }
    case 'alkohol':
      return { alcohol: product.alcohol }
    case 'lebensmittel':
      return {
        quantity: product.quantity,
        ingredients: product.ingredients,
        allergens: product.allergens,
        noAllergens: product.noAllergens,
        alcoholVolume: product.alcoholVolume,
      }
    case 'fuellmenge':
      return { quantity: product.quantity }
    case 'material':
      return { material: product.material }
    case 'tags':
      return { tags: product.tags }
    case 'preis':
      return { priceCents: product.priceCents, stock: product.stock }
    case 'versand':
      return {
        weightG: product.weightG,
        sizeCm: product.sizeCm,
        variantParcels: product.variants.filter((v) => v.weightG !== null).map((v) => ({ id: v.id, weightG: v.weightG, sizeCm: v.sizeCm })),
      }
    case 'ausfuehrungen':
      return { hasVariants: product.hasVariants }
    case 'merkmale':
      return { options: product.options }
    case 'varianten':
      return { variants: product.variants }
    default:
      return null
  }
}

// --- Photos ----------------------------------------------------------------------------------

/** Product photos go into the owner's folder of shop-media: <user id>/produkte/<id>.<ext> */
export function productMediaPath(userId: string, type: string, id: string): string {
  const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg'
  return `${userId}/produkte/${id}.${ext}`
}

export const PRODUCT_MEDIA_PATH = /^[0-9a-f-]{36}\/produkte\/[0-9a-f-]{36}\.(jpg|png|webp)$/

// --- Refusals ---------------------------------------------------------------------------------

export type ProductErrorCode = 'gesperrt' | 'conflict' | 'weg' | 'invalid' | 'regel' | 'failed'

export const CONFLICT_MESSAGE = 'Das Produkt wurde inzwischen geändert, zum Beispiel auf einem anderen Gerät.'
export const GONE_MESSAGE = 'Dieses Produkt gibt es nicht.'

export type ProductResult<T = Product> = { ok: true; value: T } | { ok: false; code: ProductErrorCode; message: string; product?: Product }

/** The word a product_* function raised (P0001), or null for other failures. */
export function productErrorWord(error: { code?: string; message?: string } | null | undefined): string | null {
  if (!error || error.code !== 'P0001' || !error.message) return null
  return /^[a-z_]+$/.test(error.message) ? error.message : null
}

export function productErrorResult(word: string | null, product?: Product): ProductResult<never> {
  switch (word) {
    case 'gesperrt':
    case 'no_shop':
    case 'not_authenticated':
      return { ok: false, code: 'gesperrt', message: LOCKED_MESSAGE }
    case 'conflict':
      return { ok: false, code: 'conflict', message: CONFLICT_MESSAGE, product }
    case 'not_found':
      return { ok: false, code: 'weg', message: GONE_MESSAGE }
    case 'invalid':
      return { ok: false, code: 'invalid', message: 'Bitte prüfe deine Eingaben.' }
    case 'invalid_file':
      return { ok: false, code: 'regel', message: 'Das Foto ist nicht richtig angekommen. Bitte versuche es erneut.' }
    case 'products_full':
      return { ok: false, code: 'regel', message: 'Du hast schon 500 Produkte. Lösch ein Produkt, bevor du ein neues einstellst.' }
    case 'photos_full':
      return { ok: false, code: 'regel', message: `Du kannst höchstens ${PHOTOS_MAX} Fotos zeigen.` }
    case 'needs_photo':
      return { ok: false, code: 'regel', message: 'Ein veröffentlichtes Produkt braucht mindestens ein Foto.', product }
    case 'required':
      return { ok: false, code: 'regel', message: 'Bei einem veröffentlichten Produkt kann diese Angabe nicht leer sein.', product }
    case 'sku_taken':
      return { ok: false, code: 'regel', message: 'Eine dieser Artikelnummern gibt es in deinem Laden schon. Bitte wähle eine andere.', product }
    case 'missing':
      return { ok: false, code: 'regel', message: 'Zum Veröffentlichen fehlen noch Angaben. Schau in die Liste oben.', product }
    default:
      return { ok: false, code: 'failed', message: FAILED_MESSAGE }
  }
}
