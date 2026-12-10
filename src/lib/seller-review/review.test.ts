import { describe, expect, it } from 'vitest'
import { changedSince, checklistComplete, isOverdue, parseTab, workdaysBetween, type Submission } from './review'

// 2026-12-04 is a Friday.
const at = (day: string, time = '10:00') => new Date(`${day}T${time}:00+01:00`)

describe('workdaysBetween', () => {
  it('counts Mo–Fr after the start day', () => {
    expect(workdaysBetween(at('2026-12-04'), at('2026-12-04', '18:00'))).toBe(0)
    expect(workdaysBetween(at('2026-12-04'), at('2026-12-05'))).toBe(0) // Saturday
    expect(workdaysBetween(at('2026-12-04'), at('2026-12-07'))).toBe(1) // Monday
    expect(workdaysBetween(at('2026-12-04'), at('2026-12-10'))).toBe(4) // Thursday
  })

  it('uses Berlin days, not UTC', () => {
    // 23:30 Berlin on Monday is still Monday, although UTC says the same day; 00:30 Berlin Tuesday is UTC Monday.
    expect(workdaysBetween(at('2026-12-07', '23:30'), at('2026-12-08', '00:30'))).toBe(1)
  })
})

describe('isOverdue', () => {
  it('is overdue after more than 3 working days in review', () => {
    expect(isOverdue('in_pruefung', at('2026-12-04').toISOString(), at('2026-12-09'))).toBe(false) // 3 days
    expect(isOverdue('in_pruefung', at('2026-12-04').toISOString(), at('2026-12-10'))).toBe(true) // 4 days
  })

  it('only applies to applications in review', () => {
    expect(isOverdue('rueckfrage', at('2026-11-01').toISOString(), at('2026-12-10'))).toBe(false)
    expect(isOverdue('in_pruefung', null, at('2026-12-10'))).toBe(false)
  })
})

describe('changedSince', () => {
  const base: Submission = {
    businessName: 'Töpferei am Hafen',
    ownerFirstName: 'Anna',
    ownerLastName: 'Muster',
    street: 'Hafenstraße',
    houseNumber: '1',
    postalCode: '23730',
    city: 'Neustadt',
    phone: '+4945611234',
    highlights: ['werkstatt', 'kurse'],
    openingHours: null,
    openingHoursNote: '',
    mainCraft: 'keramik',
    extraCrafts: [],
    otherCraft: '',
    story: 'x'.repeat(160),
    website: '',
    instagram: '',
    fileIds: { foto: ['f1'], nachweis: ['n1'] },
  }

  it('finds nothing when only whitespace or order differ', () => {
    expect(changedSince(base, { ...base, businessName: ' Töpferei am Hafen ', highlights: ['kurse', 'werkstatt'] })).toEqual([])
  })

  it('lists the changed areas in display order', () => {
    const latest = { ...base, story: 'y'.repeat(160), city: 'Lübeck', fileIds: { foto: ['f1', 'f2'], nachweis: ['n2'] } }
    expect(changedSince(base, latest)).toEqual(['address', 'story', 'fotos', 'nachweise'])
  })
})

describe('small helpers', () => {
  it('needs all four checklist points', () => {
    expect(checklistComplete({ nachweis: true, herstellung: true, laden: true })).toBe(false)
    expect(checklistComplete({ nachweis: true, herstellung: true, laden: true, sortiment: true })).toBe(true)
  })

  it('falls back to "Zu prüfen" for unknown tabs', () => {
    expect(parseTab('abgelehnt')).toBe('abgelehnt')
    expect(parseTab('<script>')).toBe('zu-pruefen')
    expect(parseTab(undefined)).toBe('zu-pruefen')
  })
})
