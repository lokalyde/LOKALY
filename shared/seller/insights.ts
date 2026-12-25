/**
 * PROJ-52 "Einblicke" on "Heute" (2026-12-24, after Airbnb's "Performance"): months, numbers
 * and axis steps for the charts. Real numbers come with PROJ-55; until then the charts show
 * clearly marked example numbers so the seller sees what to expect.
 */

export type InsightMetric = 'verdienste' | 'bestellungen' | 'aufrufe'

export const INSIGHT_METRICS: { id: InsightMetric; label: string }[] = [
  { id: 'verdienste', label: 'Verdienste' },
  { id: 'bestellungen', label: 'Bestellungen' },
  { id: 'aufrufe', label: 'Aufrufe' },
]

const MONTHS = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez']
const MONTHS_LONG = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']

export interface InsightMonth {
  /** "2026-12" */
  key: string
  short: string
  long: string
  /** Values so far; for the running month also the expected total */
  values: Record<InsightMetric, { done: number; expected: number }>
  current: boolean
}

/** The last `count` months up to the month of `today` ("YYYY-MM-DD"), oldest first. */
export function lastMonths(today: string, count = 12): { key: string; short: string; long: string }[] {
  const [year, month] = today.split('-').map(Number)
  const list: { key: string; short: string; long: string }[] = []
  for (let back = count - 1; back >= 0; back--) {
    const index = (month - 1 - back + 120) % 12
    const y = year - Math.floor((back - (month - 1) + 11) / 12)
    list.push({ key: `${y}-${String(index + 1).padStart(2, '0')}`, short: MONTHS[index], long: `${MONTHS_LONG[index]} ${y}` })
  }
  return list
}

// Example earnings in euros, one per month (last = running month, done so far)
const EXAMPLE_EARNINGS = [420, 380, 510, 640, 590, 720, 880, 1040, 960, 1180, 1420, 860]
/** Running month: the example expects this total by the end of the month */
const EXAMPLE_EXPECTED = 1650

/** Twelve months with example numbers, the running month last. */
export function exampleMonths(today: string): InsightMonth[] {
  const day = Number(today.split('-')[2]) || 15
  return lastMonths(today, 12).map((m, i, all) => {
    const current = i === all.length - 1
    const earned = EXAMPLE_EARNINGS[i]
    const expected = current ? Math.max(EXAMPLE_EXPECTED, earned) : earned
    // Orders about one per 32 €, views about 14 per order (varying a little)
    const orders = (value: number) => Math.round(value / (30 + (i % 3) * 2))
    const views = (value: number) => Math.round((value / 2.3) * (1 + (i % 4) * 0.05))
    return {
      ...m,
      current,
      values: {
        verdienste: { done: earned, expected },
        bestellungen: { done: orders(earned), expected: orders(expected) },
        aufrufe: { done: views(earned), expected: views(expected) },
      },
    }
  }).map((m) => (m.current && day >= 28 ? { ...m, values: settle(m.values) } : m))
}

function settle(values: InsightMonth['values']): InsightMonth['values'] {
  return {
    verdienste: { ...values.verdienste, expected: values.verdienste.done },
    bestellungen: { ...values.bestellungen, expected: values.bestellungen.done },
    aufrufe: { ...values.aufrufe, expected: values.aufrufe.done },
  }
}

/** A round number that is at least `value`: 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10 × 10ⁿ. */
export function niceMax(value: number): number {
  if (value <= 0) return 1
  const power = 10 ** Math.floor(Math.log10(value))
  for (const step of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (step * power >= value) return step * power
  return 10 * power
}

/** Top of an axis with three equal round steps (e.g. 600 · 1.200 · 1.800) that reaches `value`. */
export function axisTop(value: number): number {
  return niceMax(value / 3) * 3
}

/** Axis label: "1,5 Tsd. €", "800 €", "40" */
export function axisLabel(value: number, metric: InsightMetric): string {
  const big = value >= 1000
  const number = big ? (value / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' Tsd.' : Math.round(value).toLocaleString('de-DE')
  return metric === 'verdienste' ? `${number} €` : number
}

/** Full number: "1.420 €", "38" */
export function fullValue(value: number, metric: InsightMetric): string {
  const number = Math.round(value).toLocaleString('de-DE')
  return metric === 'verdienste' ? `${number} €` : number
}

/** Example views per day for the last 30 days (a calm wave with a rise at the weekend) */
export function exampleDailyViews(today: string, days = 30): { label: string; value: number }[] {
  const end = new Date(`${today}T12:00:00Z`)
  const list: { label: string; value: number }[] = []
  for (let back = days - 1; back >= 0; back--) {
    const date = new Date(end.getTime() - back * 86_400_000)
    const i = days - 1 - back
    const weekend = date.getUTCDay() === 6 || date.getUTCDay() === 0 ? 14 : 0
    const value = Math.round(34 + i * 0.6 + 9 * Math.sin(i / 2.6) + 5 * Math.sin(i / 1.3) + weekend)
    list.push({ label: `${date.getUTCDate()}. ${MONTHS[date.getUTCMonth()]}`, value })
  }
  return list
}
