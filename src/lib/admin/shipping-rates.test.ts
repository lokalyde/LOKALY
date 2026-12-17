import { describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/supabase/server', () => ({ createClient: vi.fn() }))

const { shippingRatesLine } = await import('./shipping-rates')

describe('shippingRatesLine (PROJ-8)', () => {
  it('names the last successful refresh in German time', () => {
    expect(shippingRatesLine({ lastSuccessAt: '2026-12-17T13:04:00Z' })).toBe(
      'DHL-Preise zuletzt aktualisiert am 17. Dezember 2026 um 14:04 Uhr.'
    )
    expect(shippingRatesLine({ lastSuccessAt: '2026-07-01T23:30:00Z' })).toBe(
      'DHL-Preise zuletzt aktualisiert am 2. Juli 2026 um 01:30 Uhr.'
    )
  })
  it('says so when the prices were never fetched', () => {
    expect(shippingRatesLine({ lastSuccessAt: null })).toBe('Die DHL-Preise wurden noch nie abgerufen.')
  })
})
