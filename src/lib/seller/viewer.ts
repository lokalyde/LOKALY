import { cookies } from 'next/headers'
import { isAdmin, rolesFromClaims } from '@shared/auth/roles'
import type { MenuMode } from '@shared/seller/menu'
import { getOwnFirstName } from '@/lib/auth/profile'
import { createClient } from '@/lib/supabase/server'

/**
 * PROJ-52: Who is looking (server only). Whether someone may use the seller area is
 * always decided by the role "merchant"; the remembered mode is only a reminder.
 */

/** Remembered mode on this device ("einkaufen" or "laden"), PROJ-52. */
export const MODE_COOKIE = 'lokaly-modus'

export interface Viewer {
  signedIn: boolean
  userId: string | null
  seller: boolean
  admin: boolean
  firstName: string | null
}

export async function getViewer(): Promise<Viewer> {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims
  if (!claims) return { signedIn: false, userId: null, seller: false, admin: false, firstName: null }
  return {
    signedIn: true,
    userId: claims.sub,
    seller: rolesFromClaims(claims).includes('merchant'),
    admin: isAdmin(claims),
    firstName: await getOwnFirstName(supabase, claims.sub),
  }
}

export async function rememberedMode(): Promise<MenuMode> {
  const store = await cookies()
  return store.get(MODE_COOKIE)?.value === 'laden' ? 'laden' : 'einkaufen'
}
