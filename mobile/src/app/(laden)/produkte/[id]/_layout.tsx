import { Stack } from 'expo-router'
import { ProductsGate } from '@/components/products/gate'

/** PROJ-10: Editor of one product (overview and areas share its state, e.g. photos on their way up). */
export default function ProductEditorLayout() {
  return (
    <ProductsGate editing>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#ffffff' } }} />
    </ProductsGate>
  )
}
