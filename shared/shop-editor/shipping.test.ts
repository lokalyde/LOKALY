import { describe, expect, it } from 'vitest'
import {
  deliveryDays,
  deliverySummary,
  deliveryText,
  euroInput,
  formatEuro,
  formatWeight,
  orderShippingCost,
  parseEuro,
  pickupReadyText,
  readyText,
  shippingForm,
  shippingFromForm,
  shopShippingCost,
  shopTiers,
  tierFor,
  tierLimits,
  WARENSENDUNG,
  type CartLine,
  type ShippingRates,
  type ShippingTier,
} from './shipping'

// Test prices of the DHL sandbox catalog (2026-12); the real ones come from the price list.
const tier = (code: string, priceCents: number, maxWeightG: number, maxCm: [number, number, number]): ShippingTier => ({
  code,
  name: code,
  priceCents,
  maxWeightG,
  maxCm,
})
const WS = tier(WARENSENDUNG, 280, 1000, [35, 25, 5])
const PAECKS = tier('PAECKS', 449, 1000, [35, 25, 5])
const PAECK = tier('PAECK', 519, 1000, [60, 30, 15])
const PAK02 = tier('PAK02', 619, 2000, [60, 30, 15])
const PAK05 = tier('PAK05', 769, 5000, [120, 60, 60])
const PAK10 = tier('PAK10', 1149, 10000, [120, 60, 60])
const PAK20 = tier('PAK20', 1999, 20000, [120, 60, 60])
const PAK31 = tier('PAK31', 2499, 31500, [120, 60, 60])

// Deliberately not sorted: the rules must not rely on the order of the list.
const rates: ShippingRates = { tiers: [PAK31, PAK05, PAECK, WS, PAK02, PAECKS, PAK20, PAK10], ageCheckCents: 199, updatedAt: '2026-12-17T03:00:00Z' }
const withoutWs: ShippingRates = { ...rates, tiers: rates.tiers.filter((t) => t.code !== WARENSENDUNG) }

describe('shopTiers', () => {
  it('lists the tiers cheapest first, Warensendung only when switched on', () => {
    expect(shopTiers(rates, false).map((t) => t.code)).toEqual(['PAECKS', 'PAECK', 'PAK02', 'PAK05', 'PAK10', 'PAK20', 'PAK31'])
    expect(shopTiers(rates, true)[0].code).toBe(WARENSENDUNG)
  })
})

describe('tierFor', () => {
  const off = { warensendung: false }
  const on = { warensendung: true }

  it('picks the cheapest tier the product fits into', () => {
    expect(tierFor({ weightG: 400, cm: [20, 15, 4], alcohol: false }, rates, off)?.code).toBe('PAECKS')
    expect(tierFor({ weightG: 900, cm: [40, 20, 10], alcohol: false }, rates, off)?.code).toBe('PAECK')
    expect(tierFor({ weightG: 1500, cm: [30, 20, 10], alcohol: false }, rates, off)?.code).toBe('PAK02')
    expect(tierFor({ weightG: 1500, cm: [80, 20, 10], alcohol: false }, rates, off)?.code).toBe('PAK05')
    expect(tierFor({ weightG: 31500, cm: [120, 60, 60], alcohol: false }, rates, off)?.code).toBe('PAK31')
  })

  it('turns the product: the longest side is compared with the longest side', () => {
    expect(tierFor({ weightG: 400, cm: [4, 15, 20], alcohol: false }, rates, off)?.code).toBe('PAECKS')
    expect(tierFor({ weightG: 400, cm: [15, 60, 30], alcohol: false }, rates, off)?.code).toBe('PAECK')
  })

  it('takes the limits as "up to and including"', () => {
    expect(tierFor({ weightG: 1000, cm: [35, 25, 5], alcohol: false }, rates, off)?.code).toBe('PAECKS')
    expect(tierFor({ weightG: 1001, cm: [35, 25, 5], alcohol: false }, rates, off)?.code).toBe('PAK02')
  })

  it('uses Warensendung only when switched on and the product is not alcoholic', () => {
    const small = { weightG: 300, cm: [20, 15, 3] as [number, number, number] }
    expect(tierFor({ ...small, alcohol: false }, rates, on)?.code).toBe(WARENSENDUNG)
    expect(tierFor({ ...small, alcohol: false }, rates, off)?.code).toBe('PAECKS')
    expect(tierFor({ ...small, alcohol: true }, rates, on)?.code).toBe('PAECKS')
  })

  it('falls back to Päckchen S when there is no Warensendung price yet', () => {
    expect(tierFor({ weightG: 300, cm: [20, 15, 3], alcohol: false }, withoutWs, on)?.code).toBe('PAECKS')
  })

  it('returns null when the product is too big or too heavy', () => {
    expect(tierFor({ weightG: 32000, cm: [50, 40, 30], alcohol: false }, rates, off)).toBeNull()
    expect(tierFor({ weightG: 3000, cm: [130, 20, 20], alcohol: false }, rates, off)).toBeNull()
    expect(tierFor({ weightG: 300, cm: [20, 15, 3], alcohol: false }, { tiers: [], ageCheckCents: null, updatedAt: null }, off)).toBeNull()
  })
})

