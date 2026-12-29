import { Stack } from 'expo-router'
import { ProductsGate } from '@/components/products/gate'

/**
 * PROJ-10: "Produkt einstellen" above the tabs (full screen, one question per screen).
 * The screens share the product and the photos on their way up.
 */
export default function ProductFlowLayout() {
  return (
    <ProductsGate>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#ffffff' } }} />
    </ProductsGate>
  )
}
