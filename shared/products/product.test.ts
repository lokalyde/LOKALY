import { describe, expect, it } from 'vitest'
import { EMPTY_RATES, type ShippingRates, type ShippingTier } from '../shop-editor/shipping'
import {
  hasTag,
  suggestedTags,
  tagText,
  basePriceText,
  copyName,
  flowSteps,
  missingForPublish,
  needsShippingData,
  nextStep,
  parseDecimal,
  parsePrice,
  previousStep,
  productShipping,
  productTotals,
  resumeStep,
  sectionPosition,
  shownStatus,
  availabilityText,
  type Product,
  type ProductShop,
} from './product'

const tier = (code: string, priceCents: number, maxWeightG: number, maxCm: [number, number, number]): ShippingTier => ({ code, name: code, priceCents, maxWeightG, maxCm })
const rates: ShippingRates = { tiers: [tier('PAK05', 769, 5000, [120, 60, 60]), tier('PAECK', 519, 1000, [60, 30, 15])], ageCheckCents: 199, updatedAt: '2026-12-17T03:00:00Z' }

const shop: ProductShop = { published: true, shipEnabled: true, pickupEnabled: true, warensendung: false, rates, mainCraft: 'keramik' }

const complete: Product = {
  id: 'p1',
  status: 'online',
  name: 'Becher Nordsee',
  description: 'Handgedrehter Becher aus Steinzeug, glasiert in Blau.',
  category: 'keramik',
  material: 'Steinzeug',
  tags: [],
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
  images: [{ id: 'i1', url: '/x', path: 'u/produkte/i1.jpg' }],
  hasVariants: null,
  options: [],
  variants: [],
  lastStep: null,
  firstPublishedAt: '2026-12-20T10:00:00Z',
  updatedAt: '2026-12-20T10:00:00Z',
}

describe('prices', () => {
  it('reads German and plain prices', () => {
    expect(parsePrice('24,90')).toBe(2490)
    expect(parsePrice('5')).toBe(500)
    expect(parsePrice('5,9')).toBe(590)
    expect(parsePrice('5.90 €')).toBe(590)
    expect(parsePrice('1.250,00')).toBe(125000)
    expect(parsePrice('')).toBeNull()
    expect(parsePrice('abc')).toBeNaN()
    expect(parsePrice('5,999')).toBeNaN()
  })

  it('reads decimals with comma or dot', () => {
    expect(parseDecimal('0,5', 3)).toBe(0.5)
    expect(parseDecimal('12.5', 1)).toBe(12.5)
    expect(parseDecimal('1,25', 1)).toBeNaN()
    expect(parseDecimal(' ', 2)).toBeNull()
  })

  it('shows the base price per kg or l', () => {
    expect(basePriceText(590, { amount: 250, unit: 'g' })).toBe('23,60 €/kg')
    expect(basePriceText(1200, { amount: 0.5, unit: 'l' })).toBe('24,00 €/l')
    expect(basePriceText(1200, null)).toBeNull()
  })
})

describe('shown state', () => {
  it('waits for the shop, then online or sold out', () => {
    expect(shownStatus({ status: 'online', stock: 3 }, false)).toBe('bereit')
    expect(shownStatus({ status: 'online', stock: 3 }, true)).toBe('online')
    expect(shownStatus({ status: 'online', stock: 0 }, true)).toBe('ausverkauft')
    expect(shownStatus({ status: 'ausgeblendet', stock: 3 }, true)).toBe('ausgeblendet')
    expect(shownStatus({ status: 'entwurf', stock: 3 }, true)).toBe('entwurf')
  })

  it('tells customers about low stock', () => {
    expect(availabilityText(0).text).toBe('Ausverkauft')
    expect(availabilityText(2).text).toBe('Nur noch 2 verfügbar')
    expect(availabilityText(40).tone).toBe('ok')
  })
})

describe('pages of "Produkt einstellen"', () => {
  it('asks food questions only for food and shipping only if the shop ships', () => {
    const food = flowSteps('lebensmittel', shop).map((s) => s.slug)
    expect(food).toContain('alkohol')
    expect(food).toContain('lebensmittel')
    expect(food).not.toContain('fuellmenge')
    const pottery = flowSteps('keramik', { shipEnabled: false }).map((s) => s.slug)
    expect(pottery).not.toContain('alkohol')
    expect(pottery).not.toContain('versand')
    expect(flowSteps('naturkosmetik', shop).map((s) => s.slug)).toContain('fuellmenge')
  })

  it('moves forward and back along the pages', () => {
    expect(nextStep('kategorie', 'keramik', shop)).toBe('material')
    expect(nextStep('kategorie', 'getraenke', shop)).toBe('alkohol')
    expect(nextStep('tags', 'keramik', { shipEnabled: false })).toBe('ueberpruefen')
    expect(previousStep('fotos', null, shop)).toBe('start')
    expect(nextStep('fertig', null, shop)).toBeNull()
  })

  it('counts the sections, without shipping when the shop does not ship', () => {
    expect(sectionPosition('preis', shop)).toEqual({ index: 2, count: 4, title: 'Produktdaten' })
    expect(sectionPosition('ueberpruefen', { shipEnabled: false })).toEqual({ index: 3, count: 3, title: 'Überprüfen' })
    expect(sectionPosition('start', shop)).toBeNull()
  })
})

