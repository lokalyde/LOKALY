import { Redirect, useLocalSearchParams } from 'expo-router'
import { isStepSlug } from '@shared/products/product'
import { FlowScreen } from '@/components/products/flow'
import { flowHref } from '@/components/products/flow-context'
import { WithProduct } from '@/components/products/gate'

/** PROJ-10: One screen of "Produkt einstellen" (/produkt-einstellen/<schritt>?id=<produkt>). */
export default function ProductFlowStepScreen() {
  const { schritt, id } = useLocalSearchParams<{ schritt: string; id?: string }>()
  if (!isStepSlug(schritt)) return <Redirect href={flowHref('start')} />
  // Without a product only the start and the first photos are possible.
  if (!id && schritt !== 'start' && schritt !== 'fotos') return <Redirect href={flowHref('start')} />
  return <WithProduct id={id} render={(product) => <FlowScreen key={schritt} slug={schritt} initialProduct={product} />} />
}
