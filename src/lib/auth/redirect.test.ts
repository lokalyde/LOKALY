import { describe, expect, it } from 'vitest'
import { safeNext, withNext } from './redirect'

describe('safeNext', () => {
  it('keeps paths on this site', () => {
    expect(safeNext('/konto/einstellungen')).toBe('/konto/einstellungen')
    expect(safeNext('/suche?ort=luebeck')).toBe('/suche?ort=luebeck')
  })

  it.each([
    ['https://evil.example'],
    ['//evil.example'],
    ['/\\evil.example'],
    ['javascript:alert(1)'],
    ['konto'],
    ['/konto\n/evil'],
  ])('rejects %s', (value) => {
    expect(safeNext(value)).toBe('/')
  })

  it('uses the fallback when empty', () => {
    expect(safeNext(null, '/x')).toBe('/x')
    expect(safeNext('', '/x')).toBe('/x')
  })
})

describe('withNext', () => {
  it('appends a safe target', () => {
    expect(withNext('/anmelden', '/konto/einstellungen')).toBe('/anmelden?weiter=%2Fkonto%2Feinstellungen')
  })
  it('drops unsafe or trivial targets', () => {
    expect(withNext('/anmelden', '//evil.example')).toBe('/anmelden')
    expect(withNext('/anmelden', '/')).toBe('/anmelden')
    expect(withNext('/anmelden', undefined)).toBe('/anmelden')
  })
})
