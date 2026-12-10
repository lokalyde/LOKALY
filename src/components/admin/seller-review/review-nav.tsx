'use client'

import Link from 'next/link'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { listHref, REVIEW_TABS, type ReviewTab } from '@/lib/seller-review/review'
import { cn } from '@/lib/utils'

/**
 * PROJ-6: The six tabs of the review list with counters, styled as the grey pills of
 * the admin panel. Each tab is a link with its own address (reload and "back" keep the
 * place); the shadcn Tabs only provide the semantics and keyboard focus.
 */
export function ReviewNav({ current, counts, query }: { current: ReviewTab; counts: Record<ReviewTab, number>; query: string }) {
  return (
    <Tabs value={current} activationMode="manual" className="-mx-6 overflow-x-auto px-6 md:mx-0 md:px-0">
      <TabsList aria-label="Status" className="h-auto w-max justify-start gap-2 bg-transparent p-0">
        {REVIEW_TABS.map((t) => {
          const active = t.id === current
          return (
            <TabsTrigger
              key={t.id}
              value={t.id}
              asChild
              className={cn(
                'h-10 gap-2 rounded-full px-4 font-semibold shadow-none transition-colors duration-150 data-[state=active]:shadow-none',
                active ? 'bg-ink text-snow hover:bg-ink/90 data-[state=active]:bg-ink data-[state=active]:text-snow' : 'bg-cloud text-ink hover:bg-linen'
              )}
            >
              <Link href={listHref({ tab: t.id, query })} scroll={false} aria-current={active ? 'page' : undefined}>
                {t.title}
                <span className={cn('tabular-nums', active ? 'text-snow/80' : 'text-pebble')}>{counts[t.id]}</span>
              </Link>
            </TabsTrigger>
          )
        })}
      </TabsList>
    </Tabs>
  )
}
