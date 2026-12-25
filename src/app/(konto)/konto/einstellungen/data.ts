import { redirect } from 'next/navigation'
import { isAdmin, rolesFromClaims } from '@shared/auth/roles'
import { getOwnFirstName } from '@/lib/auth/profile'
import { createClient } from '@/lib/supabase/server'

/** PROJ-53: What the areas "Persönliche Daten" and "Anmeldung & Sicherheit" show (server only). */
export async function loadAccount() {
  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  const user = userData.user
  if (!user) redirect('/anmelden?weiter=/konto/einstellungen')
  const { data: claimsData } = await supabase.auth.getClaims()
  const providers = Array.from(new Set((user.identities ?? []).map((i) => i.provider)))
  return {
    supabase,
    firstName: await getOwnFirstName(supabase, user.id),
    email: user.email ?? '',
    pendingEmail: user.new_email ?? null,
    providers,
    hasPassword: providers.includes('email'),
    factorId: user.factors?.find((f) => f.factor_type === 'totp' && f.status === 'verified')?.id ?? null,
    admin: isAdmin(claimsData?.claims),
    seller: rolesFromClaims(claimsData?.claims).includes('merchant'),
  }
}
