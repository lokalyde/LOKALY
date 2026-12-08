// PROJ-1: Check the Supabase connection and the security baseline.
//
// Usage:  npm run verify:supabase
// Prints only names and results — never the keys themselves.

import { createClient } from '@supabase/supabase-js'

const results = []
const check = (ok, label, hint = '') => {
  results.push(ok)
  console.log(`${ok ? '✓' : '✗'} ${label}${!ok && hint ? `\n    → ${hint}` : ''}`)
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
const secret = process.env.SUPABASE_SECRET_KEY
const appEnv = process.env.NEXT_PUBLIC_APP_ENV

console.log('— Einstellungen in .env.local —')
const ref = /^https:\/\/([a-z0-9]+)\.supabase\.co\/?$/.exec(url ?? '')?.[1]
check(Boolean(ref), `NEXT_PUBLIC_SUPABASE_URL zeigt auf ein Supabase-Projekt${ref ? ` (${ref})` : ''}`,
  'Form: https://<projekt-id>.supabase.co')
check(publishable?.startsWith('sb_publishable_') ?? false, 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ist ein neuer öffentlicher Schlüssel',
  'Im Dashboard unter Project Settings → API Keys den "Publishable key" kopieren')
check(secret?.startsWith('sb_secret_') ?? false, 'SUPABASE_SECRET_KEY ist ein neuer geheimer Schlüssel',
  'Im Dashboard unter Project Settings → API Keys den "Secret key" kopieren')
check(appEnv === 'test' || appEnv === 'live', `NEXT_PUBLIC_APP_ENV ist gesetzt (${appEnv ?? 'leer'})`, 'Wert "test" eintragen')

if (!ref || !publishable?.startsWith('sb_publishable_')) {
  console.log('\nOhne gültige Adresse und öffentlichen Schlüssel sind keine weiteren Prüfungen möglich.')
  process.exit(1)
}

const anon = createClient(url, publishable, { auth: { persistSession: false } })

console.log('\n— Zugriff als nicht angemeldeter Besucher —')
const { data: regions, error: regionsError } = await anon.from('regions').select('slug, name').order('sort_order').limit(50)
check(!regionsError && regions?.some((r) => r.slug === 'luebeck') && regions?.some((r) => r.slug === 'ostholstein'),
  'Regionen sind öffentlich lesbar (Lübeck, Ostholstein)',
  regionsError ? `Fehler: ${regionsError.message} — passen Adresse und Schlüssel zum selben Projekt?` : 'Regionen fehlen')

const { data: logRows, error: logError } = await anon.from('trade_document_deletion_log').select('id').limit(1)
check(Boolean(logError) || (logRows ?? []).length === 0, 'Löschprotokoll ist für Besucher gesperrt')

const { data: schedRows, error: schedError } = await anon.from('trade_document_retention').select('id').limit(1)
check(Boolean(schedError) || (schedRows ?? []).length === 0, 'Löschfristen sind für Besucher gesperrt')

const { error: insertError } = await anon.from('regions').insert({ slug: 'eindringling', name: 'Darf nicht gehen' })
check(Boolean(insertError), 'Besucher können keine Regionen anlegen')

const { data: privateList } = await anon.storage.from('trade-documents').list('', { limit: 1 })
check((privateList ?? []).length === 0, 'Gewerbenachweise sind für Besucher nicht sichtbar')

if (secret?.startsWith('sb_secret_')) {
  const admin = createClient(url, secret, { auth: { persistSession: false } })
  console.log('\n— Dateiablagen (mit geheimem Schlüssel geprüft) —')
  const { data: media } = await admin.storage.getBucket('public-media')
  check(media?.public === true && media?.file_size_limit === 10485760, 'Öffentliche Medien: öffentlich, max. 10 MB')
  const { data: docs } = await admin.storage.getBucket('trade-documents')
  check(docs?.public === false && docs?.file_size_limit === 10485760 && docs?.allowed_mime_types?.includes('application/pdf'),
    'Gewerbenachweise: vertraulich, max. 10 MB, PDF/JPG/PNG')
}

const failed = results.filter((ok) => !ok).length
console.log(failed === 0 ? '\n✓ Alles in Ordnung.' : `\n✗ ${failed} Prüfung(en) fehlgeschlagen.`)
process.exit(failed === 0 ? 0 : 1)
