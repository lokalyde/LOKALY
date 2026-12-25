import type { Metadata } from 'next'
import { Package } from 'lucide-react'
import { EMPTY_PRODUCTS } from '@shared/seller/menu'
import { EmptyArea } from '@/components/seller/empty-area'

export const metadata: Metadata = { title: 'Produkte · Mein Laden · LOKALY' }

/** PROJ-52: Placeholder until the product management (PROJ-10) is built. */
export default function ProductsPage() {
  return <EmptyArea heading="Produkte" icon={Package} {...EMPTY_PRODUCTS} />
}
