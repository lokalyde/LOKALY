import Link from 'next/link'
import { RotateCw } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { loadOpenTasks } from '@/lib/admin/tasks'
import type { AdminSection } from '@/lib/admin/sections'

const card = 'flex items-center gap-4 rounded-xl bg-snow p-4 shadow-[0_2px_10px_rgba(0,0,0,0.08)]'

function IconBox({ section, count }: { section: AdminSection; count?: number }) {
  const Icon = section.icon
  return (
    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-paper">
      <Icon className="h-7 w-7 text-ink" strokeWidth={1.5} aria-hidden="true" />
      {count ? (
        <span className="absolute -left-1.5 -top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-ink px-1.5 text-xs font-semibold text-snow">
          {count > 99 ? '99+' : count}
        </span>
      ) : null}
    </div>
  )
}

/**
 * PROJ-4: One task card of the start page (like the hint cards at the top of
 * Airbnb's host area): symbol with counter, area name, task, status line.
 * Loads its own count, so one slow area does not hold up the others.
 */
export async function TaskTile({ section }: { section: AdminSection }) {
  const tasks = await loadOpenTasks(section.id)
  const title = section.taskLabel ?? section.title

  if (tasks === null) {
    return (
      <div className={card}>
        <IconBox section={section} />
        <div className="min-w-0 space-y-0.5">
          <p className="text-xs text-pebble">{section.title}</p>
          <p className="truncate text-base font-semibold text-ink">{title}</p>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full reload loads the counts again */}
          <a href="/" className="inline-flex items-center gap-1 text-sm text-destructive underline underline-offset-4" role="status">
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" /> Konnte nicht geladen werden – erneut versuchen
          </a>
        </div>
      </div>
    )
  }

  const { count, note } = tasks
  return (
    <Link
      href={section.href}
      aria-label={`${title}: ${count} offen${note ? `, ${note}` : ''}`}
      className={`${card} transition-shadow duration-200 hover:shadow-[0_6px_16px_rgba(0,0,0,0.14)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:animate-fade-in`}
    >
      <IconBox section={section} count={count} />
      <div className="min-w-0 space-y-0.5">
        <p className="text-xs text-pebble">{section.title}</p>
        <p className="truncate text-base font-semibold text-ink">{title}</p>
        <p className={count > 0 ? 'text-sm font-medium text-tealy' : 'text-sm text-pebble'}>
          {count === 0 ? 'Nichts offen' : count === 1 ? '1 offen' : `${count} offen`}
          {note ? <span className="font-normal text-pebble"> · {note}</span> : null}
        </p>
      </div>
    </Link>
  )
}

export function TaskTileSkeleton() {
  return <Skeleton className="h-24 rounded-xl" aria-label="Wird geladen" />
}
