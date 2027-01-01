import { redirect } from 'next/navigation'
import { readOwnProduct } from '@shared/products/client'
import { resumeStep } from '@shared/products/product'
import { productShopOf } from '@shared/products/state'
import { editorHref, PRODUCTS_PATH, stepHref } from '@/components/products/paths'
import { readOwnShop } from '@/lib/shop-editor/data'
import { createClient } from '@/lib/supabase/server'

/**
 * PROJ-10: /mein-laden/produkte/einstellen – a new product starts at "start"; a draft
 * (?id=) continues on the first page where something is still missing.
 */
export default async function ProductFlowEntry({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams
  if (!id) redirect(stepHref('start'))
  const supabase = await createClient()
  const [loaded, shop] = await Promise.all([readOwnProduct(supabase, id), readOwnShop(supabase)])
  if (loaded.kind !== 'ok' || shop.kind !== 'ok') redirect(PRODUCTS_PATH)
  if (loaded.product.status !== 'entwurf') redirect(editorHref(id))
  redirect(stepHref(resumeStep(loaded.product, productShopOf(shop.shop), loaded.product.hasVariants ?? null), id))
}
