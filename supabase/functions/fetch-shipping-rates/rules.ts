// PROJ-8: Reads the DHL tiers and the age check price out of the product catalog of
// "DHL Parcel DE Private Shipping" (GET /catalog/current/products). Pure functions,
// tested in rules.test.ts; index.ts does the requests.

export const DHL_BASE = {
  sandbox: 'https://api-sandbox.dhl.com/parcel/de/shipping/of/v1/public',
  production: 'https://api-eu.dhl.com/parcel/de/shipping/of/v1/public',
} as const

/** The tiers LOKALY uses (standard prices, no PS/Express/XS variants), with our names. */
export const TIERS: ReadonlyArray<{ code: string; name: string }> = [
  { code: 'PAECKS', name: 'Päckchen S' },
  { code: 'PAECK', name: 'Päckchen M' },
  { code: 'PAK02', name: 'Paket bis 2 kg' },
  { code: 'PAK05', name: 'Paket bis 5 kg' },
  { code: 'PAK10', name: 'Paket bis 10 kg' },
  { code: 'PAK20', name: 'Paket bis 20 kg' },
  { code: 'PAK31', name: 'Paket bis 31,5 kg' },
]

export const AGE_CHECK = { code: 'ASP', name: 'Alterssichtprüfung' } as const

export interface RateRow {
  code: string
  kind: 'stufe' | 'service'
  name: string
  price_cents: number
  max_weight_g: number | null
  max_length_cm: number | null
  max_width_cm: number | null
  max_height_cm: number | null
  source: 'dhl'
}

/** "4.49" -> 449, "24.99" -> 2499, "7" -> 700; null for anything else (no float maths). */
export function euroToCents(amount: unknown): number | null {
  if (typeof amount !== 'string' && typeof amount !== 'number') return null
  const m = /^(\d{1,4})(?:[.,](\d{1,2}))?$/.exec(String(amount).trim())
  if (!m) return null
  return Number(m[1]) * 100 + Number((m[2] ?? '0').padEnd(2, '0'))
}

type Entry = {
  attributes?: Record<string, unknown>
  regions?: Array<{ countries?: unknown; price?: { amount?: unknown } }>
}

/** Price for Germany (region with country DEU), in cents. */
function germanPrice(entry: Entry | undefined): number | null {
  const region = entry?.regions?.find((r) => Array.isArray(r.countries) && r.countries.includes('DEU'))
  return region ? euroToCents(region.price?.amount) : null
}

const positiveInt = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v > 0 ? v : null)

/** Products may come as an object keyed by id (seen in the sandbox) or as a list with id. */
function byId(list: unknown): Record<string, Entry> {
  if (Array.isArray(list)) {
    return Object.fromEntries(list.filter((x) => x && typeof x.id === 'string').map((x) => [x.id, x as Entry]))
  }
  return list && typeof list === 'object' ? (list as Record<string, Entry>) : {}
}

export type ParseResult = { ok: true; rows: RateRow[] } | { ok: false; error: string }

/**
 * All seven tiers and the age check must be readable, otherwise nothing is written
 * (the stored list stays, as the spec asks when DHL is not reachable or answers oddly).
 */
export function parseCatalog(catalog: unknown): ParseResult {
  if (!catalog || typeof catalog !== 'object') return { ok: false, error: 'catalog is not an object' }
  const c = catalog as { products?: unknown; services?: unknown }
  const products = byId(c.products)
  const services = byId(c.services)
  const rows: RateRow[] = []
  const problems: string[] = []

  for (const tier of TIERS) {
    const p = products[tier.code]
    const a = p?.attributes ?? {}
    const price = germanPrice(p)
    const weight = positiveInt(a.maxWeight)
    const length = positiveInt(a.maxLength)
    const width = positiveInt(a.maxWidth)
    const height = positiveInt(a.maxDepth)
    if (!p || price === null || !weight || !length || !width || !height) {
      problems.push(tier.code)
      continue
    }
    rows.push({
      code: tier.code,
      kind: 'stufe',
      name: tier.name,
      price_cents: price,
      max_weight_g: weight,
      max_length_cm: length,
      max_width_cm: width,
      max_height_cm: height,
      source: 'dhl',
    })
  }

  const asp = germanPrice(services[AGE_CHECK.code])
  if (asp === null) problems.push(AGE_CHECK.code)
  else {
    rows.push({
      code: AGE_CHECK.code,
      kind: 'service',
      name: AGE_CHECK.name,
      price_cents: asp,
      max_weight_g: null,
      max_length_cm: null,
      max_width_cm: null,
      max_height_cm: null,
      source: 'dhl',
    })
  }

  if (problems.length) return { ok: false, error: `missing or unreadable: ${problems.join(', ')}` }
  return { ok: true, rows }
}
