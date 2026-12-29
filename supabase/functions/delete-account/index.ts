// PROJ-3: "Konto löschen" for the app (the website has the same rules in
// src/lib/auth/actions.ts → deleteAccount; it can switch to this function later).
//
// Called by the signed-in app: supabase.functions.invoke('delete-account', { body: { password } })
// 1. Who is calling? The user is checked with the Auth server (getUser), not just the token.
// 2. Admins cannot delete themselves.
// 3. Confirmation: password for e-mail accounts; Apple/Google-only accounts must
//    have signed in within the last 10 minutes.
// 4. Trade documents are scheduled for deletion right away (daily cleanup job, PROJ-1).
// 5. The account is deleted; the profile disappears with it (cascade).
// 6. Shop pictures and product photos in shop-media are removed (PROJ-7, PROJ-10; the shop went with the account).
//
// Answer: 200 { ok: true } or 4xx/5xx { ok: false, error: "<German message>" }.

import { createClient } from 'npm:@supabase/supabase-js@2'
import {
  ADMIN_ERROR,
  GENERIC_ERROR,
  hasPassword,
  isAdmin,
  NOT_RECENT,
  OPEN_ORDERS,
  parseBody,
  PASSWORD_MISSING,
  PASSWORD_WRONG,
  retentionRows,
  SIGN_IN_AGAIN,
  signedInRecently,
  TOO_MANY_TRIES,
} from './rules.ts'

const BUCKET = 'trade-documents'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function reply(body: { ok: true } | { ok: false; error: string }, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
}

function keyFromEnv(newName: string, legacyName: string): string | undefined {
  const keys = Deno.env.get(newName)
  if (keys) {
    try {
      const parsed = JSON.parse(keys) as Record<string, string>
      if (parsed.default) return parsed.default
    } catch {
      // fall through to the legacy key
    }
  }
  return Deno.env.get(legacyName) ?? undefined
}

/** Placeholder until orders exist (PROJ-16): open orders block the deletion. */
async function hasOpenOrders(_userId: string): Promise<boolean> {
  return false
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return reply({ ok: false, error: GENERIC_ERROR }, 405)

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const secretKey = keyFromEnv('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY')
  const publishableKey = keyFromEnv('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY')
  if (!supabaseUrl || !secretKey || !publishableKey) return reply({ ok: false, error: GENERIC_ERROR }, 500)

  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
  if (!token) return reply({ ok: false, error: SIGN_IN_AGAIN }, 401)

  const body = parseBody(await req.json().catch(() => null))
  if (!body) return reply({ ok: false, error: GENERIC_ERROR }, 400)

  const noSession = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
  const admin = createClient(supabaseUrl, secretKey, noSession)

  // 1. Who is calling (checked by the Auth server, so a deleted or blocked account cannot continue)
  const { data: userData, error: userError } = await admin.auth.getUser(token)
  const user = userData?.user
  if (userError || !user) return reply({ ok: false, error: SIGN_IN_AGAIN }, 401)

  // 2. Admins
  if (isAdmin(user)) return reply({ ok: false, error: ADMIN_ERROR }, 403)

  // 3. Confirmation
  if (hasPassword(user)) {
    if (!body.password || !user.email) return reply({ ok: false, error: PASSWORD_MISSING }, 400)
    const verifier = createClient(supabaseUrl, publishableKey, noSession)
    const { error: wrongPassword } = await verifier.auth.signInWithPassword({ email: user.email, password: body.password })
    if (wrongPassword) {
      if (wrongPassword.code === 'invalid_credentials') return reply({ ok: false, error: PASSWORD_WRONG }, 400)
      if (wrongPassword.status === 429) return reply({ ok: false, error: TOO_MANY_TRIES }, 429)
      return reply({ ok: false, error: GENERIC_ERROR }, 500)
    }
    await verifier.auth.signOut({ scope: 'local' }).catch(() => undefined)
  } else if (!signedInRecently(user, Date.now())) {
    return reply({ ok: false, error: NOT_RECENT }, 400)
  }

  if (await hasOpenOrders(user.id)) return reply({ ok: false, error: OPEN_ORDERS }, 400)

  // 4. Trade documents: schedule for deletion right away
  const { data: files, error: listError } = await admin.storage.from(BUCKET).list(user.id, { limit: 1000 })
  if (listError) return reply({ ok: false, error: GENERIC_ERROR }, 500)
  const rows = retentionRows(user.id, files ?? [], new Date().toISOString())
  if (rows.length) {
    const { error } = await admin.from('trade_document_retention').upsert(rows, { onConflict: 'storage_path' })
    if (error) return reply({ ok: false, error: GENERIC_ERROR }, 500)
  }

  // 5. Delete the account
  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id)
  if (deleteError) return reply({ ok: false, error: GENERIC_ERROR }, 500)

  // 6. Shop pictures (PROJ-7) and product photos (PROJ-10, subfolder "produkte"): shop,
  //    products and picture entries went with the account. Remove the files now; the daily
  //    cleanup catches anything left.
  for (const folder of [user.id, `${user.id}/produkte`]) {
    const { data: media } = await admin.storage.from('shop-media').list(folder, { limit: 1000 })
    const mediaPaths = (media ?? []).filter((f) => f.id).map((f) => `${folder}/${f.name}`)
    if (mediaPaths.length) await admin.storage.from('shop-media').remove(mediaPaths)
  }
  return reply({ ok: true })
})
