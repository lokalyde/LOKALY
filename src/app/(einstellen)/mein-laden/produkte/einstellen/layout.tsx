import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { productShopOf } from '@shared/products/state'
import { EnvironmentBanner } from '@/components/environment-banner'
import { FlowProvider } from '@/components/products/flow/flow-context'
import { PRODUCTS_PATH } from '@/components/products/paths'
import { getPublicEnv } from '@/lib/env'
import { readOwnShop } from '@/lib/shop-editor/data'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Produkt einstellen · Mein Laden · LOKALY', robots: { index: false } }

/**
 * PROJ-10: Frame of "Produkt einstellen" – full screen, without the bar of the seller area
 * (like the application). Only for sellers with an active shop; a locked shop goes back to
 * the list, which explains the lock.
 */
export default async function ProductFlowLayout({ children }: { children: React.ReactNode }) {
  const loaded = await readOwnShop(await createClient())
  if (loaded.kind === 'abgemeldet') redirect(`/anmelden?weiter=${encodeURIComponent(`${PRODUCTS_PATH}/einstellen`)}`)
  if (loaded.kind === 'kein-zugang') redirect('/mein-laden')
  if (loaded.kind === 'gesperrt') redirect(PRODUCTS_PATH)
  const { appEnv } = getPublicEnv()
  return (
    <div className="flex h-dvh flex-col">
      <EnvironmentBanner appEnv={appEnv} />
      <FlowProvider shop={productShopOf(loaded.shop)}>{children}</FlowProvider>
    </div>
  )
}
