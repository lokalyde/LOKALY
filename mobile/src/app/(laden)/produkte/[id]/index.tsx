import { Redirect, useLocalSearchParams } from 'expo-router'
import { resumeStep } from '@shared/products/product'
import { ProductOverview } from '@/components/products/editor'
import { flowHref, useFlow } from '@/components/products/flow-context'
import { WithProduct } from '@/components/products/gate'

/** PROJ-10: Overview of a product (/produkte/<id>); drafts continue in "Produkt einstellen". */
export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { shop } = useFlow()
  return (
    <WithProduct
      id={id}
      render={(product) => {
        if (!product) return <Redirect href="/produkte" />
        if (product.status === 'entwurf') return <Redirect href={flowHref(resumeStep(product, shop, product.hasVariants ?? null), product.id)} />
        return <ProductOverview product={product} />
      }}
    />
  )
}
