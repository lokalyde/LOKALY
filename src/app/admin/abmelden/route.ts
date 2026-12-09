import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * PROJ-4: Sign out of the admin panel (POST from the "Abmelden" button; works without JavaScript).
 * A route instead of a server action: the redirect must go back through the proxy,
 * so the admin sign-in (not the shop sign-in) is shown afterwards.
 * Only accepted from our own pages (Origin check), so other sites cannot sign admins out.
 */
export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  if (origin && host && new URL(origin).host !== host) {
    return new NextResponse('Nicht erlaubt', { status: 403 })
  }
  const supabase = await createClient()
  await supabase.auth.signOut({ scope: 'local' })
  const target = new URL('/anmelden?hinweis=abgemeldet', origin ?? `http://${host ?? 'localhost'}`)
  return NextResponse.redirect(target, 303)
}
