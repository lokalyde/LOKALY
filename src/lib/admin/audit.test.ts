import { describe, expect, it } from 'vitest'
import { parseAuditFilters } from './audit'

describe('parseAuditFilters', () => {
  it('reads all filters from the address', () => {
    expect(parseAuditFilters({ admin: 'abc', bereich: 'anmeldung', von: '2027-01-01', bis: '2027-01-31', seite: '3' })).toEqual({
      admin: 'abc',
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
    expect(parseAuditFilters({ admin: [' x ', 'y'] }).admin).toBe('x')
    expect(parseAuditFilters({ admin: '   ' }).admin).toBeNull()
  })
})
