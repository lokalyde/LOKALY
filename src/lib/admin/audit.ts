/**
 * PROJ-4: Reading the admin log (page "Protokoll").
 * The table, its rules and the writing function are added in /backend; until then
 * the log is empty. Filters come from the address (?admin=…&bereich=…&von=…&bis=…&seite=…).
 */

export const LOG_PAGE_SIZE = 50

export interface AuditEntry {
  id: string
  at: string
  adminName: string
  area: string
  action: string
  /** Text and link to the object concerned, e.g. "Händler „Töpferei Meyer“" → /haendler/… */
  objectLabel: string | null
  objectHref: string | null
  reason: string | null
}

export interface AuditFilters {
  admin: string | null
  area: string | null
  from: string | null
  to: string | null
  page: number
}

export interface AuditPage {
  entries: AuditEntry[]
  total: number
  admins: { id: string; name: string }[]
}

const DATE = /^\d{4}-\d{2}-\d{2}$/

/** Reads and cleans the filters from the address; anything odd is ignored. */
export function parseAuditFilters(params: Record<string, string | string[] | undefined>): AuditFilters {
  const one = (key: string) => {
    const v = params[key]
    const value = (Array.isArray(v) ? v[0] : v)?.trim()
    return value ? value.slice(0, 100) : null
  }
  const date = (key: string) => {
    const v = one(key)
    return v && DATE.test(v) && !Number.isNaN(Date.parse(v)) ? v : null
  }
  const page = Number.parseInt(one('seite') ?? '1', 10)
  return {
    admin: one('admin'),
    area: one('bereich'),
    from: date('von'),
    to: date('bis'),
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 10_000) : 1,
  }
}

/** Placeholder until /backend: no log table yet. */
export async function loadAuditLog(filters: AuditFilters): Promise<AuditPage> {
  void filters
  return { entries: [], total: 0, admins: [] }
}
