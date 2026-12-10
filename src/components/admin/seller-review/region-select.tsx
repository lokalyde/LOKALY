'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { MapPin } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { setRegion } from '@/lib/seller-review/actions'
import { OUTSIDE_REGION, REGION_LABELS, type Region } from '@/lib/seller-review/review'

/**
 * PROJ-6: The only answer an admin may change. An unknown postcode leaves the region
 * empty ("Region zuordnen"); every change goes to the history and the admin log.
 */
export function RegionSelect({ id, version, region }: { id: string; version: string; region: Region | null }) {
  const router = useRouter()
  const [busy, setBusy] = React.useState(false)
  const [message, setMessage] = React.useState<{ ok: boolean; text: string } | null>(null)
  const value = region ?? 'ausserhalb'

  async function change(next: string) {
    if (next === value) return
    setBusy(true)
    setMessage(null)
    try {
      const result = await setRegion({ id, version, region: next })
      setMessage({ ok: result.ok, text: result.message })
      router.refresh()
    } catch {
      setMessage({ ok: false, text: 'Keine Verbindung. Bitte versuch es noch einmal.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="region" className="flex items-center gap-1.5 text-base font-semibold text-ink">
        <MapPin className="h-4 w-4" aria-hidden="true" /> Region
      </Label>
      {!region && <p className="text-sm font-medium text-destructive">Region zuordnen: Die PLZ gehört zu keiner Startregion.</p>}
      <Select value={value} onValueChange={change} disabled={busy}>
        <SelectTrigger id="region" className="h-11 rounded-lg">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="rounded-xl">
          {(Object.keys(REGION_LABELS) as Region[]).map((r) => (
            <SelectItem key={r} value={r}>
              {REGION_LABELS[r]}
            </SelectItem>
          ))}
          <SelectItem value="ausserhalb">{OUTSIDE_REGION}</SelectItem>
        </SelectContent>
      </Select>
      {message && (
        <p className={message.ok ? 'text-sm text-pebble' : 'text-sm font-medium text-destructive'} role="status">
          {message.text}
        </p>
      )}
    </div>
  )
}
