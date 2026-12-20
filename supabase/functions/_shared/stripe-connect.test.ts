import { describe, expect, it } from 'vitest'
import { accountState, newAccountParams, parseAction, SESSION_COMPONENTS } from './stripe-connect'

describe('accountState', () => {
  it('maps a fresh account (nothing sent yet)', () => {
    expect(
      accountState({
        details_submitted: false,
        payouts_enabled: false,
        capabilities: { transfers: 'inactive' },
        requirements: { currently_due: ['external_account', 'business_type'], past_due: [], disabled_reason: 'requirements.past_due' },
      }),
    ).toEqual({
      charges_enabled: false,
      payouts_enabled: false,
      details_submitted: false,
      requirements: ['business_type', 'external_account'],
      deadline: null,
      disabled_reason: 'requirements.past_due',
      bank_last4: null,
    })
  })

  it('counts transfers as "accepts payments" and takes the default bank account', () => {
    const state = accountState({
      details_submitted: true,
      payouts_enabled: true,
      capabilities: { transfers: 'active' },
      requirements: { currently_due: ['individual.verification.document'], past_due: ['individual.verification.document'], current_deadline: 1798761600 },
      external_accounts: { data: [{ last4: '1111', default_for_currency: false }, { last4: '3000', default_for_currency: true }] },
    })
    expect(state.charges_enabled).toBe(true)
    expect(state.requirements).toEqual(['individual.verification.document'])
    expect(state.deadline).toBe('2027-01-01T00:00:00.000Z')
    expect(state.bank_last4).toBe('3000')
  })

  it('treats missing parts as off', () => {
    expect(accountState({})).toMatchObject({ charges_enabled: false, payouts_enabled: false, requirements: [], bank_last4: null })
  })
})

describe('newAccountParams', () => {
  it('sets the controller of the tech design and prefills what Stripe allows', () => {
    const p = newAccountParams({ email: 'kim@example.com', name: 'Töpferei Holm', website: 'https://toepferei.example' }, 'shop-1')
    expect(p.controller).toEqual({
      fees: { payer: 'application' },
      losses: { payments: 'application' },
      requirement_collection: 'stripe',
      stripe_dashboard: { type: 'none' },
    })
    expect(p.capabilities).toEqual({ transfers: { requested: true } })
    expect(p.country).toBe('DE')
    expect(p.settings.payouts.schedule.interval).toBe('daily')
    expect(p.business_profile).toEqual({ name: 'Töpferei Holm', url: 'https://toepferei.example' })
    expect(p.metadata.shop_id).toBe('shop-1')
  })

  it('leaves out empty or unsafe values', () => {
    const p = newAccountParams({ email: '', name: '', website: 'javascript:alert(1)' }, 's')
    expect(p.email).toBeUndefined()
    expect(p.business_profile).toEqual({ name: undefined, url: undefined })
  })
})

describe('session and body', () => {
  it('never offers instant or manual payouts', () => {
    expect(SESSION_COMPONENTS.payouts.features.instant_payouts).toBe(false)
    expect(SESSION_COMPONENTS.payouts.features.standard_payouts).toBe(false)
    expect(SESSION_COMPONENTS.payouts.features.edit_payout_schedule).toBe(true)
  })
  it('accepts only the two actions', () => {
    expect(parseAction({ action: 'status' })).toBe('status')
    expect(parseAction({ action: 'session' })).toBe('session')
    expect(parseAction({ action: 'drop' })).toBeNull()
    expect(parseAction(null)).toBeNull()
  })
})
