import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { isAdmin } from '@shared/auth/roles'
import { checkPublicEnv } from '@/lib/env'

/**
 * PROJ-2: Runs before every page (see src/proxy.ts).
 * 1. Keeps the sign-in fresh (Server Components cannot write cookies).
 * 2. Sends signed-out visitors away from /konto/… to the sign-in page.
 * 3. After a password sign-in with two-factor turned on: only the code page is reachable.
 * 4. Admins without a second factor must set one up before anything else.
 */

const SIGNED_OUT_ONLY = ['/anmelden', '/registrieren', '/passwort-vergessen']
const ALWAYS_ALLOWED = ['/auth/', '/abmelden']

export const CODE_PAGE = '/anmelden/code'
export const MFA_SETUP_PAGE = '/konto/zwei-faktor-einrichten'

const matches = (path: string, prefixes: string[]) =>
  prefixes.some((p) => path === p || path.startsWith(p.endsWith('/') ? p : p + '/'))

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })
  // Missing settings: let the page render the PROJ-1 configuration error instead of crashing here.
  const config = checkPublicEnv()
  if (!config.ok) return response
  const { supabaseUrl, supabasePublishableKey } = config.env

  const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
      },
    },
  })

  // Do not put code between createServerClient and getClaims (session refresh).
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims ?? null

  const path = request.nextUrl.pathname
  const redirectTo = (target: string, keepNext = true) => {
    const url = request.nextUrl.clone()
    url.pathname = target
    url.search = ''
    if (keepNext && path !== '/') url.searchParams.set('weiter', path + request.nextUrl.search)
    const redirect = NextResponse.redirect(url)
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c))
    return redirect
  }

  if (matches(path, ALWAYS_ALLOWED)) return response

  if (!claims) {
    if (path.startsWith('/konto') || path === CODE_PAGE) return redirectTo('/anmelden')
    return response
  }

  // Signed in from here on.
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
  const needsCode = aal?.currentLevel === 'aal1' && aal?.nextLevel === 'aal2'

  if (needsCode) {
    return path === CODE_PAGE ? response : redirectTo(CODE_PAGE)
  }

  if (isAdmin(claims) && aal?.nextLevel !== 'aal2') {
    return path === MFA_SETUP_PAGE ? response : redirectTo(MFA_SETUP_PAGE)
  }

  if (path === CODE_PAGE || matches(path, SIGNED_OUT_ONLY)) {
    const url = request.nextUrl.clone()
    url.pathname = '/'
    url.search = ''
    return NextResponse.redirect(url)
  }

  return response
}
