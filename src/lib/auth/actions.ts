'use server'

import { createClient as createStatelessClient } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'
import { authErrorMessage } from '@/lib/auth/errors'
import { changePasswordSchema, deleteAccountSchema, type ChangePasswordInput } from '@/lib/auth/schemas'
import { getPublicEnv } from '@/lib/env'
import { createClient } from '@/lib/supabase/server'

export type ActionResult = { ok: true } | { ok: false; error: string; field?: string }

/** PROJ-2: Sign out on THIS device only (other devices stay signed in). */
export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut({ scope: 'local' })
  redirect('/')
}

/**
 * PROJ-2: Change password. The current password is checked first with a separate,
 * throw-away sign-in, so a borrowed unlocked device is not enough. Afterwards all
 * other devices are signed out.
 */
export async function changePassword(input: ChangePasswordInput): Promise<ActionResult> {
  const parsed = changePasswordSchema.safeParse(input)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return { ok: false, error: issue.message, field: String(issue.path[0] ?? '') }
  }

  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  const email = userData.user?.email
  if (!email) return { ok: false, error: 'Bitte melde dich erneut an.' }

  const { supabaseUrl, supabasePublishableKey } = getPublicEnv()
  const verifier = createStatelessClient(supabaseUrl, supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
  const { error: wrongPassword } = await verifier.auth.signInWithPassword({
    email,
    password: parsed.data.currentPassword,
  })
  if (wrongPassword) {
    return wrongPassword.code === 'invalid_credentials'
      ? { ok: false, error: 'Das bisherige Passwort stimmt nicht.', field: 'currentPassword' }
      : { ok: false, error: authErrorMessage(wrongPassword) }
  }
  await verifier.auth.signOut({ scope: 'local' })

  const { error } = await supabase.auth.updateUser({ password: parsed.data.newPassword })
  if (error) return { ok: false, error: authErrorMessage(error), field: 'newPassword' }

  await supabase.auth.signOut({ scope: 'others' })
  return { ok: true }
}

/**
 * PROJ-2: Delete own account.
 * The server part (admin check, open orders, scheduling trade-document deletion,
 * removing the account) is built in /backend.
 */
export async function deleteAccount(input: { password?: string }): Promise<ActionResult> {
  const parsed = deleteAccountSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message }
  return {
    ok: false,
    error: 'Das Löschen von Konten wird gerade fertiggestellt. Bitte versuche es in Kürze noch einmal.',
  }
}
