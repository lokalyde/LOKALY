'use client'

import Link from 'next/link'
import { Check, ChevronRight } from 'lucide-react'
import type { PublishStep } from '@shared/seller/tasks'
import { cn } from '@/lib/utils'
import { targetHref } from '@/components/shop-editor/texts'

/** PROJ-52/PROJ-7: List "Erforderlich zum Veröffentlichen" – every required step with its state. */
export function RequiredSteps({ steps, onNavigate }: { steps: PublishStep[]; onNavigate?: () => void }) {
  return (
    <ul className="divide-y divide-linen">
      {steps.map((step) => {
        const href = targetHref(step.target)
        const content = (
          <>
            <span
              aria-hidden="true"
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                step.done ? 'bg-tealy text-white' : 'border-2 border-dashed border-mist',
              )}
            >
              {step.done && <Check className="h-4 w-4" strokeWidth={2.5} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-medium text-ink">{step.title}</span>
              <span className={cn('block text-sm', step.done ? 'text-pebble' : 'font-medium text-destructive')}>
                {step.done ? 'Erledigt' : (step.hint ?? 'Fehlt noch')}
              </span>
            </span>
            {!step.done && <ChevronRight className="h-5 w-5 shrink-0 text-ink" aria-hidden="true" />}
          </>
        )
        return (
          <li key={step.id}>
            {!step.done && href ? (
              <Link
                href={href}
                onClick={onNavigate}
                className="-mx-3 flex items-center gap-4 rounded-lg px-3 py-4 transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {content}
              </Link>
            ) : (
              <div className="flex items-center gap-4 py-4">{content}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
