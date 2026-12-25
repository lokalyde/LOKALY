import { describe, expect, it } from 'vitest'
import { FEATURED_INTERESTS, interestBySlug, interestChips, INTERESTS, INTERESTS_MAX, searchInterests, toggleInterest } from './interests'

describe('interests', () => {
  it('has unique slugs and every featured interest exists', () => {
    const slugs = INTERESTS.map((i) => i.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of FEATURED_INTERESTS) expect(interestBySlug(slug)).toBeDefined()
  })

  it('shows chosen interests first, then the featured ones without doubles', () => {
    const chips = interestChips(['wein', 'kochen'])
    expect(chips.slice(0, 2).map((c) => c.slug)).toEqual(['wein', 'kochen'])
    expect(chips.filter((c) => c.slug === 'kochen')).toHaveLength(1)
    expect(chips).toHaveLength(FEATURED_INTERESTS.length + 1)
  })

  it('ignores unknown slugs', () => {
    expect(interestChips(['gibt-es-nicht']).some((c) => c.slug === 'gibt-es-nicht')).toBe(false)
  })

  it('searches case-insensitively and finds umlauts written as ae/oe/ue', () => {
    expect(searchInterests('').length).toBe(INTERESTS.length)
    expect(searchInterests('GÄRT').map((i) => i.slug)).toEqual(['gaertnern'])
    expect(searchInterests('gaert').map((i) => i.slug)).toEqual(['gaertnern'])
    expect(searchInterests('zzz')).toEqual([])
  })

  it('adds, removes and refuses more than the maximum', () => {
    expect(toggleInterest([], 'wein')).toEqual({ chosen: ['wein'], full: false })
    expect(toggleInterest(['wein'], 'wein')).toEqual({ chosen: [], full: false })
    const full = INTERESTS.slice(0, INTERESTS_MAX).map((i) => i.slug)
    const extra = INTERESTS[INTERESTS_MAX].slug
    expect(toggleInterest(full, extra)).toEqual({ chosen: full, full: true })
  })
})
