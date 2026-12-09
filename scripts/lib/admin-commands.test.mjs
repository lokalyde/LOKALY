import { describe, expect, it } from 'vitest'
import { currentRoles, nextRoles, parseArgs, projectRef, UsageError } from './admin-commands.mjs'

describe('parseArgs', () => {
  it('defaults the role to admin and normalises the e-mail', () => {
    expect(parseArgs(['grant', '  Anna@Example.DE '])).toEqual({ command: 'grant', email: 'anna@example.de', role: 'admin' })
  })
  it('accepts merchant', () => {
    expect(parseArgs(['revoke', 'a@b.de', 'merchant'])).toEqual({ command: 'revoke', email: 'a@b.de', role: 'merchant' })
  })
  it('reset-2fa and show take only an e-mail', () => {
    expect(parseArgs(['reset-2fa', 'a@b.de'])).toEqual({ command: 'reset-2fa', email: 'a@b.de' })
    expect(() => parseArgs(['show', 'a@b.de', 'admin'])).toThrow(UsageError)
  })
  it('rejects unknown commands, roles and bad e-mails', () => {
    expect(() => parseArgs([])).toThrow(UsageError)
    expect(() => parseArgs(['delete', 'a@b.de'])).toThrow(UsageError)
    expect(() => parseArgs(['grant', 'a@b.de', 'superuser'])).toThrow(UsageError)
    expect(() => parseArgs(['grant', 'keine-mail'])).toThrow(UsageError)
    expect(() => parseArgs(['grant'])).toThrow(UsageError)
  })
})

describe('roles', () => {
  it('reads only known roles from an array', () => {
    expect(currentRoles({ roles: ['admin', 'x', 'merchant'] })).toEqual(['admin', 'merchant'])
    expect(currentRoles({ roles: 'admin' })).toEqual([])
    expect(currentRoles(undefined)).toEqual([])
  })
  it('grant adds once, revoke removes; null means no change', () => {
    expect(nextRoles({}, 'grant', 'admin')).toEqual(['admin'])
    expect(nextRoles({ roles: ['merchant'] }, 'grant', 'admin')).toEqual(['merchant', 'admin'])
    expect(nextRoles({ roles: ['admin'] }, 'grant', 'admin')).toBeNull()
    expect(nextRoles({ roles: ['admin', 'merchant'] }, 'revoke', 'admin')).toEqual(['merchant'])
    expect(nextRoles({ roles: [] }, 'revoke', 'admin')).toBeNull()
  })
})

describe('projectRef', () => {
  it('extracts the project reference', () => {
    expect(projectRef('https://abcdef.supabase.co')).toBe('abcdef')
    expect(projectRef('kaputt')).toBeNull()
  })
})

describe('app-version', () => {
  it('without arguments shows the current values', () => {
    expect(parseArgs(['app-version'])).toEqual({ command: 'app-version' })
  })
  it('sets a minimum version, optionally with a store link', () => {
    expect(parseArgs(['app-version', 'ios', '1.2.0'])).toEqual({ command: 'app-version', platform: 'ios', version: '1.2.0' })
    expect(parseArgs(['app-version', 'android', '0.0.0', 'https://play.google.com/store/apps/details?id=de.lokaly.app'])).toEqual({
      command: 'app-version',
      platform: 'android',
      version: '0.0.0',
      storeUrl: 'https://play.google.com/store/apps/details?id=de.lokaly.app',
    })
  })
  it('rejects bad platforms, versions and links', () => {
    expect(() => parseArgs(['app-version', 'windows', '1.0.0'])).toThrow(UsageError)
    expect(() => parseArgs(['app-version', 'ios'])).toThrow(UsageError)
    expect(() => parseArgs(['app-version', 'ios', '1.2'])).toThrow(UsageError)
    expect(() => parseArgs(['app-version', 'ios', '1.2.0', 'http://x.de'])).toThrow(UsageError)
    expect(() => parseArgs(['app-version', 'ios', '1.2.0', 'https://x.de', 'mehr'])).toThrow(UsageError)
  })
})
