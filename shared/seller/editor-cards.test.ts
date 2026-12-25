import { describe, expect, it } from 'vitest'
import { CARD_SECTIONS, cardsOfTab, cardSummary, EDITOR_TABS, sectionMissingText, SETTINGS_SECTIONS, sinceLabel, tabOf } from './editor-cards'
import { testShop } from './test-shop'

describe('cards of "Shop bearbeiten"', () => {
  it('come in the agreed order, with "Über dich" instead of "Porträt" and without payouts', () => {
    expect(CARD_SECTIONS.map((c) => c.title)).toEqual([
      'Fotos', 'Ladenname', 'Geschichte', 'Ort', 'Über dich', 'Team', 'Logo', 'Gewerk', 'Highlights', 'Angaben zur Barrierefreiheit', 'Öffnungszeiten', 'Sonderzeiten', 'Versand & Abholung', 'Kontakt',
    ])
    expect(SETTINGS_SECTIONS.map((c) => c.title)).toEqual(['Sichtbarkeit'])
  })

  it('are split into the tabs "Dein Shop", "Services" and "Rechtliches"', () => {
    expect(EDITOR_TABS.map((t) => t.label)).toEqual(['Dein Shop', 'Services', 'Rechtliches'])
    expect(cardsOfTab('services').map((c) => c.id)).toEqual(['versand'])
    expect(cardsOfTab('rechtliches').map((c) => c.id)).toEqual(['kontakt'])
    expect(cardsOfTab('shop')).toHaveLength(12)
    expect(tabOf('kontakt')).toBe('rechtliches')
    expect(tabOf('sichtbarkeit')).toBe('shop')
  })

  it('show "Hinzufügen" for empty optional sections, without a warning', () => {
    expect(cardSummary(testShop(), 'logo', '2027-01-01')).toEqual({ state: 'leer', text: 'Hinzufügen' })
  })

  it('warn about missing photos and characters', () => {
    expect(cardSummary(testShop({ images: [] }), 'fotos', '2027-01-01')).toEqual({ state: 'fehlt', text: 'Mindestens 1 Foto fehlt' })
    expect(cardSummary(testShop({ story: 'x'.repeat(110) }), 'geschichte', '2027-01-01')).toEqual({ state: 'fehlt', text: 'Noch 40 Zeichen' })
  })

  it('tell in the open section what is missing there', () => {
    expect(sectionMissingText(testShop({ images: [] }), 'fotos')).toContain('mindestens ein Foto')
    expect(sectionMissingText(testShop(), 'fotos')).toBeNull()
  })

  it('say since when the seller is on LOKALY', () => {
    expect(sinceLabel(2026)).toBe('Auf LOKALY seit 2026')
  })
})