describe('shopShippingCost (Etsy rule)', () => {
  const line = (t: ShippingTier, quantity: number, unitCents = 2000, alcohol = false): CartLine => ({ tier: t, quantity, unitCents, alcohol })
  const settings = { extraItemCents: 100, freeFromCents: null }

  it('charges the most expensive tier in full and the surcharge for every further item', () => {
    // Spec example: 1 × vase (Paket 2 kg) + 1 × bowl (Päckchen M) + 2 × cup (Päckchen S), 1 € surcharge
    const cost = shopShippingCost([line(PAECKS, 2), line(PAK02, 1), line(PAECK, 1)], settings, 199)
    expect(cost).toEqual({ cents: 619 + 300, free: false, ageCheck: false })
  })

  it('charges further pieces of the most expensive product as surcharge too', () => {
    expect(shopShippingCost([line(PAK05, 3)], settings, 199)?.cents).toBe(769 + 200)
  })

  it('charges only the DHL price for a single item and with 0 € surcharge', () => {
    expect(shopShippingCost([line(PAECK, 1)], settings, 199)?.cents).toBe(519)
    expect(shopShippingCost([line(PAECK, 4)], { extraItemCents: 0, freeFromCents: null }, 199)?.cents).toBe(519)
  })

  it('adds the age check once per shop when alcohol is in the order', () => {
    const cost = shopShippingCost([line(PAECK, 2, 1500, true), line(PAECKS, 1, 900, true)], settings, 199)
    expect(cost).toEqual({ cents: 519 + 200 + 199, free: false, ageCheck: true })
  })

  it('is free from the limit (reached or exceeded), the age check included', () => {
    const free = { extraItemCents: 100, freeFromCents: 5000 }
    expect(shopShippingCost([line(PAK02, 2, 2500, true)], free, 199)).toEqual({ cents: 0, free: true, ageCheck: true })
    expect(shopShippingCost([line(PAK02, 1, 4999)], free, 199)?.free).toBe(false)
  })

  it('is 0 € for an empty shop and ignores lines without pieces', () => {
    expect(shopShippingCost([], settings, 199)?.cents).toBe(0)
    expect(shopShippingCost([line(PAK31, 0), line(PAECKS, 1)], settings, 199)?.cents).toBe(449)
  })

  it('cannot be calculated with alcohol when the age check price is unknown', () => {
    expect(shopShippingCost([line(PAECK, 1, 1500, true)], settings, null)).toBeNull()
  })

  it('adds up several shops (each one its own parcel)', () => {
    const luebeck = shopShippingCost([line(PAK02, 1)], settings, 199)
    const eutin = shopShippingCost([line(PAECKS, 2)], { extraItemCents: 50, freeFromCents: null }, 199)
    expect(orderShippingCost([luebeck, eutin])).toBe(619 + 449 + 50)
    expect(orderShippingCost([luebeck, null])).toBeNull()
  })
})

