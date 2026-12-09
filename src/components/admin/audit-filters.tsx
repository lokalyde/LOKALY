'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { AuditFilters } from '@/lib/admin/audit'

const ALL = 'alle'

interface AuditFiltersProps {
  filters: AuditFilters
  admins: { id: string; name: string }[]
  areas: { id: string; title: string }[]
}

/** PROJ-4: Filter for the admin log; the filters live in the address, so a filtered view can be shared or reloaded. */
export function AuditFiltersForm({ filters, admins, areas }: AuditFiltersProps) {
  const router = useRouter()
  const [admin, setAdmin] = React.useState(filters.admin ?? ALL)
  const [area, setArea] = React.useState(filters.area ?? ALL)
  const [from, setFrom] = React.useState(filters.from ?? '')
  const [to, setTo] = React.useState(filters.to ?? '')
  const invalidRange = Boolean(from && to && from > to)

  function apply(event: React.FormEvent) {
    event.preventDefault()
    if (invalidRange) return
    const params = new URLSearchParams()
    if (admin !== ALL) params.set('admin', admin)
    if (area !== ALL) params.set('bereich', area)
    if (from) params.set('von', from)
    if (to) params.set('bis', to)
    router.push(params.size ? `/protokoll?${params}` : '/protokoll')
  }

  function reset() {
    setAdmin(ALL)
    setArea(ALL)
    setFrom('')
    setTo('')
    router.push('/protokoll')
  }

  return (
    <form onSubmit={apply} className="grid gap-4 rounded-xl bg-snow p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto_auto_auto] lg:items-end" aria-label="Protokoll filtern">
      <div className="space-y-1.5">
        <Label htmlFor="filter-admin">Admin</Label>
        <Select value={admin} onValueChange={setAdmin}>
          <SelectTrigger id="filter-admin">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Alle Admins</SelectItem>
            {admins.map((a) => (
              <SelectItem key={a.id} value={a.id}>
                {a.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="filter-area">Bereich</Label>
        <Select value={area} onValueChange={setArea}>
          <SelectTrigger id="filter-area">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Alle Bereiche</SelectItem>
            {areas.map((a) => (
              <SelectItem key={a.id} value={a.id}>
                {a.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="filter-from">Von</Label>
        <Input id="filter-from" type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="filter-to">Bis</Label>
        <Input
          id="filter-to"
          type="date"
          value={to}
          min={from || undefined}
          onChange={(e) => setTo(e.target.value)}
          aria-invalid={invalidRange}
          aria-describedby={invalidRange ? 'filter-range-error' : undefined}
        />
      </div>
      <div className="flex gap-2">
        <Button type="submit" variant="brand" disabled={invalidRange}>
          Filtern
        </Button>
        <Button type="button" variant="outline" onClick={reset}>
          Zurücksetzen
        </Button>
      </div>
      {invalidRange && (
        <p id="filter-range-error" role="alert" className="text-sm text-destructive sm:col-span-2 lg:col-span-5">
          „Von“ muss vor „Bis“ liegen.
        </p>
      )}
    </form>
  )
}
