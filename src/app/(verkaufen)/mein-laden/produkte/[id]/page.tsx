import type { Metadata } from 'next'
import { ProductOverview } from '@/components/products/editor/product-editor'
import { loadEditedProduct } from './load'

export const metadata: Metadata = { title: 'Produkt bearbeiten · Mein Laden · LOKALY' }

/** PROJ-10: Overview of a product with its areas. */
export default async function ProductEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <ProductOverview product={await loadEditedProduct(id)} locked={false} />
}
