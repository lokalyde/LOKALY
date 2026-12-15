// PROJ-1: Daily cleanup of trade documents (DSGVO retention)
//
// Called once a day by pg_cron (see migration 20261208050539_cleanup_schedule.sql).
// 1. Reads entries in trade_document_retention whose delete_after has passed.
// 2. Deletes the files via the Storage API (SQL deletion would orphan files).
// 3. Writes one row per file to trade_document_deletion_log.
// 4. Removes the processed schedule entries.
// 5. PROJ-7: removes files in shop-media that no shop picture uses and that are older
//    than a day (aborted uploads, replaced pictures whose deletion failed, deleted accounts).
//
// Protected by a token (header x-cleanup-token) that only the database knows
// (Vault secret "cleanup_cron_token"); checked via public.verify_cleanup_token.
// The platform's JWT check is disabled for this function (verify_jwt = false).

import { createClient } from 'npm:@supabase/supabase-js@2'

const BUCKET = 'trade-documents'
const BATCH_SIZE = 500 // Storage API removes at most 1000 objects per call

type RetentionRow = {
  id: string
  owner_id: string
  storage_path: string
  reason: 'account_closed' | 'rejected'
  delete_after: string
}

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

/** Unused shop-media files (PROJ-7). Returns how many were removed, or an error text. */
async function sweepShopMedia(supabase: ReturnType<typeof createClient>): Promise<number | string> {
  const { data, error } = await supabase.rpc('shop_media_orphans', { p_limit: BATCH_SIZE })
  if (error) return `could not list: ${error.message}`
  const paths = (data ?? []) as string[]
  if (paths.length === 0) return 0
  const { data: removed, error: removeError } = await supabase.storage.from('shop-media').remove(paths)
  if (removeError) return `could not remove: ${removeError.message}`
  return (removed ?? []).length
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

  const shopMedia = await sweepShopMedia(supabase)

  const { data: due, error: readError } = await supabase
    .from('trade_document_retention')
    .select('id, owner_id, storage_path, reason, delete_after')
    .lte('delete_after', new Date().toISOString())
    .order('delete_after', { ascending: true })
    .limit(BATCH_SIZE)

  if (readError) return json({ error: 'Could not read retention schedule', details: readError.message }, 500)
  const rows = (due ?? []) as RetentionRow[]
  if (rows.length === 0) return json({ deleted: 0, missing: 0, shop_media_removed: shopMedia })

  const paths = rows.map((r) => r.storage_path)
  const { data: removed, error: removeError } = await supabase.storage.from(BUCKET).remove(paths)
  if (removeError) return json({ error: 'Could not delete files', details: removeError.message }, 500)

  // Files that did not exist any more (already removed) are logged as missing.
  const removedNames = new Set((removed ?? []).map((o) => o.name))

  const logRows = rows.map((r) => ({
    owner_id: r.owner_id,
    storage_path: r.storage_path,
    reason: r.reason,
    scheduled_for: r.delete_after,
    file_was_missing: !removedNames.has(r.storage_path),
  }))

  const { error: logError } = await supabase.from('trade_document_deletion_log').insert(logRows)
  if (logError) {
    // Files are deleted but not logged: keep schedule entries so the next run logs them (as missing).
    return json({ error: 'Files deleted but log could not be written', details: logError.message }, 500)
  }

  const { error: unscheduleError } = await supabase
    .from('trade_document_retention')
    .delete()
    .in('id', rows.map((r) => r.id))
  if (unscheduleError) {
    return json({ error: 'Logged, but schedule entries could not be removed', details: unscheduleError.message }, 500)
  }

  const missing = logRows.filter((r) => r.file_was_missing).length
  return json({ deleted: rows.length - missing, missing, shop_media_removed: shopMedia })
})
