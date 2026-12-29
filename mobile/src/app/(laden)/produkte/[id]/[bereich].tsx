import { Redirect, useLocalSearchParams } from 'expo-router'
import { editorAreas, isEditorArea } from '@shared/products/areas'
import { ProductArea } from '@/components/products/editor'
import { editorHref, useFlow } from '@/components/products/flow-context'
import { WithProduct } from '@/components/products/gate'

/** PROJ-10: One area of the product editor (e.g. /produkte/<id>/preis). */
export default function ProductAreaScreen() {
  const { id, bereich } = useLocalSearchParams<{ id: string; bereich: string }>()
  const { shop } = useFlow()
  return (
    <WithProduct
      id={id}
      render={(product) => {
        if (!product) return <Redirect href="/produkte" />
        if (!isEditorArea(bereich) || !editorAreas(product, shop).includes(bereich)) return <Redirect href={editorHref(product.id)} />
        return <ProductArea key={bereich} product={product} area={bereich} />
      }}
    />
  )
}
