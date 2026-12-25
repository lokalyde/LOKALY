import { describe, expect, it } from 'vitest'
import { ACCESSIBILITY_FEATURES, accessibilitySummary, withAccessibility } from './accessibility'

describe('accessibility features', () => {
  it('have unique ids and a description each', () => {
    expect(new Set(ACCESSIBILITY_FEATURES.map((f) => f.id)).size).toBe(ACCESSIBILITY_FEATURES.length)
    for (const f of ACCESSIBILITY_FEATURES) expect(f.description.length).toBeGreaterThan(20)
  })

  it('summarises the answers for the card', () => {
    expect(accessibilitySummary({})).toBeNull()
    expect(accessibilitySummary({ parkplatz: false })).toBe('Keine Merkmale vorhanden')
    expect(accessibilitySummary({ parkplatz: true })).toBe('1 Merkmal vorhanden')
    expect(accessibilitySummary({ parkplatz: true, wc: true, sitzen: false })).toBe('2 Merkmale vorhanden')
    expect(accessibilitySummary({ unbekannt: true })).toBeNull()
  })

  it('sets one answer and keeps the others', () => {
    expect(withAccessibility({ wc: true }, 'parkplatz', false)).toEqual({ wc: true, parkplatz: false })
  })
})
