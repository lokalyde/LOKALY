import { describe, expect, it } from 'vitest'
import { assertSeedAllowed, projectRefFromUrl, SeedNotAllowedError, TEST_PROJECT_REFS } from './seed-guard.mjs'

const testUrl = `https://${TEST_PROJECT_REFS[0]}.supabase.co`

describe('assertSeedAllowed', () => {
  it('allows the known test project in the test environment', () => {
    expect(assertSeedAllowed({ appEnv: 'test', supabaseUrl: testUrl })).toBe(TEST_PROJECT_REFS[0])
  })

  it('refuses the live environment even for the test project URL', () => {
    expect(() => assertSeedAllowed({ appEnv: 'live', supabaseUrl: testUrl })).toThrow(SeedNotAllowedError)
  })

  it('refuses a missing environment name', () => {
    expect(() => assertSeedAllowed({ appEnv: undefined, supabaseUrl: testUrl })).toThrow(SeedNotAllowedError)
  })

  it('refuses an unknown project even when the environment says test', () => {
    expect(() => assertSeedAllowed({ appEnv: 'test', supabaseUrl: 'https://livelivelive123.supabase.co' })).toThrow(
      /kein bekanntes Testprojekt/
    )
  })

  it('refuses an invalid URL', () => {
    expect(() => assertSeedAllowed({ appEnv: 'test', supabaseUrl: 'https://example.com' })).toThrow(SeedNotAllowedError)
  })
})

describe('projectRefFromUrl', () => {
  it('extracts the ref, with or without trailing slash', () => {
    expect(projectRefFromUrl('https://abc123.supabase.co')).toBe('abc123')
    expect(projectRefFromUrl('https://abc123.supabase.co/')).toBe('abc123')
    expect(projectRefFromUrl(undefined)).toBeNull()
  })
})
