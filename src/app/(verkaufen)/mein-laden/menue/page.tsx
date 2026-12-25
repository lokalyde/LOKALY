import type { Metadata } from 'next'
import { MenuBody } from '@/components/seller/menu-body'
import { readOwnPortraitUrl } from '@shared/shop-editor/client'
import { getViewer } from '@/lib/seller/viewer'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Menü · Mein Laden · LOKALY' }

/** PROJ-52: The tab "Menü" on phones (on the computer the same menu opens from the right). */
export default async function SellerMenuPage() {
  const viewer = await getViewer()
  const photo = await readOwnPortraitUrl(await createClient())
  return (
    <div className="mx-auto w-full max-w-[560px]">
      <MenuBody signedIn={viewer.signedIn} seller={viewer.seller} mode="laden" firstName={viewer.firstName} photo={photo} variant="page" Title="h1" />
    </div>
  )
}
