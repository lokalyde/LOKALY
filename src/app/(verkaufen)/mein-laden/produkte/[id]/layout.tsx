import { redirect } from 'next/navigation'
import { productShopOf } from '@shared/products/state'
import { FlowProvider } from '@/components/products/flow/flow-context'
import { PRODUCTS_PATH } from '@/components/products/paths'
import { readOwnShop } from '@/lib/shop-editor/data'
import { createClient } from '@/lib/supabase/server'

/**
 * PROJ-10: Frame of the product editor. A locked shop goes back to the list, which explains
 * the lock and shows the products only to look at.
 */
export default async function ProductEditorLayout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const { id } = await params
  const loaded = await readOwnShop(await createClient())
  if (loaded.kind === 'abgemeldet') redirect(`/anmelden?weiter=${encodeURIComponent(`${PRODUCTS_PATH}/${id}`)}`)
  if (loaded.kind === 'kein-zugang') redirect('/mein-laden')
  if (loaded.kind === 'gesperrt') redirect(PRODUCTS_PATH)
  return (
    <FlowProvider shop={productShopOf(loaded.shop)} editing>
      {children}
    </FlowProvider>
  )
}
