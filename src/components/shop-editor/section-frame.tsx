'use client'

import * as React from 'react'
import { ArrowLeft, Check } from 'lucide-react'
import { sectionMissingText, type EditorSection } from '@shared/seller/editor-cards'
import { LOCKED_MESSAGE, type SectionId } from '@shared/shop-editor/shop'
import { SpotlightButton } from '@/components/auth/spotlight-button'
import { LoadingDots } from '@/components/loading-dots'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { EditorLink, useEditor } from './editor-provider'
import { SidePanelSlot } from './side-panel'
import { EDITOR_PATH, SECTION_TEXTS, SETTINGS_PATH } from './texts'

const isSetting = (id: SectionId) => id === 'sichtbarkeit'

/**
 * PROJ-7 (redesign): Right part of "Shop bearbeiten" – heading, short line, a bar with
 * what is still missing here, the content, and at the bottom the bar with "Speichern".
 * The list of cards on the left is drawn by the editor shell (layout).
 */
export function SectionFrame({
  section,
  footer,
  actions,
  children,
}: {
  section: SectionId
  footer: React.ReactNode
  /** Round or pill buttons next to the heading (e.g. "+"), like Airbnb */
  actions?: React.ReactNode
  children: React.ReactNode
}) {
  const { shop, locked } = useEditor()
  const texts = SECTION_TEXTS[section]
  const heading = React.useRef<HTMLHeadingElement>(null)
  const missing = section === 'auszahlungen' ? null : sectionMissingText(shop, section as EditorSection)
  const back = isSetting(section) ? SETTINGS_PATH : EDITOR_PATH

  // Focus the heading when a section opens, so screen readers announce it.
  React.useEffect(() => heading.current?.focus({ preventScroll: true }), [section])

  return (
    <div data-editor-section className="flex min-h-full min-w-0 flex-1">
      <div className="flex min-w-0 flex-1 flex-col">
      <div
        key={section}
        className="mx-auto w-full max-w-[680px] flex-1 px-6 pb-20 pt-8 motion-safe:animate-step-forward md:px-12 lg:max-w-[652px] lg:pt-16 motion-safe:lg:animate-fade-in"
      >
        <EditorLink
          href={back}
          aria-label={isSetting(section) ? 'Zurück zu den Einstellungen' : 'Zurück zu Shop bearbeiten'}
          className="mb-6 inline-flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink transition-colors hover:bg-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </EditorLink>
        <div className="mb-10 lg:mb-12">
          <div className="flex items-start justify-between gap-4">
            <h1 ref={heading} tabIndex={-1} className="text-[26px] font-medium leading-tight tracking-[-0.02em] text-ink outline-none md:text-[32px]">
              {texts.heading}
            </h1>
            {actions && <div className="flex shrink-0 items-center gap-2 pt-0.5">{actions}</div>}
          </div>
          <p className="mt-3 max-w-[520px] text-base leading-normal text-pebble">{texts.intro}</p>
        </div>
        {missing && (
          <p className="mb-6 flex items-center gap-3 rounded-xl bg-paper px-4 py-3.5 text-base font-medium text-ink motion-safe:animate-fade-in">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-destructive" aria-hidden="true" />
            {missing}
          </p>
        )}
        {locked && (
          <Alert variant="destructive" role="alert" className="mb-6 motion-safe:animate-fade-in">
            <AlertDescription>{LOCKED_MESSAGE}</AlertDescription>
          </Alert>
        )}
        {children}
      </div>
      <footer className="sticky bottom-0 z-20 border-t border-linen bg-snow">
        <div className="mx-auto flex h-20 w-full max-w-[680px] items-center justify-end gap-4 px-6 md:px-12 lg:max-w-[652px]">{footer}</div>
      </footer>
      </div>
      <SidePanelSlot />
    </div>
  )
}

/** Round grey button next to a section heading (e.g. "+"), 40px like the Airbnb editor. */
export const headingButton =
  'inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-full bg-paper px-3 text-sm font-semibold text-ink transition-[background-color,transform] duration-150 hover:bg-linen active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 motion-reduce:active:scale-100'

/** Footer of a section with a form: "Speichern" (grey until something changed) and briefly "Gespeichert". */
export function SaveBar({ formId, busy, saved }: { formId: string; busy: boolean; saved: boolean }) {
  const { dirty, locked } = useEditor()
  return (
    <>
      <span aria-live="polite" className={cn('flex items-center gap-1.5 text-sm text-pebble transition-opacity duration-200', saved ? 'opacity-100' : 'opacity-0')}>
        {saved && (
          <>
            <Check className="h-4 w-4" aria-hidden="true" /> Gespeichert
          </>
        )}
      </span>
      <SpotlightButton type="submit" form={formId} disabled={busy || locked || !dirty} size="lg" className="h-12 min-w-[132px] rounded-lg px-7 text-base">
        {busy ? <LoadingDots label="Wird gespeichert" /> : 'Speichern'}
      </SpotlightButton>
    </>
  )
}

/** Footer of sections that save each step right away (pictures, special days, visibility). */
export function DoneBar({ note }: { note?: React.ReactNode }) {
  return (
    <>
      <span className="mr-auto text-sm text-pebble">{note ?? 'Änderungen werden sofort gespeichert.'}</span>
      <Button asChild className="h-12 min-w-[120px] rounded-lg px-7 text-base font-semibold lg:hidden">
        <EditorLink href={EDITOR_PATH}>Fertig</EditorLink>
      </Button>
    </>
  )
}
