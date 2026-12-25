import type { Metadata } from 'next'
import { SectionContent } from '@/components/shop-editor/editor-page'

export const metadata: Metadata = { title: 'Einstellungen · Shop bearbeiten · LOKALY' }

/** PROJ-7: List behind the gear – phone: only the list; computer: "Sichtbarkeit" on the right. */
export default function ShopSettingsPage() {
  return <SectionContent id="sichtbarkeit" />
}