describe('what is missing', () => {
  it('nothing for a complete product', () => {
    expect(missingForPublish(complete, shop)).toEqual([])
    expect(resumeStep(complete, shop)).toBe('ueberpruefen')
  })

  it('names the missing points and the first page to continue', () => {
    const draft: Product = { ...complete, status: 'entwurf', name: '', description: 'Kurz', priceCents: null, weightG: null, sizeCm: null }
    const missing = missingForPublish(draft, shop)
    expect(missing.map((m) => m.step)).toEqual(['name', 'name', 'preis', 'versand'])
    expect(missing[1].text).toBe('Beschreibung (noch 26 Zeichen)')
    expect(resumeStep(draft, shop)).toBe('name')
  })

  it('starts at the photo page when no photo is up', () => {
    const noPhotos: Product = { ...complete, images: [] }
    expect(resumeStep(noPhotos, shop)).toBe('fotos')
  })

  it('asks for food data for food', () => {
    const jam: Product = { ...complete, category: 'lebensmittel', alcohol: false }
    const missing = missingForPublish(jam, shop)
    expect(missing).toEqual([{ step: 'lebensmittel', text: 'Angaben zu Lebensmitteln (Füllmenge, Zutaten, Allergene)' }])
  })

  it('blocks too big products only without pickup', () => {
    const big: Product = { ...complete, weightG: 40000 }
    expect(productShipping(big, shop)).toEqual({ kind: 'zu-gross' })
    expect(missingForPublish(big, shop)).toEqual([])
    expect(missingForPublish(big, { ...shop, pickupEnabled: false })[0].step).toBe('versand')
  })

  it('knows the size without a price list', () => {
    expect(productShipping(complete, { rates: EMPTY_RATES, warensendung: false })).toEqual({ kind: 'ohne-preis' })
    expect(productShipping(complete, shop)).toMatchObject({ kind: 'stufe', tier: { code: 'PAECK' } })
  })
})

describe('list', () => {
  it('adds up online products and stock (without drafts)', () => {
    const list = [complete, { ...complete, status: 'ausgeblendet' as const, stock: 2 }, { ...complete, status: 'entwurf' as const, stock: 9 }]
    expect(productTotals(list)).toEqual({ online: 1, stock: 5 })
  })

  it('flags missing shipping data only when the shop ships', () => {
    const p = { ...complete, weightG: null }
    expect(needsShippingData(p, shop)).toBe(true)
    expect(needsShippingData(p, { shipEnabled: false })).toBe(false)
    expect(needsShippingData({ ...p, status: 'entwurf' }, shop)).toBe(false)
  })

  it('names copies within the length limit', () => {
    expect(copyName('Becher')).toBe('Kopie von Becher')
    expect(copyName('x'.repeat(80))).toHaveLength(80)
  })
})

describe('tags (prototype 2026-12-30)', () => {
  it('cleans a typed tag: no "#", single spaces, first letter capital', () => {
    expect(tagText('#handgemacht')).toBe('Handgemacht')
    expect(tagText('  ostsee   strand ')).toBe('Ostsee strand')
    expect(tagText('')).toBeNull()
    expect(tagText('a,b')).toBeNull()
    expect(tagText('x'.repeat(25))).toBeNull()
  })
  it('suggests category words, general words and the material, without chosen ones', () => {
    const s = suggestedTags('keramik', 'Steinzeug und Glasur', ['Regional'])
    expect(s).toContain('Keramik')
    expect(s).toContain('Glasur')
    expect(s).not.toContain('Regional')
    expect(new Set(s.map((t) => t.toLowerCase())).size).toBe(s.length)
    expect(s.length).toBeLessThanOrEqual(10)
  })
  it('places the optional page "tags" after the price', () => {
    expect(nextStep('preis', 'keramik', shop)).toBe('tags')
    expect(hasTag(['Ostsee'], 'ostsee')).toBe(true)
  })
})
