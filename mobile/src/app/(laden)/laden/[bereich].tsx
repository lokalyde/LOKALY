import { Redirect, useLocalSearchParams } from 'expo-router'
import { isSectionId, type SectionId } from '@shared/shop-editor/shop'
import { AddressSection, ContactSection, CraftsSection, HighlightsSection, HoursSection, NameSection, StorySection } from '@/components/shop-editor/form-sections'
import { PhotosSection, SingleImageSection } from '@/components/shop-editor/image-sections'
import { EditorGate, VisibilitySection } from '@/components/shop-editor/overview'
import { PayoutsSection } from '@/components/shop-editor/payouts-section'
import { ShippingSection } from '@/components/shop-editor/shipping-section'
import { SpecialDaysSection } from '@/components/shop-editor/special-days'

/** PROJ-7: One section of the shop page (e.g. /laden/geschichte). */
export default function ShopSectionScreen() {
  const { bereich } = useLocalSearchParams<{ bereich: string }>()
  if (!isSectionId(bereich)) return <Redirect href="/laden" />
  return (
    <EditorGate>
      <Section id={bereich} />
    </EditorGate>
  )
}

function Section({ id }: { id: SectionId }) {
  switch (id) {
    case 'name':
      return <NameSection />
    case 'adresse':
      return <AddressSection />
    case 'geschichte':
      return <StorySection />
    case 'fotos':
      return <PhotosSection />
    case 'portraet':
      return <SingleImageSection kind="portraet" />
    case 'logo':
      return <SingleImageSection kind="logo" />
    case 'gewerk':
      return <CraftsSection />
    case 'highlights':
      return <HighlightsSection />
    case 'oeffnungszeiten':
      return <HoursSection />
    case 'sonderzeiten':
      return <SpecialDaysSection />
    case 'versand':
      return <ShippingSection />
    case 'auszahlungen':
      return <PayoutsSection />
    case 'kontakt':
      return <ContactSection />
    case 'sichtbarkeit':
      return <VisibilitySection />
  }
}
