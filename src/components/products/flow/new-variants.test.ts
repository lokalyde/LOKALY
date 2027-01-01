import { afterEach, describe, expect, it, vi } from 'vitest'
import { forgetNewVariants, newVariants, rememberNewVariants } from './new-variants'

const rows = (...ids: string[]) => ids.map((id) => ({ id }))

afterEach(() => {
  sessionStorage.clear()
  vi.restoreAllMocks()
})

describe('new-variants (BUG-5)', () => {
  it('remembers the variants that came with saving and forgets them after the table is saved', () => {
    rememberNewVariants('p1', rows('a', 'b'), rows('a', 'b', 'c', 'd'))
    expect([...newVariants('p1')]).toEqual(['c', 'd'])
    expect(newVariants('p2').size).toBe(0)
    forgetNewVariants('p1')
    expect(newVariants('p1').size).toBe(0)
  })

  it('stores nothing when no variant was added', () => {
    rememberNewVariants('p1', rows('a', 'b'), rows('a'))
    expect(sessionStorage.getItem('lokaly:neue-varianten:p1')).toBeNull()
  })

  it('ignores broken or foreign data in the session', () => {
    sessionStorage.setItem('lokaly:neue-varianten:p1', '{nope')
    expect(newVariants('p1').size).toBe(0)
    sessionStorage.setItem('lokaly:neue-varianten:p1', JSON.stringify(['a', 3, null]))
    expect([...newVariants('p1')]).toEqual(['a'])
    sessionStorage.setItem('lokaly:neue-varianten:p1', JSON.stringify({ a: 1 }))
    expect(newVariants('p1').size).toBe(0)
  })

  it('keeps working without storage (private mode)', () => {
    const blocked = () => { throw new Error('blocked') }
    vi.stubGlobal('sessionStorage', { getItem: blocked, setItem: blocked, removeItem: blocked })
    expect(() => rememberNewVariants('p1', rows(), rows('a'))).not.toThrow()
    expect(newVariants('p1').size).toBe(0)
    expect(() => forgetNewVariants('p1')).not.toThrow()
    vi.unstubAllGlobals()
  })

  it('adding a second value before saving the table replaces the earlier marks (known, BUG-12)', () => {
    rememberNewVariants('p1', rows('a'), rows('a', 'b'))
    rememberNewVariants('p1', rows('a', 'b'), rows('a', 'b', 'c'))
    expect([...newVariants('p1')]).toEqual(['c'])
  })
})
