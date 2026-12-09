import { describe, expect, it } from 'vitest'
import { hasPassword, isAdmin, parseBody, retentionRows, signedInRecently } from './rules'

describe('parseBody', () => {
  it('accepts an empty body or a password', () => {
    expect(parseBody({})).toEqual({})
    expect(parseBody({ password: null })).toEqual({})
    expect(parseBody({ password: '' })).toEqual({})
    expect(parseBody({ password: 'geheim123' })).toEqual({ password: 'geheim123' })
  })
  it('rejects anything else', () => {
    expect(parseBody(null)).toBeNull()
    expect(parseBody('x')).toBeNull()
    expect(parseBody([])).toBeNull()
    expect(parseBody({ password: 123 })).toBeNull()
    expect(parseBody({ password: 'x'.repeat(201) })).toBeNull()
  })
})

describe('account checks', () => {
  it('admin only with a roles array that contains admin', () => {
    expect(isAdmin({ id: '1', app_metadata: { roles: ['merchant', 'admin'] } })).toBe(true)
    expect(isAdmin({ id: '1', app_metadata: { roles: 'admin' } })).toBe(false)
    expect(isAdmin({ id: '1', app_metadata: {} })).toBe(false)
  })
  it('password accounts have an e-mail identity', () => {
    expect(hasPassword({ id: '1', identities: [{ provider: 'google' }, { provider: 'email' }] })).toBe(true)
    expect(hasPassword({ id: '1', identities: [{ provider: 'apple' }] })).toBe(false)
    expect(hasPassword({ id: '1' })).toBe(false)
  })
  it('recent sign-in means within 10 minutes', () => {
    const now = Date.parse('2026-12-09T12:00:00Z')
    expect(signedInRecently({ id: '1', last_sign_in_at: '2026-12-09T11:51:00Z' }, now)).toBe(true)
    expect(signedInRecently({ id: '1', last_sign_in_at: '2026-12-09T11:49:00Z' }, now)).toBe(false)
    expect(signedInRecently({ id: '1', last_sign_in_at: null }, now)).toBe(false)
    expect(signedInRecently({ id: '1', last_sign_in_at: 'kaputt' }, now)).toBe(false)
  })
})

describe('retentionRows', () => {
  it('schedules every file of the account, skips folders', () => {
    const rows = retentionRows('u1', [{ id: 'a', name: 'schein.pdf' }, { id: null, name: 'ordner' }], '2026-12-09T12:00:00Z')
    expect(rows).toEqual([
      { owner_id: 'u1', storage_path: 'u1/schein.pdf', reason: 'account_closed', delete_after: '2026-12-09T12:00:00Z' },
    ])
  })
})
