// PROJ-1: Protection against loading sample data into the Live project.
//
// Sample data may only be loaded when BOTH conditions hold:
//   1. NEXT_PUBLIC_APP_ENV is "test"
//   2. the Supabase URL points to a project listed in TEST_PROJECT_REFS
// The project ref is not secret (it is part of the public URL).

export const TEST_PROJECT_REFS = ['qtmkqdovskvviccecucg'] // "LOKALY Test" in the LOKALY organization

export class SeedNotAllowedError extends Error {
  constructor(message) {
    super(message)
    this.name = 'SeedNotAllowedError'
  }
}

export function projectRefFromUrl(url) {
  const match = /^https:\/\/([a-z0-9]+)\.supabase\.co\/?$/.exec(url ?? '')
  return match ? match[1] : null
}

/**
 * Throws SeedNotAllowedError unless the target is a known test project.
 * @param {{ appEnv?: string, supabaseUrl?: string, allowedRefs?: string[] }} target
 * @returns {string} the project ref that will be seeded
 */
export function assertSeedAllowed({ appEnv, supabaseUrl, allowedRefs = TEST_PROJECT_REFS }) {
  if (appEnv !== 'test') {
    throw new SeedNotAllowedError(
      `Beispieldaten abgebrochen: NEXT_PUBLIC_APP_ENV ist "${appEnv ?? '(leer)'}", erlaubt ist nur "test".`
    )
  }
  const ref = projectRefFromUrl(supabaseUrl)
  if (!ref) {
    throw new SeedNotAllowedError('Beispieldaten abgebrochen: NEXT_PUBLIC_SUPABASE_URL ist keine gültige Supabase-Adresse.')
  }
  if (!allowedRefs.includes(ref)) {
    throw new SeedNotAllowedError(
      `Beispieldaten abgebrochen: Projekt "${ref}" ist kein bekanntes Testprojekt. Erlaubt: ${allowedRefs.join(', ')}.`
    )
  }
  return ref
}
