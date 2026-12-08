import { isOutdated, parseVersion } from './app-version'

describe('isOutdated', () => {
  it('detects older versions', () => {
    expect(isOutdated('1.0.0', '1.0.1')).toBe(true)
    expect(isOutdated('1.9.9', '2.0')).toBe(true)
    expect(isOutdated('1.2', '1.10.0')).toBe(true)
  })
  it('accepts equal or newer versions', () => {
    expect(isOutdated('1.0.0', '1.0.0')).toBe(false)
    expect(isOutdated('2.0.0', '1.9.9')).toBe(false)
    expect(isOutdated('1.10.0', '1.9')).toBe(false)
  })
  it('never blocks on unknown values', () => {
    expect(isOutdated('1.0.0', null)).toBe(false)
    expect(isOutdated('1.0.0', 'bald')).toBe(false)
    expect(isOutdated(undefined, '1.0.0')).toBe(false)
    expect(parseVersion('1.2.3.4')).toBeNull()
  })
})
