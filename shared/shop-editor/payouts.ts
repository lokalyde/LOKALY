/**
 * PROJ-9: Payouts of a shop (Stripe Connect), shared by web, app, admin panel and tests.
 * LOKALY only keeps the status Stripe reports (never bank or ID data). The status shown
 * to sellers and admins is derived from it here.
 */

export interface PayoutAccount {
  /** A Stripe account was created (the set-up was started at least once). */
  hasAccount: boolean
  /** Stripe accepts payments for this account: the shop can be published and sell. */
  chargesEnabled: boolean
  /** Stripe pays money out to the bank account. */
  payoutsEnabled: boolean
  /** The seller has sent all requested details to Stripe at least once. */
  detailsSubmitted: boolean
  /** What Stripe needs now (Stripe's requirement codes, e.g. "external_account"). */
  requirements: string[]
  /** Deadline for the requirements (ISO time), if Stripe gave one. */
  deadline: string | null
  /** Stripe's reason when payments are stopped or the account was rejected. */
  disabledReason: string | null
  /** Money of paid orders that waits for "versendet"/"abgeholt" (from PROJ-15 on). */
  heldCents: number
  /** When Stripe last reported a change (ISO time). */
  updatedAt: string | null
}

export const EMPTY_PAYOUTS: PayoutAccount = {
  hasAccount: false,
  chargesEnabled: false,
  payoutsEnabled: false,
  detailsSubmitted: false,
  requirements: [],
  deadline: null,
  disabledReason: null,
  heldCents: 0,
  updatedAt: null,
}

export type PayoutStatus =
  | 'fehlt'
  | 'in_pruefung'
  | 'eingerichtet'
  | 'braucht_etwas'
  | 'auszahlungen_pausiert'
  | 'gestoppt'
  | 'abgelehnt'

export function payoutStatus(p: PayoutAccount): PayoutStatus {
  if (p.disabledReason?.startsWith('rejected')) return 'abgelehnt'
  if (!p.hasAccount || !p.detailsSubmitted) return 'fehlt'
  if (!p.chargesEnabled) {
    // Freshly sent and still being checked, or stopped because something is missing.
    const checking = !p.disabledReason || p.disabledReason === 'requirements.pending_verification' || p.disabledReason === 'under_review'
    return checking && p.requirements.length === 0 ? 'in_pruefung' : 'gestoppt'
  }
  if (p.requirements.length > 0) return 'braucht_etwas'
  if (!p.payoutsEnabled) return 'auszahlungen_pausiert'
  return 'eingerichtet'
}

/** Short status for the overview card, the admin panel and screen readers. */
export const PAYOUT_STATUS_LABELS: Record<PayoutStatus, string> = {
  fehlt: 'Fehlt noch',
  in_pruefung: 'In Prüfung',
  eingerichtet: 'Eingerichtet',
  braucht_etwas: 'Stripe braucht etwas von dir',
  auszahlungen_pausiert: 'Auszahlungen pausiert',
  gestoppt: 'Zahlungen gestoppt',
  abgelehnt: 'Stripe kann dein Konto nicht freischalten',
}

/** The same states in the admin panel (about the seller, not to them). */
export const ADMIN_PAYOUT_LABELS: Record<PayoutStatus, string> = {
  fehlt: 'Fehlt noch',
  in_pruefung: 'In Prüfung bei Stripe',
  eingerichtet: 'Eingerichtet',
  braucht_etwas: 'Stripe braucht etwas',
  auszahlungen_pausiert: 'Auszahlungen pausiert',
  gestoppt: 'Zahlungen gestoppt',
  abgelehnt: 'Von Stripe abgelehnt',
}

/** Products of the shop can be bought (PROJ-12/14/15). */
export const canSell = (p: PayoutAccount) => p.chargesEnabled

/** The set-up was never finished: the overview shows "Fehlt noch". */
export const payoutsMissing = (p: PayoutAccount) => !p.chargesEnabled

// --- Texts ------------------------------------------------------------------------------

export const PAYOUT_NEEDS = [
  { title: 'Ausweis oder Reisepass', text: 'der Inhaberin oder einer vertretungsberechtigten Person' },
  { title: 'Firmenangaben', text: 'Rechtsform, Adresse und, falls vorhanden, Steuernummer oder Handelsregister' },
  { title: 'IBAN', text: 'des Geschäftskontos, auf das dein Geld kommt' },
] as const

export const STRIPE_UNREACHABLE = 'Stripe ist gerade nicht erreichbar, bitte versuch es gleich noch einmal.'
export const PAYOUTS_UNAVAILABLE = 'Auszahlungen können gerade nicht eingerichtet werden. Bitte versuch es später noch einmal.'
export const FIRST_PAYOUT_HINT = 'Die allererste Auszahlung kann bei Stripe ein paar Tage länger dauern.'

