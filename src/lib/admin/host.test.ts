import { describe, expect, it } from 'vitest'
import { configuredAdminHost, hostName, isAdminHost, isInternalAdminPath, shopUrl } from './host'

describe('hostName', () => {
  it('drops the port and lower-cases', () => {
    expect(hostName('Admin.LOKALY.de:443')).toBe('admin.lokaly.de')
    expect(hostName('admin.localhost:3000')).toBe('admin.localhost')
  })
  it('handles empty values and IPv6', () => {
    expect(hostName(null)).toBe('')
    expect(hostName('')).toBe('')
    expect(hostName('[::1]:3000')).toBe('[::1]')
  })
})

describe('isAdminHost', () => {
  it('matches only the configured admin address', () => {
    expect(isAdminHost('admin.lokaly.de', 'admin.lokaly.de')).toBe(true)
    expect(isAdminHost('admin.localhost:3000', 'admin.localhost')).toBe(true)
    expect(isAdminHost('lokaly.de', 'admin.lokaly.de')).toBe(false)
    expect(isAdminHost('admin.lokaly.de.evil.example', 'admin.lokaly.de')).toBe(false)
    expect(isAdminHost('evil-admin.lokaly.de', 'admin.lokaly.de')).toBe(false)
  })
  it('is switched off without a setting', () => {
    expect(isAdminHost('admin.lokaly.de', null)).toBe(false)
    expect(configuredAdminHost('')).toBeNull()
    expect(configuredAdminHost(undefined)).toBeNull()
    expect(configuredAdminHost('admin.localhost:3000')).toBe('admin.localhost')
  })
})

describe('isInternalAdminPath', () => {
  it('recognises the internal admin path in any spelling', () => {
    expect(isInternalAdminPath('/admin')).toBe(true)
    expect(isInternalAdminPath('/admin/protokoll')).toBe(true)
    expect(isInternalAdminPath('/ADMIN/protokoll')).toBe(true)
  })
  it('leaves other paths alone', () => {
    expect(isInternalAdminPath('/administration')).toBe(false)
    expect(isInternalAdminPath('/konto/admin')).toBe(false)
    expect(isInternalAdminPath('/')).toBe(false)
  })
})

describe('shopUrl', () => {
  it('uses SITE_URL when set', () => {
    expect(shopUrl('https://admin-test.lokaly.de/anmelden', 'https://test.lokaly.de/')).toBe('https://test.lokaly.de')
  })
  it('otherwise drops the leading "admin."', () => {
    expect(shopUrl('https://admin.lokaly.de/anmelden', undefined)).toBe('https://lokaly.de')
    expect(shopUrl('http://admin.localhost:3000/', undefined)).toBe('http://localhost:3000')
  })
  it('ignores a SITE_URL that is not a web address', () => {
    expect(shopUrl('https://admin.lokaly.de/', 'javascript:alert(1)')).toBe('https://lokaly.de')
  })
})
