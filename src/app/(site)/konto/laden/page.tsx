import { permanentRedirect } from 'next/navigation'

/** PROJ-7 redesign: "Meine Ladenseite" moved to "Shop bearbeiten" in the seller area. */
export default function OldEditorPage() {
  permanentRedirect('/mein-laden/shop')
}
