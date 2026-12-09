import { ADMIN_SECTIONS } from '@/lib/admin/sections'

/**
 * PROJ-4: Counters of open tasks per admin area (server only).
 * A later feature registers its counter here, e.g.
 *   haendler: async () => count of merchants waiting for review   (PROJ-6)
 * Counters run with the admin's own sign-in, so the database still checks the rights.
 */
type TaskCounter = () => Promise<number>

const COUNTERS: Record<string, TaskCounter> = {}

export type TaskCount = { id: string; count: number | null }

/** Areas that have open tasks, in menu order. */
export function sectionsWithTasks() {
  return ADMIN_SECTIONS.filter((s) => s.taskLabel && COUNTERS[s.id])
}

/** Count for one area; null if it could not be loaded (the tile shows "erneut versuchen"). */
export async function countOpenTasks(id: string): Promise<number | null> {
  const counter = COUNTERS[id]
  if (!counter) return null
  try {
    return await counter()
  } catch (error) {
    console.error(`[admin] Zähler „${id}“ konnte nicht geladen werden`, error)
    return null
  }
}

/** All counters at once (menu badges). Failures simply show no badge. */
export async function countAllOpenTasks(): Promise<Record<string, number>> {
  const results = await Promise.all(sectionsWithTasks().map(async (s) => [s.id, await countOpenTasks(s.id)] as const))
  return Object.fromEntries(results.filter((r): r is readonly [string, number] => typeof r[1] === 'number'))
}
