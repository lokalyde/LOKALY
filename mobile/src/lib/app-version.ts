/**
 * PROJ-3: Compares app versions like "1.4.2". Missing parts count as 0,
 * anything that is not a number makes the version unknown (never blocks).
 */
export function parseVersion(value: string | null | undefined): number[] | null {
  if (!value || !/^\d+(\.\d+){0,2}$/.test(value.trim())) return null
  const parts = value.trim().split('.').map(Number)
  while (parts.length < 3) parts.push(0)
  return parts
}

/** true if `installed` is older than `minimum`. Unknown values never block the app. */
export function isOutdated(installed: string | null | undefined, minimum: string | null | undefined): boolean {
  const a = parseVersion(installed)
  const b = parseVersion(minimum)
  if (!a || !b) return false
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] < b[i]
  }
  return false
}
