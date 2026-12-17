import { describe, expect, it } from 'vitest'
import { euroToCents, parseCatalog, TIERS } from './rules'

/** Shape as answered by the DHL sandbox (products/services keyed by id). */
function product(code: string, price: string, [w, l, b, h]: [number, number, number, number], extraRegions = true) {
  return {
    [code]: {
      attributes: { maxWeight: w, maxLength: l, maxWidth: b, maxDepth: h, displayName: { text: 'DHL Paket' } },
      regions: [
        ...(extraRegions ? [{ countries: ['EU'], price: { amount: '19.49', tax: '0' } }] : []),
        { countries: ['DEU'], price: { amount: price, tax: '0' } },
      ],
    },
  }
}

function catalog() {
  return {
    defaultProduct: 'PAK05',
    products: {
      ...product('PAECKS', '4.49', [1000, 35, 25, 5]),
      ...product('PAECK', '5.19', [1000, 60, 30, 15]),
      ...product('PAK02', '6.19', [2000, 60, 30, 15]),
      ...product('PAK05', '7.69', [5000, 120, 60, 60]),
      ...product('PAK10', '11.49', [10000, 120, 60, 60]),
      ...product('PAK20', '19.99', [20000, 120, 60, 60]),
      ...product('PAK31', '24.99', [31500, 120, 60, 60], false),
      ...product('PAK02.PS', '5.99', [2000, 60, 30, 15]),
    },
    services: { ASP: { attributes: {}, regions: [{ countries: ['DEU'], price: { amount: '1.99', tax: '19' } }] } },
  }
}

describe('euroToCents', () => {
  it('turns DHL amounts into cents without rounding errors', () => {
    expect(euroToCents('4.49')).toBe(449)
    expect(euroToCents('24.99')).toBe(2499)
    expect(euroToCents('0.29')).toBe(29)
    expect(euroToCents('7')).toBe(700)
    expect(euroToCents('7.5')).toBe(750)
    expect(euroToCents(11.49)).toBe(1149)
  })
  it('rejects anything else', () => {
    expect(euroToCents('')).toBeNull()
    expect(euroToCents('-1.00')).toBeNull()
    expect(euroToCents('1.999')).toBeNull()
    expect(euroToCents('abc')).toBeNull()
    expect(euroToCents(undefined)).toBeNull()
  })
})

describe('parseCatalog', () => {
  it('reads the seven tiers with German prices and sizes, plus the age check', () => {
    const result = parseCatalog(catalog())
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.rows.map((r) => r.code)).toEqual([...TIERS.map((t) => t.code), 'ASP'])
    expect(result.rows[0]).toEqual({
      code: 'PAECKS', kind: 'stufe', name: 'Päckchen S', price_cents: 449,
      max_weight_g: 1000, max_length_cm: 35, max_width_cm: 25, max_height_cm: 5, source: 'dhl',
    })
    expect(result.rows.find((r) => r.code === 'PAK31')).toMatchObject({ name: 'Paket bis 31,5 kg', price_cents: 2499, max_weight_g: 31500 })
    expect(result.rows.at(-1)).toMatchObject({ code: 'ASP', kind: 'service', price_cents: 199, max_weight_g: null })
  })

  it('ignores variants like PS that LOKALY does not use', () => {
    const result = parseCatalog(catalog())
    expect(result.ok && result.rows.some((r) => r.code.includes('.'))).toBe(false)
  })

  it('also reads products given as a list with id', () => {
    const c = catalog()
    const list = Object.entries(c.products).map(([id, p]) => ({ id, ...p }))
    expect(parseCatalog({ ...c, products: list }).ok).toBe(true)
  })

  it('writes nothing when a tier, its German price or the age check is missing', () => {
    const noTier = catalog()
    delete (noTier.products as Record<string, unknown>).PAK10
    expect(parseCatalog(noTier)).toEqual({ ok: false, error: 'missing or unreadable: PAK10' })

    const noGermany = catalog()
    noGermany.products.PAECKS.regions = [{ countries: ['EU'], price: { amount: '9.99', tax: '0' } }]
    expect(parseCatalog(noGermany).ok).toBe(false)

    const badSize = catalog()
    badSize.products.PAK05.attributes.maxDepth = 0
    expect(parseCatalog(badSize).ok).toBe(false)

    const noAsp = { ...catalog(), services: {} }
    expect(parseCatalog(noAsp)).toEqual({ ok: false, error: 'missing or unreadable: ASP' })

    expect(parseCatalog(null).ok).toBe(false)
    expect(parseCatalog('error').ok).toBe(false)
  })
})
