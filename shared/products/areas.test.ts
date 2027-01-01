import { describe, expect, it } from 'vitest'
import { areaAllowed, areaStep, areaTitle, editorAreas, isEditorArea } from './areas'

const ships = { shipEnabled: true }
const pickupOnly = { shipEnabled: false }
const keramik = (hasVariants: boolean | null) => ({ category: 'keramik' as const, hasVariants })

describe('editorAreas (PROJ-11)', () => {
  it('shows "Varianten" only on surfaces that know variants, the table only for products with variants', () => {
    expect(editorAreas(keramik(true), ships)).not.toContain('varianten')
    expect(editorAreas(keramik(false), ships, true)).toContain('varianten')
    expect(editorAreas(keramik(false), ships, true)).not.toContain('variantentabelle')
    expect(editorAreas(keramik(true), ships, true)).toEqual(expect.arrayContaining(['varianten', 'variantentabelle']))
  })

  it('keeps the order: price, tags, variants, table, shipping, visibility', () => {
    const areas = editorAreas(keramik(true), ships, true)
    expect(areas.slice(areas.indexOf('preis'))).toEqual(['preis', 'tags', 'varianten', 'variantentabelle', 'versand', 'sichtbarkeit'])
    expect(editorAreas(keramik(true), pickupOnly, true)).not.toContain('versand')
  })
})

describe('areaAllowed (BUG-2)', () => {
  it('opens "ausfuehrungen" only for a product with variants on a surface that knows them', () => {
    expect(areaAllowed('ausfuehrungen', keramik(true), ships, true)).toBe(true)
    expect(areaAllowed('ausfuehrungen', keramik(false), ships, true)).toBe(false)
    expect(areaAllowed('ausfuehrungen', keramik(null), ships, true)).toBe(false)
    expect(areaAllowed('ausfuehrungen', keramik(true), ships, false)).toBe(false)
  })

  it('otherwise follows the listed areas', () => {
    expect(areaAllowed('variantentabelle', keramik(false), ships, true)).toBe(false)
    expect(areaAllowed('variantentabelle', keramik(true), ships, true)).toBe(true)
    expect(areaAllowed('versand', keramik(true), pickupOnly, true)).toBe(false)
    expect(areaAllowed('lebensmittel', keramik(true), ships, true)).toBe(false)
  })
})

describe('areaStep and areaTitle', () => {
  it('"Varianten" asks the question first when there are no variants yet', () => {
    expect(areaStep('varianten', { hasVariants: false })).toBe('ausfuehrungen')
    expect(areaStep('varianten', { hasVariants: true })).toBe('merkmale')
    expect(areaStep('variantentabelle', { hasVariants: true })).toBe('varianten')
    expect(areaStep('ausfuehrungen', { hasVariants: true })).toBe('ausfuehrungen')
  })

  it('calls the price "Basispreis" with variants', () => {
    expect(areaTitle('preis', { hasVariants: true })).toBe('Basispreis')
    expect(areaTitle('preis', { hasVariants: false })).toBe('Preis und Bestand')
    expect(areaTitle('ausfuehrungen', { hasVariants: true })).toBe('Varianten')
  })

  it('knows the new area names', () => {
    expect(isEditorArea('ausfuehrungen')).toBe(true)
    expect(isEditorArea('toString')).toBe(false)
  })
})
