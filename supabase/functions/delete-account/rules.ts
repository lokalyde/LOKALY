// PROJ-3: Rules of "Konto löschen" – the same as deleteAccount on the website
// (src/lib/auth/actions.ts). Kept free of Deno/Supabase imports so they can be
// unit-tested with Vitest (rules.test.ts).

export const GENERIC_ERROR = 'Das hat leider nicht geklappt. Bitte versuche es gleich noch einmal.'
export const ADMIN_ERROR = 'Admin-Konten können nicht selbst gelöscht werden. Lass dir zuerst die Admin-Rolle entziehen.'
export const PASSWORD_MISSING = 'Bitte gib dein Passwort ein.'
export const PASSWORD_WRONG = 'Das Passwort stimmt nicht.'
export const SIGN_IN_AGAIN = 'Bitte melde dich erneut an.'
export const TOO_MANY_TRIES = 'Zu viele Versuche. Bitte warte ein paar Minuten und versuche es dann erneut.'
export const OPEN_ORDERS = 'Du hast noch offene Bestellungen. Bitte warte, bis sie abgeschlossen sind.'
export const NOT_RECENT =
  'Zur Sicherheit: Bitte melde dich ab und noch einmal mit Apple oder Google an. Danach kannst du dein Konto innerhalb von 10 Minuten löschen.'

/** Accounts without a password (Apple/Google only) must have signed in within this window. */
export const RECENT_SIGN_IN_MINUTES = 10
const PASSWORD_MAX_LENGTH = 200

type UserLike = {
  id: string
  email?: string | null
  last_sign_in_at?: string | null
  app_metadata?: Record<string, unknown> | null
  identities?: { provider: string }[] | null
}

/** Request body: { password?: string }. Returns null for anything else. */
export function parseBody(body: unknown): { password?: string } | null {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) return null
  const { password } = body as { password?: unknown }
  if (password === undefined || password === null) return {}
  if (typeof password !== 'string' || password.length > PASSWORD_MAX_LENGTH) return null
  return password ? { password } : {}
}

/** Same rule as shared/auth/roles.ts: admin only if app_metadata.roles is an array containing "admin". */
export function isAdmin(user: UserLike): boolean {
  const roles = user.app_metadata?.roles
  return Array.isArray(roles) && roles.includes('admin')
}

export function hasPassword(user: UserLike): boolean {
  return (user.identities ?? []).some((i) => i.provider === 'email')
}

export function signedInRecently(user: UserLike, now: number): boolean {
  const last = user.last_sign_in_at ? Date.parse(user.last_sign_in_at) : 0
  return Number.isFinite(last) && now - last <= RECENT_SIGN_IN_MINUTES * 60_000
}

/** Rows for trade_document_retention: every file in trade-documents/<user id>/ is deleted right away. */
export function retentionRows(userId: string, files: { id: string | null; name: string }[], nowIso: string) {
  return files
    .filter((f) => f.id) // skip sub-folders
    .map((f) => ({ owner_id: userId, storage_path: `${userId}/${f.name}`, reason: 'account_closed', delete_after: nowIso }))
}
