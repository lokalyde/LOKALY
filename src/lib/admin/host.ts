/**
 * PROJ-4: The admin panel is served under its own address (admin.lokaly.de live,
 * admin-test.lokaly.de test, admin.localhost locally). The address is a setting
 * (ADMIN_HOST, host name without port), so nothing is hard-coded per environment.
 * Without the setting the admin panel is simply switched off.
 */

/** Pages of the admin panel live under this internal path; it is never reachable on the shop address. */
export const ADMIN_BASE = '/admin'

/** Host name without port, lower case ("Admin.LOKALY.de:443" → "admin.lokaly.de"). */
export function hostName(host: string | null | undefined): string {
  if (!host) return ''
  const value = host.trim().toLowerCase()
  // IPv6 addresses ("[::1]:3000") keep their brackets
  if (value.startsWith('[')) return value.slice(0, value.indexOf(']') + 1)
  return value.split(':')[0]
}

export function configuredAdminHost(raw: string | undefined = process.env.ADMIN_HOST): string | null {
  const value = hostName(raw)
  return value || null
}

export function isAdminHost(host: string | null | undefined, adminHost: string | null = configuredAdminHost()): boolean {
  if (!adminHost) return false
  return hostName(host) === adminHost
}

/**
 * Address of the shop for links from the admin panel ("Passwort vergessen?", "Zu lokaly.de").
 * SITE_URL wins; without it the shop is the admin address minus its leading "admin.".
 */
export function shopUrl(adminRequestUrl: string, siteUrl: string | undefined = process.env.SITE_URL): string {
  if (siteUrl && /^https?:\/\//.test(siteUrl)) return siteUrl.replace(/\/$/, '')
  const url = new URL(adminRequestUrl)
  url.hostname = url.hostname.replace(/^admin\./, '')
  return url.origin
}

/** True for the internal admin path, so the shop address can hide it ("/admin", "/admin/…"). */
export function isInternalAdminPath(path: string): boolean {
  const lower = path.toLowerCase()
  return lower === ADMIN_BASE || lower.startsWith(ADMIN_BASE + '/')
}
