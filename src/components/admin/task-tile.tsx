import Link from 'next/link'
import { ArrowRight, RotateCw } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { countOpenTasks } from '@/lib/admin/tasks'
import type { AdminSection } from '@/lib/admin/sections'

/** PROJ-4: One start-page tile: open tasks of one admin area, loaded on its own. */
export async function TaskTile({ section }: { section: AdminSection }) {
  const count = await countOpenTasks(section.id)
  const Icon = section.icon
  const title = section.taskLabel ?? section.title

  if (count === null) {
    return (
      <Card className="rounded-xl border-linen shadow-none">
        <CardHeader className="flex flex-row items-center gap-3 space-y-0 pb-2">
          <Icon className="h-5 w-5 text-pebble" aria-hidden="true" />
          <CardTitle className="text-base font-medium text-ink">{title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-pebble" role="status">Konnte nicht geladen werden.</p>
          <a href="/" className="inline-flex items-center gap-1 text-sm font-medium text-ink underline underline-offset-4">
            <RotateCw className="h-4 w-4" aria-hidden="true" /> Erneut versuchen
          </a>
        </CardContent>
      </Card>
    )
  }

  return (
    <Link
      href={section.href}
      className="group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label={`${title}: ${count} offen`}
    >
      <Card className="h-full rounded-xl border-linen shadow-none transition-colors group-hover:bg-paper">
        <CardHeader className="flex flex-row items-center gap-3 space-y-0 pb-2">
          <Icon className="h-5 w-5 text-tealy" aria-hidden="true" />
          <CardTitle className="text-base font-medium text-ink">{title}</CardTitle>
        </CardHeader>
        <CardContent className="flex items-end justify-between">
          <span className="text-[28px] font-bold leading-none text-ink">{count}</span>
          {count > 0 ? (
            <Badge className="bg-tealy text-snow hover:bg-tealy">offen</Badge>
          ) : (
            <span className="inline-flex items-center gap-1 text-sm text-pebble">
              Ansehen <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}

export function TaskTileSkeleton() {
  return <Skeleton className="h-[116px] rounded-xl" aria-label="Wird geladen" />
}
