import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { editorTitle, isCardSection } from '@shared/seller/editor-cards'
import { SectionContent } from '@/components/shop-editor/editor-page'

export async function generateMetadata({ params }: { params: Promise<{ bereich: string }> }): Promise<Metadata> {
  const { bereich } = await params
  return { title: `${isCardSection(bereich) ? editorTitle(bereich) : 'Shop bearbeiten'} · Shop bearbeiten · LOKALY` }
}

/** PROJ-7: One card section, e.g. /mein-laden/shop/fotos. */
export default async function ShopSectionPage({ params }: { params: Promise<{ bereich: string }> }) {
  const { bereich } = await params
  if (!isCardSection(bereich)) notFound()
  return <SectionContent id={bereich} />
}
