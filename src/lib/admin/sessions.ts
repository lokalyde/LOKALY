import { createAdminClient } from '@/lib/supabase/admin'

/**
 * PROJ-4: Admin sessions and sign-in events (tables/functions: migration
 * 20261209150000_admin_audit_log_and_sessions.sql). Server only – uses the secret key,
 * because these events must be written even when admin rights are missing.
 *
 * If the database cannot be reached, the page is still served: the sign-out after
 * 8 hours is skipped for this one request, data stays protected by the database
 * itself (role + two-factor check on every access).
 */

export type SessionState = 'neu' | 'aktiv' | 'abgelaufen' | 'beendet'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Session and account id from the sign-in token, if both are present and valid. */
export function sessionIdentity(claims: unknown): { sessionId: string; userId: string } | null {
  const c = (claims ?? {}) as { sub?: unknown; session_id?: unknown }
  const userId = typeof c.sub === 'string' ? c.sub : ''
  const sessionId = typeof c.session_id === 'string' ? c.session_id : ''
  return UUID.test(userId) && UUID.test(sessionId) ? { sessionId, userId } : null
}

/** Records activity; tells whether the session is new, active, expired (8 h) or ended. */
export async function touchAdminSession(sessionId: string, userId: string): Promise<SessionState | null> {
  try {
    const { data, error } = await createAdminClient().rpc('touch_admin_session', { p_session_id: sessionId, p_user_id: userId })
    if (error) throw error
    return data as SessionState
  } catch (error) {
    console.error('[admin] touch_admin_session failed', error instanceof Error ? error.message : error)
    return null
  }
}

/** "Abmelden": end the session and log it. */
export async function endAdminSession(sessionId: string, userId: string): Promise<void> {
  try {
    const { error } = await createAdminClient().rpc('end_admin_session', { p_session_id: sessionId, p_user_id: userId })
    if (error) throw error
  } catch (error) {
    console.error('[admin] end_admin_session failed', error instanceof Error ? error.message : error)
  }
}

/** An account without the admin role signed in on the admin address. */
export async function logRejectedSignIn(userId: string): Promise<void> {
  try {
    const { error } = await createAdminClient().rpc('log_admin_sign_in_rejected', { p_user_id: userId })
    if (error) throw error
  } catch (error) {
    console.error('[admin] log_admin_sign_in_rejected failed', error instanceof Error ? error.message : error)
  }
}
