import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isSectionId, sectionInfo } from '@shared/shop-editor/shop'
import { LockedView, ShopEditor } from '@/components/shop-editor/editor-page'
import { loadOwnShop } from '@/lib/shop-editor/data'

export async function generateMetadata({ params }: { params: Promise<{ bereich: string }> }): Promise<Metadata> {
  const { bereich } = await params
  return { title: `${isSectionId(bereich) ? sectionInfo(bereich).title : 'Ladenseite'} · Meine Ladenseite · LOKALY` }
}

/** PROJ-7: One section of the shop editor, e.g. /konto/laden/fotos. */
export default async function ShopSectionPage({ params }: { params: Promise<{ bereich: string }> }) {
  const { bereich } = await params
  if (!isSectionId(bereich)) notFound()
  const own = await loadOwnShop()
  if (own.kind === 'gesperrt') return <LockedView />
  return <ShopEditor shop={own.shop} today={own.today} section={bereich} />
}
