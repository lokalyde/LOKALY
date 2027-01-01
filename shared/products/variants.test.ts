import { describe, expect, it } from 'vitest'
import { bulkSkip, variantPricesAfter } from './bulk'
import { flowSteps, missingForPublish, nextStep, productStock, shownStatus, type Product, type Variant, type VariantOption } from './product'
import { optionsSchema, variantsTableSchema } from './schemas'
import {
  comboCount,
  combos,
  fromPriceText,
  optionSuggestions,
  optionText,
  orderedVariants,
  rangeText,
  recommendation,
  skuSuggestion,
  suggestedPrice,
  tableValues,
  variantLabel,
  variantSummary,
} from './variants'

const u = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`

const colour: VariantOption = {
  id: u(1),
  name: 'Farbe',
  photos: false,
  values: [
    { id: u(11), name: 'Blau', surchargeCents: null, imageId: null },
    { id: u(12), name: 'Grün', surchargeCents: 100, imageId: null },
  ],
}
const size: VariantOption = {
  id: u(2),
  name: 'Größe',
  photos: false,
  values: [
    { id: u(21), name: 'Klein', surchargeCents: null, imageId: null },
    { id: u(22), name: 'Groß', surchargeCents: 600, imageId: null },
  ],
}

const variant = (n: number, valueIds: string[], patch: Partial<Variant> = {}): Variant => ({
  id: u(100 + n),
  valueIds,
  priceCents: 1200,
  priceCustom: false,
  stock: 3,
  sku: '',
  active: true,
  quantityAmount: null,
  weightG: null,
  sizeCm: null,
  ...patch,
})

const shop = { shipEnabled: false, pickupEnabled: true, rates: { tiers: [] } as never, warensendung: false }

const product: Product = {
  id: u(99),
  status: 'online',
  name: 'Becher Nordsee',
  description: 'Handgedrehter Becher aus Steinzeug, spülmaschinenfest.',
  category: 'keramik',
  material: 'Steinzeug',
  tags: [],
  priceCents: 1200,
  stock: 1,
  alcohol: null,
  alcoholVolume: null,
  quantity: null,
  ingredients: '',
  allergens: [],
  noAllergens: false,
  weightG: null,
  sizeCm: null,
  images: [{ id: 'i1', url: '/x', path: 'u/produkte/i1.jpg' }],
  hasVariants: true,
  options: [colour, size],
  variants: [
    variant(1, [u(11), u(21)], { priceCents: 1200 }),
    variant(2, [u(11), u(22)], { priceCents: 1800, stock: 0 }),
    variant(3, [u(12), u(21)], { priceCents: 1300 }),
    variant(4, [u(12), u(22)], { priceCents: 1900, active: false, stock: 5 }),
  ],
  lastStep: null,
  firstPublishedAt: null,
  updatedAt: '2027-01-01T10:00:00Z',
}

describe('PROJ-11 Namen', () => {
  it('räumt Namen auf und lehnt Unerlaubtes ab', () => {
    expect(optionText('  blau ')).toBe('Blau')
    expect(optionText('250ML')).toBe('250 ml')
    expect(optionText('a#b')).toBeNull()
    expect(optionText('')).toBeNull()
    expect(optionText('x'.repeat(31))).toBeNull()
  })
})

describe('PROJ-11 Kombinationen', () => {
  it('bildet alle Kombinationen in der Reihenfolge der Attribute', () => {
    expect(comboCount([colour, size])).toBe(4)
    expect(combos([colour, size])).toEqual([
      [u(11), u(21)],
      [u(11), u(22)],
      [u(12), u(21)],
      [u(12), u(22)],
    ])
    expect(variantLabel([colour, size], [u(12), u(22)])).toBe('Grün · Groß')
    expect(comboCount([])).toBe(0)
  })

  it('höchstens 100 Kombinationen', () => {
    const many = (id: number): VariantOption => ({ id: u(id), name: `A${id}`, photos: false, values: Array.from({ length: 11 }, (_, i) => ({ id: u(id * 100 + i), name: `W${i}`, surchargeCents: null, imageId: null })) })
    expect(comboCount([many(5), many(6)])).toBe(121)
    expect(combos([many(5), many(6)])).toHaveLength(100)
  })

  it('ordnet Varianten nach den Kombinationen und lässt verwaiste weg', () => {
    const shuffled = { ...product, variants: [product.variants[3], product.variants[0], variant(9, [u(77), u(21)])] }
    expect(orderedVariants(shuffled).map((v) => v.id)).toEqual([u(101), u(104)])
  })
})

describe('PROJ-11 Preise', () => {
  it('Basispreis plus Aufpreise', () => {
    expect(suggestedPrice(1200, [colour, size], [u(12), u(22)])).toBe(1900)
    expect(suggestedPrice(null, [colour, size], [u(12), u(22)])).toBeNull()
  })

  it('„ab“-Preis und Spanne aus den aktiven Varianten', () => {
    const plain = (t: string | null) => t?.replace(/\s/g, ' ')
    expect(plain(fromPriceText(product))).toBe('ab 12,00 €')
    expect(plain(rangeText(product))).toBe('12,00 € – 18,00 €')
    expect(plain(fromPriceText({ ...product, hasVariants: false }))).toBe('12,00 €')
  })

  it('Sammelbearbeitung: gleiche Regel für jede Variante, Bestand wird übersprungen', () => {
    const after = variantPricesAfter(product, { mode: 'prozent', value: 10, direction: 1, round: 'keine' })
    expect(after.map((v) => v.priceCents)).toEqual([1320, 1980, 1430, 2090])
    expect(bulkSkip(product, { kind: 'bestand', rule: { mode: 'setzen', value: 5 } })).toBe('Varianten: Bestand je Variante ändern')
  })

  it('Tabelle aus gespeicherten Werten, einzelne Preise ersetzt', () => {
    const values = tableValues(product, new Map([[u(101), 1500]]))
    expect(values.variants[0].priceCents).toBe(1500)
    expect(values.variants[1].priceCents).toBeNull()
    expect(variantsTableSchema.safeParse(values).success).toBe(true)
  })
})

describe('PROJ-11 Artikelnummer und Vorschläge', () => {
  it('schlägt Artikelnummern vor', () => {
    expect(skuSuggestion('Becher Nordsee', ['Blau', 'Klein'])).toBe('BEC-BLA-KLE')
    expect(skuSuggestion('Tasse', ['300 ml'])).toBe('TAS-300')
    expect(skuSuggestion('123', ['Groß'])).toBe('PRD-GRO')
  })

  it('Vorschläge aus Kategorie und Stichwörtern, Empfehlung höchstens 12 Varianten', () => {
    const list = optionSuggestions({ category: 'keramik', name: 'Tasse', description: '', material: '' })
    expect(list[0].name).toBe('Fassungsvermögen')
    expect(list.map((s) => s.name)).toContain('Farbe')
    const reco = recommendation(list, [])
    expect(reco.length).toBe(2)
    expect(reco.reduce((n, r) => n * r.values.length, 1)).toBeLessThanOrEqual(12)
    expect(recommendation(list, [{ name: 'farbe' }]).some((r) => r.name === 'Farbe')).toBe(false)
  })
})

describe('PROJ-11 Prüfregeln', () => {
  const payload = (options: { name: string; values: string[]; photos?: boolean }[]) => ({
    options: options.map((o) => ({ id: null, name: o.name, photos: o.photos ?? false, values: o.values.map((v) => ({ id: null, name: v, imageId: null })) })),
  })

  it('Attribute: mindestens 2 Varianten, keine doppelten Namen, höchstens 4', () => {
    expect(optionsSchema.safeParse(payload([{ name: 'Farbe', values: ['Blau', 'Grün'] }])).success).toBe(true)
    expect(optionsSchema.safeParse(payload([{ name: 'Farbe', values: ['Blau'] }])).success).toBe(false)
    expect(optionsSchema.safeParse(payload([{ name: 'Farbe', values: ['Blau', 'blau'] }])).success).toBe(false)
    expect(optionsSchema.safeParse(payload([{ name: 'Farbe', values: ['A', 'B'] }, { name: 'farbe', values: ['C'] }])).success).toBe(false)
    expect(optionsSchema.safeParse(payload(Array.from({ length: 5 }, (_, i) => ({ name: `A${i}`, values: ['x', 'y'] })))).success).toBe(false)
    const big = Array.from({ length: 11 }, (_, i) => `W${i}`)
    expect(optionsSchema.safeParse(payload([{ name: 'A', values: big }, { name: 'B', values: big }])).success).toBe(false)
  })

  it('Tabelle: mindestens eine aktive Variante, Bestand für aktive, Artikelnummer nicht doppelt', () => {
    const row = (n: number, patch: object = {}) => ({ id: u(n), priceCents: null, stock: 2, sku: '', active: true, quantityAmount: null, ...patch })
    const ok = { surcharges: [], variants: [row(1), row(2)] }
    expect(variantsTableSchema.safeParse(ok).success).toBe(true)
    expect(variantsTableSchema.safeParse({ surcharges: [], variants: [row(1, { active: false }), row(2, { active: false })] }).success).toBe(false)
    expect(variantsTableSchema.safeParse({ surcharges: [], variants: [row(1, { stock: null }), row(2)] }).success).toBe(false)
    expect(variantsTableSchema.safeParse({ surcharges: [], variants: [row(1, { stock: null, active: false }), row(2)] }).success).toBe(true)
    expect(variantsTableSchema.safeParse({ surcharges: [], variants: [row(1, { sku: 'A-1' }), row(2, { sku: 'a-1' })] }).success).toBe(false)
  })
})

describe('PROJ-11 Ablauf, Bestand und Veröffentlichen', () => {
  it('Abschnitt „Varianten“ nur, wenn die Oberfläche ihn kennt', () => {
    const s = { shipEnabled: true }
    expect(flowSteps('keramik', s).map((x) => x.slug)).not.toContain('ausfuehrungen')
    expect(flowSteps('keramik', s, null).map((x) => x.slug)).toContain('ausfuehrungen')
    expect(flowSteps('keramik', s, null).map((x) => x.slug)).not.toContain('merkmale')
    expect(nextStep('ausfuehrungen', 'keramik', s, true)).toBe('merkmale')
    expect(nextStep('ausfuehrungen', 'keramik', s, false)).toBe('versand')
    expect(nextStep('varianten', 'keramik', s, true)).toBe('versand')
  })

  it('Bestand = Summe der aktiven Varianten; ausverkauft erst, wenn alle 0 haben', () => {
    expect(productStock(product)).toBe(6)
    expect(shownStatus(product, true)).toBe('online')
    const empty = { ...product, variants: product.variants.map((v) => ({ ...v, stock: v.active ? 0 : 5 })) }
    expect(shownStatus(empty, true)).toBe('ausverkauft')
    expect(variantSummary(product.variants)).toEqual({ count: 4, active: 3, stock: 6, withoutStock: 0, soldOut: 1 })
  })

  it('Veröffentlichen verlangt Varianten mit Preis und Bestand', () => {
    expect(missingForPublish(product, shop)).toEqual([])
    expect(missingForPublish({ ...product, variants: [] }, shop).map((m) => m.step)).toContain('merkmale')
    const noStock = { ...product, variants: product.variants.map((v, i) => (i === 0 ? { ...v, stock: null } : v)) }
    expect(missingForPublish(noStock, shop)).toEqual([{ step: 'varianten', text: 'Preis und Bestand für 1 Variante' }])
    const off = { ...product, variants: product.variants.map((v) => ({ ...v, active: false })) }
    expect(missingForPublish(off, shop).map((m) => m.text)).toContain('Mindestens eine aktive Variante')
    // Without variants the product's stock counts as before
    expect(missingForPublish({ ...product, hasVariants: false, stock: null }, shop).map((m) => m.text)).toContain('Bestand')
  })
})
