'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { CircleCheck, CircleSlash, Hourglass, PartyPopper, ShieldCheck, Undo2 } from 'lucide-react'
import { EDITABLE, resumeStep, STATUS_LABELS, type SellerApplication } from '@shared/seller-application/application'
import { EmptyState } from '@/components/admin/empty-state'
import { SpotlightButton } from '@/components/auth/spotlight-button'
import { LoadingDots } from '@/components/loading-dots'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { BASE, stepHref, useApplication } from './application-context'
import { Frame } from './wizard'

const dateText = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso)) : ''

/** Wait for the application; send people without one (or with a draft) to the right place. */
function useLoaded(allow: (a: SellerApplication) => boolean) {
  const router = useRouter()
  const { application } = useApplication()
  const target =
    application === undefined ? null : !application ? stepHref('start') : allow(application) ? null : stepHref(resumeStep(application))
  React.useEffect(() => {
    if (target) router.replace(target)
  }, [target, router])
  return target || !application ? null : application
}

function Loading() {
  return (
    <Frame>
      <div className="flex flex-1 items-center justify-center py-24 text-pebble">
        <LoadingDots />
      </div>
    </Frame>
  )
}

/** Thanks page right after sending. */
export function ThanksView({ hasMfa }: { hasMfa: boolean }) {
  const application = useLoaded((a) => !EDITABLE.includes(a.status))
  if (!application) return <Loading />
  return (
    <Frame>
      <main className="mx-auto w-full max-w-xl px-6 pb-16">
        <EmptyState
          icon={PartyPopper}
          title="Danke! Wir prüfen deinen Antrag, meist innerhalb von 3 Werktagen."
          as="h1"
          size="large"
          action={
            <Button asChild variant="secondary" className="h-12 rounded-lg px-6 text-base">
              <Link href={`${BASE}/status`}>Zum Antrag</Link>
            </Button>
          }
        >
          Wir haben dir eine Bestätigung per E-Mail geschickt. Sobald wir geprüft haben, melden wir uns.
        </EmptyState>
        {!hasMfa && (
          <div className="flex gap-4 rounded-xl border border-linen p-5">
            <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-ink" strokeWidth={1.5} aria-hidden="true" />
            <div className="space-y-2">
              <p className="text-base font-semibold text-ink">Schütze dein Konto</p>
              <p className="text-base leading-normal text-pebble">
                Als Verkäufer:in empfehlen wir die Zwei-Faktor-Anmeldung. So kommt niemand an deinen Shop, auch wenn er dein Passwort kennt.
              </p>
              <Link href="/konto/einstellungen#zwei-faktor" className="inline-block text-base font-semibold text-ink underline underline-offset-4">
                Zwei-Faktor-Anmeldung einschalten
              </Link>
            </div>
          </div>
        )}
      </main>
    </Frame>
  )
}

/** State of a sent application: in review, approved, rejected, withdrawn. */
export function StatusView() {
  const router = useRouter()
  const { run, setApplication } = useApplication()
  const application = useLoaded((a) => !EDITABLE.includes(a.status))
  const [busy, setBusy] = React.useState(false)
  const [problem, setProblem] = React.useState<string | null>(null)
  if (!application) return <Loading />

  async function act(action: 'withdraw' | 'restart') {
    setBusy(true)
    setProblem(null)
    const result = await run((s) => (action === 'withdraw' ? s.withdraw() : s.restart()))
    setBusy(false)
    if (!result.ok) return setProblem(result.error)
    setApplication(result.value)
    if (action === 'restart') router.push(stepHref(resumeStep(result.value)))
  }

  const restart = (
    <SpotlightButton size="lg" onClick={() => act('restart')} disabled={busy} className="h-12 rounded-lg px-7 text-base">
      {busy ? <LoadingDots label="Wird vorbereitet" /> : 'Neuen Antrag stellen'}
    </SpotlightButton>
  )

  const a = application
  return (
    <Frame>
      <main className="mx-auto w-full max-w-xl px-6 pb-16">
        <div className="flex justify-center pt-8">
          <Badge variant="secondary" className="rounded-full px-3 py-1 text-sm">
            {STATUS_LABELS[a.status]}
          </Badge>
        </div>
        {a.status === 'in_pruefung' && (
          <EmptyState
            icon={Hourglass}
            as="h1"
            title="Wir prüfen deinen Antrag"
            action={
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" disabled={busy} className="h-12 rounded-lg px-6 text-base">
                    Antrag zurückziehen
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Antrag zurückziehen?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Wir prüfen deinen Antrag dann nicht weiter. Du kannst später einen neuen Antrag stellen, deine Angaben bleiben dafür erhalten.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Abbrechen</AlertDialogCancel>
                    <AlertDialogAction onClick={() => act('withdraw')}>Zurückziehen</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            }
          >
            „{a.businessName}“, gesendet am {dateText(a.submittedAt)}. Meist melden wir uns innerhalb von 3 Werktagen per E-Mail.
          </EmptyState>
        )}
        {a.status === 'freigegeben' && (
          <EmptyState icon={CircleCheck} as="h1" title="Willkommen bei LOKALY!">
            Dein Antrag für „{a.businessName}“ ist freigegeben. Als Nächstes richtest du deine Ladenseite ein.
          </EmptyState>
        )}
        {a.status === 'abgelehnt' && (
          <EmptyState icon={CircleSlash} as="h1" title="Dein Antrag wurde leider nicht freigegeben" action={restart}>
            {a.rejectionReason ? (
              <span className="block whitespace-pre-line text-left text-ink">{a.rejectionReason}</span>
            ) : (
              'Wenn sich etwas geändert hat, kannst du einen neuen Antrag stellen.'
            )}
          </EmptyState>
        )}
        {a.status === 'zurueckgezogen' && (
          <EmptyState icon={Undo2} as="h1" title="Du hast deinen Antrag zurückgezogen" action={restart}>
            Deine Angaben bleiben erhalten. Du kannst jederzeit einen neuen Antrag stellen.
          </EmptyState>
        )}
        {problem && (
          <p className="text-center text-sm font-medium text-destructive" role="alert">
            {problem}
          </p>
        )}
      </main>
    </Frame>
  )
}
