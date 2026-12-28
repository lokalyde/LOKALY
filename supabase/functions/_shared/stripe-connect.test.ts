import { describe, expect, it } from 'vitest'
import { accountSettings, accountState, newAccountParams, parseAction, SESSION_COMPONENTS, VIEW_ONLY_COMPONENTS } from './stripe-connect'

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

describe('newAccountParams (Accounts v2)', () => {
  it('creates a recipient without Stripe dashboard; LOKALY pays fees and carries losses', () => {
    const p = newAccountParams({ email: 'kim@example.com', name: 'Töpferei Holm', website: 'https://toepferei.example' }, 'shop-1')
    expect(p).toEqual({
      display_name: 'Töpferei Holm',
      contact_email: 'kim@example.com',
      identity: { country: 'DE' },
      dashboard: 'none',
      defaults: { responsibilities: { fees_collector: 'application', losses_collector: 'application' } },
      configuration: { recipient: { capabilities: { stripe_balance: { stripe_transfers: { requested: true } } } } },
      metadata: { shop_id: 'shop-1', source: 'lokaly' },
    })
  })

  it('leaves out empty values', () => {
    const p = newAccountParams({ email: '', name: '' }, 's')
    expect(p.contact_email).toBeUndefined()
    expect(p.display_name).toBeUndefined()
  })
})

describe('accountSettings', () => {
  it('daily payouts and a safe website only', () => {
    expect(accountSettings({ website: 'https://toepferei.example' })).toEqual({
      schedule: { settings: { payouts: { schedule: { interval: 'daily' } } } },
      website: { business_profile: { url: 'https://toepferei.example' } },
    })
    expect(accountSettings({ website: 'javascript:alert(1)' }).website).toBeNull()
    expect(accountSettings({}).website).toBeNull()
  })
})

describe('session and body', () => {
  it('never offers instant or manual payouts', () => {
    expect(SESSION_COMPONENTS.payouts.features.instant_payouts).toBe(false)
    expect(SESSION_COMPONENTS.payouts.features.standard_payouts).toBe(false)
    expect(SESSION_COMPONENTS.payouts.features.edit_payout_schedule).toBe(true)
  })
  it('accepts only the three actions', () => {
    expect(parseAction({ action: 'status' })).toBe('status')
    expect(parseAction({ action: 'session' })).toBe('session')
    expect(parseAction({ action: 'view' })).toBe('view')
    expect(parseAction({ action: 'drop' })).toBeNull()
    expect(parseAction(null)).toBeNull()
  })
  it('view only: just the payouts overview, nothing to change (locked shops)', () => {
    expect(Object.keys(VIEW_ONLY_COMPONENTS)).toEqual(['payouts'])
    expect(VIEW_ONLY_COMPONENTS.payouts.features).toEqual({ instant_payouts: false, standard_payouts: false, edit_payout_schedule: false, external_account_collection: false })
  })
})
