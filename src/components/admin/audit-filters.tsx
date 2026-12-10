'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { AuditFilters } from '@/lib/admin/audit'
import { cn } from '@/lib/utils'

const ALL = 'alle'

/** Grey pill (Airbnb host area); dark once the filter is set. */
const pill =
  'inline-flex h-10 items-center gap-2 rounded-full border-0 bg-cloud px-4 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0 focus:ring-2 focus:ring-ring focus:ring-offset-0'
const pillSet = 'bg-ink text-snow hover:bg-ink/90 [&_svg]:text-snow'
const menu = 'rounded-xl border-none shadow-[0_6px_20px_rgba(0,0,0,0.2)]'

interface AuditFiltersProps {
  filters: AuditFilters
  admins: { id: string; name: string }[]
  areas: { id: string; title: string }[]
}

/**
 * PROJ-4: Filters of the admin log as grey pills; they apply right away (no extra
 * button). The filters live in the address, so a filtered view can be shared or reloaded.
 */
export function AuditFiltersForm({ filters, admins, areas }: AuditFiltersProps) {
  const router = useRouter()
  const [admin, setAdmin] = React.useState(filters.admin ?? ALL)
  const [area, setArea] = React.useState(filters.area ?? ALL)
  const [from, setFrom] = React.useState(filters.from ?? '')
  const [to, setTo] = React.useState(filters.to ?? '')
  const invalidRange = Boolean(from && to && from > to)
  const anySet = admin !== ALL || area !== ALL || Boolean(from) || Boolean(to)

  function apply(next: { admin: string; area: string; from: string; to: string }) {
    if (next.from && next.to && next.from > next.to) return
    const params = new URLSearchParams()
    if (next.admin !== ALL) params.set('admin', next.admin)
    if (next.area !== ALL) params.set('bereich', next.area)
    if (next.from) params.set('von', next.from)
    if (next.to) params.set('bis', next.to)
    router.push(params.size ? `/protokoll?${params}` : '/protokoll', { scroll: false })
  }

  const current = { admin, area, from, to }

  function reset() {
    setAdmin(ALL)
    setArea(ALL)
    setFrom('')
    setTo('')
    router.push('/protokoll', { scroll: false })
  }

  return (
    <div role="search" aria-label="Protokoll filtern" className="space-y-2">
      <div className="flex flex-wrap items-center gap-2 lg:justify-end">
        <Select
          value={admin}
          onValueChange={(v) => {
            setAdmin(v)
            apply({ ...current, admin: v })
          }}
        >
          <SelectTrigger aria-label="Admin" className={cn(pill, 'w-auto', admin !== ALL && pillSet)}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className={menu}>
            <SelectItem value={ALL}>Alle Admins</SelectItem>
            {/* A valid id from an old link that has no entries (any more): keep the pill readable. */}
            {admin !== ALL && !admins.some((a) => a.id === admin) && <SelectItem value={admin}>Unbekannter Admin</SelectItem>}
            {admins.map((a) => (
              <SelectItem key={a.id} value={a.id}>
                {a.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={area}
          onValueChange={(v) => {
            setArea(v)
            apply({ ...current, area: v })
          }}
        >
          <SelectTrigger aria-label="Bereich" className={cn(pill, 'w-auto', area !== ALL && pillSet)}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className={menu}>
            <SelectItem value={ALL}>Alle Bereiche</SelectItem>
            {area !== ALL && !areas.some((a) => a.id === area) && <SelectItem value={area}>Unbekannter Bereich</SelectItem>}
            {areas.map((a) => (
              <SelectItem key={a.id} value={a.id}>
                {a.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <label className={cn(pill, 'cursor-text font-medium', from && pillSet)}>
          <span className={from ? 'text-snow/70' : 'text-pebble'}>Von</span>
          <input
            type="date"
            value={from}
            max={to || undefined}
            onChange={(e) => {
              setFrom(e.target.value)
              apply({ ...current, from: e.target.value })
            }}
            className={cn('bg-transparent text-sm outline-none', from && '[color-scheme:dark]')}
          />
        </label>
        <label className={cn(pill, 'cursor-text font-medium', to && pillSet, invalidRange && 'ring-2 ring-destructive')}>
          <span className={to ? 'text-snow/70' : 'text-pebble'}>Bis</span>
          <input
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => {
              setTo(e.target.value)
              apply({ ...current, to: e.target.value })
            }}
            aria-invalid={invalidRange}
            aria-describedby={invalidRange ? 'filter-range-error' : undefined}
            className={cn('bg-transparent text-sm outline-none', to && '[color-scheme:dark]')}
          />
        </label>
        {anySet && (
          <button
            type="button"
            onClick={reset}
            className="ml-1 rounded-sm px-1 text-sm font-semibold text-ink underline underline-offset-4 motion-safe:animate-fade-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Zurücksetzen
          </button>
        )}
      </div>
      {invalidRange && (
        <p id="filter-range-error" role="alert" className="text-sm text-destructive motion-safe:animate-fade-in lg:text-right">
          „Von“ muss vor „Bis“ liegen.
        </p>
      )}
    </div>
  )
}
