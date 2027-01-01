import { describe, expect, it } from 'vitest'
import { bulkChanges, bulkChangeSchema, bulkSkip, newPrice, newStock, newTags, productCount, valuesOf, type PriceRule } from './bulk'
import type { Product } from './product'

const product: Product = {
  id: '6f1c3d0e-8f5a-4c3b-9e2d-1a2b3c4d5e6f',
  status: 'online',
  name: 'Becher Nordsee',
  description: 'Handgedrehter Becher aus Steinzeug.',
  category: 'keramik',
  material: 'Steinzeug',
  tags: ['Handgemacht'],
  priceCents: 2490,
  stock: 3,
  alcohol: null,
  alcoholVolume: null,
  quantity: null,
  ingredients: '',
  allergens: [],
  noAllergens: false,
  weightG: 400,
  sizeCm: [20, 15, 12],
  images: [],
  hasVariants: null,
  options: [],
  variants: [],
  lastStep: null,
  firstPublishedAt: '2026-12-20T10:00:00Z',
  updatedAt: '2026-12-20T10:00:00Z',
}
const draft: Product = { ...product, status: 'entwurf', priceCents: null }
const rule = (r: Partial<PriceRule>): PriceRule => ({ mode: 'prozent', value: 10, direction: 1, round: 'keine', ...r })

describe('bulk prices', () => {
  it('sets, raises and lowers by percent or amount', () => {
    expect(newPrice(2490, rule({ mode: 'setzen', value: 1990 }))).toBe(1990)
    expect(newPrice(2490, rule({}))).toBe(2739)
    expect(newPrice(2490, rule({ direction: -1, value: 20 }))).toBe(1992)
    expect(newPrice(2490, rule({ mode: 'betrag', value: 500 }))).toBe(2990)
    expect(newPrice(2490, rule({ mode: 'betrag', value: 500, direction: -1 }))).toBe(1990)
  })
  it('rounds to ,90 or whole euros and stays within the limits', () => {
    expect(newPrice(2490, rule({ round: '90' }))).toBe(2690)
    expect(newPrice(2490, rule({ round: 'ganz' }))).toBe(2700)
    expect(newPrice(100, rule({ mode: 'betrag', value: 500, direction: -1 }))).toBe(50)
    expect(newPrice(999_000, rule({ value: 50 }))).toBe(1_000_000)
  })
  it('leaves a product without a price alone unless the price is set', () => {
    expect(newPrice(null, rule({}))).toBeNull()
    expect(newPrice(null, rule({ mode: 'setzen', value: 1500 }))).toBe(1500)
    expect(bulkSkip(draft, { kind: 'preis', rule: rule({}) })).toBe('Noch ohne Preis')
  })
})

describe('bulk stock, visibility and tags', () => {
  it('sets or changes the stock, never below 0', () => {
    expect(newStock(3, { mode: 'setzen', value: 10 })).toBe(10)
    expect(newStock(3, { mode: 'aendern', value: 5 })).toBe(8)
    expect(newStock(3, { mode: 'aendern', value: -5 })).toBe(0)
    expect(bulkSkip(draft, { kind: 'bestand', rule: { mode: 'setzen', value: 1 } })).toContain('Entwurf')
  })
  it('skips drafts and products already in the wanted state', () => {
    expect(bulkSkip(draft, { kind: 'sichtbarkeit', hidden: true })).toContain('Entwurf')
    expect(bulkSkip(product, { kind: 'sichtbarkeit', hidden: false })).toBe('Schon online')
    expect(bulkSkip(product, { kind: 'sichtbarkeit', hidden: true })).toBeNull()
  })
  it('adds and removes tags without duplicates and refuses more than 10', () => {
    expect(newTags(['Handgemacht'], { add: ['handgemacht', 'ostsee'], remove: [] })).toEqual(['Handgemacht', 'Ostsee'])
    expect(newTags(['Handgemacht', 'Regional'], { add: [], remove: ['regional'] })).toEqual(['Handgemacht'])
    const ten = Array.from({ length: 10 }, (_, i) => `Tag ${i}`)
    expect(newTags(ten, { add: ['Neu'], remove: [] })).toBeNull()
    expect(bulkSkip({ ...product, tags: ten }, { kind: 'tags', rule: { add: ['Neu'], remove: [] } })).toContain('10')
  })
  it('knows whether anything changes and what to undo', () => {
    expect(bulkChanges(product, { kind: 'bestand', rule: { mode: 'setzen', value: 3 } })).toBe(false)
    expect(bulkChanges(product, { kind: 'bestand', rule: { mode: 'setzen', value: 4 } })).toBe(true)
    expect(valuesOf(product, { kind: 'preis', rule: rule({}) })).toEqual({ id: product.id, priceCents: 2490 })
    expect(valuesOf(product, { kind: 'sichtbarkeit', hidden: true })).toEqual({ id: product.id, hidden: false })
  })
})

describe('bulk change check', () => {
  it('accepts sensible rules and refuses others', () => {
    expect(bulkChangeSchema.safeParse({ kind: 'preis', rule: rule({}) }).success).toBe(true)
    expect(bulkChangeSchema.safeParse({ kind: 'preis', rule: rule({ direction: -1, value: 95 }) }).success).toBe(false)
    expect(bulkChangeSchema.safeParse({ kind: 'preis', rule: rule({ mode: 'setzen', value: 10 }) }).success).toBe(false)
    expect(bulkChangeSchema.safeParse({ kind: 'bestand', rule: { mode: 'setzen', value: -1 } }).success).toBe(false)
    expect(bulkChangeSchema.safeParse({ kind: 'loeschen' }).success).toBe(true)
    expect(bulkChangeSchema.safeParse({ kind: 'irgendwas' }).success).toBe(false)
  })
  it('counts in words', () => {
    expect(productCount(1)).toBe('1 Produkt')
    expect(productCount(3)).toBe('3 Produkte')
  })
})
