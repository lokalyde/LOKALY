import { NextResponse } from 'next/server'
import { addressSchema } from '@shared/seller-application/schemas'
import { createClient } from '@/lib/supabase/server'

/**
 * PROJ-7 "Ort" (2026-12-25): finds an address on the map (OpenStreetMap / Nominatim), for the
 * pin in "Shop bearbeiten". Only for signed-in users; answers are cached for a day, so the same
 * address is asked only once (Nominatim allows one request per second and asks for caching).
 * GET /api/geocode?street=…&houseNumber=…&postalCode=…&city=…  →  { latitude, longitude }
 */

const NOMINATIM = 'https://nominatim.openstreetmap.org/search'
// Generic client name (no personal data); a contact address can be added before going live.
const USER_AGENT = 'shop-editor-geocoder/1.0'

export async function GET(request: Request) {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  if (!data.user) return NextResponse.json({ error: 'not_authenticated' }, { status: 401 })

  const params = Object.fromEntries(new URL(request.url).searchParams)
  const parsed = addressSchema.safeParse(params)
  if (!parsed.success) return NextResponse.json({ error: 'invalid' }, { status: 400 })
  const a = parsed.data

  // Exact address first, then only postcode and town (e.g. a new street not yet on the map).
  const attempts: Record<string, string>[] = [
    { street: `${a.houseNumber} ${a.street}`, postalcode: a.postalCode, city: a.city },
    { postalcode: a.postalCode, city: a.city },
  ]
  for (const query of attempts) {
    const url = new URL(NOMINATIM)
    url.search = new URLSearchParams({ ...query, country: 'Deutschland', countrycodes: 'de', format: 'jsonv2', limit: '1' }).toString()
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, 'Accept-Language': 'de' },
        next: { revalidate: 60 * 60 * 24 },
        signal: AbortSignal.timeout(8000),
      })
      if (!response.ok) continue
      const found = (await response.json()) as { lat?: string; lon?: string }[]
      const hit = Array.isArray(found) ? found[0] : undefined
      const latitude = Number(hit?.lat)
      const longitude = Number(hit?.lon)
      if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
        return NextResponse.json({ latitude, longitude, exact: 'street' in query })
      }
    } catch {
      // Try the next, coarser query
    }
  }
  return NextResponse.json({ error: 'not_found' }, { status: 404 })
}
