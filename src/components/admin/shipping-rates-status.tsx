import { AlertTriangle, Truck } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { loadShippingRatesStatus, shippingRatesLine } from '@/lib/admin/shipping-rates'

/**
 * PROJ-8: Admin start page hint about the daily DHL price refresh. A calm line while it
 * works; a warning when there was no successful refresh for more than 2 days. Shops keep
 * using the last known prices either way.
 */
export async function ShippingRatesStatus() {
  const status = await loadShippingRatesStatus()
  if (!status) return null

  if (status.stale) {
    return (
      <Alert variant="destructive" className="mx-auto max-w-[1120px]">
        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
        <AlertTitle>DHL-Preise sind nicht aktuell</AlertTitle>
        <AlertDescription className="space-y-1">
          <p>
            {shippingRatesLine(status)} Läden und Warenkorb nutzen weiter die zuletzt bekannten Preise. Bitte prüfe den
            DHL-Zugang (Supabase → Edge Functions → fetch-shipping-rates).
          </p>
          {status.lastError ? <p className="text-xs">Letzter Fehler: {status.lastError}</p> : null}
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <p className="flex items-center justify-center gap-2 text-sm text-pebble">
      <Truck className="h-4 w-4" aria-hidden="true" /> {shippingRatesLine(status)}
    </p>
  )
}
