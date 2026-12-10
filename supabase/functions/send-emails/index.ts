// PROJ-5: Sends waiting mails from public.email_outbox via Brevo.
//
// Called every minute by pg_cron (only when mails are waiting), see migration
// 20261210120000_seller_applications.sql. Protected like cleanup-trade-documents:
// header x-cleanup-token, checked with public.verify_cleanup_token (verify_jwt = false).
//
// Secret BREVO_API_KEY (Supabase → Edge Functions → Secrets):
//   * set     → mails are sent from noreply@lokaly.de
//   * missing → test project: mails are marked "nicht_versendet_test" (visible in the outbox)
//               live project: mails keep waiting and are retried later

import { createClient } from 'npm:@supabase/supabase-js@2'
import { renderMail, type TemplateName } from './templates.ts'

const MAX_ATTEMPTS = 5

type OutboxRow = {
  id: string
  recipient: string
  template: TemplateName
  payload: Record<string, unknown>
  attempts: number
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

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  const givenToken = req.headers.get('x-cleanup-token') ?? ''
  if (givenToken.length < 32) return json({ error: 'Unauthorized' }, 401)

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const secretKey = getSecretKey()
  if (!supabaseUrl || !secretKey) return json({ error: 'Function is not configured' }, 500)
  const supabase = createClient(supabaseUrl, secretKey, { auth: { persistSession: false, autoRefreshToken: false } })

  const { data: tokenOk, error: tokenError } = await supabase.rpc('verify_cleanup_token', { token: givenToken })
  if (tokenError) return json({ error: 'Could not verify token' }, 500)
  if (tokenOk !== true) return json({ error: 'Unauthorized' }, 401)

  const { data: env } = await supabase.rpc('email_environment')
  const environment = env === 'test' ? 'test' : 'live'
  const apiKey = Deno.env.get('BREVO_API_KEY')

  // Live without key: leave everything waiting, nothing is claimed.
  if (!apiKey && environment === 'live') return json({ sent: 0, waiting: true, reason: 'BREVO_API_KEY missing' })

  const { data: claimed, error: claimError } = await supabase.rpc('claim_outbox_emails', { p_limit: 20 })
  if (claimError) return json({ error: 'Could not read outbox', details: claimError.message }, 500)
  const rows = (claimed ?? []) as OutboxRow[]

  let sent = 0
  let failed = 0
  for (const row of rows) {
    let update: Record<string, unknown>
    try {
      const mail = renderMail(row.template, row.payload ?? {}, environment)
      if (!apiKey) {
        update = { status: 'nicht_versendet_test', last_error: null }
      } else {
        const res = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: { 'api-key': apiKey, 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify({
            sender: { name: 'LOKALY', email: 'noreply@lokaly.de' },
            to: [{ email: row.recipient }],
            subject: environment === 'test' ? `[Test] ${mail.subject}` : mail.subject,
            htmlContent: mail.html,
          }),
        })
        if (res.ok) {
          const body = (await res.json().catch(() => ({}))) as { messageId?: string }
          update = { status: 'versendet', sent_at: new Date().toISOString(), provider_message_id: body.messageId ?? null, last_error: null }
          sent++
        } else {
          const text = (await res.text().catch(() => '')).slice(0, 500)
          // Wrong address or rejected request: retrying does not help.
          const permanent = res.status === 400 || row.attempts >= MAX_ATTEMPTS
          update = { status: permanent ? 'fehlgeschlagen' : 'wartet', last_error: `Brevo ${res.status}: ${text}` }
          failed++
        }
      }
    } catch (error) {
      update = {
        status: row.attempts >= MAX_ATTEMPTS ? 'fehlgeschlagen' : 'wartet',
        last_error: String(error instanceof Error ? error.message : error).slice(0, 500),
      }
      failed++
    }
    await supabase.from('email_outbox').update(update).eq('id', row.id)
  }

  return json({ claimed: rows.length, sent, failed })
})
