import { useQuery, useQueryClient } from '@tanstack/react-query'
import { randomUUID } from 'expo-crypto'
import * as React from 'react'
import { productsApi, readOwnProduct, readOwnProducts, type ProductList, type ProductLoaded } from '@shared/products/client'
import type { Product, ProductShop } from '@shared/products/product'
import { productPhotoProblem } from '@shared/products/schemas'
import { productMediaPath, productShopOf, type ProductResult } from '@shared/products/state'
import { useAuth } from '@/lib/auth'
import { offlineMessage } from '@/lib/network'
import { useShopQuery } from '@/lib/shop-editor'
import { FileProblem, signedInUserId, uploadScaled, type Picked } from '@/lib/shop-image'
import { supabase } from '@/lib/supabase'

/**
 * PROJ-10 (App): Products talk directly to the database functions (product_*), with the
 * same checks and messages as the website (shared/products/client.ts). The list and every
 * opened product are kept in the app's data cache; every answer of a change replaces them.
 */

export const products = productsApi(supabase, { newId: randomUUID })

const listKey = (userId: string | null) => ['products', userId] as const
const productKey = (userId: string | null, id: string) => ['product', userId, id] as const

export function useProductList() {
  const { userId } = useAuth()
  return useQuery({
    queryKey: listKey(userId),
    enabled: Boolean(userId),
    queryFn: (): Promise<ProductList> => readOwnProducts(supabase),
  })
}

export function useProductQuery(id: string | undefined) {
  const { userId } = useAuth()
  return useQuery({
    queryKey: productKey(userId, id ?? ''),
    enabled: Boolean(userId && id),
    queryFn: (): Promise<ProductLoaded> => readOwnProduct(supabase, id ?? ''),
  })
}

/**
 * What the product screens need about the shop (from the shop editor's state):
 * `shop` once loaded, `locked` when access was withdrawn.
 */
export function useProductShop(): { shop: ProductShop | null; locked: boolean; pending: boolean; failed: boolean; retry: () => void } {
  const query = useShopQuery()
  const data = query.data
  const shop = React.useMemo(() => (data?.kind === 'ok' ? productShopOf(data.shop) : null), [data])
  return { shop, locked: data?.kind === 'gesperrt', pending: query.isPending, failed: query.isError, retry: () => void query.refetch() }
}

/** Keeps the cache in step after a change: the product, the list and the shop's counts. */
export function useProductCache() {
  const { userId } = useAuth()
  const client = useQueryClient()

  const put = React.useCallback(
    (product: Product) => {
      client.setQueryData<ProductLoaded>(productKey(userId, product.id), { kind: 'ok', product })
      client.setQueryData<ProductList>(listKey(userId), (old) => {
        if (old?.kind !== 'ok') return old
        const known = old.products.some((p) => p.id === product.id)
        return { kind: 'ok', products: known ? old.products.map((p) => (p.id === product.id ? product : p)) : [product, ...old.products] }
      })
      // "Heute" and the shop page count online products (PROJ-52, PROJ-7).
      void client.invalidateQueries({ queryKey: ['shop-editor', userId] })
    },
    [client, userId],
  )

  const drop = React.useCallback(
    (id: string) => {
      client.removeQueries({ queryKey: productKey(userId, id) })
      client.setQueryData<ProductList>(listKey(userId), (old) => (old?.kind === 'ok' ? { kind: 'ok', products: old.products.filter((p) => p.id !== id) } : old))
      void client.invalidateQueries({ queryKey: ['shop-editor', userId] })
    },
    [client, userId],
  )

  /** The shop was locked meanwhile: show the locked view everywhere. */
  const lock = React.useCallback(() => {
    void client.invalidateQueries({ queryKey: ['shop-editor', userId] })
    void client.invalidateQueries({ queryKey: listKey(userId) })
  }, [client, userId])

  return { put, drop, lock }
}

/** Runs a change after checking the connection (as the shop editor does). */
export async function online<T>(action: () => Promise<ProductResult<T>>): Promise<ProductResult<T>> {
  const offline = offlineMessage()
  if (offline) return { ok: false, code: 'failed', message: offline }
  return action()
}

/** Checks, scales down (2048 px, JPG) and uploads one product photo; returns its path. */
export async function uploadProductPhoto(picked: Picked): Promise<string> {
  const problem = productPhotoProblem(picked)
  if (problem) throw new FileProblem(problem)
  const userId = await signedInUserId()
  const path = productMediaPath(userId, 'image/jpeg', randomUUID())
  await uploadScaled(picked, 2048, false, path)
  return path
}
