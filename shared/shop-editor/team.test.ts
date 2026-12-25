import { describe, expect, it } from 'vitest'
import { cleanMember, emptyMember, permissionsLabel, TEAM_PERMISSIONS, TEAM_STEPS, teamStepProblem, teamSummary, type TeamMember } from './team'

const member = (over: Partial<TeamMember> = {}): TeamMember => ({ id: 'a', ...emptyMember(true), firstName: 'Jan', email: 'jan@example.com', ...over })

describe('cleanMember', () => {
  it('needs a first name', () => {
    expect(cleanMember({ ...emptyMember(false), firstName: '  ' }, [])).toEqual({ field: 'firstName', problem: 'Bitte gib einen Vornamen ein.' })
  })

  it('tidies a profile without access and drops e-mail and rights', () => {
    const result = cleanMember({ ...emptyMember(false), firstName: '  Heidi   Marie ', email: 'x@y.de', permissions: ['kasse'], jobTitle: ' Verkäuferin ' }, [])
    expect(result).toEqual({ member: expect.objectContaining({ firstName: 'Heidi Marie', email: '', permissions: [], jobTitle: 'Verkäuferin' }) })
  })

  it('checks e-mail, doubles and rights when the person gets access', () => {
    expect(cleanMember({ ...emptyMember(true), firstName: 'Jan', email: 'kein-mail' }, [])).toMatchObject({ field: 'email' })
    expect(cleanMember({ ...emptyMember(true), firstName: 'Jan', email: 'JAN@example.com ' }, [member()])).toMatchObject({
      field: 'email',
      problem: 'Diese Person ist schon in deinem Team.',
    })
    expect(cleanMember({ ...emptyMember(true), firstName: 'Jan', email: 'jan@example.com', permissions: [] }, [])).toMatchObject({ field: 'permissions' })
  })

  it('keeps the rights in the fixed order without doubles', () => {
    const result = cleanMember({ ...emptyMember(true), firstName: 'Jan', email: 'jan@example.com', permissions: ['kasse', 'bestellungen', 'kasse'] }, [])
    expect(result).toMatchObject({ member: { permissions: ['bestellungen', 'kasse'], email: 'jan@example.com' } })
  })
})

describe('summaries', () => {
  it('counts the team', () => {
    expect(teamSummary([])).toBeNull()
    expect(teamSummary([member()])).toBe('1 Mitarbeiter:in')
    expect(teamSummary([member(), member({ id: 'b' })])).toBe('2 Mitarbeiter:innen')
  })

  it('names the rights', () => {
    expect(permissionsLabel(['kasse'])).toBe('1 Recht')
    expect(permissionsLabel(['kasse', 'shop'])).toBe('2 Rechte')
    expect(permissionsLabel(TEAM_PERMISSIONS.map((p) => p.id))).toBe('Alle Rechte')
  })
})

describe('steps', () => {
  it('has six steps', () => {
    expect(TEAM_STEPS).toEqual(['name', 'aufgabe', 'foto', 'ueber', 'zeit', 'zugang'])
  })

  it('checks only what belongs to the step', () => {
    const draft = { ...emptyMember(true), firstName: '', email: 'kaputt' }
    expect(teamStepProblem('name', draft, [])).toMatchObject({ field: 'firstName' })
    expect(teamStepProblem('foto', draft, [])).toBeNull()
    expect(teamStepProblem('zugang', { ...draft, firstName: 'Jan' }, [])).toMatchObject({ field: 'email' })
    expect(teamStepProblem('zugang', { ...draft, firstName: 'Jan', email: 'jan@example.com', permissions: [] }, [])).toMatchObject({ field: 'permissions' })
  })
})
