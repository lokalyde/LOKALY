import { NextResponse, type NextRequest } from 'next/server'
import { getOwnFirstName } from '@/lib/auth/profile'
import { firstNameFromMetadata } from '@shared/auth/roles'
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

  // The profile is created on sign-up (database trigger) with the name from
  // the form or from Apple/Google. If none was known, take it from the latest
  // sign-in data, or ask once.
  if (!(await getOwnFirstName(supabase, data.user.id))) {
    const derived = firstNameFromMetadata(data.user.user_metadata)
    const { data: saved } = derived
      ? await supabase.from('profiles').update({ first_name: derived }).eq('id', data.user.id).select('id')
      : { data: null }
    if (!saved?.length) return go(`/willkommen/vorname?weiter=${encodeURIComponent(next)}`)
  }

  return go(next)
}
