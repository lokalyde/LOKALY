'use server'

import { createClient as createStatelessClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { authErrorMessage, GENERIC_ERROR } from '@shared/auth/errors'
import { rolesFromClaims } from '@shared/auth/roles'
import {
  changePasswordSchema,
  deleteAccountSchema,
  firstNameOnlySchema,
  type ChangePasswordInput,
} from '@shared/auth/schemas'
import { getPublicEnv } from '@/lib/env'
import { createAdminClient } from '@/lib/supabase/admin'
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

/** PROJ-2: Save the first name in the own profile (Row Level Security: own row only). */
export async function saveFirstName(input: { firstName: string }): Promise<ActionResult> {
  const parsed = firstNameOnlySchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message, field: 'firstName' }

  const supabase = await createClient()
  const { data: claimsData } = await supabase.auth.getClaims()
  const userId = claimsData?.claims?.sub
  if (!userId) return { ok: false, error: 'Bitte melde dich erneut an.' }

  const { data, error } = await supabase
    .from('profiles')
    .update({ first_name: parsed.data.firstName })
    .eq('id', userId)
    .select('id')
  if (error || !data?.length) return { ok: false, error: GENERIC_ERROR }
  return { ok: true }
}

/** Accounts without a password (Apple/Google only) must have signed in within this window to delete. */
const RECENT_SIGN_IN_MINUTES = 10

/** Placeholder until orders exist (PROJ-16): open orders block the deletion. */
async function hasOpenOrders(_userId: string): Promise<boolean> {
  void _userId
  return false
}

/**
 * PROJ-2: Delete own account.
 * 1. Confirm it is really the owner: password for e-mail accounts, a fresh
 *    sign-in (last 10 minutes) for Apple/Google-only accounts.
 * 2. Admins cannot delete themselves (role must be removed first).
 * 3. Trade documents are scheduled for immediate deletion (cleanup job, PROJ-1).
 * 4. The account is deleted; the profile disappears with it (cascade).
 */
export async function deleteAccount(input: { password?: string }): Promise<ActionResult> {
  const parsed = deleteAccountSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message }

  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  const user = userData.user
  if (!user) return { ok: false, error: 'Bitte melde dich erneut an.' }

  if (rolesFromClaims(user).includes('admin')) {
    return { ok: false, error: 'Admin-Konten können nicht selbst gelöscht werden. Lass dir zuerst die Admin-Rolle entziehen.' }
  }

  const hasPassword = (user.identities ?? []).some((i) => i.provider === 'email')
  if (hasPassword) {
    if (!parsed.data.password || !user.email) return { ok: false, error: 'Bitte gib dein Passwort ein.', field: 'password' }
    const { supabaseUrl, supabasePublishableKey } = getPublicEnv()
    const verifier = createStatelessClient(supabaseUrl, supabasePublishableKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    })
    const { error: wrongPassword } = await verifier.auth.signInWithPassword({
      email: user.email,
      password: parsed.data.password,
    })
    if (wrongPassword) {
      return wrongPassword.code === 'invalid_credentials'
        ? { ok: false, error: 'Das Passwort stimmt nicht.', field: 'password' }
        : { ok: false, error: authErrorMessage(wrongPassword) }
    }
    await verifier.auth.signOut({ scope: 'local' })
  } else {
    const lastSignIn = user.last_sign_in_at ? Date.parse(user.last_sign_in_at) : 0
    if (Date.now() - lastSignIn > RECENT_SIGN_IN_MINUTES * 60_000) {
      return {
        ok: false,
        error:
          'Zur Sicherheit: Bitte melde dich ab und noch einmal mit Apple oder Google an. Danach kannst du dein Konto innerhalb von 10 Minuten löschen.',
      }
    }
  }

  if (await hasOpenOrders(user.id)) {
    return { ok: false, error: 'Du hast noch offene Bestellungen. Bitte warte, bis sie abgeschlossen sind.' }
  }

  const admin = createAdminClient()

  // Trade documents: schedule for deletion right away (the daily cleanup job removes them).
  const { data: files, error: listError } = await admin.storage
    .from('trade-documents')
    .list(user.id, { limit: 1000 })
  if (listError) return { ok: false, error: GENERIC_ERROR }
  const now = new Date().toISOString()
  const rows = (files ?? [])
    .filter((f) => f.id) // skip sub-folders
    .map((f) => ({
      owner_id: user.id,
      storage_path: `${user.id}/${f.name}`,
      reason: 'account_closed',
      delete_after: now,
    }))
  if (rows.length) {
    const { error: scheduleError } = await admin
      .from('trade_document_retention')
      .upsert(rows, { onConflict: 'storage_path' })
    if (scheduleError) return { ok: false, error: GENERIC_ERROR }
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id)
  if (deleteError) return { ok: false, error: GENERIC_ERROR }

  // Shop pictures (PROJ-7) and product photos (PROJ-10, subfolder "produkte"): the shop and
  // its entries went with the account, so nothing is shown any more. Remove the files now;
  // the daily cleanup catches the rest.
  for (const folder of [user.id, `${user.id}/produkte`]) {
    const { data: media } = await admin.storage.from('shop-media').list(folder, { limit: 1000 })
    const mediaPaths = (media ?? []).filter((f) => f.id).map((f) => `${folder}/${f.name}`)
    if (mediaPaths.length) await admin.storage.from('shop-media').remove(mediaPaths)
  }

  // The account no longer exists: remove the sign-in cookies on this device.
  await supabase.auth.signOut({ scope: 'local' }).catch(() => undefined)
  const cookieStore = await cookies()
  for (const c of cookieStore.getAll()) {
    if (c.name.startsWith('sb-')) cookieStore.delete(c.name)
  }
  return { ok: true }
}
