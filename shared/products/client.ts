import { z } from 'zod'
import type { EditorClient } from '../shop-editor/client'
import { SHOP_MEDIA_BUCKET, SIGNED_URL_SECONDS } from '../shop-editor/state'
import { STOCK_MAX, STOCK_MIN, type Product } from './product'
import { isSavingStep, stepSchemas } from './schemas'
import {
  PRODUCT_MEDIA_PATH,
  productErrorResult,
  productErrorWord,
  productFromRow,
  productMediaPath,
  stepBase,
  type ProductListRow,
  type ProductResult,
  type ProductRow,
  type ProductStateRow,
} from './state'

/**
 * PROJ-10: Talking to the database functions of the products (product_*), shared by the
 * website (server actions) and the app (directly, with the signed-in session).
 * Inputs are checked with Zod first; the database checks owner, active access and all
 * rules again (/backend). After a change the product is read again and returned.
 *
 * Functions (built in /backend):
 *   product_list()                                   → ProductRow[] (own, newest first, not deleted)
 *   product_state(p_id)                              → ProductRow (own, not deleted)
 *   product_create(p_path)                           → new id (draft with its first photo)
 *   product_save(p_id, p_step, p_values, p_before, p_force) → saves one page; p_values null = only remember the page
 *   product_add_image(p_id, p_path), product_remove_image(p_image_id) → storage path of the removed file
 *   product_reorder_images(p_id, p_ids)
 *   product_publish(p_id), product_set_hidden(p_id, p_hidden), product_set_stock(p_id, p_stock)
 *   product_duplicate(p_id, p_paths)                 → new id (p_paths: copies of the photos, in order)
 *   PROJ-11: product_save steps 'ausfuehrungen', 'merkmale', 'varianten' (and 'versand' with variantParcels),
 *            product_set_variant_stock(p_variant_id, p_stock); rows carry has_variants, options, variants
 *   product_delete(p_id)
 * Refusals are raised as words (P0001): gesperrt, not_found, conflict, invalid, invalid_file,
 * photos_full, needs_photo, required, missing.
 */

export interface ProductsOptions {
  /** Random id for new files (web: crypto.randomUUID, app: expo-crypto). */
  newId: () => string
  /** Called after every successful change (web: refresh cached pages). */
  onChanged?: () => void
}

export type ProductList = { kind: 'ok'; products: Product[] } | { kind: 'kein-zugang' } | { kind: 'abgemeldet' }

export type ProductLoaded = { kind: 'ok'; product: Product } | { kind: 'weg' } | { kind: 'kein-zugang' } | { kind: 'abgemeldet' }

const id = z.string().uuid()

class Refused extends Error {
  constructor(readonly word: string | null) {
    super(word ?? 'failed')
  }
}

async function userIdOf(supabase: EditorClient): Promise<string | null> {
  const { data } = await supabase.auth.getClaims()
  const sub = (data?.claims as { sub?: unknown } | undefined)?.sub
  return typeof sub === 'string' ? sub : null
}

async function signedUrls(supabase: EditorClient, paths: string[]): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  if (!paths.length) return map
  const { data, error } = await supabase.storage.from(SHOP_MEDIA_BUCKET).createSignedUrls(paths, SIGNED_URL_SECONDS)
  if (error) throw new Error(error.message)
  for (const item of data ?? []) if (item.path && item.signedUrl) map.set(item.path, item.signedUrl)
  return map
}

async function withUrls(supabase: EditorClient, rows: ProductRow[]): Promise<Product[]> {
  const urls = await signedUrls(
    supabase,
    rows.flatMap((r) => (r.images ?? []).map((i) => i.storage_path)),
  )
  return rows.map((r) => productFromRow(r, (path) => urls.get(path) ?? ''))
}

/** Words that mean "this person has no shop to manage products in". */
const NO_ACCESS = ['no_shop', 'not_authenticated', 'kein_zugang']

// --- Loading ------------------------------------------------------------------------------------

/**
 * All own products, newest first (deleted ones never). A locked shop still gets its list,
 * to look at. What the pages need about the shop comes from the shop editor's state
 * (productShopOf).
 */
