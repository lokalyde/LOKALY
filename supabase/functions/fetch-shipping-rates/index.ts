// PROJ-8: Daily refresh of the DHL price list.
//
// Called once a day by pg_cron (migration 20261217100000_shipping_and_pickup.sql).
// 1. Reads the product catalog of "DHL Parcel DE Private Shipping".
// 2. Picks the seven tiers and the age check price (rules.ts).
// 3. Hands them to public.shipping_rates_apply, which writes only changes (with history).
// If DHL cannot be read, the stored list stays and shipping_rates_failed notes the error
// (the admin start page warns after 2 days without a successful refresh).
//
// Secrets (Supabase → Edge Functions → Secrets): DHL_API_KEY; optional DHL_API_ENV
// = "production" for the live catalog (default: sandbox).
// Protected like the cleanup jobs: header x-cleanup-token, checked via
// public.verify_cleanup_token; the platform's JWT check is off (verify_jwt = false).

import { createClient } from 'npm:@supabase/supabase-js@2'
import { DHL_BASE, parseCatalog } from './rules.ts'

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

function getSecretKey(): string | undefined {
  const keys = Deno.env.get('SUPABASE_SECRET_KEYS')
  if (keys) {
    try {
      const parsed = JSON.parse(keys) as Record<string, string>
      if (parsed.default) return parsed.default
    } catch {
      // fall through to legacy key
    }
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? undefined
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  const givenToken = req.headers.get('x-cleanup-token') ?? ''
  if (givenToken.length < 32) return json({ error: 'Unauthorized' }, 401)

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const secretKey = getSecretKey()
  if (!supabaseUrl || !secretKey) return json({ error: 'Function is not configured' }, 500)

  const supabase = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  const { data: tokenOk, error: tokenError } = await supabase.rpc('verify_cleanup_token', { token: givenToken })
  if (tokenError) return json({ error: 'Could not verify token' }, 500)
  if (tokenOk !== true) return json({ error: 'Unauthorized' }, 401)

  const fail = async (message: string, status = 502) => {
    await supabase.rpc('shipping_rates_failed', { p_message: message })
    return json({ error: message }, status)
  }

  const apiKey = Deno.env.get('DHL_API_KEY')
  if (!apiKey) return fail('DHL_API_KEY is not set', 500)
  const base = Deno.env.get('DHL_API_ENV') === 'production' ? DHL_BASE.production : DHL_BASE.sandbox

  let catalog: unknown
  try {
    const res = await fetch(`${base}/catalog/current/products`, {
      headers: { 'dhl-api-key': apiKey, accept: 'application/json' },
      signal: AbortSignal.timeout(20000),
    })
    if (!res.ok) return fail(`DHL answered ${res.status}`)
    catalog = await res.json()
  } catch (error) {
    return fail(`DHL not reachable: ${error instanceof Error ? error.message : String(error)}`)
  }

  const parsed = parseCatalog(catalog)
  if (!parsed.ok) return fail(`DHL catalog: ${parsed.error}`)

  const { data, error } = await supabase.rpc('shipping_rates_apply', { p_rates: parsed.rows })
  if (error) return fail(`Could not save prices: ${error.message}`, 500)
  return json({ ok: true, ...(data as Record<string, unknown>), rates: parsed.rows.length })
})
