import { describe, expect, it } from 'vitest'
import { maskEmail, settingsAreas } from './settings-areas'

describe('settingsAreas', () => {
  it('shows two areas to customers and admins', () => {
    expect(settingsAreas({ seller: false }).map((a) => a.id)).toEqual(['persoenliche-daten', 'anmeldung-und-sicherheit'])
  })
  it('adds "Zahlungen & Auszahlungen" for sellers', () => {
    expect(settingsAreas({ seller: true }).map((a) => a.title)).toEqual(['Persönliche Daten', 'Anmeldung & Sicherheit', 'Zahlungen & Auszahlungen'])
  })
})

describe('maskEmail', () => {
  it('keeps the first letter and the domain', () => {
    expect(maskEmail('kathrin@lokaly.de')).toBe('k***@lokaly.de')
    expect(maskEmail('a@b.de')).toBe('a***@b.de')
    expect(maskEmail('kaputt')).toBe('kaputt')
  })
})
