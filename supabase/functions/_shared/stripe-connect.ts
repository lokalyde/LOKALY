// PROJ-9: Pure Stripe Connect rules shared by the Edge Functions "payouts" and
// "stripe-webhook" (tested with Vitest: stripe-connect.test.ts).

/** Account state as stored by public.payouts_apply_account (no bank or ID data). */
export interface AccountState {
  /** "Stripe accepts payments": the account can receive money from LOKALY (transfers active). */
  charges_enabled: boolean
  payouts_enabled: boolean
  details_submitted: boolean
  requirements: string[]
  deadline: string | null
  disabled_reason: string | null
  bank_last4: string | null
}

interface StripeAccountLike {
  id?: string
  details_submitted?: boolean | null
  payouts_enabled?: boolean | null
  capabilities?: { transfers?: string | null } | null
  requirements?: {
    currently_due?: string[] | null
    past_due?: string[] | null
    current_deadline?: number | null
    disabled_reason?: string | null
  } | null
  external_accounts?: { data?: { last4?: string | null; default_for_currency?: boolean | null }[] | null } | null
}

export function accountState(account: StripeAccountLike): AccountState {
  const req = account.requirements ?? {}
  const due = [...new Set([...(req.past_due ?? []), ...(req.currently_due ?? [])])].sort()
  const banks = account.external_accounts?.data ?? []
  const bank = banks.find((b) => b.default_for_currency) ?? banks[0]
  return {
    charges_enabled: account.capabilities?.transfers === 'active',
    payouts_enabled: Boolean(account.payouts_enabled),
    details_submitted: Boolean(account.details_submitted),
    requirements: due,
    deadline: req.current_deadline ? new Date(req.current_deadline * 1000).toISOString() : null,
    disabled_reason: req.disabled_reason ?? null,
    bank_last4: bank?.last4 ?? null,
  }
}

export interface Prefill {
  email?: string | null
  name?: string | null
  website?: string | null
}

/**
 * New connected account (Tech Design PROJ-9): Germany, euro, LOKALY pays Stripe's fees and
 * carries losses, Stripe collects the details, no Stripe dashboard. Only "transfers" (the
 * account receives money from LOKALY). Payouts daily by default. Prefilled where Stripe
 * allows it without knowing the legal form: e-mail, shop name, website.
 */
export function newAccountParams(prefill: Prefill, shopId: string) {
  const website = prefill.website && /^https:\/\/[^\s]+\.[^\s]+$/.test(prefill.website) ? prefill.website : undefined
  return {
    country: 'DE',
    default_currency: 'eur',
    email: prefill.email || undefined,
    controller: {
      fees: { payer: 'application' as const },
      losses: { payments: 'application' as const },
      requirement_collection: 'stripe' as const,
      stripe_dashboard: { type: 'none' as const },
    },
    capabilities: { transfers: { requested: true } },
    business_profile: {
      name: prefill.name || undefined,
      url: website,
    },
    settings: { payouts: { schedule: { interval: 'daily' as const } } },
    metadata: { shop_id: shopId, source: 'lokaly' },
  }
}

/** The embedded forms one account session may show (web and app). */
export const SESSION_COMPONENTS = {
  account_onboarding: { enabled: true, features: { external_account_collection: true } },
  payouts: {
    enabled: true,
    features: { instant_payouts: false, standard_payouts: false, edit_payout_schedule: true, external_account_collection: true },
  },
  account_management: { enabled: true, features: { external_account_collection: true } },
  notification_banner: { enabled: true, features: { external_account_collection: true } },
} as const

/** Stripe messages the webhook handles (endpoint for connected accounts). */
export const ACCOUNT_EVENTS = ['account.updated', 'capability.updated', 'account.external_account.created', 'account.external_account.updated'] as const
export const PAYOUT_FAILED = 'payout.failed'

export type BodyAction = 'status' | 'session'

export function parseAction(body: unknown): BodyAction | null {
  const action = (body as { action?: unknown } | null)?.action
  return action === 'status' || action === 'session' ? action : null
}
