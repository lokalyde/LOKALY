import type { Metadata } from 'next'
import { berlinHour, type SellerShopState } from '@shared/seller/tasks'
import { berlinToday } from '@shared/shop-editor/shop'
import { Today } from '@/components/seller/today'
import { readOwnShop } from '@/lib/shop-editor/data'
import { getViewer } from '@/lib/seller/viewer'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Heute · Mein Laden · LOKALY' }

/** PROJ-52: Start page of the seller area. */
export default async function TodayPage() {
  const viewer = await getViewer()
  let state: SellerShopState | 'fehler'
  try {
    const loaded = await readOwnShop(await createClient())
    state = loaded.kind === 'ok' ? { kind: 'laden', shop: loaded.shop } : loaded.kind === 'gesperrt' ? { kind: 'gesperrt' } : { kind: 'kein-laden' }
  } catch {
    state = 'fehler'
  }
  // Greeting by the time in Germany, decided on the server so it does not flicker.
  return <Today state={state} firstName={viewer.firstName} hour={berlinHour(new Date())} today={berlinToday()} />
}