export async function readOwnProducts(supabase: EditorClient): Promise<ProductList> {
  if (!(await userIdOf(supabase))) return { kind: 'abgemeldet' }
  const { data, error } = await supabase.rpc('product_list')
  if (error) {
    const word = productErrorWord(error)
    if (word && NO_ACCESS.includes(word)) return { kind: 'kein-zugang' }
    throw new Error(error.message)
  }
  return { kind: 'ok', products: await withUrls(supabase, (data as ProductListRow | null) ?? []) }
}

/** One own product (also a draft). Someone else's or a deleted product answers "weg". */
export async function readOwnProduct(supabase: EditorClient, productId: string): Promise<ProductLoaded> {
  if (!(await userIdOf(supabase))) return { kind: 'abgemeldet' }
  if (!id.safeParse(productId).success) return { kind: 'weg' }
  const { data, error } = await supabase.rpc('product_state', { p_id: productId })
  if (error) {
    const word = productErrorWord(error)
    if (word === 'not_found') return { kind: 'weg' }
    if (word && NO_ACCESS.includes(word)) return { kind: 'kein-zugang' }
    throw new Error(error.message)
  }
  const row = data as ProductStateRow | null
  if (!row) return { kind: 'weg' }
  const [product] = await withUrls(supabase, [row])
  return { kind: 'ok', product }
}

// --- Changes ------------------------------------------------------------------------------------

export type ProductsApi = ReturnType<typeof productsApi>

