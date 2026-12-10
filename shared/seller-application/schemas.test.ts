import { describe, expect, it } from 'vitest'
import {
  addressSchema,
  businessNameSchema,
  confirmationsSchema,
  craftsSchema,
  emptyOpeningHours,
  fileProblem,
  guessType,
  highlightsSchema,
  instagramSchema,
  openingHoursProblems,
  phoneSchema,
  storySchema,
  websiteSchema,
} from './schemas'

describe('Name und Adresse', () => {
  it('verlangt 2–80 Zeichen für den Ladennamen', () => {
    expect(businessNameSchema.safeParse('  ').success).toBe(false)
    expect(businessNameSchema.safeParse('A').success).toBe(false)
    expect(businessNameSchema.safeParse('Töpferei Meer').success).toBe(true)
    expect(businessNameSchema.safeParse('x'.repeat(81)).success).toBe(false)
  })

  it('prüft Hausnummer und 5-stellige PLZ', () => {
    const base = { street: 'Markt', houseNumber: '12a', postalCode: '23701', city: 'Eutin' }
    expect(addressSchema.safeParse(base).success).toBe(true)
    expect(addressSchema.safeParse({ ...base, houseNumber: '12-14' }).success).toBe(true)
    expect(addressSchema.safeParse({ ...base, postalCode: '2370' }).success).toBe(false)
    expect(addressSchema.safeParse({ ...base, houseNumber: 'abc' }).success).toBe(false)
  })
})

describe('Telefon', () => {
  it('nimmt deutsche Nummern an und speichert sie als +49', () => {
    expect(phoneSchema.parse('0451 123456')).toBe('+49451123456')
    expect(phoneSchema.parse('0171 1234567')).toBe('+491711234567')
  })

  it('lehnt ungültige und ausländische Nummern ab', () => {
    expect(phoneSchema.safeParse('123').success).toBe(false)
    expect(phoneSchema.safeParse('+44 20 7946 0958').success).toBe(false)
    expect(phoneSchema.safeParse('').success).toBe(false)
  })
})

describe('Highlights und Gewerk', () => {
  it('erlaubt nur Highlights aus der festen Liste und entfernt Doppelte', () => {
    expect(highlightsSchema.parse(['inklusiv', 'inklusiv'])).toEqual(['inklusiv'])
    expect(highlightsSchema.safeParse(['erfunden']).success).toBe(false)
  })

  it('verlangt ein Haupt-Gewerk und höchstens zwei weitere', () => {
    const ok = { mainCraft: 'keramik', extraCrafts: ['holz'], otherCraft: '' }
    expect(craftsSchema.safeParse(ok).success).toBe(true)
    expect(craftsSchema.safeParse({ ...ok, mainCraft: '' }).success).toBe(false)
    expect(craftsSchema.safeParse({ ...ok, extraCrafts: ['holz', 'glas', 'leder'] }).success).toBe(false)
    expect(craftsSchema.safeParse({ ...ok, extraCrafts: ['keramik'] }).success).toBe(false)
  })

  it('verlangt eine Beschreibung bei „Sonstiges“', () => {
    expect(craftsSchema.safeParse({ mainCraft: 'sonstiges', extraCrafts: [], otherCraft: '' }).success).toBe(false)
    expect(craftsSchema.safeParse({ mainCraft: 'sonstiges', extraCrafts: [], otherCraft: 'Korbflechterei' }).success).toBe(true)
  })
})

describe('Öffnungszeiten', () => {
  it('akzeptiert geschlossene Tage und gültige Zeiten', () => {
    const hours = emptyOpeningHours()
    hours.mo = { open: true, ranges: [{ from: '09:00', to: '12:30' }, { from: '14:00', to: '18:00' }] }
    expect(openingHoursProblems(hours)).toEqual({})
  })

  it('meldet Ende vor Beginn, überlappende und fehlende Zeiten', () => {
    const hours = emptyOpeningHours()
    hours.mo = { open: true, ranges: [{ from: '18:00', to: '09:00' }] }
    hours.di = { open: true, ranges: [{ from: '09:00', to: '13:00' }, { from: '12:00', to: '18:00' }] }
    hours.mi = { open: true, ranges: [] }
    hours.do = { open: true, ranges: [{ from: '9', to: '18:00' }] }
    expect(Object.keys(openingHoursProblems(hours)).sort()).toEqual(['di', 'do', 'mi', 'mo'])
  })
})

describe('Herstellung, Links, Bestätigungen', () => {
  it('verlangt 150–2000 Zeichen Beschreibung', () => {
    expect(storySchema.safeParse('kurz').success).toBe(false)
    expect(storySchema.safeParse('x'.repeat(150)).success).toBe(true)
    expect(storySchema.safeParse('x'.repeat(2001)).success).toBe(false)
  })

  it('ergänzt https:// bei der Website und prüft sie', () => {
    expect(websiteSchema.parse('meinladen.de')).toBe('https://meinladen.de')
    expect(websiteSchema.parse('')).toBe('')
    expect(websiteSchema.safeParse('kein link').success).toBe(false)
    expect(websiteSchema.safeParse('javascript:alert(1)').success).toBe(false)
  })

  it('speichert Instagram als reinen Namen', () => {
    expect(instagramSchema.parse('@mein.laden')).toBe('mein.laden')
    expect(instagramSchema.parse('https://www.instagram.com/mein_laden/')).toBe('mein_laden')
    expect(instagramSchema.safeParse('mein laden!').success).toBe(false)
  })

  it('verlangt beide Bestätigungen', () => {
    expect(confirmationsSchema.safeParse({ confirmedOwnProduction: true, acceptedTerms: true }).success).toBe(true)
    expect(confirmationsSchema.safeParse({ confirmedOwnProduction: true, acceptedTerms: false }).success).toBe(false)
  })
})

describe('Dateien', () => {
  const mb = 1024 * 1024
  it('erlaubt HEIC bei Fotos, beim Nachweis nur PDF/JPG/PNG', () => {
    expect(fileProblem('foto', { name: 'a.heic', type: '', size: mb })).toBeNull()
    expect(fileProblem('nachweis', { name: 'a.pdf', type: 'application/pdf', size: mb })).toBeNull()
    expect(fileProblem('nachweis', { name: 'a.docx', type: 'application/msword', size: mb })).not.toBeNull()
  })

  it('lehnt Dateien über 10 MB ab', () => {
    expect(fileProblem('foto', { name: 'a.jpg', type: 'image/jpeg', size: 11 * mb })).not.toBeNull()
  })

  it('erkennt den Typ am Dateinamen', () => {
    expect(guessType('IMG_1.HEIC')).toBe('image/heic')
    expect(guessType('datei')).toBe('')
  })
})
