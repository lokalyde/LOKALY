import { describe, expect, it } from 'vitest'
import { authErrorMessage, GENERIC_ERROR, NETWORK_ERROR } from './errors'

describe('authErrorMessage', () => {
  it('does not say which of e-mail or password is wrong', () => {
    expect(authErrorMessage({ code: 'invalid_credentials' })).toBe('E-Mail oder Passwort ist falsch.')
  })
  it('explains unconfirmed e-mail and rate limits in German', () => {
    expect(authErrorMessage({ code: 'email_not_confirmed' })).toMatch(/bestätige/)
    expect(authErrorMessage({ status: 429 })).toMatch(/Zu viele Versuche/)
  })
  it('never shows raw English server messages', () => {
    expect(authErrorMessage({ code: 'something_new', message: 'Internal error xyz' })).toBe(GENERIC_ERROR)
    expect(authErrorMessage(null)).toBe(GENERIC_ERROR)
  })

  it('reports a missing connection in plain words', () => {
    expect(authErrorMessage({ name: 'AuthRetryableFetchError', status: 0, message: 'Network request failed' })).toBe(NETWORK_ERROR)
  })
})
