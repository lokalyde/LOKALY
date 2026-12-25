import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { editorTitle, isSettingsSection } from '@shared/seller/editor-cards'
import { SectionContent } from '@/components/shop-editor/editor-page'

export async function generateMetadata({ params }: { params: Promise<{ bereich: string }> }): Promise<Metadata> {
  const { bereich } = await params
  return { title: `${isSettingsSection(bereich) ? editorTitle(bereich) : 'Einstellungen'} · Shop bearbeiten · LOKALY` }
}

/** PROJ-7: Sichtbarkeit behind the gear. Versand & Abholung moved to the tab "Services" (old links still work). */
export default async function ShopSettingSectionPage({ params }: { params: Promise<{ bereich: string }> }) {
  const { bereich } = await params
  if (bereich === 'versand') permanentRedirect('/mein-laden/shop/versand')
  if (!isSettingsSection(bereich)) notFound()
  return <SectionContent id={bereich} />
}
