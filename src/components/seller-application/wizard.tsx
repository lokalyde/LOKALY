'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { CloudOff } from 'lucide-react'
import {
  EDITABLE,
  findStep,
  nextStep,
  phaseProgress,
  previousStep,
  resumeStep,
  type Phase,
  type SellerApplication,
} from '@shared/seller-application/application'
import { EmptyState } from '@/components/admin/empty-state'
import { LoadingDots } from '@/components/loading-dots'
import { SpotlightButton } from '@/components/auth/spotlight-button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { BASE, stepHref, useApplication } from './application-context'
import { StepContent } from './steps'

export const FORM_ID = 'antrag-schritt'

export interface StepProps {
  application: SellerApplication
  /** Saves the answers of this step and moves on */
  complete: (patch: Partial<SellerApplication>) => Promise<void>
  /** Reports a problem below the step (e.g. upload failed) */
  setError: (message: string | null) => void
  /** True while saving */
  busy: boolean
  /** Lets a step say whether "Überspringen" or "Weiter" fits (optional steps) */
  setHasAnswer: (value: boolean) => void
}

/**
 * PROJ-5: Frame of the seller application, after Airbnb's host onboarding:
 * slim header with "Speichern und beenden", one question per page sliding in,
 * three-part progress bar with "Zurück" / "Weiter" at the bottom.
 */
