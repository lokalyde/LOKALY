import { NextResponse } from 'next/server'
import { addressSchema } from '@shared/seller-application/schemas'
import { addressKey, createAnswerCache, createGate, createUserLimiter } from '@/lib/geocode/limit'
import { createClient } from '@/lib/supabase/server'

/**
 * PROJ-7 "Ort" (2026-12-25): finds an address on the map (OpenStreetMap / Nominatim), for the
 * pin in "Shop bearbeiten". Only for signed-in users; answers are cached for a day, so the same
 * address is asked only once (Nominatim allows one request per second and asks for caching).
 * GET /api/geocode?street=…&houseNumber=…&postalCode=…&city=…  →  { latitude, longitude }
 * Limits (BUG-3 of PROJ-52, 2026-12-27): 10 searches a minute and 60 a day per account (429),
 * at most one request a second to Nominatim (503 when busy), answers kept for a day.
 */

const NOMINATIM = 'https://nominatim.openstreetmap.org/search'
// Generic client name (no personal data); a contact address can be added before going live.
const USER_AGENT = 'shop-editor-geocoder/1.0'

type Answer = { latitude: number; longitude: number; exact: boolean } | 'not-found'

const limiter = createUserLimiter()
const gate = createGate()
const answers = createAnswerCache<Answer>()

function reply(answer: Answer) {
  return answer === 'not-found' ? NextResponse.json({ error: 'not_found' }, { status: 404 }) : NextResponse.json(answer)
}

export async function GET(request: Request) {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  if (!data.user) return NextResponse.json({ error: 'not_authenticated' }, { status: 401 })

  const params = Object.fromEntries(new URL(request.url).searchParams)
  const parsed = addressSchema.safeParse(params)
  if (!parsed.success) return NextResponse.json({ error: 'invalid' }, { status: 400 })
  const a = parsed.data

  if (!limiter.take(data.user.id)) {
    return NextResponse.json({ error: 'too_many_requests' }, { status: 429, headers: { 'Retry-After': '60' } })
  }
  const key = addressKey(a)
  const known = answers.get(key)
  if (known) return reply(known)

  // Exact address first, then only postcode and town (e.g. a new street not yet on the map).
  const attempts: Record<string, string>[] = [
    { street: `${a.houseNumber} ${a.street}`, postalcode: a.postalCode, city: a.city },
    { postalcode: a.postalCode, city: a.city },
  ]
  let failed = false
  for (const query of attempts) {
    if (!(await gate())) return NextResponse.json({ error: 'busy' }, { status: 503, headers: { 'Retry-After': '5' } })
    const url = new URL(NOMINATIM)
    url.search = new URLSearchParams({ ...query, country: 'Deutschland', countrycodes: 'de', format: 'jsonv2', limit: '1' }).toString()
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, 'Accept-Language': 'de' },
        next: { revalidate: 60 * 60 * 24 },
        signal: AbortSignal.timeout(8000),
      })
      if (!response.ok) {
        failed = true
        continue
      }
      const found = (await response.json()) as { lat?: string; lon?: string }[]
      const hit = Array.isArray(found) ? found[0] : undefined
      const latitude = Number(hit?.lat)
      const longitude = Number(hit?.lon)
      if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
        const answer: Answer = { latitude, longitude, exact: 'street' in query }
        answers.set(key, answer)
        return reply(answer)
      }
    } catch {
      // Try the next, coarser query
      failed = true
    }
  }
  // Only a real "not found" is remembered; after an outage the next search asks again.
  if (failed) return NextResponse.json({ error: 'unavailable' }, { status: 502 })
  answers.set(key, 'not-found')
  return reply('not-found')
}
