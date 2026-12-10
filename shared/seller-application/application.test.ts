import { describe, expect, it } from 'vitest'
import {
  emptyApplication,
  isStepDone,
  missingSteps,
  nextStep,
  phaseProgress,
  previousStep,
  resumeStep,
  type SellerApplication,
} from './application'

const file = (kind: 'foto' | 'nachweis', id: string) => ({ id, kind, name: `${id}.jpg`, size: 1, type: 'image/jpeg', previewUrl: null })

function complete(): SellerApplication {
  return {
    ...emptyApplication('a1', '2026-12-10T10:00:00Z'),
    businessName: 'Töpferei Meer',
    ownerFirstName: 'Kim',
    ownerLastName: 'Sommer',
    street: 'Markt',
    houseNumber: '1',
    postalCode: '23701',
    city: 'Eutin',
    phone: '+49451123456',
    mainCraft: 'keramik',
    story: 'x'.repeat(200),
    confirmedOwnProduction: true,
    acceptedTerms: true,
    files: [file('foto', 'f1'), file('nachweis', 'n1')],
  }
}

describe('Schritte des Antrags', () => {
  it('kennt Reihenfolge vor und zurück', () => {
    expect(nextStep('start')?.slug).toBe('phase-1')
    expect(previousStep('name')?.slug).toBe('phase-1')
    expect(nextStep('ueberblick')).toBeNull()
  })

  it('startet einen leeren Antrag auf der Startseite', () => {
    expect(resumeStep(emptyApplication('a', 'now'))).toBe('start')
  })

  it('setzt beim ersten offenen Schritt fort', () => {
    const a = { ...emptyApplication('a', 'now'), businessName: 'Laden' }
    expect(resumeStep(a)).toBe('inhaber')
  })

  it('zählt optionale Schritte erst nach dem Besuch als erledigt', () => {
    const a = complete()
    expect(isStepDone(a, 'highlights')).toBe(false)
    expect(resumeStep(a)).toBe('highlights')
    const visited = { ...a, visitedSteps: ['highlights', 'oeffnungszeiten', 'links'] }
    expect(resumeStep(visited)).toBe('ueberblick')
  })

  it('verlangt zum Absenden alle Pflichtangaben, aber keine optionalen', () => {
    expect(missingSteps(complete())).toEqual([])
    const noProof = { ...complete(), files: [file('foto', 'f1')] }
    expect(missingSteps(noProof).map((s) => s.slug)).toEqual(['nachweis'])
    const tooManyPhotos = { ...complete(), files: [...complete().files, file('foto', 'f2'), file('foto', 'f3'), file('foto', 'f4')] }
    expect(missingSteps(tooManyPhotos).map((s) => s.slug)).toEqual(['fotos'])
  })

  it('füllt den Fortschritt einer Phase schrittweise', () => {
    expect(phaseProgress(1, 'phase-1')).toBe(0)
    expect(phaseProgress(1, 'adresse')).toBeGreaterThan(0)
    expect(phaseProgress(1, 'adresse')).toBeLessThan(1)
  })
})