describe('times', () => {
  it('adds the DHL transit time (1–2 working days)', () => {
    expect(deliveryDays(1, 2)).toEqual({ from: 2, to: 4 })
    expect(deliveryText(1, 2)).toBe('Lieferung in 2–4 Werktagen')
    expect(readyText(1, 2)).toBe('Versandfertig in 1–2 Werktagen')
    expect(readyText(1, 1)).toBe('Versandfertig in 1 Werktag')
    expect(deliveryText(3, 3)).toBe('Lieferung in 4–5 Werktagen')
  })

  it('names the pickup time', () => {
    expect(pickupReadyText(0)).toBe('am selben Tag')
    expect(pickupReadyText(1)).toBe('nach 1 Werktag')
    expect(pickupReadyText(10)).toBe('nach 10 Werktagen')
  })

  it('sums up the options', () => {
    expect(deliverySummary({ shipEnabled: true, pickupEnabled: true })).toBe('Versand (DHL) und Abholung')
    expect(deliverySummary({ shipEnabled: true, pickupEnabled: false })).toBe('Nur Versand (DHL)')
    expect(deliverySummary({ shipEnabled: false, pickupEnabled: true })).toBe('Nur Abholung')
    expect(deliverySummary({ shipEnabled: false, pickupEnabled: false })).toBeNull()
  })
})

describe('money and sizes', () => {
  it('reads typed euros as cents', () => {
    expect(parseEuro('4')).toBe(400)
    expect(parseEuro('4,5')).toBe(450)
    expect(parseEuro('4,50')).toBe(450)
    expect(parseEuro('4.05')).toBe(405)
    expect(parseEuro(' 49,90 € ')).toBe(4990)
    expect(parseEuro('')).toBeNull()
    expect(parseEuro('abc')).toBeNaN()
    expect(parseEuro('4,505')).toBeNaN()
    expect(parseEuro('-1')).toBeNaN()
  })

  it('shows cents as euros', () => {
    expect(formatEuro(449)).toBe('4,49 €')
    expect(formatEuro(0)).toBe('0,00 €')
    expect(formatEuro(50000)).toBe('500,00 €')
    expect(euroInput(450)).toBe('4,50')
    expect(euroInput(400)).toBe('4')
    expect(euroInput(5)).toBe('0,05')
    expect(euroInput(null)).toBe('')
  })

  it('shows weight and size of a tier', () => {
    expect(formatWeight(31500)).toBe('31,5 kg')
    expect(formatWeight(1000)).toBe('1 kg')
    expect(tierLimits(PAECKS)).toBe('bis 1 kg · 35 × 25 × 5 cm')
  })
})

describe('shipping form', () => {
  const base = {
    shipEnabled: true,
    warensendung: false,
    readyFrom: 1,
    readyTo: 2,
    extraItemCents: 150,
    freeFromCents: 4990,
    pickupEnabled: false,
    pickupReadyDays: null,
    pickupHoldDays: 7,
    pickupNote: '',
  }

  it('turns cents into typed amounts and back', () => {
    const form = shippingForm(base)
    expect(form).toMatchObject({ extraItem: '1,50', freeOn: true, freeFrom: '49,90' })
    expect(shippingFromForm(form, false)).toEqual({ values: base, problems: {} })
  })

  it('treats an empty surcharge as 0 € and a switched-off limit as none', () => {
    const { values } = shippingFromForm({ ...shippingForm(base), extraItem: '', freeOn: false }, false)
    expect(values.extraItemCents).toBe(0)
    expect(values.freeFromCents).toBeNull()
  })

  it('names amounts that cannot be read', () => {
    const { problems } = shippingFromForm({ ...shippingForm(base), extraItem: 'zwei', freeFrom: '' }, false)
    expect(Object.keys(problems)).toEqual(['extraItemCents', 'freeFromCents'])
  })

  it('refuses a published shop without shipping and pickup', () => {
    const off = { ...shippingForm(base), shipEnabled: false }
    expect(shippingFromForm(off, true).problems.form).toBe('Ein veröffentlichter Laden braucht Versand oder Abholung.')
    expect(shippingFromForm(off, false).problems).toEqual({})
  })
})