export function Wizard({ slug, back }: { slug: string; back: string | null }) {
  const router = useRouter()
  const { application, loadError, reload, run, setApplication, go, direction } = useApplication()
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [hasAnswer, setHasAnswer] = React.useState(true)
  const step = findStep(slug)
  const heading = React.useRef<HTMLDivElement>(null)

  // Wrong place? (no draft yet, application already sent, unknown step)
  const redirect = React.useMemo(() => {
    if (application === undefined) return null
    // Coming back later (e.g. menu "Verkäufer:in werden") after sending: status page, not thanks (2026-12-27)
    if (!step && application && !EDITABLE.includes(application.status)) return `${BASE}/status`
    if (!step) return stepHref(application ? resumeStep(application) : 'start')
    if (!application) return slug === 'start' ? null : stepHref('start')
    // Just sent from the overview: thanks page; otherwise the status page.
    if (!EDITABLE.includes(application.status)) return slug === 'ueberblick' && application.status === 'in_pruefung' ? `${BASE}/danke` : `${BASE}/status`
    return null
  }, [application, step, slug])

  React.useEffect(() => {
    if (redirect) router.replace(redirect)
  }, [redirect, router])

  React.useEffect(() => {
    setError(null)
    // hasAnswer is not reset here: child effects run first, so optional steps report it themselves.
    // Screen readers and keyboard users start at the new question.
    heading.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }, [slug])

  if (loadError) {
    return (
      <Frame>
        <EmptyState
          icon={CloudOff}
          title="Konnte nicht geladen werden"
          action={<Button variant="secondary" onClick={reload}>Erneut versuchen</Button>}
        >
          Bitte prüfe deine Internetverbindung.
        </EmptyState>
      </Frame>
    )
  }
  if (application === undefined || redirect || !step) {
    return (
      <Frame>
        <div className="flex flex-1 items-center justify-center py-24 text-pebble">
          <LoadingDots />
        </div>
      </Frame>
    )
  }

  const backTo = back === 'ueberblick' && slug !== 'ueberblick' ? 'ueberblick' : null
  const following = backTo ?? nextStep(slug)?.slug ?? 'ueberblick'
  const previous = previousStep(slug)

  async function complete(patch: Partial<SellerApplication>) {
    setBusy(true)
    setError(null)
    const visited = application && step?.optional && !application.visitedSteps.includes(slug) ? [...application.visitedSteps, slug] : undefined
    const result = await run((s) => (application ? s.save({ ...patch, ...(visited ? { visitedSteps: visited } : {}) }) : s.start()))
    setBusy(false)
    if (!result.ok) return setError(result.error)
    setApplication(result.value)
    go(following, slug)
  }

  const props: StepProps = { application: application as SellerApplication, complete, setError, busy, setHasAnswer }
  const isStart = slug === 'start'
  const isOverview = slug === 'ueberblick'

  // "Speichern und beenden": the draft is saved; "Verkäufer:in werden" in the header leads back
  // to it (BUG-2 of PROJ-52 – the old account section no longer exists).
  return (
    <Frame onSaveAndExit={application ? () => router.push('/') : undefined}>
      <main className="flex flex-1 flex-col">
        <div
          key={slug}
          ref={heading}
          className={cn(
            'mx-auto w-full flex-1 px-6 pb-40 pt-8 md:pt-16',
            isStart ? 'max-w-[1120px]' : 'max-w-[640px]',
            direction === 'back' ? 'motion-safe:animate-step-back' : 'motion-safe:animate-step-forward',
          )}
        >
          <StepContent slug={slug} {...props} application={application as SellerApplication} />
          {error && (
            <Alert variant="destructive" role="alert" className="mt-6 motion-safe:animate-fade-in">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>
      </main>

      <footer className="fixed inset-x-0 bottom-0 z-30 bg-snow">
        {!isStart && <Progress phase={step.phase} slug={slug} />}
        <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-6 md:px-12">
          {previous && !isStart ? (
            <button
              type="button"
              onClick={() => go(backTo ? 'ueberblick' : previous.slug, slug)}
              className="rounded-md px-2 py-2 text-base font-semibold text-ink underline underline-offset-4 transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {backTo ? 'Zum Überblick' : 'Zurück'}
            </button>
          ) : (
            <span />
          )}
          {!isOverview && (
            <SpotlightButton type="submit" form={FORM_ID} disabled={busy} size="lg" className="h-12 min-w-[132px] rounded-lg px-7 text-base">
              {busy ? (
                <LoadingDots label="Wird gespeichert" />
              ) : isStart ? (
                'Los geht’s'
              ) : step.optional && !hasAnswer ? (
                'Überspringen'
              ) : backTo ? (
                'Speichern'
              ) : (
                'Weiter'
              )}
            </SpotlightButton>
          )}
        </div>
      </footer>
    </Frame>
  )
}

/** Header of the application: logo and "Speichern und beenden". */
export function Frame({ children, onSaveAndExit }: { children: React.ReactNode; onSaveAndExit?: () => void }) {
  return (
    <div className="flex min-h-dvh flex-col bg-snow">
      <header className="mx-auto flex h-20 w-full max-w-[1440px] items-center justify-between px-6 md:px-12">
        <Link href="/" className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Image src="/brand/lokaly-teal.svg" alt="LOKALY – zur Startseite" width={104} height={23} priority />
        </Link>
        {onSaveAndExit && (
          <Button variant="outline" onClick={onSaveAndExit} className="h-9 rounded-full border-linen px-4 text-sm font-semibold hover:border-ink hover:bg-snow">
            Speichern und beenden
          </Button>
        )}
      </header>
      {children}
    </div>
  )
}

/** Three bars, one per phase, filling up as the person moves on (as on Airbnb). */
function Progress({ phase, slug }: { phase: Phase | null; slug: string }) {
  const phases: Phase[] = [1, 2, 3]
  const all = slug === 'ueberblick'
  return (
    <div className="mx-auto grid max-w-[1440px] grid-cols-3 gap-2 px-0" aria-hidden="true">
      {phases.map((p) => {
        const value = all || (phase !== null && p < phase) ? 1 : p === phase ? phaseProgress(p, slug) : 0
        return (
          <div key={p} className="h-1.5 overflow-hidden bg-linen">
            <div
              className="h-full bg-ink transition-[width] duration-300 [transition-timing-function:cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none"
              style={{ width: `${Math.round(value * 100)}%` }}
            />
          </div>
        )
      })}
    </div>
  )
}
