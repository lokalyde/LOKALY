'use client'

import * as React from 'react'
import Image from 'next/image'
import { ChevronRight, CircleAlert } from 'lucide-react'
import {
  cover,
  logo,
  missingForPublish,
  portrait,
  SECTION_GROUPS,
  SECTIONS,
  sectionSummary,
  type SectionId,
  type Shop,
} from '@shared/shop-editor/shop'
import { canSell } from '@shared/shop-editor/payouts'
import { cn } from '@/lib/utils'
import { EditorLink, useEditor } from './editor-provider'
import { sectionHref } from './texts'
import { ShopAddress, StatusBadge, VisibilityControls } from './visibility'

/** PROJ-7: "Meine Ladenseite": all sections with a short summary (Airbnb listing editor). */
export function ShopOverview() {
  const { shop, today } = useEditor()
  const missing = missingForPublish(shop)
  const published = shop.visibility === 'veroeffentlicht'

  return (
    <main className="mx-auto w-full max-w-[1120px] px-6 pb-24 pt-8 md:px-10 md:pt-12">
      <header className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-3">
          <h1 className="text-[32px] font-medium leading-tight tracking-[-0.03em] text-ink md:text-[40px]">Meine Ladenseite</h1>
          <div className="flex flex-wrap items-center gap-3">
            <span className="min-w-0 truncate text-lg font-medium text-ink">{shop.name || 'Dein Laden'}</span>
            <StatusBadge shop={shop} />
          </div>
          <ShopAddress shop={shop} />
        </div>
        <VisibilityControls align="end" />
      </header>

      {!published && missing.length > 0 && (
        <section aria-labelledby="missing-title" className="mt-8 rounded-xl bg-paper p-5 motion-safe:animate-fade-in md:p-6">
          <h2 id="missing-title" className="flex items-center gap-2 text-base font-semibold text-ink">
            <CircleAlert className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            Das fehlt noch zum Veröffentlichen
          </h2>
          <ul className="mt-3 space-y-1">
            {missing.map((m) => (
              <li key={m.section}>
                <EditorLink
                  href={sectionHref(m.section)}
                  className="rounded-md py-1 text-base text-ink underline underline-offset-4 transition-colors hover:text-pebble focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {m.text}
                  <ChevronRight className="ml-0.5 inline h-4 w-4 align-[-3px]" aria-hidden="true" />
                </EditorLink>
              </li>
            ))}
          </ul>
        </section>
      )}

      {published && !canSell(shop.payouts) && <NotSellingNotice />}

      <div className="mt-10 space-y-10">
        {SECTION_GROUPS.map((group) => (
          <section key={group.id} aria-labelledby={`group-${group.id}`}>
            <h2 id={`group-${group.id}`} className="mb-4 text-[22px] font-medium tracking-[-0.02em] text-ink">
              {group.title}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {SECTIONS.filter((s) => s.group === group.id).map((s) => (
                <li key={s.id}>
                  <SectionCard shop={shop} id={s.id} title={s.title} today={today} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  )
}

/** PROJ-9: A published shop whose payouts are missing or stopped cannot sell. */
export function NotSellingNotice({ className }: { className?: string }) {
  return (
    <section aria-labelledby="not-selling-title" className={cn('mt-8 rounded-xl bg-paper p-5 motion-safe:animate-fade-in md:p-6', className)}>
      <h2 id="not-selling-title" className="flex items-center gap-2 text-base font-semibold text-ink">
        <CircleAlert className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        Dein Laden ist noch nicht bestellbar
      </h2>
      <p className="mt-2 text-base text-ink">
        Kund:innen sehen deinen Laden, können aber erst kaufen, wenn deine Auszahlungen eingerichtet sind.{' '}
        <EditorLink href={sectionHref('auszahlungen')} className="font-semibold underline underline-offset-4 hover:text-pebble">
          Zu den Auszahlungen
          <ChevronRight className="ml-0.5 inline h-4 w-4 align-[-3px]" aria-hidden="true" />
        </EditorLink>
      </p>
    </section>
  )
}

function thumbnail(shop: Shop, id: SectionId) {
  if (id === 'fotos') return cover(shop)
  if (id === 'portraet') return portrait(shop)
  if (id === 'logo') return logo(shop)
  return null
}

export function SectionCard({ shop, id, title, today, compact, active }: { shop: Shop; id: SectionId; title: string; today: string; compact?: boolean; active?: boolean }) {
  const summary = sectionSummary(shop, id, today)
  const image = thumbnail(shop, id)
  return (
    <EditorLink
      href={sectionHref(id)}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'group flex h-full items-start gap-4 rounded-xl border bg-snow text-left transition-[border-color,box-shadow,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2',
        compact ? 'border-transparent p-3 hover:bg-paper' : 'border-linen p-5 hover:border-ink',
        active && 'border-transparent bg-paper',
      )}
    >
      <div className="min-w-0 flex-1 space-y-1">
        <p className={cn('font-semibold text-ink', compact ? 'text-[15px]' : 'text-base')}>{title}</p>
        <p
          className={cn(
            'text-sm leading-snug',
            compact ? 'line-clamp-1' : 'line-clamp-2',
            summary.state === 'fehlt' ? 'font-medium text-destructive' : 'text-pebble',
          )}
        >
          {summary.state === 'fehlt' && <CircleAlert className="mr-1 inline h-3.5 w-3.5 align-[-2px]" aria-hidden="true" />}
          {summary.text}
        </p>
      </div>
      {image && (
        <Image
          src={image.url}
          alt=""
          width={compact ? 40 : 56}
          height={compact ? 40 : 56}
          unoptimized
          className={cn('shrink-0 object-cover', compact ? 'h-10 w-10' : 'h-14 w-14', id === 'logo' ? 'rounded-full border border-linen' : 'rounded-lg')}
        />
      )}
    </EditorLink>
  )
}
