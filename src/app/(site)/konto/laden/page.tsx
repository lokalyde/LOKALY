import type { Metadata } from 'next'
import { LockedView, ShopEditor } from '@/components/shop-editor/editor-page'
import { loadOwnShop } from '@/lib/shop-editor/data'

export const metadata: Metadata = { title: 'Meine Ladenseite · LOKALY' }

/** PROJ-7: Overview of the shop editor. */
export default async function ShopEditorPage() {
  const own = await loadOwnShop()
  if (own.kind === 'gesperrt') return <LockedView />
  return <ShopEditor shop={own.shop} today={own.today} />
}
