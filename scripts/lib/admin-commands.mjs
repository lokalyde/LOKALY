// PROJ-2/PROJ-3: Pure helpers for scripts/admin.mjs (unit-tested in admin-commands.test.mjs).

export const ROLES = ['admin', 'merchant']
export const COMMANDS = ['grant', 'revoke', 'reset-2fa', 'show', 'app-version']
export const PLATFORMS = ['ios', 'android']

export class UsageError extends Error {}

export const USAGE = `Verwendung:
  npm run admin -- grant <email> [admin|merchant]    Rolle vergeben (Standard: admin)
  npm run admin -- revoke <email> [admin|merchant]   Rolle entziehen (Standard: admin)
  npm run admin -- reset-2fa <email>                 Zwei-Faktor-Schutz zurücksetzen (z. B. Handy verloren)
  npm run admin -- show <email>                      Rollen und Zwei-Faktor-Status anzeigen
  npm run admin -- app-version                       Mindestversionen der App anzeigen
  npm run admin -- app-version <ios|android> <1.2.0> [store-link]
                                                     Ältere App-Versionen sperren (0.0.0 = keine Sperre)

Für das Live-Projekt:  node --env-file=.env.live scripts/admin.mjs <befehl> …`

/** Parses ["grant", "a@b.de", "admin"] into { command, email, role }. */
export function parseArgs(argv) {
  const [command, rawEmail, rawRole] = argv
  if (!COMMANDS.includes(command)) throw new UsageError(`Unbekannter Befehl "${command ?? ''}".`)
  if (command === 'app-version') return parseAppVersionArgs(argv.slice(1))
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

/** app-version [platform version [store-url]] → { command, platform?, version?, storeUrl? } */
function parseAppVersionArgs(rest) {
  if (rest.length === 0) return { command: 'app-version' }
  const [platform, version, storeUrl, extra] = rest
  if (!PLATFORMS.includes(platform)) throw new UsageError(`Unbekannte Plattform "${platform}". Erlaubt: ${PLATFORMS.join(', ')}.`)
  if (!/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(version ?? '')) {
    throw new UsageError('Bitte die Mindestversion im Format 1.2.0 angeben.')
  }
  if (storeUrl !== undefined && !/^https:\/\/\S+$/.test(storeUrl)) throw new UsageError('Der Store-Link muss mit https:// beginnen.')
  if (extra !== undefined) throw new UsageError('Zu viele Angaben für "app-version".')
  return storeUrl === undefined ? { command: 'app-version', platform, version } : { command: 'app-version', platform, version, storeUrl }
}
