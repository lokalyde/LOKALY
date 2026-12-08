import type { Session } from '@supabase/supabase-js'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import * as React from 'react'
import { rolesFromClaims, type ExtraRole } from '@shared/auth/roles'
import { supabase } from '@/lib/supabase'

type AssuranceLevel = 'aal1' | 'aal2' | null

interface AuthState {
  /** false until the stored sign-in has been loaded */
  ready: boolean
  session: Session | null
  userId: string | null
  roles: ExtraRole[]
  isMerchant: boolean
  isAdmin: boolean
  /** Signed in with password, two-factor is set up, code not yet entered */
  needsCode: boolean
  /** Admin without two-factor: must set it up first (same rule as the website) */
  needsMfaSetup: boolean
  /** Signed in and the two-factor state of this sign-in is known and complete */
  fullAccess: boolean
  /** Re-read the two-factor state (after entering a code or setting it up) */
  refreshAssurance: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = React.createContext<AuthState | null>(null)

type Assurance = { current: AssuranceLevel; next: AssuranceLevel; userId: string | null }
const NO_AAL: Assurance = { current: null, next: null, userId: null }

/** Two-factor state of the stored sign-in (read from the token, no internet needed). */
async function loadAssurance(): Promise<Assurance> {
  const [{ data }, { data: current }] = await Promise.all([
    supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
    supabase.auth.getSession(),
  ])
  return {
    current: (data?.currentLevel as AssuranceLevel) ?? null,
    next: (data?.nextLevel as AssuranceLevel) ?? null,
    userId: current.session?.user.id ?? null,
  }
}

/** PROJ-3: Sign-in state for the whole app (session, roles, two-factor). */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient()
  const [ready, setReady] = React.useState(false)
  const [session, setSession] = React.useState<Session | null>(null)
  // Two-factor state, remembered together with the account it belongs to
  const [aal, setAal] = React.useState<Assurance>(NO_AAL)

  React.useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      // Never call Supabase inside this callback (can dead-lock); just store the state.
      // A new sign-in or sign-out makes the remembered two-factor state invalid.
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || !next) setAal(NO_AAL)
      setSession(next)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const refreshAssurance = React.useCallback(async () => {
    setAal(await loadAssurance())
  }, [])

  React.useEffect(() => {
    if (!session) return
    let active = true
    void loadAssurance().then((next) => {
      if (active) setAal(next)
    })
    return () => {
      active = false
    }
  }, [session])

  const signOut = React.useCallback(async () => {
    await supabase.auth.signOut({ scope: 'local' })
    setAal(NO_AAL)
    queryClient.clear()
  }, [queryClient])

  const roles = session ? rolesFromClaims(session.user) : []
  const isAdmin = roles.includes('admin')
  const needsCode = Boolean(session && aal.current === 'aal1' && aal.next === 'aal2')
  const needsMfaSetup = Boolean(session && isAdmin && aal.next !== null && aal.next !== 'aal2')
  // Until the two-factor state of the current sign-in is known, nothing protected is shown.
  const assuranceKnown = Boolean(session && aal.userId === session.user.id)
  const fullAccess = assuranceKnown && !needsCode && !needsMfaSetup

  const value: AuthState = {
    ready,
    session,
    userId: session?.user.id ?? null,
    roles,
    isMerchant: roles.includes('merchant'),
    isAdmin,
    needsCode,
    needsMfaSetup,
    fullAccess,
    refreshAssurance,
    signOut,
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = React.useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

/** First name from the own profile (public.profiles, PROJ-2). */
export function useFirstName() {
  const { userId } = useAuth()
  return useQuery({
    queryKey: ['profile', userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles').select('first_name').eq('id', userId!).maybeSingle()
      if (error) throw error
      return (data?.first_name as string | null) ?? null
    },
  })
}
