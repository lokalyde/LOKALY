import { describe, expect, it } from 'vitest'
import { addressLine, distanceM, listLine, pinInside, SIGHTS, SURROUNDINGS, textLine } from './location'
import { sectionSchemas } from './schemas'

const EUTIN = { latitude: 54.1378, longitude: 10.6181 }

describe('distanceM / pinInside', () => {
  it('is 0 for the same point', () => {
    expect(distanceM(EUTIN, EUTIN)).toBe(0)
  })
  it('measures about 111 m for 0.001° latitude', () => {
    expect(distanceM(EUTIN, { ...EUTIN, latitude: EUTIN.latitude + 0.001 })).toBeGreaterThan(105)
    expect(distanceM(EUTIN, { ...EUTIN, latitude: EUTIN.latitude + 0.001 })).toBeLessThan(115)
  })
  it('keeps the pin inside 150 m only', () => {
    expect(pinInside({ ...EUTIN, latitude: EUTIN.latitude + 0.001 }, EUTIN)).toBe(true)
    expect(pinInside({ ...EUTIN, latitude: EUTIN.latitude + 0.002 }, EUTIN)).toBe(false)
  })
})

describe('row lines', () => {
  it('names the chosen entries in list order', () => {
    expect(listLine(['see', 'ostseestrand'], SIGHTS)).toBe('Ostseestrand, See')
  })
  it('invites to add something when empty', () => {
    expect(listLine([], SURROUNDINGS)).toBe('Füge Angaben hinzu')
    expect(textLine('   ')).toBe('Füge Angaben hinzu')
  })
  it('puts text on one line', () => {
    expect(textLine(' Eingang\n im Hof ')).toBe('Eingang im Hof')
  })
  it('writes the address as one line', () => {
    expect(addressLine({ street: 'Markt', houseNumber: '7', postalCode: '23701', city: 'Eutin' })).toBe('Markt 7, 23701 Eutin')
  })
})

describe('section schemas for "Ort"', () => {
  it('accepts a pin within the circle', () => {
    const r = sectionSchemas.standort.safeParse({ latitude: EUTIN.latitude + 0.001, longitude: EUTIN.longitude, anchorLatitude: EUTIN.latitude, anchorLongitude: EUTIN.longitude })
    expect(r.success).toBe(true)
  })
  it('refuses a pin outside the circle', () => {
    const r = sectionSchemas.standort.safeParse({ latitude: EUTIN.latitude + 0.01, longitude: EUTIN.longitude, anchorLatitude: EUTIN.latitude, anchorLongitude: EUTIN.longitude })
    expect(r.success).toBe(false)
  })
  it('keeps known slugs once and sorted', () => {
    const r = sectionSchemas.ausflugsziele.parse({ sights: ['see', 'hafen', 'see'] })
    expect(r.sights).toEqual(['hafen', 'see'])
  })
  it('refuses unknown slugs', () => {
    expect(sectionSchemas.umgebung.safeParse({ surroundings: ['mond'] }).success).toBe(false)
  })
  it('limits the texts to 500 characters', () => {
    expect(sectionSchemas.nachbarschaft.safeParse({ neighbourhood: 'a'.repeat(501) }).success).toBe(false)
    expect(sectionSchemas.anfahrt.safeParse({ directions: 'a'.repeat(500) }).success).toBe(true)
  })
})