/** All changes of products, for one Supabase client (the signed-in person). */
export function productsApi(supabase: EditorClient, { newId, onChanged }: ProductsOptions) {
  async function rpc<T = unknown>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
    const { data, error } = await supabase.rpc(fn, args)
    if (error) {
      const word = productErrorWord(error)
      if (!word) console.error(`[produkte] ${fn} fehlgeschlagen`, error.message)
      throw new Refused(word)
    }
    return data as T
  }

  /** Reads the product again; for answers after a change and after a conflict. */
  async function fresh(productId: string): Promise<Product | undefined> {
    const loaded = await readOwnProduct(supabase, productId).catch(() => null)
    return loaded?.kind === 'ok' ? loaded.product : undefined
  }

  /** Runs a change, then answers with the fresh product (or the refusal explained). */
  async function change(productId: string, action: () => Promise<unknown>): Promise<ProductResult> {
    try {
      await action()
    } catch (error) {
      const word = error instanceof Refused ? error.word : null
      if (!(error instanceof Refused)) console.error('[produkte] Änderung fehlgeschlagen', error)
      const product = word === 'conflict' || word === 'missing' || word === 'required' || word === 'needs_photo' ? await fresh(productId) : undefined
      return productErrorResult(word, product)
    }
    onChanged?.()
    const product = await fresh(productId)
    return product ? { ok: true, value: product } : productErrorResult('not_found')
  }

  async function removeFiles(paths: (string | null | undefined)[]) {
    const list = paths.filter((p): p is string => typeof p === 'string' && PRODUCT_MEDIA_PATH.test(p))
    if (!list.length) return
    const { error } = await supabase.storage.from(SHOP_MEDIA_BUCKET).remove(list)
    if (error) console.error('[produkte] Datei nicht gelöscht', error.message)
  }

  return {
    /** Creates the draft with its first photo (uploaded before into the own folder). */
    async create(path: string): Promise<ProductResult> {
      if (!PRODUCT_MEDIA_PATH.test(path)) return productErrorResult('invalid_file')
      let newProduct: string
      try {
        newProduct = await rpc<string>('product_create', { p_path: path })
      } catch (error) {
        await removeFiles([path])
        return productErrorResult(error instanceof Refused ? error.word : null)
      }
      onChanged?.()
      const product = await fresh(newProduct)
      return product ? { ok: true, value: product } : productErrorResult('not_found')
    },

    /**
     * Saves one page or area. `before` is the product as it was when the page opened
     * (stepBase); `force` saves anyway after "inzwischen geändert".
     * Pages without values (galerie, ueberpruefen) only remember where the seller is.
     */
    async save(productId: string, step: string, values: unknown, before: Product | null, force = false): Promise<ProductResult> {
      if (!id.safeParse(productId).success) return productErrorResult('not_found')
      let checked: unknown = null
      if (isSavingStep(step)) {
        const parsed = stepSchemas[step].safeParse(values)
        if (!parsed.success) return productErrorResult('invalid')
        checked = parsed.data
      } else if (!['galerie', 'ueberpruefen'].includes(step)) return productErrorResult('invalid')
      return change(productId, () =>
        rpc('product_save', {
          p_id: productId,
          p_step: step,
          p_values: checked,
          p_before: before ? stepBase(before, step) : null,
          p_force: force,
        }),
      )
    },

    /** Registers a photo the device has uploaded into its folder. */
    async addImage(productId: string, path: string): Promise<ProductResult> {
      if (!id.safeParse(productId).success || !PRODUCT_MEDIA_PATH.test(path)) return productErrorResult('invalid_file')
      const result = await change(productId, () => rpc('product_add_image', { p_id: productId, p_path: path }))
      if (!result.ok) await removeFiles([path])
      return result
    },

    async removeImage(productId: string, imageId: string): Promise<ProductResult> {
      if (!id.safeParse(imageId).success) return productErrorResult('not_found')
      let removed: string | null = null
      const result = await change(productId, async () => {
        removed = await rpc<string | null>('product_remove_image', { p_image_id: imageId })
      })
      if (result.ok) await removeFiles([removed])
      return result
    },

    async reorderImages(productId: string, imageIds: string[]): Promise<ProductResult> {
      if (!z.array(id).max(10).safeParse(imageIds).success) return productErrorResult('invalid')
      return change(productId, () => rpc('product_reorder_images', { p_id: productId, p_ids: imageIds }))
    },

    async publish(productId: string): Promise<ProductResult> {
      return change(productId, () => rpc('product_publish', { p_id: productId }))
    },

    async setHidden(productId: string, hidden: boolean): Promise<ProductResult> {
      return change(productId, () => rpc('product_set_hidden', { p_id: productId, p_hidden: hidden }))
    },

    async setStock(productId: string, stock: number): Promise<ProductResult> {
      if (!Number.isInteger(stock) || stock < STOCK_MIN || stock > STOCK_MAX) return productErrorResult('invalid')
      return change(productId, () => rpc('product_set_stock', { p_id: productId, p_stock: stock }))
    },

    /** PROJ-11: stock of one variant (list), right away. */
    async setVariantStock(productId: string, variantId: string, stock: number): Promise<ProductResult> {
      if (!id.safeParse(variantId).success || !Number.isInteger(stock) || stock < STOCK_MIN || stock > STOCK_MAX) return productErrorResult('invalid')
      return change(productId, () => rpc('product_set_variant_stock', { p_variant_id: variantId, p_stock: stock }))
    },

    /** A draft "Kopie von …" with copies of all photos; answers the new product. */
    async duplicate(product: Product): Promise<ProductResult> {
      const userId = await userIdOf(supabase)
      if (!userId) return productErrorResult('not_authenticated')
      const copies: string[] = []
      for (const image of product.images) {
        const type = image.path.endsWith('.png') ? 'image/png' : image.path.endsWith('.webp') ? 'image/webp' : 'image/jpeg'
        const path = productMediaPath(userId, type, newId())
        const { error } = await supabase.storage.from(SHOP_MEDIA_BUCKET).copy(image.path, path)
        if (error) {
          console.error('[produkte] Foto nicht kopiert', error.message)
          continue
        }
        copies.push(path)
      }
      let copyId: string
      try {
        copyId = await rpc<string>('product_duplicate', { p_id: product.id, p_paths: copies })
      } catch (error) {
        await removeFiles(copies)
        return productErrorResult(error instanceof Refused ? error.word : null)
      }
      onChanged?.()
      const copy = await fresh(copyId)
      return copy ? { ok: true, value: copy } : productErrorResult('not_found')
    },

    async remove(productId: string): Promise<ProductResult<null>> {
      try {
        await rpc('product_delete', { p_id: productId })
      } catch (error) {
        return productErrorResult(error instanceof Refused ? error.word : null)
      }
      onChanged?.()
      return { ok: true, value: null }
    },
  }
}
