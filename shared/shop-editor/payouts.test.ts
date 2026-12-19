import { describe, expect, it } from 'vitest'
import {
  EMPTY_PAYOUTS,
  fetchPayoutSession,
  fetchPayoutStatus,
  payoutsFromRow,
  payoutStatus,
  payoutStatusText,
  requirementLabels,
  type FunctionsClient,
  type PayoutAccount,
} from './payouts'

const ready: PayoutAccount = { ...EMPTY_PAYOUTS, hasAccount: true, detailsSubmitted: true, chargesEnabled: true, payoutsEnabled: true }
const p = (patch: Partial<PayoutAccount>) => ({ ...ready, ...patch })

describe('payoutStatus', () => {
  it('is "fehlt" without an account or before the details were sent', () => {
    expect(payoutStatus(EMPTY_PAYOUTS)).toBe('fehlt')
    expect(payoutStatus({ ...EMPTY_PAYOUTS, hasAccount: true, requirements: ['external_account'] })).toBe('fehlt')
  })
  it('is "in_pruefung" after sending while Stripe checks', () => {
    expect(payoutStatus(p({ chargesEnabled: false, payoutsEnabled: false }))).toBe('in_pruefung')
    expect(payoutStatus(p({ chargesEnabled: false, disabledReason: 'requirements.pending_verification' }))).toBe('in_pruefung')
  })
  it('is "eingerichtet" when payments and payouts run', () => {
    expect(payoutStatus(ready)).toBe('eingerichtet')
  })
  it('is "braucht_etwas" when Stripe asks for more but still accepts payments', () => {
    expect(payoutStatus(p({ requirements: ['individual.verification.document'] }))).toBe('braucht_etwas')
  })
  it('is "auszahlungen_pausiert" when only payouts are paused', () => {
    expect(payoutStatus(p({ payoutsEnabled: false }))).toBe('auszahlungen_pausiert')
  })
  it('is "gestoppt" when Stripe stopped payments because something is missing', () => {
    expect(payoutStatus(p({ chargesEnabled: false, disabledReason: 'requirements.past_due', requirements: ['company.tax_id'] }))).toBe('gestoppt')
    expect(payoutStatus(p({ chargesEnabled: false, disabledReason: 'platform_paused' }))).toBe('gestoppt')
  })
  it('is "abgelehnt" when Stripe rejected the account, whatever else is set', () => {
    expect(payoutStatus(p({ chargesEnabled: false, disabledReason: 'rejected.fraud' }))).toBe('abgelehnt')
    expect(payoutStatus({ ...EMPTY_PAYOUTS, hasAccount: true, disabledReason: 'rejected.other' })).toBe('abgelehnt')
  })
})

describe('payoutStatusText', () => {
  it('tells a published shop without payouts that it cannot sell yet', () => {
    expect(payoutStatusText('fehlt', true)).toContain('noch nicht bestellbar')
    expect(payoutStatusText('fehlt', false)).toContain('veröffentlichen')
  })
})

describe('requirementLabels', () => {
  it('turns Stripe codes into plain words, each once', () => {
    expect(
      requirementLabels([
        'external_account',
        'individual.verification.document',
        'representative.verification.document',
        'company.tax_id',
        'company.address.city',
        'company.address.line1',
        'tos_acceptance.date',
        'something.new',
      ]),
    ).toEqual(['Bankkonto (IBAN)', 'Ausweis oder Reisepass', 'Steuernummer', 'Firmenangaben', 'Zustimmung zu den Bedingungen von Stripe', 'Weitere Angaben'])
  })
  it('names company documents and further persons', () => {
    expect(requirementLabels(['company.verification.document', 'owners.first_name', 'business_profile.url'])).toEqual([
      'Nachweis zum Unternehmen',
      'Angaben zu weiteren Personen im Unternehmen',
      'Angaben zu deinem Geschäft',
    ])
  })
})

describe('payoutsFromRow', () => {
  it('treats missing columns as not set up', () => {
    expect(payoutsFromRow(undefined)).toEqual(EMPTY_PAYOUTS)
    expect(payoutsFromRow({})).toEqual(EMPTY_PAYOUTS)
  })
  it('maps the columns', () => {
    expect(
      payoutsFromRow({
        payout_has_account: true,
        payout_charges_enabled: true,
        payout_payouts_enabled: false,
        payout_details_submitted: true,
        payout_requirements: ['external_account'],
        payout_deadline: '2027-02-01T00:00:00Z',
        payout_disabled_reason: null,
        payout_held_cents: 1250,
        payout_updated_at: '2027-01-01T10:00:00Z',
      }),
    ).toEqual({
      hasAccount: true,
      chargesEnabled: true,
      payoutsEnabled: false,
      detailsSubmitted: true,
      requirements: ['external_account'],
      deadline: '2027-02-01T00:00:00Z',
      disabledReason: null,
      heldCents: 1250,
      updatedAt: '2027-01-01T10:00:00Z',
    })
  })
})

const client = (answer: { data: unknown; error: unknown } | Error): FunctionsClient => ({
  functions: {
    invoke: async () => {
      if (answer instanceof Error) throw answer
      return answer
    },
  },
})

describe('talking to the payouts function', () => {
  it('returns the fresh status', async () => {
    const result = await fetchPayoutStatus(client({ data: { payouts: { payout_has_account: true } }, error: null }))
    expect(result).toEqual({ ok: true, value: { ...EMPTY_PAYOUTS, hasAccount: true } })
  })
  it('returns the session key', async () => {
    expect(await fetchPayoutSession(client({ data: { clientSecret: 'accs_secret_x' }, error: null }))).toEqual({ ok: true, value: 'accs_secret_x' })
    expect(await fetchPayoutSession(client({ data: {}, error: null }))).toEqual({ ok: false, error: 'stripe' })
  })
  it('passes on refused access from the error body', async () => {
    const error = { context: { json: async () => ({ error: 'gesperrt' }) } }
    expect(await fetchPayoutSession(client({ data: null, error }))).toEqual({ ok: false, error: 'gesperrt' })
  })
  it('reports Stripe as unreachable on any other failure', async () => {
    expect(await fetchPayoutStatus(client(new Error('network')))).toEqual({ ok: false, error: 'stripe' })
    expect(await fetchPayoutStatus(client({ data: null, error: { message: 'boom' } }))).toEqual({ ok: false, error: 'stripe' })
  })
})
