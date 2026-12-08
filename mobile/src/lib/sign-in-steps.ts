import { createClient } from '@supabase/supabase-js'
import { router } from 'expo-router'
import { rolesFromClaims } from '@shared/auth/roles'
import { appConfig } from '@/lib/config'
import { finishSignIn, safeReturn } from '@/lib/navigation'
import { supabase } from '@/lib/supabase'

/**
 * PROJ-3: Link target on the website for e-mails (the e-mail templates link to
 * /auth/bestaetigen themselves; this is only Supabase's fallback address).
 */
export function websiteCallback(weiter?: string) {
  const url = new URL('/auth/callback', appConfig.websiteUrl)
  if (weiter) url.searchParams.set('weiter', weiter)
  return url.toString()
}

/**
 * PROJ-3: What comes after a successful password / Apple / Google sign-in –
 * same order as on the website:
 * 1. Two-factor code (if set up)  2. Admins must set up two-factor
 * 3. First name, if still missing  4. Back to where the person wanted to go.
 */
export async function continueAfterSignIn(returnTo?: string | string[] | null) {
  const weiter = safeReturn(returnTo, '')
  const params = weiter ? { weiter } : undefined
  const { data: sessionData } = await supabase.auth.getSession()
  const session = sessionData.session
  if (!session) return

  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
  if (aal?.currentLevel === 'aal1' && aal.nextLevel === 'aal2') {
    router.replace({ pathname: '/anmelden/code', params })
    return
  }
  if (rolesFromClaims(session.user).includes('admin') && aal?.nextLevel !== 'aal2') {
    router.replace({ pathname: '/anmelden/zwei-faktor-einrichten', params })
    return
  }
  const { data: profile } = await supabase.from('profiles').select('first_name').eq('id', session.user.id).maybeSingle()
  if (profile && !profile.first_name) {
    router.replace({ pathname: '/anmelden/vorname', params })
    return
  }
  finishSignIn(weiter)
}

/** Apple only sends the name once: store it if the profile has none yet. */
export async function saveSuppliedFirstName(firstName: string | null) {
  const name = firstName?.trim().slice(0, 50)
  if (!name) return
  const { data } = await supabase.auth.getSession()
  const userId = data.session?.user.id
  if (!userId) return
  await supabase.from('profiles').update({ first_name: name }).eq('id', userId).is('first_name', null)
}

/**
 * PROJ-3: Checks the current password without touching the app's own sign-in
 * (a throwaway client that keeps nothing). Same approach as the website.
 */
export async function checkPassword(email: string, password: string) {
  const verifier = createClient(appConfig.supabaseUrl, appConfig.supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
  const { error } = await verifier.auth.signInWithPassword({ email, password })
  if (!error) await verifier.auth.signOut({ scope: 'local' })
  return error
}
