// PROJ-9: Payouts of a shop (Stripe Connect), for the website and the app.
//
// Called by the signed-in seller: supabase.functions.invoke('payouts', { body: { action } })
//   action "status":  fetches the account from Stripe, stores it (payouts_apply_account)
//                     and answers { payouts: { payout_* } }
//   action "session": creates the Stripe account on first use (Accounts v2, prefilled, see
//                     _shared/stripe-connect.ts) and answers { clientSecret } for the
//                     embedded Stripe forms of this one account
//   action "view":    { clientSecret } for the payouts overview only, nothing to change
//                     (BUG-1, 2026-12-28): also for locked shops, the earned money stays visible
// Checks: user verified with the Auth server; own shop; access active ("view": own shop
// with a Stripe account is enough). Refusals:
// 403 { error: 'kein-zugang' | 'gesperrt' }; Stripe problems: 502 { error: 'stripe' }.
//
// Secret (Supabase → Edge Functions → Secrets): STRIPE_SECRET_KEY (sk_test_… in the test project).

import { createClient } from 'npm:@supabase/supabase-js@2'
import Stripe from 'npm:stripe@23'
import { accountSettings, accountState, newAccountParams, parseAction, SESSION_COMPONENTS, VIEW_ONLY_COMPONENTS, type Prefill } from '../_shared/stripe-connect.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function reply(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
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

interface Context {
  error?: 'kein-zugang' | 'gesperrt'
  shop_id?: string
  stripe_account_id?: string | null
  prefill?: Prefill
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return reply({ error: 'method' }, 405)

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceKey = secretKey()
  const stripeKey = Deno.env.get('STRIPE_SECRET_KEY')
  if (!supabaseUrl || !serviceKey) return reply({ error: 'stripe' }, 500)

  const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })

  // 1. Who is calling?
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')
  const { data: userData, error: userError } = token ? await supabase.auth.getUser(token) : { data: { user: null }, error: null }
  const user = userData?.user
  if (userError || !user) return reply({ error: 'kein-zugang' }, 401)

  let body: unknown = null
  try {
    body = await req.json()
  } catch {
    // handled below
  }
  const action = parseAction(body)
  if (!action) return reply({ error: 'action' }, 400)

  // Look only (locked shops too): own shop with a Stripe account, read-only components.
  if (action === 'view') {
    const { data: own } = await supabase.from('shops').select('id').eq('owner_id', user.id).maybeSingle()
    if (!own) return reply({ error: 'kein-zugang' }, 403)
    const { data: link } = await supabase.from('shop_payouts').select('stripe_account_id').eq('shop_id', own.id).maybeSingle()
    if (!link?.stripe_account_id) return reply({ error: 'kein-konto' }, 404)
    if (!stripeKey) return reply({ error: 'stripe' }, 503)
    try {
      const stripe = new Stripe(stripeKey, { httpClient: Stripe.createFetchHttpClient(), maxNetworkRetries: 1, timeout: 20000 })
      const session = await stripe.accountSessions.create({ account: link.stripe_account_id, components: VIEW_ONLY_COMPONENTS })
      return reply({ clientSecret: session.client_secret })
    } catch (error) {
      console.error('[payouts] view', error instanceof Error ? error.message : String(error))
      return reply({ error: 'stripe' }, 502)
    }
  }

  // 2. Own shop with active access?
  const { data: ctxData, error: ctxError } = await supabase.rpc('payouts_owner_context', { p_user: user.id })
  if (ctxError) {
    console.error('[payouts] context', ctxError.message)
    return reply({ error: 'stripe' }, 500)
  }
  const ctx = ctxData as Context
  if (ctx.error) return reply({ error: ctx.error }, 403)
  const shopId = ctx.shop_id as string
  let accountId = ctx.stripe_account_id ?? null

  if (!stripeKey) {
    console.error('[payouts] STRIPE_SECRET_KEY is not set')
    return reply({ error: 'stripe' }, 503)
  }
  const stripe = new Stripe(stripeKey, { httpClient: Stripe.createFetchHttpClient(), maxNetworkRetries: 1, timeout: 20000 })

  try {
    if (action === 'status') {
      if (!accountId) return reply({ payouts: { payout_has_account: false } })
      const account = await stripe.accounts.retrieve(accountId)
      const { data, error } = await supabase.rpc('payouts_apply_account', {
        p_account: accountId,
        p_state: accountState(account),
        p_at: new Date().toISOString(),
      })
      if (error) throw new Error(error.message)
      return reply({ payouts: data })
    }

    // action === 'session'
    if (!accountId) {
      const prefill = ctx.prefill ?? {}
      const created = await stripe.v2.core.accounts.create(newAccountParams(prefill, shopId))
      // v1 settings on the new account; not fatal (Stripe's defaults apply, the seller can change them).
      const settings = accountSettings(prefill)
      for (const update of [settings.schedule, settings.website]) {
        if (!update) continue
        await stripe.accounts.update(created.id, update).catch((error: unknown) =>
          console.warn('[payouts] setting not accepted by Stripe', error instanceof Error ? error.message : String(error)),
        )
      }
      const { data: linked, error } = await supabase.rpc('payouts_link_account', { p_shop: shopId, p_account: created.id })
      if (error) throw new Error(error.message)
      accountId = linked as string
      if (accountId !== created.id) console.warn('[payouts] second account not used', created.id)
    }
    const session = await stripe.accountSessions.create({ account: accountId, components: SESSION_COMPONENTS })
    return reply({ clientSecret: session.client_secret })
  } catch (error) {
    console.error('[payouts]', action, error instanceof Error ? error.message : String(error))
    return reply({ error: 'stripe' }, 502)
  }
})
