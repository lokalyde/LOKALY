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
 * New connected account (Tech Design PROJ-9), created with Accounts v2 (Stripe refuses v1
 * account creation for new Connect platforms since API 2026-12-16; tested 2026-12-20):
 * Germany, no Stripe dashboard (Stripe collects the details in the embedded forms), LOKALY
 * pays Stripe's fees and carries the losses (Stripe allows only "application" for a
 * recipient-only account). Configuration "recipient" with stripe_transfers only: the account receives
 * money from LOKALY. Prefilled: e-mail and shop name.
 * Everything else keeps using v1 endpoints, which accept v2 account ids.
 */
export function newAccountParams(prefill: Prefill, shopId: string) {
  return {
    display_name: prefill.name || undefined,
    contact_email: prefill.email || undefined,
    identity: { country: 'DE' },
    dashboard: 'none' as const,
    defaults: { responsibilities: { fees_collector: 'application' as const, losses_collector: 'application' as const } },
    configuration: { recipient: { capabilities: { stripe_balance: { stripe_transfers: { requested: true } } } } },
    metadata: { shop_id: shopId, source: 'lokaly' },
  }
}

/**
 * Settings set with v1 right after creation: daily payouts by default and the website, if
 * Stripe accepts it (Stripe refuses e.g. example domains; the seller can enter it later).
 */
export function accountSettings(prefill: Prefill) {
  const website = prefill.website && /^https:\/\/[^\s]+\.[^\s]+$/.test(prefill.website) ? prefill.website : undefined
  return {
    schedule: { settings: { payouts: { schedule: { interval: 'daily' as const } } } },
    website: website ? { business_profile: { url: website } } : null,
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

/**
 * Locked shop (PROJ-9 BUG-1, 2026-12-28): balance and payouts only to look at. No payout
 * schedule, no bank account changes, no set-up; Stripe keeps paying out the earned money.
 */
export const VIEW_ONLY_COMPONENTS = {
  payouts: {
    enabled: true,
    features: { instant_payouts: false, standard_payouts: false, edit_payout_schedule: false, external_account_collection: false },
  },
} as const

/** "view": read-only session (for locked shops too); "status"/"session" need active access. */
export type BodyAction = 'status' | 'session' | 'view'

export function parseAction(body: unknown): BodyAction | null {
  const action = (body as { action?: unknown } | null)?.action
  return action === 'status' || action === 'session' || action === 'view' ? action : null
}
