// PROJ-2/PROJ-3: Admin commands for the founder (roles, two-factor reset, app minimum version).
//
//   npm run admin -- grant <email> [admin|merchant]
//   npm run admin -- revoke <email> [admin|merchant]
//   npm run admin -- reset-2fa <email>
//   npm run admin -- show <email>
//   npm run admin -- app-version [ios|android <1.2.0> [store-link]]
//
// Uses the secret key from the env file; shows which project it acts on and
// asks for confirmation before changing anything.
// Note: a removed role disappears from the person's sign-in when it is next
// refreshed (at the latest after 1 hour). Ending their sessions immediately is
// not offered by the Supabase admin API.

import { createInterface } from 'node:readline/promises'
import { createClient } from '@supabase/supabase-js'
import { currentRoles, nextRoles, parseArgs, projectRef, UsageError, USAGE } from './lib/admin-commands.mjs'

async function findUserByEmail(admin, email) {
  for (let page = 1; ; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 })
    if (error) throw error
    const hit = data.users.find((u) => u.email?.toLowerCase() === email)
    if (hit) return hit
    if (data.users.length < 1000) return null
  }
}

async function confirm(question) {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  const answer = await rl.question(`${question} Tippe "ja" zum Bestätigen: `)
  rl.close()
  return answer.trim().toLowerCase() === 'ja'
}

async function main() {
  let args
  try {
    args = parseArgs(process.argv.slice(2))
  } catch (error) {
    if (error instanceof UsageError) {
      console.error(`✗ ${error.message}\n\n${USAGE}`)
      process.exit(1)
    }
    throw error
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const secretKey = process.env.SUPABASE_SECRET_KEY
  const appEnv = process.env.NEXT_PUBLIC_APP_ENV
  if (!url || !secretKey?.startsWith('sb_secret_')) {
    console.error('✗ NEXT_PUBLIC_SUPABASE_URL oder SUPABASE_SECRET_KEY fehlt in der Env-Datei.')
    process.exit(1)
  }
  const envLabel = appEnv === 'live' ? 'LIVE-Projekt (echte Daten!)' : appEnv === 'test' ? 'Testprojekt' : `unbekannte Umgebung "${appEnv}"`
  console.log(`Projekt: ${projectRef(url)} · ${envLabel}`)

  const admin = createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } })
  if (args.command === 'app-version') return appVersion(admin, args)

  const user = await findUserByEmail(admin, args.email)
  if (!user) {
    console.error(`✗ Kein Konto mit der Adresse ${args.email} gefunden.`)
    process.exit(1)
  }

  const { data: factorData, error: factorError } = await admin.auth.admin.mfa.listFactors({ userId: user.id })
  if (factorError) throw factorError
  const factors = factorData.factors ?? []
  const roles = currentRoles(user.app_metadata)
  console.log(`Konto: ${args.email} · Rollen: ${roles.length ? roles.join(', ') : 'Kunde'} · Zwei-Faktor: ${factors.some((f) => f.status === 'verified') ? 'aktiv' : 'aus'}`)

  if (args.command === 'show') return

  if (args.command === 'reset-2fa') {
    if (!factors.length) {
      console.log('– Kein Zwei-Faktor-Schutz eingerichtet. Nichts zu tun.')
      return
    }
    if (!(await confirm(`Zwei-Faktor-Schutz von ${args.email} zurücksetzen?`))) return console.log('Abgebrochen.')
    for (const f of factors) {
      const { error } = await admin.auth.admin.mfa.deleteFactor({ id: f.id, userId: user.id })
      if (error) throw error
    }
    console.log('✓ Zurückgesetzt. Beim nächsten Anmelden richtet die Person den Code neu ein (Admins müssen das).')
    return
  }

  const updated = nextRoles(user.app_metadata, args.command, args.role)
  if (!updated) {
    console.log(`– ${args.email} ${args.command === 'grant' ? 'hat die Rolle schon' : 'hat die Rolle nicht'}. Nichts zu tun.`)
    return
  }
  const verb = args.command === 'grant' ? 'vergeben' : 'entziehen'
  if (!(await confirm(`Rolle "${args.role}" für ${args.email} ${verb}?`))) return console.log('Abgebrochen.')

  const { error } = await admin.auth.admin.updateUserById(user.id, {
    app_metadata: { ...user.app_metadata, roles: updated },
  })
  if (error) throw error
  console.log(`✓ Rollen jetzt: ${updated.length ? updated.join(', ') : 'Kunde'}`)
  if (args.command === 'grant' && args.role === 'admin') {
    console.log('  Beim nächsten Anmelden muss die Person den Zwei-Faktor-Schutz einrichten.')
  }
  if (args.command === 'revoke') {
    console.log('  Wirkt spätestens nach 1 Stunde auf allen Geräten (beim nächsten Erneuern der Anmeldung).')
  }
}

async function showAppVersions(admin) {
  const { data, error } = await admin.from('app_versions').select('platform, min_version, store_url').order('platform')
  if (error) throw error
  for (const row of data) {
    const blocked = row.min_version === '0.0.0' ? 'keine Sperre' : `älter als ${row.min_version} gesperrt`
    console.log(`${row.platform.padEnd(8)} ${blocked} · Store-Link: ${row.store_url ?? '–'}`)
  }
}

async function appVersion(admin, args) {
  if (!args.platform) return showAppVersions(admin)
  const what =
    args.version === '0.0.0'
      ? `Sperre für ${args.platform} aufheben`
      : `${args.platform}: alle App-Versionen älter als ${args.version} sperren (Nutzer sehen „Bitte aktualisiere LOKALY“)`
  if (!(await confirm(`${what}?`))) return console.log('Abgebrochen.')
  const row = { platform: args.platform, min_version: args.version }
  if (args.storeUrl) row.store_url = args.storeUrl
  const { error } = await admin.from('app_versions').upsert(row, { onConflict: 'platform' })
  if (error) throw error
  console.log('✓ Gespeichert. Gilt beim nächsten Start der App (spätestens nach einer Stunde).')
  await showAppVersions(admin)
}

main().catch((error) => {
  console.error(`✗ Fehler: ${error.message ?? error}`)
  process.exit(1)
})
