import { describe, expect, it, vi } from 'vitest'
import { berlinDayStart, objectHref, parseAuditFilters } from './audit'

vi.mock('@/lib/supabase/server', () => ({ createClient: vi.fn() }))

describe('parseAuditFilters', () => {
  it('reads all filters from the address', () => {
    expect(parseAuditFilters({ admin: '0b5a3c1e-1f2a-4b3c-8d4e-5f6a7b8c9d0e', bereich: 'anmeldung', von: '2027-01-01', bis: '2027-01-31', seite: '3' })).toEqual({
      admin: '0b5a3c1e-1f2a-4b3c-8d4e-5f6a7b8c9d0e',
      area: 'anmeldung',
      from: '2027-01-01',
      to: '2027-01-31',
      page: 3,
    })
  })
  it('uses defaults when nothing is set', () => {
    expect(parseAuditFilters({})).toEqual({ admin: null, area: null, from: null, to: null, page: 1 })
  })
  it('ignores invalid dates and pages', () => {
    const f = parseAuditFilters({ von: '01.01.2027', bis: '2027-13-45', seite: '-2' })
    expect(f.from).toBeNull()
    expect(f.to).toBeNull()
    expect(f.page).toBe(1)
    expect(parseAuditFilters({ seite: 'abc' }).page).toBe(1)
  })
  it('takes the first value of repeated parameters and trims', () => {
    expect(parseAuditFilters({ admin: [' 0b5a3c1e-1f2a-4b3c-8d4e-5f6a7b8c9d0e ', 'y'] }).admin).toBe('0b5a3c1e-1f2a-4b3c-8d4e-5f6a7b8c9d0e')
    expect(parseAuditFilters({ admin: '   ' }).admin).toBeNull()
  })
})

describe('parseAuditFilters: invalid admin or section', () => {
  it('drops values that are not an account id or a section name', () => {
    const f = parseAuditFilters({ admin: 'keine-id', bereich: "';drop" })
    expect(f.admin).toBeNull()
    expect(f.area).toBeNull()
    expect(parseAuditFilters({ admin: '0B5A3C1E-1F2A-4B3C-8D4E-5F6A7B8C9D0E' }).admin).toBe('0b5a3c1e-1f2a-4b3c-8d4e-5f6a7b8c9d0e')
  })
})

describe('berlinDayStart', () => {
  it('starts a winter day at 23:00 UTC the day before', () => {
    expect(berlinDayStart('2026-12-09')).toBe('2026-12-08T23:00:00.000Z')
  })
  it('starts a summer day at 22:00 UTC the day before', () => {
    expect(berlinDayStart('2027-07-01')).toBe('2027-06-30T22:00:00.000Z')
  })
  it('handles the day the clocks change and the "next day" shift', () => {
    expect(berlinDayStart('2027-03-28')).toBe('2027-03-27T23:00:00.000Z')
    expect(berlinDayStart('2027-03-28', 1)).toBe('2027-03-28T22:00:00.000Z')
    expect(berlinDayStart('2026-12-31', 1)).toBe('2026-12-31T23:00:00.000Z')
  })
})

describe('objectHref', () => {
  it('has no link without a known object type', () => {
    expect(objectHref(null, '1')).toBeNull()
    expect(objectHref('unbekannt', '1')).toBeNull()
  })
  it('ignores built-in object names', () => {
    expect(objectHref('constructor', 'x')).toBeNull()
    expect(objectHref('__proto__', 'x')).toBeNull()
  })
})
