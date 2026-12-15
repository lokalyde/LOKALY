import { EditorGate, ShopOverview } from '@/components/shop-editor/overview'

/** PROJ-7: "Meine Ladenseite" – overview of all sections (tab "Laden"). */
export default function ShopEditorScreen() {
  return (
    <EditorGate>
      <ShopOverview />
    </EditorGate>
  )
}
