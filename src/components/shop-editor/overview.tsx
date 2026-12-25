'use client'

import { ChevronRight, CircleAlert } from 'lucide-react'
import { cn } from '@/lib/utils'
import { EditorLink } from './editor-provider'
import { PAYOUTS_PATH } from './texts'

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
        <EditorLink href={PAYOUTS_PATH} className="font-semibold underline underline-offset-4 hover:text-pebble">
          Zu den Auszahlungen
          <ChevronRight className="ml-0.5 inline h-4 w-4 align-[-3px]" aria-hidden="true" />
        </EditorLink>
      </p>
    </section>
  )
}
