import { ADMIN_SECTIONS } from '@/lib/admin/sections'
import { countToReview } from '@/lib/seller-review/data'

/**
 * PROJ-4: Counters of open tasks per admin area (server only).
 * A later feature registers its counter here, e.g.
 *   haendler: async () => count of merchants waiting for review   (PROJ-6)
 * Counters run with the admin's own sign-in, so the database still checks the rights.
 */
type TaskCounter = () => Promise<number | { count: number; note?: string }>

const COUNTERS: Record<string, TaskCounter> = {
  // PROJ-6: applications "In Prüfung", with the number of overdue ones as a note.
  verkaeuferinnen: async () => {
    const { open, overdue } = await countToReview()
    return { count: open, note: overdue ? `davon ${overdue} überfällig` : undefined }
  },
}

/** Count and optional note ("davon 2 überfällig") of one area; null if it could not be loaded. */
export async function loadOpenTasks(id: string): Promise<{ count: number; note?: string } | null> {
  const counter = COUNTERS[id]
  if (!counter) return null
  try {
    const result = await counter()
    return typeof result === 'number' ? { count: result } : result
  } catch (error) {
    console.error(`[admin] Zähler „${id}“ konnte nicht geladen werden`, error)
    return null
  }
}

export type TaskCount = { id: string; count: number | null }

/** Areas that have open tasks, in menu order. */
export function sectionsWithTasks() {
  return ADMIN_SECTIONS.filter((s) => s.taskLabel && COUNTERS[s.id])
}

/** Count for one area; null if it could not be loaded (the tile shows "erneut versuchen"). */
export async function countOpenTasks(id: string): Promise<number | null> {
  return (await loadOpenTasks(id))?.count ?? null
}

/** All counters at once (menu badges). Failures simply show no badge. */
export async function countAllOpenTasks(): Promise<Record<string, number>> {
  const results = await Promise.all(sectionsWithTasks().map(async (s) => [s.id, await countOpenTasks(s.id)] as const))
  return Object.fromEntries(results.filter((r): r is readonly [string, number] => typeof r[1] === 'number'))
}
