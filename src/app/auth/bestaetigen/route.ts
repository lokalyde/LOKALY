import type { EmailOtpType } from '@supabase/supabase-js'
import { NextResponse, type NextRequest } from 'next/server'
import { safeNext } from '@/lib/auth/redirect'
import { createClient } from '@/lib/supabase/server'

const ALLOWED_TYPES: EmailOtpType[] = ['signup', 'email', 'recovery', 'email_change', 'invite', 'magiclink']

/**
 * PROJ-2: Target of the links in our German e-mails (…/auth/bestaetigen?token_hash=…&type=…).
 * Works on any device – unlike ?code= links it does not need the browser that started the flow.
 * The e-mail templates are switched to this address in /backend.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const go = (path: string) => NextResponse.redirect(new URL(path, origin))

  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  if (!tokenHash || !type || !ALLOWED_TYPES.includes(type)) return go('/auth/fehler')

  const supabase = await createClient()
  const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
  if (error) return go('/auth/fehler')

  if (type === 'recovery') return go('/passwort-neu')
  if (type === 'email_change') return go('/konto/einstellungen?email=bestaetigt')
  return go(safeNext(searchParams.get('weiter'), '/?willkommen=1'))
}
