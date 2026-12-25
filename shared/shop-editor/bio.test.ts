import { describe, expect, it } from 'vitest'
import { BIO_MAX, bioProblem, cleanBio } from './bio'

describe('short biography', () => {
  it('trims, removes trailing spaces and keeps at most one empty line', () => {
    expect(cleanBio('  Hallo   \r\n\r\n\r\n\nich bin Kim.  ')).toBe('Hallo\n\nich bin Kim.')
  })

  it('accepts an empty text, because the bio is optional', () => {
    expect(bioProblem('   ')).toBeNull()
  })

  it(`accepts exactly ${BIO_MAX} characters and refuses one more`, () => {
    expect(bioProblem('a'.repeat(BIO_MAX))).toBeNull()
    expect(bioProblem('a'.repeat(BIO_MAX + 1))).toBe(`Bitte höchstens ${BIO_MAX} Zeichen (jetzt ${BIO_MAX + 1}).`)
  })

  it('counts the cleaned text, so extra spaces at the end do not count', () => {
    expect(bioProblem('a'.repeat(BIO_MAX) + '   \n\n')).toBeNull()
  })
})
