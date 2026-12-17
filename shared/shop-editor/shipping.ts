/**
 * PROJ-8: Shipping and pickup per shop, shared by web, app and (later) the checkout.
 * The DHL tiers and prices come from the central price list (fetched daily from DHL);
 * nothing here knows prices of its own. All amounts are in cents.
 */

// --- Settings of a shop --------------------------------------------------------------------

export const READY_MIN = 1
export const READY_MAX = 10
export const EXTRA_ITEM_MAX_CENTS = 500
export const FREE_FROM_MIN_CENTS = 1000
export const FREE_FROM_MAX_CENTS = 50000
export const PICKUP_READY_MAX = 10
export const PICKUP_HOLD_MIN = 3
export const PICKUP_HOLD_MAX = 14
export const PICKUP_HOLD_DEFAULT = 7
export const PICKUP_NOTE_MAX = 200
/** DHL needs this many working days after handing over (Germany). */
export const DHL_TRANSIT = { from: 1, to: 2 }

export const GERMANY_ONLY = 'Wir liefern zurzeit nur innerhalb Deutschlands.'
export const NEEDS_OPTION_MESSAGE = 'Ein veröffentlichter Laden braucht Versand oder Abholung.'

export interface ShippingSettings {
  shipEnabled: boolean
  /** Small products as Deutsche Post Warensendung (never for alcohol). */
  warensendung: boolean
  /** Ready to ship in … to … working days (1–10), null until set. */
  readyFrom: number | null
  readyTo: number | null
  /** Every further item from this shop costs this (0–500 cents). */
  extraItemCents: number
  /** Free shipping from this order value of the shop (1000–50000 cents), null = off. */
  freeFromCents: number | null
  pickupEnabled: boolean
  /** Usually ready for pickup after … working days (0 = same day), null until set. */
  pickupReadyDays: number | null
  /** Days the order waits after "ready" (3–14). */
  pickupHoldDays: number
  pickupNote: string
}

/** A new shop: nothing switched on, no pre-filled choices (pickup hold 7 days). */
export const EMPTY_SHIPPING: ShippingSettings = {
  shipEnabled: false,
  warensendung: false,
  readyFrom: null,
  readyTo: null,
  extraItemCents: 0,
  freeFromCents: null,
  pickupEnabled: false,
  pickupReadyDays: null,
  pickupHoldDays: PICKUP_HOLD_DEFAULT,
  pickupNote: '',
}

export const hasDeliveryOption = (s: Pick<ShippingSettings, 'shipEnabled' | 'pickupEnabled'>) => s.shipEnabled || s.pickupEnabled

/** Overview line: "Versand (DHL) und Abholung", "Nur Versand (DHL)", "Nur Abholung" or null. */
export function deliverySummary(s: Pick<ShippingSettings, 'shipEnabled' | 'pickupEnabled'>): string | null {
  if (s.shipEnabled && s.pickupEnabled) return 'Versand (DHL) und Abholung'
  if (s.shipEnabled) return 'Nur Versand (DHL)'
  if (s.pickupEnabled) return 'Nur Abholung'
  return null
}

// --- Tiers and price list ---------------------------------------------------------------------

export const WARENSENDUNG = 'WARENSENDUNG'
export const AGE_CHECK = 'ASP'

export interface ShippingTier {
  /** DHL product id (PAECKS, PAK05 …) or WARENSENDUNG */
  code: string
  name: string
  priceCents: number
  maxWeightG: number
  /** Largest outer size in cm, longest side first. */
  maxCm: [number, number, number]
}

export interface ShippingRates {
  tiers: ShippingTier[]
  /** Alterssichtprüfung (age check at the door) for alcohol, null when unknown. */
  ageCheckCents: number | null
  /** Last successful update of the list (ISO time), null when never. */
  updatedAt: string | null
}

export const EMPTY_RATES: ShippingRates = { tiers: [], ageCheckCents: null, updatedAt: null }

/** The tiers a shop can use, cheapest first (Warensendung only with a price and when switched on). */
export function shopTiers(rates: ShippingRates, warensendung: boolean): ShippingTier[] {
  return rates.tiers.filter((t) => warensendung || t.code !== WARENSENDUNG).sort((a, b) => a.priceCents - b.priceCents || a.maxWeightG - b.maxWeightG)
}

export const hasWarensendungPrice = (rates: ShippingRates) => rates.tiers.some((t) => t.code === WARENSENDUNG)

const sortedDesc = (cm: readonly number[]) => [...cm].sort((a, b) => b - a)

export interface Parcel {
  weightG: number
  /** Length, width, height in cm, in any order. */
  cm: [number, number, number]
  alcohol: boolean
}

/**
 * The cheapest tier the product fits into (sides compared longest to longest).
 * Alcohol is never a Warensendung (no age check there). null = too big to ship.
 */
export function tierFor(parcel: Parcel, rates: ShippingRates, { warensendung }: { warensendung: boolean }): ShippingTier | null {
  const size = sortedDesc(parcel.cm)
  return (
    shopTiers(rates, warensendung && !parcel.alcohol).find((t) => {
      const max = sortedDesc(t.maxCm)
      return parcel.weightG <= t.maxWeightG && size.every((side, i) => side <= max[i])
    }) ?? null
  )
}

// --- Shipping costs -----------------------------------------------------------------------------

export interface CartLine {
  tier: ShippingTier
  quantity: number
  /** Price of one item (for the free-shipping limit). */
  unitCents: number
  alcohol: boolean
}

export interface ShopShipping {
  cents: number
  free: boolean
  /** Age check included (before a free-shipping limit). */
  ageCheck: boolean
}

