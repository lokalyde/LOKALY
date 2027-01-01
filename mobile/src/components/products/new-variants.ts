/**
 * PROJ-11 (App): Variants that came with a new value of a published product are marked „neu“
 * in the table until it is saved (kept while the app runs, like the website's session).
 */
const fresh = new Map<string, Set<string>>()

export function rememberNewVariants(productId: string, before: readonly { id: string }[], after: readonly { id: string }[]) {
  const known = new Set(before.map((v) => v.id))
  const added = after.filter((v) => !known.has(v.id)).map((v) => v.id)
  if (added.length) fresh.set(productId, new Set(added))
}

export const newVariants = (productId: string): ReadonlySet<string> => fresh.get(productId) ?? new Set()

export const forgetNewVariants = (productId: string) => void fresh.delete(productId)
