// PROJ-9: Messages from Stripe about connected accounts (webhook).
//
// Stripe → this function (verify_jwt = false; the Stripe signature is checked instead).
//   account.updated, capability.updated, account.external_account.*: the account state is
//     stored (payouts_apply_account); the database sends the mails on changes
//     (Stripe needs something, payments stopped, payouts paused, bank account changed)
//   payout.failed: mail "Auszahlung fehlgeschlagen"
// Every event id counts once (private.stripe_events); late, older states are ignored.
// Answer 200 when handled or not needed, 400 for a wrong signature, 500 to make Stripe retry.
//
// Secrets: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET (whsec_… of the endpoint in Stripe).

import { createClient } from 'npm:@supabase/supabase-js@2'
import Stripe from 'npm:stripe@23'
import { ACCOUNT_EVENTS, accountState, PAYOUT_FAILED } from '../_shared/stripe-connect.ts'

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

function secretKey(): string | undefined {
  const keys = Deno.env.get('SUPABASE_SECRET_KEYS')
  if (keys) {
    try {
      const parsed = JSON.parse(keys) as Record<string, string>
      if (parsed.default) return parsed.default
    } catch {
      // fall through to the legacy key
    }
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? undefined
}

const cryptoProvider = Stripe.createSubtleCryptoProvider()

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  const stripeKey = Deno.env.get('STRIPE_SECRET_KEY')
  const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceKey = secretKey()
  if (!stripeKey || !webhookSecret || !supabaseUrl || !serviceKey) {
    console.error('[stripe-webhook] secrets missing')
    return json({ error: 'Function is not configured' }, 500)
  }

  const stripe = new Stripe(stripeKey, { httpClient: Stripe.createFetchHttpClient(), maxNetworkRetries: 1, timeout: 20000 })
  const signature = req.headers.get('stripe-signature') ?? ''
  const payload = await req.text()

  let event: Stripe.Event
  try {
    event = await stripe.webhooks.constructEventAsync(payload, signature, webhookSecret, undefined, cryptoProvider)
  } catch {
    return json({ error: 'Invalid signature' }, 400)
  }

  const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
  const accountId = event.account ?? (event.type === 'account.updated' ? (event.data.object as { id?: string }).id : undefined)
  if (!accountId) return json({ ignored: 'no account' })

  try {
    if ((ACCOUNT_EVENTS as readonly string[]).includes(event.type)) {
      // account.updated carries the whole account; for the other kinds it is fetched fresh.
      const account =
        event.type === 'account.updated' ? (event.data.object as Stripe.Account) : await stripe.accounts.retrieve(accountId)
      const at = event.type === 'account.updated' ? new Date(event.created * 1000) : new Date()
      const { error } = await supabase.rpc('payouts_apply_account', {
        p_account: accountId,
        p_state: accountState(account),
        p_at: at.toISOString(),
        p_event_id: event.id,
        p_event_type: event.type,
      })
      if (error) throw new Error(error.message)
      return json({ received: true })
    }
    if (event.type === PAYOUT_FAILED) {
      const payout = event.data.object as Stripe.Payout
      const { error } = await supabase.rpc('payouts_payout_failed', {
        p_account: accountId,
        p_amount_cents: payout.amount,
        p_event_id: event.id,
      })
      if (error) throw new Error(error.message)
      return json({ received: true })
    }
    return json({ ignored: event.type })
  } catch (error) {
    console.error('[stripe-webhook]', event.type, error instanceof Error ? error.message : String(error))
    return json({ error: 'Could not handle the event' }, 500)
  }
})
