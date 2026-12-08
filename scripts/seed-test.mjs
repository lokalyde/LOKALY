// PROJ-1: Load or reset sample data in the TEST project.
//
// Usage:  npm run seed:test
// Reads .env.local, refuses to run against anything but a known test project,
// then resets and re-creates every module in supabase/seed/modules.mjs.

import { createClient } from '@supabase/supabase-js'
import { assertSeedAllowed, SeedNotAllowedError } from './lib/seed-guard.mjs'
import { seedModules } from '../supabase/seed/modules.mjs'

async function main() {
  let ref
  try {
    ref = assertSeedAllowed({
      appEnv: process.env.NEXT_PUBLIC_APP_ENV,
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
    })
  } catch (error) {
    if (error instanceof SeedNotAllowedError) {
      console.error(`✗ ${error.message}`)
      process.exit(1)
    }
    throw error
  }

  const secretKey = process.env.SUPABASE_SECRET_KEY
  if (!secretKey?.startsWith('sb_secret_')) {
    console.error('✗ SUPABASE_SECRET_KEY fehlt in .env.local oder beginnt nicht mit sb_secret_.')
    process.exit(1)
  }

  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  console.log(`Beispieldaten für Testprojekt ${ref}`)
  if (seedModules.length === 0) {
    console.log('– Noch keine Beispieldaten-Module vorhanden (kommen mit PROJ-5, PROJ-10, PROJ-15 …).')
    return
  }

  for (const mod of [...seedModules].reverse()) {
    process.stdout.write(`  Zurücksetzen: ${mod.name} … `)
    await mod.reset(admin)
    console.log('ok')
  }
  for (const mod of seedModules) {
    process.stdout.write(`  Anlegen: ${mod.name} … `)
    await mod.seed(admin)
    console.log('ok')
  }
  console.log('✓ Beispieldaten sind auf dem Ausgangsstand.')
}

main().catch((error) => {
  console.error('✗ Beispieldaten fehlgeschlagen:', error?.message ?? error)
  process.exit(1)
})
