/**
 * PROJ-2: Where to send someone after signing in.
 * Only paths on this site are accepted ("/konto/einstellungen"), never another
 * host ("https://evil.example", "//evil.example", "/\\evil.example"), so a
 * crafted link cannot bounce people to a fake login page.
 */
export function safeNext(value: string | null | undefined, fallback = '/'): string {
  if (!value) return fallback
  if (!value.startsWith('/')) return fallback
  if (value.startsWith('//') || value.startsWith('/\\')) return fallback
  if (/[\u0000-\u001f]/.test(value)) return fallback
  return value
}

/** Builds a link to a page and remembers where to return to afterwards. */
export function withNext(path: string, next: string | null | undefined): string {
  const target = safeNext(next, '')
  return target && target !== '/' ? `${path}?weiter=${encodeURIComponent(target)}` : path
}
