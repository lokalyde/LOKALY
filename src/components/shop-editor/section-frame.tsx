'use client'

import * as React from 'react'
import { ArrowLeft, Check } from 'lucide-react'
import { LOCKED_MESSAGE, SECTION_GROUPS, SECTIONS, sectionInfo, type SectionId } from '@shared/shop-editor/shop'
import { SpotlightButton } from '@/components/auth/spotlight-button'
import { LoadingDots } from '@/components/loading-dots'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { EditorLink, useEditor } from './editor-provider'
import { SectionCard } from './overview'
import { EDITOR_PATH, SECTION_TEXTS } from './texts'
import { StatusBadge } from './visibility'

/**
 * PROJ-7: Frame of one section. Desktop: list of all sections on the left (like the
 * Airbnb listing editor), the section on the right. Phone: only the section, with a
 * back button. The bar at the bottom holds "Abbrechen"/"Speichern" or "Fertig".
 */
export function SectionFrame({ section, footer, children }: { section: SectionId; footer: React.ReactNode; children: React.ReactNode }) {
  const { shop, today, locked } = useEditor()
  const texts = SECTION_TEXTS[section]
  const heading = React.useRef<HTMLHeadingElement>(null)

  // Focus the heading when a section opens, so screen readers announce it.
  React.useEffect(() => heading.current?.focus({ preventScroll: true }), [section])

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-1">
      <aside className="hidden w-[340px] shrink-0 border-r border-linen px-6 py-8 lg:block xl:w-[380px] xl:px-10" aria-label="Bereiche deiner Ladenseite">
        <EditorLink
          href={EDITOR_PATH}
          className="mb-6 inline-flex items-center gap-2 rounded-md text-sm font-semibold text-ink underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Übersicht
        </EditorLink>
        <div className="mb-6 space-y-2">
          <p className="truncate text-xl font-medium tracking-[-0.01em] text-ink">{shop.name || 'Dein Laden'}</p>
          <StatusBadge shop={shop} />
        </div>
        <nav className="space-y-5">
          {SECTION_GROUPS.map((group) => (
            <div key={group.id}>
              <p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wide text-pebble">{group.title}</p>
              <ul>
                {SECTIONS.filter((s) => s.group === group.id).map((s) => (
                  <li key={s.id}>
                    <SectionCard shop={shop} id={s.id} title={s.title} today={today} compact active={s.id === section} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <main key={section} className="mx-auto w-full max-w-[680px] flex-1 px-6 pb-12 pt-6 motion-safe:animate-fade-in md:px-10 md:pt-10">
          <EditorLink
            href={EDITOR_PATH}
            aria-label="Zur Übersicht"
            className="mb-6 inline-flex h-10 w-10 items-center justify-center rounded-full bg-cloud text-ink transition-colors hover:bg-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </EditorLink>
          <div className="mb-8 space-y-2">
            <p className="text-sm font-medium text-pebble">{sectionInfo(section).required ? 'Pflichtangabe' : 'Freiwillig'}</p>
            <h1 ref={heading} tabIndex={-1} className="text-[26px] font-medium leading-tight tracking-[-0.02em] text-ink outline-none md:text-[32px]">
              {texts.heading}
            </h1>
            <p className="text-base leading-normal text-pebble">{texts.intro}</p>
          </div>
          {locked && (
            <Alert variant="destructive" role="alert" className="mb-6 motion-safe:animate-fade-in">
              <AlertDescription>{LOCKED_MESSAGE}</AlertDescription>
            </Alert>
          )}
          {children}
        </main>
        <footer className="sticky bottom-0 z-20 border-t border-linen bg-snow">
          <div className="mx-auto flex h-20 w-full max-w-[680px] items-center justify-between gap-4 px-6 md:px-10">{footer}</div>
        </footer>
      </div>
    </div>
  )
}

/** Footer of a section with a form: "Abbrechen" and "Speichern". */
export function SaveBar({ formId, busy, saved }: { formId: string; busy: boolean; saved: boolean }) {
  const { dirty, locked } = useEditor()
  return (
    <>
      <EditorLink
        href={EDITOR_PATH}
        className="shrink-0 whitespace-nowrap rounded-md px-2 py-2 text-base font-semibold text-ink underline underline-offset-4 transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {dirty ? 'Abbrechen' : 'Zur Übersicht'}
      </EditorLink>
      <div className="flex items-center gap-3 sm:gap-4">
        <span aria-live="polite" className={cn('flex items-center gap-1.5 text-sm text-pebble transition-opacity duration-200', saved ? 'opacity-100' : 'opacity-0')}>
          {saved && (
            <>
              <Check className="h-4 w-4" aria-hidden="true" /> <span className="sr-only sm:not-sr-only">Gespeichert</span>
            </>
          )}
        </span>
        <SpotlightButton type="submit" form={formId} disabled={busy || locked || !dirty} size="lg" className="h-12 min-w-[112px] rounded-lg px-5 text-base sm:min-w-[132px] sm:px-7">
          {busy ? <LoadingDots label="Wird gespeichert" /> : 'Speichern'}
        </SpotlightButton>
      </div>
    </>
  )
}

/** Footer of sections that save each step right away (pictures, special days, visibility). */
export function DoneBar({ note }: { note?: React.ReactNode }) {
  return (
    <>
      <span className="text-sm text-pebble">{note ?? 'Änderungen werden sofort gespeichert.'}</span>
      <Button asChild className="h-12 min-w-[120px] rounded-lg px-7 text-base font-semibold">
        <EditorLink href={EDITOR_PATH}>Fertig</EditorLink>
      </Button>
    </>
  )
}
