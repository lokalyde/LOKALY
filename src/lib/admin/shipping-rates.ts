import { createClient } from '@/lib/supabase/server'

/** PROJ-8: Status of the daily DHL price refresh (admin start page). */
export interface ShippingRatesStatus {
  lastSuccessAt: string | null
  lastError: string | null
  /** No successful refresh for more than 2 days (or never). */
  stale: boolean
}

export async function loadShippingRatesStatus(): Promise<ShippingRatesStatus | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('admin_shipping_rates_status')
  if (error || !data) {
    console.error('[admin] DHL-Preisstatus konnte nicht geladen werden', error)
    return null
  }
  const row = data as { last_success_at: string | null; last_error: string | null; stale: boolean }
  return { lastSuccessAt: row.last_success_at, lastError: row.last_error, stale: row.stale === true }
}

const day = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Berlin' })
const time = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' })

/** "DHL-Preise zuletzt aktualisiert am 17. Dezember 2026 um 14:04 Uhr" / "noch nie abgerufen". */
export function shippingRatesLine(status: Pick<ShippingRatesStatus, 'lastSuccessAt'>): string {
  if (!status.lastSuccessAt) return 'Die DHL-Preise wurden noch nie abgerufen.'
  const at = new Date(status.lastSuccessAt)
  return `DHL-Preise zuletzt aktualisiert am ${day.format(at)} um ${time.format(at)} Uhr.`
}
