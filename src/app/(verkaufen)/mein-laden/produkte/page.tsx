import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { readOwnProducts } from '@shared/products/client'
import { productShopOf } from '@shared/products/state'
import { ProductList } from '@/components/products/product-list'
import { readOwnShop } from '@/lib/shop-editor/data'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Produkte · Mein Laden · LOKALY' }

/** PROJ-10: All own products (replaces the empty state of PROJ-52). */
export default async function ProductsPage() {
  const supabase = await createClient()
  const shop = await readOwnShop(supabase)
  if (shop.kind === 'abgemeldet') redirect('/anmelden?weiter=/mein-laden/produkte')
  if (shop.kind === 'kein-zugang') redirect('/mein-laden')
  const list = await readOwnProducts(supabase).catch((error: unknown) => {
    console.error('[produkte] Liste nicht geladen', error instanceof Error ? error.message : error)
    return null
  })
  return (
    <ProductList
      products={list?.kind === 'ok' ? list.products : []}
      shop={shop.kind === 'ok' ? productShopOf(shop.shop) : null}
      locked={shop.kind === 'gesperrt'}
      loadFailed={list === null}
    />
  )
}
