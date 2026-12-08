import { NextResponse, type NextRequest } from 'next/server'
import { firstNameFromMetadata } from '@/lib/auth/roles'
import { safeNext } from '@/lib/auth/redirect'
import { createClient } from '@/lib/supabase/server'

/**
 * PROJ-2: Return point after Apple/Google and after e-mail links that carry a
 * one-time code (?code=…). Exchanges the code for a sign-in, then continues.
 * - Cancelled at Apple/Google → back to the sign-in page without an error.
 * - No first name known → ask once (/willkommen/vorname).
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const next = safeNext(searchParams.get('weiter'))
  const go = (path: string) => NextResponse.redirect(new URL(path, origin))

  if (searchParams.get('error') === 'access_denied') return go('/anmelden')

  const code = searchParams.get('code')
  if (!code) return go('/auth/fehler')

  const supabase = await createClient()
  const { data, error } = await supabase.auth.exchangeCodeForSession(code)
  if (error || !data.user) return go('/auth/fehler')

  const meta = data.user.user_metadata ?? {}
  if (!meta.first_name) {
    const derived = firstNameFromMetadata(meta)
    if (!derived) return go(`/willkommen/vorname?weiter=${encodeURIComponent(next)}`)
    await supabase.auth.updateUser({ data: { first_name: derived } })
  }

  return go(next)
}