/** Explanation under the status in the "Auszahlungen" section. */
export function payoutStatusText(status: PayoutStatus, published: boolean): string {
  switch (status) {
    case 'fehlt':
      return published
        ? 'Dein Laden ist veröffentlicht, aber noch nicht bestellbar. Richte deine Auszahlungen ein, damit Kund:innen bei dir kaufen können.'
        : 'Richte deine Auszahlungen ein, damit du deinen Laden veröffentlichen und Geld aus Bestellungen bekommen kannst.'
    case 'in_pruefung':
      return 'Stripe prüft deine Angaben. Das geht meist schnell, manchmal dauert es ein bis zwei Werktage. Wir sagen dir per E-Mail Bescheid, falls noch etwas fehlt.'
    case 'eingerichtet':
      return 'Alles eingerichtet. Kund:innen können bei dir kaufen, und dein Geld kommt im gewählten Rhythmus auf dein Bankkonto.'
    case 'braucht_etwas':
      return 'Stripe braucht noch etwas von dir. Dein Laden verkauft normal weiter, bitte reich die Angaben aber rechtzeitig nach.'
    case 'auszahlungen_pausiert':
      return 'Stripe hat deine Auszahlungen pausiert, zum Beispiel weil das Bankkonto nicht stimmt. Kund:innen können weiter bestellen, das Geld sammelt sich in deinem Guthaben. Prüf bitte dein Bankkonto.'
    case 'gestoppt':
      return published
        ? 'Stripe nimmt für dein Konto gerade keine Zahlungen an. Dein Laden bleibt sichtbar, deine Produkte sind aber nicht bestellbar, bis du die fehlenden Angaben nachreichst.'
        : 'Stripe nimmt für dein Konto noch keine Zahlungen an. Reich bitte die fehlenden Angaben nach.'
    case 'abgelehnt':
      return 'Stripe kann dein Konto leider nicht freischalten. Dein Laden kann deshalb nicht verkaufen. Schreib uns, dann schauen wir gemeinsam, was zu tun ist.'
  }
}

/**
 * Stripe's requirement codes in plain words. Several codes can lead to the same words,
 * those are shown once. Unknown codes become "Weitere Angaben".
 */
export function requirementLabels(codes: string[]): string[] {
  const labels = codes.map(requirementLabel)
  return [...new Set(labels)]
}

function requirementLabel(code: string): string {
  if (code === 'external_account') return 'Bankkonto (IBAN)'
  if (code.startsWith('tos_acceptance')) return 'Zustimmung zu den Bedingungen von Stripe'
  if (/verification\.(additional_)?document/.test(code)) {
    return code.startsWith('company') ? 'Nachweis zum Unternehmen' : 'Ausweis oder Reisepass'
  }
  if (code === 'company.tax_id' || code.endsWith('.tax_id')) return 'Steuernummer'
  if (code.startsWith('business_profile')) return 'Angaben zu deinem Geschäft'
  if (code.startsWith('representative') || code.startsWith('individual')) return 'Angaben zu deiner Person'
  if (/^(owners|directors|executives|persons_|person_)/.test(code) || code.startsWith('company.owners') || code.startsWith('company.directors')) {
    return 'Angaben zu weiteren Personen im Unternehmen'
  }
  if (code.startsWith('company')) return 'Firmenangaben'
  return 'Weitere Angaben'
}

const deadlineFormat = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Berlin' })
export const formatDeadline = (iso: string) => deadlineFormat.format(new Date(iso))

// --- Database row ------------------------------------------------------------------------

/** Columns of the shop that hold the payout status (missing in older answers: not set up). */
export interface PayoutRow {
  payout_has_account?: boolean
  payout_charges_enabled?: boolean
  payout_payouts_enabled?: boolean
  payout_details_submitted?: boolean
  payout_requirements?: string[] | null
  payout_deadline?: string | null
  payout_disabled_reason?: string | null
  payout_held_cents?: number | null
  payout_updated_at?: string | null
}

export function payoutsFromRow(row: PayoutRow | null | undefined): PayoutAccount {
  if (!row) return EMPTY_PAYOUTS
  const d = EMPTY_PAYOUTS
  return {
    hasAccount: row.payout_has_account ?? d.hasAccount,
    chargesEnabled: row.payout_charges_enabled ?? d.chargesEnabled,
    payoutsEnabled: row.payout_payouts_enabled ?? d.payoutsEnabled,
    detailsSubmitted: row.payout_details_submitted ?? d.detailsSubmitted,
    requirements: row.payout_requirements ?? d.requirements,
    deadline: row.payout_deadline ?? d.deadline,
    disabledReason: row.payout_disabled_reason ?? d.disabledReason,
    heldCents: row.payout_held_cents ?? d.heldCents,
    updatedAt: row.payout_updated_at ?? d.updatedAt,
  }
}

