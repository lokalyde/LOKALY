'use server'

import { revalidatePath } from 'next/cache'
import { productsApi } from '@shared/products/client'
import type { Product } from '@shared/products/product'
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

export async function duplicateProduct(product: Product): Promise<ProductResult> {
  return (await api()).duplicate(product)
}

export async function deleteProduct(productId: string): Promise<ProductResult<null>> {
  return (await api()).remove(productId)
}
