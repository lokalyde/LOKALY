import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { isAdmin } from '@shared/auth/roles'
import { logRejectedSignIn, sessionIdentity, touchAdminSession } from '@/lib/admin/sessions'
import { ADMIN_BASE, isAdminHost, isInternalAdminPath } from '@/lib/admin/host'
import { safeNext } from '@/lib/auth/redirect'
import { checkPublicEnv } from '@/lib/env'

/**
 * PROJ-2: Runs before every page (see src/proxy.ts).
 * 1. Keeps the sign-in fresh (Server Components cannot write cookies).
 * 2. Sends signed-out visitors away from /konto/… to the sign-in page.
 * 3. After a password sign-in with two-factor turned on: only the code page is reachable.
 * 4. Admins without a second factor must set one up before anything else.
 * PROJ-4: On the admin address (ADMIN_HOST) only the admin panel is served; on the
 * shop address the admin panel does not exist (404).
 */

const SIGNED_OUT_ONLY = ['/anmelden', '/registrieren', '/passwort-vergessen']
const ALWAYS_ALLOWED = ['/auth/', '/abmelden']

export const CODE_PAGE = '/anmelden/code'
export const MFA_SETUP_PAGE = '/konto/zwei-faktor-einrichten'

const matches = (path: string, prefixes: string[]) =>
  prefixes.some((p) => path === p || path.startsWith(p.endsWith('/') ? p : p + '/'))

/** Any path without a page: renders the normal "not found" page with status 404. */
const NOT_FOUND_PATH = '/__nicht-gefunden'

export async function updateSession(request: NextRequest) {
  const onAdminHost = isAdminHost(request.headers.get('host'))
  if (!onAdminHost && isInternalAdminPath(request.nextUrl.pathname)) {
    const url = request.nextUrl.clone()
    url.pathname = NOT_FOUND_PATH
    url.search = ''
    return NextResponse.rewrite(url)
  }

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

  // A getter: signing out inside the gate replaces `response` (cookie removal must not get lost).
  if (onAdminHost) return adminGate(request, supabase, claims, () => response)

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

// ---------------------------------------------------------------------------
// PROJ-4: Admin panel (admin.lokaly.de)
// ---------------------------------------------------------------------------

export const ADMIN_SIGN_IN = '/anmelden'
export const ADMIN_CODE_PAGE = '/anmelden/code'
export const ADMIN_MFA_SETUP_PAGE = '/zwei-faktor-einrichten'
const ADMIN_SIGN_IN_PAGES = [ADMIN_SIGN_IN, ADMIN_CODE_PAGE, ADMIN_MFA_SETUP_PAGE]

type ServerClient = ReturnType<typeof createServerClient>
type Claims = Parameters<typeof isAdmin>[0]

/** Keeps search engines out and forbids showing the admin panel inside other sites. */
function protect(res: NextResponse, refreshed: () => NextResponse) {
  refreshed().cookies.getAll().forEach((c) => res.cookies.set(c))
  res.headers.set('X-Robots-Tag', 'noindex, nofollow')
  res.headers.set('X-Frame-Options', 'DENY')
  res.headers.set('Content-Security-Policy', "frame-ancestors 'none'")
  res.headers.set('Referrer-Policy', 'same-origin')
  return res
}

/**
 * Every request on the admin address passes here:
 * signed out → admin sign-in; no admin role → signed out again ("Kein Zugang");
 * code missing → code page; admin without second factor → set it up;
 * otherwise the page is served from the internal admin path.
 * The database checks role and second factor on every data access as well (PROJ-2).
 */
async function adminGate(request: NextRequest, supabase: ServerClient, claims: Claims, refreshed: () => NextResponse) {
  const path = request.nextUrl.pathname
  const here = path + request.nextUrl.search

  const serve = () => {
    const url = request.nextUrl.clone()
    url.pathname = path === '/' ? ADMIN_BASE : ADMIN_BASE + path
    return protect(NextResponse.rewrite(url, { request }), refreshed)
  }
  /** Redirect within the admin address; `target` is a path, optionally with a query. */
  const go = (target: string, params: Record<string, string> = {}) => {
    const url = new URL(target, request.nextUrl.origin)
    if (url.origin !== request.nextUrl.origin) url.href = new URL('/', request.nextUrl.origin).href
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value)
    return protect(NextResponse.redirect(url), refreshed)
  }
  const keepNext = (): Record<string, string> => (ADMIN_SIGN_IN_PAGES.includes(path) || path === '/' ? {} : { weiter: here })

  if (path === '/robots.txt') return serve()
  // Signing out must also work half-way through the sign-in (code page, two-factor setup).
  if (path === '/abmelden' && request.method === 'POST') return claims ? serve() : go(ADMIN_SIGN_IN)

  if (!claims) {
    return path === ADMIN_SIGN_IN ? serve() : go(ADMIN_SIGN_IN, keepNext())
  }

  const identity = sessionIdentity(claims)

  if (!isAdmin(claims)) {
    // Signed in, but not an admin (or the role was removed): end this sign-in on the admin address.
    if (identity) await logRejectedSignIn(identity.userId)
    await supabase.auth.signOut({ scope: 'local' })
    return go(ADMIN_SIGN_IN, { hinweis: 'kein-zugang' })
  }

  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
  if (aal?.currentLevel === 'aal1' && aal?.nextLevel === 'aal2') {
    return path === ADMIN_CODE_PAGE ? serve() : go(ADMIN_CODE_PAGE, keepNext())
  }
  if (aal?.nextLevel !== 'aal2') {
    return path === ADMIN_MFA_SETUP_PAGE ? serve() : go(ADMIN_MFA_SETUP_PAGE, keepNext())
  }

  // Fully signed in with the second factor: 8 hours without activity end the sign-in.
  // The first page after sign-in starts the admin session (and logs "Angemeldet").
  const state = identity ? await touchAdminSession(identity.sessionId, identity.userId) : null
  if (state === 'abgelaufen' || state === 'beendet') {
    await supabase.auth.signOut({ scope: 'local' })
    const back: Record<string, string> = ADMIN_SIGN_IN_PAGES.includes(path) ? {} : { weiter: here }
    // 'beendet': this sign-in was ended before (signed out or expired) – just sign in again.
    return go(ADMIN_SIGN_IN, state === 'abgelaufen' ? { hinweis: 'abgelaufen', ...back } : back)
  }

  if (ADMIN_SIGN_IN_PAGES.includes(path)) {
    return go(safeNext(request.nextUrl.searchParams.get('weiter')))
  }
  return serve()
}
