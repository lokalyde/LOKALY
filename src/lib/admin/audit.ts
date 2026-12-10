import { createClient } from '@/lib/supabase/server'

/**
 * PROJ-4: Reading the admin log (page "Protokoll"), table public.admin_audit_log.
 * Read with the admin's own sign-in: the database itself only returns entries to
 * admins with the two-factor code. Filters come from the address
 * (?admin=…&bereich=…&von=…&bis=…&seite=…); dates are days in German time.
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
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const AREA = /^[a-z0-9-]{1,40}$/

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
  const admin = one('admin')
  const area = one('bereich')
  return {
    admin: admin && UUID.test(admin) ? admin.toLowerCase() : null,
    area: area && AREA.test(area) ? area : null,
    from: date('von'),
    to: date('bis'),
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 10_000) : 1,
  }
}

const berlinParts = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Europe/Berlin',
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

/** Offset of German time from UTC at this moment, in milliseconds (1 h in winter, 2 h in summer). */
function berlinOffset(at: Date): number {
  const p = Object.fromEntries(berlinParts.formatToParts(at).map((x) => [x.type, x.value]))
  const wall = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second)
  return wall - Math.floor(at.getTime() / 1000) * 1000
}

/** Start of a day (YYYY-MM-DD) in German time as an ISO instant; `plusDays` shifts the day. */
export function berlinDayStart(date: string, plusDays = 0): string {
  const [y, m, d] = date.split('-').map(Number)
  const midnightUtc = Date.UTC(y, m - 1, d + plusDays)
  const guess = midnightUtc - berlinOffset(new Date(midnightUtc))
  return new Date(midnightUtc - berlinOffset(new Date(guess))).toISOString()
}

/** Link to the object an entry is about; later admin features add their object types here. */
export const OBJECT_LINKS: Record<string, (id: string) => string> = {
  'seller-application': (id) => `/verkaeuferinnen/${id}`,
}

export function objectHref(type: string | null, id: string | null): string | null {
  if (!type || !id) return null
  // Own entries only: names like "constructor" must not reach built-in object properties.
  const link = Object.hasOwn(OBJECT_LINKS, type) ? OBJECT_LINKS[type] : undefined
  return link ? link(encodeURIComponent(id)) : null
}

type Row = {
  id: string
  at: string
  admin_name: string
  area: string
  action: string
  object_type: string | null
  object_id: string | null
  object_label: string | null
  reason: string | null
}

/** One page of the log (newest first) plus the names for the "Admin" filter. */
export async function loadAuditLog(filters: AuditFilters): Promise<AuditPage> {
  const supabase = await createClient()
  const from = (filters.page - 1) * LOG_PAGE_SIZE

  const columns = 'id, at, admin_name, area, action, object_type, object_id, object_label, reason'
  const conditions: ['eq' | 'gte' | 'lt', string, string][] = []
  if (filters.admin) conditions.push(['eq', 'admin_id', filters.admin])
  if (filters.area) conditions.push(['eq', 'area', filters.area])
  if (filters.from) conditions.push(['gte', 'at', berlinDayStart(filters.from)])
  if (filters.to) conditions.push(['lt', 'at', berlinDayStart(filters.to, 1)])

  let query = supabase.from('admin_audit_log').select(columns, { count: 'exact' })
  for (const [op, column, value] of conditions) {
    query = op === 'eq' ? query.eq(column, value) : op === 'gte' ? query.gte(column, value) : query.lt(column, value)
  }
  let head = supabase.from('admin_audit_log').select('id', { count: 'exact', head: true })
  for (const [op, column, value] of conditions) {
    head = op === 'eq' ? head.eq(column, value) : op === 'gte' ? head.gte(column, value) : head.lt(column, value)
  }

  const page = query
    .order('at', { ascending: false })
    .order('id', { ascending: false })
    .range(from, from + LOG_PAGE_SIZE - 1)
  const [first, admins] = await Promise.all([page, supabase.rpc('admin_audit_admins')])
  let { data, count } = first
  if (first.error) {
    // A page beyond the last one: no rows, but the total, so the page can go to the last page.
    if (first.error.code !== 'PGRST103') throw new Error('Das Protokoll konnte nicht geladen werden.')
    const total = await head
    if (total.error) throw new Error('Das Protokoll konnte nicht geladen werden.')
    data = []
    count = total.count
  }

  return {
    entries: ((data ?? []) as Row[]).map((r) => ({
      id: r.id,
      at: r.at,
      adminName: r.admin_name,
      area: r.area,
      action: r.action,
      objectLabel: r.object_label,
      objectHref: objectHref(r.object_type, r.object_id),
      reason: r.reason,
    })),
    total: count ?? 0,
    admins: ((admins.data ?? []) as { admin_id: string; admin_name: string }[]).map((a) => ({ id: a.admin_id, name: a.admin_name })),
  }
}
