import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { editorAreas, isEditorArea } from '@/components/products/editor/areas'
import { ProductEditorArea } from '@/components/products/editor/product-editor'
import { editorHref } from '@/components/products/paths'
import { productShopOf } from '@shared/products/state'
import { readOwnShop } from '@/lib/shop-editor/data'
import { createClient } from '@/lib/supabase/server'
import { loadEditedProduct } from '../load'

export const metadata: Metadata = { title: 'Produkt bearbeiten · Mein Laden · LOKALY' }

/** PROJ-10: One area of the product editor, e.g. /mein-laden/produkte/<id>/preis. */
export default async function ProductEditorAreaPage({ params }: { params: Promise<{ id: string; bereich: string }> }) {
  const { id, bereich } = await params
  const product = await loadEditedProduct(id)
  const shop = await readOwnShop(await createClient())
  if (!isEditorArea(bereich) || shop.kind !== 'ok' || !editorAreas(product, productShopOf(shop.shop)).includes(bereich)) redirect(editorHref(id))
  return <ProductEditorArea product={product} area={bereich} />
}
