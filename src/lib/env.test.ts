import { describe, expect, it } from 'vitest'
import { ConfigError, parsePublicEnv, parseServerEnv } from './env'

const valid = {
  NEXT_PUBLIC_SUPABASE_URL: 'https://qtmkqdovskvviccecucg.supabase.co',
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_example',
  NEXT_PUBLIC_APP_ENV: 'test',
}

describe('parsePublicEnv', () => {
  it('accepts a complete test configuration', () => {
    expect(parsePublicEnv(valid)).toEqual({
      supabaseUrl: 'https://qtmkqdovskvviccecucg.supabase.co',
      supabasePublishableKey: 'sb_publishable_example',
      appEnv: 'test',
    })
  })

  it('strips a trailing slash from the URL', () => {
    expect(parsePublicEnv({ ...valid, NEXT_PUBLIC_SUPABASE_URL: valid.NEXT_PUBLIC_SUPABASE_URL + '/' }).supabaseUrl).toBe(
      valid.NEXT_PUBLIC_SUPABASE_URL
    )
  })

  it('names every missing setting', () => {
    try {
      parsePublicEnv({})
      throw new Error('should have thrown')
    } catch (error) {
      expect(error).toBeInstanceOf(ConfigError)
      const names = (error as ConfigError).problems.map((p) => p.name).sort()
      expect(names).toEqual(['NEXT_PUBLIC_APP_ENV', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'NEXT_PUBLIC_SUPABASE_URL'])
    }
  })

  it('rejects a legacy anon key in place of the publishable key', () => {
    expect(() => parsePublicEnv({ ...valid, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'eyJhbGciOiJIUzI1NiJ9.legacy' })).toThrow(
      /sb_publishable_/
    )
  })

  it('rejects an unknown environment name', () => {
    expect(() => parsePublicEnv({ ...valid, NEXT_PUBLIC_APP_ENV: 'production' })).toThrow(ConfigError)
  })

  it('rejects a URL that is not a Supabase project URL', () => {
    expect(() => parsePublicEnv({ ...valid, NEXT_PUBLIC_SUPABASE_URL: 'https://example.com' })).toThrow(ConfigError)
  })
})

describe('parseServerEnv', () => {
  it('accepts a secret key', () => {
    expect(parseServerEnv({ SUPABASE_SECRET_KEY: 'sb_secret_example' })).toEqual({ supabaseSecretKey: 'sb_secret_example' })
  })

  it('rejects a missing or legacy secret key', () => {
    expect(() => parseServerEnv({})).toThrow(ConfigError)
    expect(() => parseServerEnv({ SUPABASE_SECRET_KEY: 'eyJ.legacy.service_role' })).toThrow(/sb_secret_/)
  })
})