// --- Talking to the server function "payouts" ------------------------------------------------

/**
 * The Supabase function "payouts" (backend) talks to Stripe with the secret key:
 * - "status": fetches the current status from Stripe, stores and returns it
 * - "session": creates the Stripe account on first use (prefilled from the application)
 *   and returns a short-lived key for the embedded Stripe forms of this account
 * It checks: signed in, owner of the shop, approved, access active.
 */
export const PAYOUTS_FUNCTION = 'payouts'

export interface FunctionsClient {
  functions: {
    invoke(name: string, options: { body: Record<string, unknown> }): PromiseLike<{ data: unknown; error: unknown }>
  }
}

export type PayoutsError = 'gesperrt' | 'kein-zugang' | 'kein-konto' | 'stripe'

export type PayoutsAnswer<T> = { ok: true; value: T } | { ok: false; error: PayoutsError }

async function call(client: FunctionsClient, body: Record<string, unknown>): Promise<PayoutsAnswer<Record<string, unknown>>> {
  try {
    const { data, error } = await client.functions.invoke(PAYOUTS_FUNCTION, { body })
    const answer = (data ?? {}) as Record<string, unknown>
    if (error || answer.error) {
      const word = typeof answer.error === 'string' ? answer.error : await errorWord(error)
      return { ok: false, error: word === 'gesperrt' || word === 'kein-zugang' || word === 'kein-konto' ? word : 'stripe' }
    }
    return { ok: true, value: answer }
  } catch {
    return { ok: false, error: 'stripe' }
  }
}

/** The error word in the body of a refused call (supabase-js puts the response in `context`). */
async function errorWord(error: unknown): Promise<string | null> {
  const context = (error as { context?: { json?: () => Promise<unknown> } } | null)?.context
  if (!context?.json) return null
  try {
    const body = (await context.json()) as { error?: unknown }
    return typeof body.error === 'string' ? body.error : null
  } catch {
    return null
  }
}

/** Current status, fresh from Stripe. */
export async function fetchPayoutStatus(client: FunctionsClient): Promise<PayoutsAnswer<PayoutAccount>> {
  const answer = await call(client, { action: 'status' })
  if (!answer.ok) return answer
  return { ok: true, value: payoutsFromRow(answer.value.payouts as PayoutRow) }
}

/** Short-lived key for the embedded Stripe forms (new on every call, Stripe uses it once). */
export async function fetchPayoutSession(client: FunctionsClient): Promise<PayoutsAnswer<string>> {
  const answer = await call(client, { action: 'session' })
  if (!answer.ok) return answer
  const secret = answer.value.clientSecret
  return typeof secret === 'string' && secret ? { ok: true, value: secret } : { ok: false, error: 'stripe' }
}

/** Key for the payouts overview only, nothing to change (also for locked shops, BUG-1). */
export async function fetchPayoutViewSession(client: FunctionsClient): Promise<PayoutsAnswer<string>> {
  const answer = await call(client, { action: 'view' })
  if (!answer.ok) return answer
  const secret = answer.value.clientSecret
  return typeof secret === 'string' && secret ? { ok: true, value: secret } : { ok: false, error: 'stripe' }
}

export function payoutsErrorMessage(error: PayoutsError): string {
  if (error === 'gesperrt') return 'Dein Zugang ist gesperrt. Bei Fragen schreib uns.'
  if (error === 'kein-zugang') return 'Auszahlungen kann nur die Inhaberin oder der Inhaber des Ladens einrichten.'
  return STRIPE_UNREACHABLE
}

// --- Look of the embedded Stripe forms ----------------------------------------------------------

/** LOKALY design for Stripe's forms (design system: Tealy, ink, rounded corners). */
export const STRIPE_APPEARANCE_VARIABLES = {
  colorPrimary: '#00626d',
  colorText: '#222222',
  colorBackground: '#ffffff',
  colorDanger: '#ef4444',
  buttonPrimaryColorBackground: '#00626d',
  buttonPrimaryColorBorder: '#00626d',
  buttonPrimaryColorText: '#ffffff',
  buttonSecondaryColorBackground: '#f2f2f2',
  buttonSecondaryColorBorder: '#f2f2f2',
  buttonSecondaryColorText: '#222222',
  borderRadius: '8px',
  fontSizeBase: '16px',
} as const

export const STRIPE_LOCALE = 'de-DE'
