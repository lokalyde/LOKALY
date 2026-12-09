import { headers } from 'next/headers'
import { shopUrl } from '@/lib/admin/host'

/** PROJ-4: Shop address for links on the admin panel, based on the current request. */
export async function currentShopUrl(): Promise<string> {
  const h = await headers()
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000'
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') || host.includes('.localhost') ? 'http' : 'https')
  return shopUrl(`${proto}://${host}/`)
}
