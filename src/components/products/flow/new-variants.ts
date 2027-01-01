/**
 * PROJ-11: Variants that came with a new value of a published product are marked „neu“ in the
 * table. The browser remembers them for this session after saving the attributes; saving the
 * table forgets them.
 */
const key = (productId: string) => `lokaly:neue-varianten:${productId}`

export function rememberNewVariants(productId: string, before: readonly { id: string }[], after: readonly { id: string }[]) {
  const known = new Set(before.map((v) => v.id))
  const added = after.filter((v) => !known.has(v.id)).map((v) => v.id)
  try {
    if (added.length) sessionStorage.setItem(key(productId), JSON.stringify(added))
  } catch {
    // Private mode or full storage: no marker, nothing else changes
  }
}

export function newVariants(productId: string): Set<string> {
  try {
    const raw = sessionStorage.getItem(key(productId))
    const list: unknown = raw ? JSON.parse(raw) : []
    return new Set(Array.isArray(list) ? list.filter((id): id is string => typeof id === 'string') : [])
  } catch {
    return new Set()
  }
}

export function forgetNewVariants(productId: string) {
  try {
    sessionStorage.removeItem(key(productId))
  } catch {
    // nothing to forget
  }
}
