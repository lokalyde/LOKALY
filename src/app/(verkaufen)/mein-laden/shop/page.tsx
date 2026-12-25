import type { Metadata } from 'next'
import { DEFAULT_SECTION } from '@shared/seller/editor-cards'
import { SectionContent } from '@/components/shop-editor/editor-page'

export const metadata: Metadata = { title: 'Shop bearbeiten · Mein Laden · LOKALY' }

/** PROJ-7: Without a section – phone: only the cards; computer: "Fotos" on the right. */
export default function ShopEditorPage() {
  return <SectionContent id={DEFAULT_SECTION} />
}
