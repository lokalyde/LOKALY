/**
 * PROJ-2: Roles live in the server-only part of the account (app_metadata.roles).
 * No entry = customer. "merchant" is added after approval (PROJ-6), "admin" by
 * the founder's command. Users can never change app_metadata themselves.
 */
export type ExtraRole = 'merchant' | 'admin'

type ClaimsLike = { app_metadata?: Record<string, unknown> | null } | null | undefined

export function rolesFromClaims(claims: ClaimsLike): ExtraRole[] {
  const raw = claims?.app_metadata?.roles
  if (!Array.isArray(raw)) return []
  return raw.filter((r): r is ExtraRole => r === 'merchant' || r === 'admin')
}

export function isAdmin(claims: ClaimsLike): boolean {
  return rolesFromClaims(claims).includes('admin')
}

/** First name for greetings: our own field first, then what Apple/Google supplied. */
export function firstNameFromMetadata(meta: Record<string, unknown> | null | undefined): string | null {
  if (!meta) return null
  const pick = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null)
  const own = pick(meta.first_name)
  if (own) return own.slice(0, 50)
  const given = pick(meta.given_name)
  if (given) return given.slice(0, 50)
  const full = pick(meta.full_name) ?? pick(meta.name)
  if (full) return full.split(/\s+/)[0].slice(0, 50)
  return null
}
