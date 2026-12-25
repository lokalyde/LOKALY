import { permanentRedirect } from 'next/navigation'
import { isSectionId } from '@shared/shop-editor/shop'
import { sectionHref } from '@/components/shop-editor/texts'

/**
 * PROJ-7 redesign: old addresses of the shop editor (e.g. from e-mails and bookmarks) lead
 * to the new places; the payouts moved into the account settings (PROJ-53).
 */
export default async function OldSectionPage({ params }: { params: Promise<{ bereich: string }> }) {
  const { bereich } = await params
  permanentRedirect(isSectionId(bereich) ? sectionHref(bereich) : '/mein-laden/shop')
}