/**
 * Shipping of one shop (one parcel): the most expensive tier in full, every further item
 * the shop's surcharge, the age check once when alcohol is in it. Free when the goods of
 * this shop reach the limit (age check included). null when the age check price is unknown.
 */
export function shopShippingCost(
  lines: CartLine[],
  settings: Pick<ShippingSettings, 'extraItemCents' | 'freeFromCents'>,
  ageCheckCents: number | null,
): ShopShipping | null {
  const items = lines.filter((l) => l.quantity > 0)
  const count = items.reduce((n, l) => n + l.quantity, 0)
  if (!count) return { cents: 0, free: false, ageCheck: false }
  const ageCheck = items.some((l) => l.alcohol)
  const goods = items.reduce((sum, l) => sum + l.unitCents * l.quantity, 0)
  if (settings.freeFromCents !== null && goods >= settings.freeFromCents) return { cents: 0, free: true, ageCheck }
  if (ageCheck && ageCheckCents === null) return null
  const top = Math.max(...items.map((l) => l.tier.priceCents))
  return { cents: top + (count - 1) * settings.extraItemCents + (ageCheck ? (ageCheckCents ?? 0) : 0), free: false, ageCheck }
}

/** Several shops: every shop is its own parcel; the order pays the sum. */
export function orderShippingCost(shops: (ShopShipping | null)[]): number | null {
  if (shops.some((s) => s === null)) return null
  return shops.reduce((sum, s) => sum + (s?.cents ?? 0), 0)
}

// --- Times ---------------------------------------------------------------------------------------

const days = (from: number, to: number) => (from === to ? `${from} ${from === 1 ? 'Werktag' : 'Werktagen'}` : `${from}–${to} Werktagen`)

/** "versandfertig in 1–2 Werktagen" → delivery in 2–4 working days. */
export function deliveryDays(readyFrom: number, readyTo: number) {
  return { from: readyFrom + DHL_TRANSIT.from, to: readyTo + DHL_TRANSIT.to }
}

export const readyText = (readyFrom: number, readyTo: number) => `Versandfertig in ${days(readyFrom, readyTo)}`

export function deliveryText(readyFrom: number, readyTo: number): string {
  const d = deliveryDays(readyFrom, readyTo)
  return `Lieferung in ${days(d.from, d.to)}`
}

/** 0 → "am selben Tag", 1 → "nach 1 Werktag", 3 → "nach 3 Werktagen" */
export const pickupReadyText = (n: number) => (n === 0 ? 'am selben Tag' : `nach ${n} ${n === 1 ? 'Werktag' : 'Werktagen'}`)

// --- Money and sizes -------------------------------------------------------------------------------

/** 449 → "4,49 €" */
export const formatEuro = (cents: number) =>
  `${Math.floor(cents / 100).toLocaleString('de-DE')},${String(cents % 100).padStart(2, '0')} €`

/** 449 → "4,49" (for an input field), 0 → "0" */
export const euroInput = (cents: number | null) =>
  cents === null ? '' : cents % 100 === 0 ? String(cents / 100) : `${Math.floor(cents / 100)},${String(cents % 100).padStart(2, '0')}`

/**
 * Typed euros → cents: "4", "4,5", "4,50", "4.50", "4,50 €" → 450. Empty → null.
 * Anything else → NaN (shown as "Bitte gib einen Betrag ein, z. B. 2,50.").
 */
export function parseEuro(text: string): number | null {
  const t = text.replace(/€/g, '').replace(/\s/g, '')
  if (!t) return null
  const match = /^(\d{1,4})(?:[.,](\d{1,2}))?$/.exec(t)
  if (!match) return Number.NaN
  return Number(match[1]) * 100 + Number((match[2] ?? '0').padEnd(2, '0'))
}

/** 31500 → "31,5 kg", 1000 → "1 kg" */
export const formatWeight = (g: number) => `${(g / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 })} kg`

/** "bis 1 kg · 35 × 25 × 5 cm" */
export const tierLimits = (t: ShippingTier) => `bis ${formatWeight(t.maxWeightG)} · ${t.maxCm.join(' × ')} cm`

// --- Form (web and app) ------------------------------------------------------------------------------

/** What the form of the section holds: amounts as typed text. */
export interface ShippingForm extends Omit<ShippingSettings, 'extraItemCents' | 'freeFromCents'> {
  extraItem: string
  freeOn: boolean
  freeFrom: string
}

export function shippingForm(s: ShippingSettings): ShippingForm {
  const { extraItemCents, freeFromCents, ...rest } = s
  return { ...rest, extraItem: euroInput(extraItemCents), freeOn: freeFromCents !== null, freeFrom: euroInput(freeFromCents) }
}

/**
 * The form → the values to save, with messages for amounts that cannot be read and for a
 * published shop without any option (the database refuses that too).
 */
export function shippingFromForm(f: ShippingForm, published: boolean): { values: ShippingSettings; problems: Record<string, string> } {
  const { extraItem, freeOn, freeFrom, ...rest } = f
  const problems: Record<string, string> = {}
  const extra = parseEuro(extraItem) ?? 0
  if (Number.isNaN(extra)) problems.extraItemCents = 'Bitte gib einen Betrag ein, z. B. 1,50.'
  let free: number | null = null
  if (freeOn) {
    const parsed = parseEuro(freeFrom)
    if (parsed === null || Number.isNaN(parsed)) problems.freeFromCents = 'Bitte gib einen Betrag von 10 bis 500 € ein.'
    else free = parsed
  }
  if (published && !f.shipEnabled && !f.pickupEnabled) problems.form = NEEDS_OPTION_MESSAGE
  return { values: { ...rest, extraItemCents: Number.isNaN(extra) ? 0 : extra, freeFromCents: free }, problems }
}
