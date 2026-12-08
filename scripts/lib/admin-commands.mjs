// PROJ-2: Pure helpers for scripts/admin.mjs (unit-tested in admin-commands.test.mjs).

export const ROLES = ['admin', 'merchant']
export const COMMANDS = ['grant', 'revoke', 'reset-2fa', 'show']

export class UsageError extends Error {}

export const USAGE = `Verwendung:
  npm run admin -- grant <email> [admin|merchant]    Rolle vergeben (Standard: admin)
  npm run admin -- revoke <email> [admin|merchant]   Rolle entziehen (Standard: admin)
  npm run admin -- reset-2fa <email>                 Zwei-Faktor-Schutz zurücksetzen (z. B. Handy verloren)
  npm run admin -- show <email>                      Rollen und Zwei-Faktor-Status anzeigen

Für das Live-Projekt:  node --env-file=.env.live scripts/admin.mjs <befehl> …`

/** Parses ["grant", "a@b.de", "admin"] into { command, email, role }. */
export function parseArgs(argv) {
  const [command, rawEmail, rawRole] = argv
  if (!COMMANDS.includes(command)) throw new UsageError(`Unbekannter Befehl "${command ?? ''}".`)
  const email = String(rawEmail ?? '').trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new UsageError('Bitte eine gültige E-Mail-Adresse angeben.')
  if (command === 'reset-2fa' || command === 'show') {
    if (rawRole !== undefined) throw new UsageError(`"${command}" erwartet nur eine E-Mail-Adresse.`)
    return { command, email }
  }
  const role = rawRole ?? 'admin'
  if (!ROLES.includes(role)) throw new UsageError(`Unbekannte Rolle "${role}". Erlaubt: ${ROLES.join(', ')}.`)
  return { command, email, role }
}

/** Current roles from app_metadata (anything that is not a known role is dropped). */
export function currentRoles(appMetadata) {
  const raw = appMetadata?.roles
  return Array.isArray(raw) ? raw.filter((r) => ROLES.includes(r)) : []
}

/** New roles array after grant/revoke; null when nothing changes. */
export function nextRoles(appMetadata, command, role) {
  const roles = currentRoles(appMetadata)
  if (command === 'grant') return roles.includes(role) ? null : [...roles, role]
  if (command === 'revoke') return roles.includes(role) ? roles.filter((r) => r !== role) : null
  throw new Error(`nextRoles: unexpected command ${command}`)
}

/** "https://abc.supabase.co" → "abc" (for the confirmation prompt). */
export function projectRef(supabaseUrl) {
  try {
    return new URL(supabaseUrl).hostname.split('.')[0]
  } catch {
    return null
  }
}
