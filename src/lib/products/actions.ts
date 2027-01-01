'use server'

import { revalidatePath } from 'next/cache'
import { bulkChangeSchema, bulkIdsSchema, bulkSkip, newPrice, newStock, newTags, valuesOf, variantPricesAfter, type BulkChange, type BulkResult } from '@shared/products/bulk'
import { tableValues } from '@shared/products/variants'
import { productsApi, readOwnProducts } from '@shared/products/client'
import { usesVariants, type Product } from '@shared/products/product'
import type { ProductResult } from '@shared/products/state'
import { createClient } from '@/lib/supabase/server'

/**
 * PROJ-10: Changes to products, one server action per step. Checking, calling the database
 * functions (product_*) and explaining refusals is shared with the app
 * (shared/products/client.ts). After a change the cached seller pages are refreshed.
 */

async function api() {
  return productsApi(await createClient(), {
    newId: () => crypto.randomUUID(),
    onChanged: () => revalidatePath('/mein-laden', 'layout'),
  })
}

export async function createProduct(path: string): Promise<ProductResult> {
  return (await api()).create(path)
}

export async function saveProductStep(productId: string, step: string, values: unknown, before: Product | null, force = false): Promise<ProductResult> {
  return (await api()).save(productId, step, values, before, force)
}

export async function addProductImage(productId: string, path: string): Promise<ProductResult> {
  return (await api()).addImage(productId, path)
}

export async function removeProductImage(productId: string, imageId: string): Promise<ProductResult> {
  return (await api()).removeImage(productId, imageId)
}

export async function reorderProductImages(productId: string, imageIds: string[]): Promise<ProductResult> {
  return (await api()).reorderImages(productId, imageIds)
}

export async function publishProduct(productId: string): Promise<ProductResult> {
  return (await api()).publish(productId)
}

export async function setProductHidden(productId: string, hidden: boolean): Promise<ProductResult> {
  return (await api()).setHidden(productId, hidden)
}

export async function setProductStock(productId: string, stock: number): Promise<ProductResult> {
  return (await api()).setStock(productId, stock)
}

export async function setVariantStock(productId: string, variantId: string, stock: number): Promise<ProductResult> {
  return (await api()).setVariantStock(productId, variantId, stock)
}

export async function duplicateProduct(product: Product): Promise<ProductResult> {
  return (await api()).duplicate(product)
}

export async function deleteProduct(productId: string): Promise<ProductResult<null>> {
  return (await api()).remove(productId)
}

/**
 * Several products at once (list selection). Each product is read fresh and the rule worked out
 * from its current values; what does not fit is skipped with a reason. Pages refresh once.
 */
export async function bulkEditProducts(ids: string[], change: BulkChange): Promise<BulkResult> {
  const empty: BulkResult = { ok: false, products: [], deleted: [], skipped: [], failed: [], undo: null }
  const idsOk = bulkIdsSchema.safeParse(ids)
  const changeOk = bulkChangeSchema.safeParse(change)
  if (!idsOk.success || !changeOk.success) return { ...empty, message: 'Diese Änderung ist so nicht möglich.' }
  const supabase = await createClient()
  const list = await readOwnProducts(supabase)
  if (list.kind !== 'ok') return { ...empty, message: 'Bitte melde dich erneut an.' }
  const a = productsApi(supabase, { newId: () => crypto.randomUUID() })
  const byId = new Map(list.products.map((p) => [p.id, p]))
  const values = change.kind === 'werte' ? new Map(change.items.map((v) => [v.id, v])) : null
  const result: BulkResult = { ok: true, products: [], deleted: [], skipped: [], failed: [], undo: change.kind === 'loeschen' || change.kind === 'werte' ? null : [] }

  for (const productId of new Set(idsOk.data)) {
    const product = byId.get(productId)
    if (!product) {
      result.failed.push({ id: productId, message: 'Nicht mehr vorhanden.' })
      continue
    }
    const reason = bulkSkip(product, change)
    if (reason) {
      result.skipped.push({ id: productId, reason })
      continue
    }
    let done: ProductResult | ProductResult<null>
    let now = product
    const step = async (r: ProductResult) => {
      if (r.ok) now = r.value
      return r
    }
    switch (change.kind) {
      case 'preis':
        done = await step(await a.save(productId, 'preis', { priceCents: newPrice(product.priceCents, change.rule), stock: product.stock ?? 1 }, product))
        // PROJ-11: the same rule for every variant (they keep the new prices as typed in)
        if (done.ok && usesVariants(product)) {
          const prices = new Map(variantPricesAfter(product, change.rule).map((v) => [v.id, v.priceCents]))
          done = await step(await a.save(productId, 'varianten', tableValues(now, prices), now))
        }
        break
      case 'bestand':
        done = await step(await a.setStock(productId, newStock(product.stock, change.rule)))
        break
      case 'sichtbarkeit':
        done = await step(await a.setHidden(productId, change.hidden))
        break
      case 'tags':
        done = await step(await a.save(productId, 'tags', { tags: newTags(product.tags, change.rule) }, product))
        break
      case 'loeschen':
        done = await a.remove(productId)
        break
      case 'werte': {
        const v = values!.get(productId)!
        done = { ok: true, value: now }
        if (v.priceCents !== undefined && v.priceCents !== null && v.priceCents !== now.priceCents)
          done = await step(await a.save(productId, 'preis', { priceCents: v.priceCents, stock: now.stock ?? 1 }, now))
        if (done.ok && v.variantPrices?.length && usesVariants(now)) {
          const prices = new Map(v.variantPrices.map((x) => [x.id, x.custom ? x.priceCents : null]))
          done = await step(await a.save(productId, 'varianten', tableValues(now, prices), now))
        }
        if (done.ok && v.stock !== undefined && v.stock !== now.stock && now.status !== 'entwurf') done = await step(await a.setStock(productId, v.stock))
        if (done.ok && v.hidden !== undefined && now.status !== 'entwurf' && v.hidden !== (now.status === 'ausgeblendet')) done = await step(await a.setHidden(productId, v.hidden))
        if (done.ok && v.tags !== undefined) done = await step(await a.save(productId, 'tags', { tags: v.tags }, now))
        break
      }
    }
    if (!done.ok) {
      result.failed.push({ id: productId, message: done.message })
      continue
    }
    if (change.kind === 'loeschen') result.deleted.push(productId)
    else {
      result.products.push(now)
      result.undo?.push(valuesOf(product, change))
    }
  }
  if (result.products.length || result.deleted.length) revalidatePath('/mein-laden', 'layout')
  return result
}
