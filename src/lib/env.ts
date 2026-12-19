import { z } from 'zod'

/**
 * Central place for reading and validating environment settings.
 *
 * Next.js only inlines NEXT_PUBLIC_* variables into browser code when they are
 * accessed literally (process.env.NEXT_PUBLIC_X), so every variable is read by
 * its full name below — never via a dynamic key.
 */

export type AppEnv = 'test' | 'live'

export class ConfigError extends Error {
  /** Names of the settings that are missing or invalid, e.g. ["NEXT_PUBLIC_SUPABASE_URL"]. */
  readonly problems: { name: string; reason: string }[]

  constructor(problems: { name: string; reason: string }[]) {
    super(
      'LOKALY ist nicht vollständig eingerichtet. Bitte prüfe diese Einstellungen in .env.local: ' +
        problems.map((p) => `${p.name} (${p.reason})`).join(', ')
    )
    this.name = 'ConfigError'
    this.problems = problems
  }
}

const publicSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z
    .string({ error: 'fehlt' })
    .min(1, 'fehlt')
    .url('ist keine gültige Adresse')
    .refine((v) => /^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(v), 'muss die Form https://<projekt-id>.supabase.co haben'),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z
    .string({ error: 'fehlt' })
    .min(1, 'fehlt')
    .refine((v) => v.startsWith('sb_publishable_'), 'muss mit sb_publishable_ beginnen'),
  NEXT_PUBLIC_APP_ENV: z.enum(['test', 'live'], { error: 'muss "test" oder "live" sein' }),
})

const serverSchema = z.object({
  SUPABASE_SECRET_KEY: z
    .string({ error: 'fehlt' })
    .min(1, 'fehlt')
    .refine((v) => v.startsWith('sb_secret_'), 'muss mit sb_secret_ beginnen'),
})

export type PublicEnv = {
  supabaseUrl: string
  supabasePublishableKey: string
  appEnv: AppEnv
}

function toProblems(error: z.ZodError): { name: string; reason: string }[] {
  return error.issues.map((issue) => ({
    name: String(issue.path[0] ?? 'unbekannt'),
    reason: issue.message,
  }))
}

/** Validates raw values. Exported separately so it can be unit-tested without touching process.env. */
export function parsePublicEnv(raw: Record<string, string | undefined>): PublicEnv {
  const result = publicSchema.safeParse(raw)
  if (!result.success) throw new ConfigError(toProblems(result.error))
  return {
    supabaseUrl: result.data.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, ''),
    supabasePublishableKey: result.data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    appEnv: result.data.NEXT_PUBLIC_APP_ENV,
  }
}

export function parseServerEnv(raw: Record<string, string | undefined>): { supabaseSecretKey: string } {
  const result = serverSchema.safeParse(raw)
  if (!result.success) throw new ConfigError(toProblems(result.error))
  return { supabaseSecretKey: result.data.SUPABASE_SECRET_KEY }
}

/** Public settings — safe in browser and server code. Throws ConfigError if something is missing. */
export function getPublicEnv(): PublicEnv {
  return parsePublicEnv({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
  })
}

/** Secret settings — server code only. In the browser SUPABASE_SECRET_KEY is never defined. */
export function getServerEnv(): { supabaseSecretKey: string } {
  if (typeof window !== 'undefined') {
    throw new Error('getServerEnv() darf nur auf dem Server aufgerufen werden.')
  }
  return parseServerEnv({ SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY })
}

/** Like getPublicEnv(), but returns the problems instead of throwing — used by the config error page. */
export function checkPublicEnv(): { ok: true; env: PublicEnv } | { ok: false; problems: ConfigError['problems'] } {
  try {
    return { ok: true, env: getPublicEnv() }
  } catch (error) {
    if (error instanceof ConfigError) return { ok: false, problems: error.problems }
    throw error
  }
}

/**
 * PROJ-9: Public Stripe key for the embedded payout forms (pk_test_… in the test
 * environment). Optional on purpose: without it only the payouts section shows a notice,
 * the rest of LOKALY keeps working.
 */
export function getStripePublishableKey(): string | null {
  const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  return key && /^pk_(test|live)_/.test(key) ? key : null
}
