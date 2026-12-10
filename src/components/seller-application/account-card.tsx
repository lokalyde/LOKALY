'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { missingSteps, resumeStep, STATUS_LABELS, type SellerApplication } from '@shared/seller-application/application'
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
import { Skeleton } from '@/components/ui/skeleton'
import { createClient } from '@/lib/supabase/client'
import { ApplicationProvider, BASE, stepHref, useApplication } from './application-context'

/** PROJ-5: "Verkäufer:in werden" on the account settings page (start, continue, state). */
export function SellerApplicationCard({ userId, isMerchant }: { userId: string; isMerchant: boolean }) {
  if (isMerchant) {
    // PROJ-6: approved. The shop editor (PROJ-7) takes over from here.
    return (
      <div className="space-y-4">
        <p className="text-sm text-pebble">Du bist als Verkäufer:in freigegeben. Als Nächstes richtest du deine Ladenseite ein.</p>
        <div className="space-y-1.5">
          <Button className="rounded-lg" disabled>
            Ladenseite einrichten
          </Button>
          <p className="text-xs text-pebble">Der Shop-Editor kommt in Kürze. Wir sagen dir per Mail Bescheid.</p>
        </div>
      </div>
    )
  }
  return (
    <ApplicationProvider userId={userId}>
      <CardBody />
    </ApplicationProvider>
  )
}

function describe(a: SellerApplication): string {
  switch (a.status) {
    case 'entwurf': {
      const open = missingSteps(a).length
      return open ? `Angefangen. Es fehlen noch ${open} Angaben.` : 'Alles ausgefüllt. Du musst den Antrag nur noch absenden.'
    }
    case 'rueckfrage':
      return 'Wir haben eine Rückfrage zu deinem Antrag.'
    case 'in_pruefung':
      return 'Wir prüfen deinen Antrag, meist innerhalb von 3 Werktagen.'
    case 'freigegeben':
      return 'Du bist als Verkäufer:in freigegeben.'
    case 'abgelehnt':
      return 'Dein Antrag wurde nicht freigegeben.'
    case 'zurueckgezogen':
      return 'Du hast deinen Antrag zurückgezogen.'
  }
}

function CardBody() {
  const { application, loadError, reload, run, setApplication } = useApplication()
  const [busy, setBusy] = React.useState(false)
  const [problem, setProblem] = React.useState<string | null>(null)
  const router = useRouter()
  const refreshed = React.useRef(false)
  const approved = application?.status === 'freigegeben'

  // PROJ-6: approved, but this sign-in does not carry the merchant role yet (it is renewed
  // only about once an hour). Fetch a fresh sign-in once, then the page shows "Ladenseite einrichten".
  React.useEffect(() => {
    if (!approved || refreshed.current) return
    refreshed.current = true
    createClient()
      .auth.refreshSession()
      .then(({ error }) => {
        if (!error) router.refresh()
      })
  }, [approved, router])

  if (loadError) {
    return (
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-pebble">Konnte nicht geladen werden.</p>
        <Button variant="secondary" size="sm" onClick={reload}>Erneut versuchen</Button>
      </div>
    )
  }
  if (application === undefined) return <Skeleton className="h-10 w-full" />

  if (!application) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-pebble">
          Du hast einen Laden und stellst deine Produkte selbst her? Verkaufe sie auf LOKALY, ohne Provision.
        </p>
        <Button asChild className="rounded-lg">
          <Link href={stepHref('start')}>Jetzt loslegen</Link>
        </Button>
      </div>
    )
  }

  async function discard() {
    setBusy(true)
    setProblem(null)
    const result = await run((s) => s.discard())
    setBusy(false)
    if (!result.ok) return setProblem(result.error)
    setApplication(null)
  }

  const editable = application.status === 'entwurf' || application.status === 'rueckfrage'
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant="secondary" className="rounded-full">{STATUS_LABELS[application.status]}</Badge>
        {application.businessName && <span className="text-sm font-medium text-ink">{application.businessName}</span>}
      </div>
      <p className="text-sm text-pebble">{describe(application)}</p>
      <div className="flex flex-wrap gap-3">
        <Button asChild className="rounded-lg">
          <Link href={editable ? stepHref(resumeStep(application)) : `${BASE}/status`}>{editable ? 'Weitermachen' : 'Antrag ansehen'}</Link>
        </Button>
        {application.status === 'entwurf' && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" disabled={busy} className="rounded-lg">
                {busy ? <LoadingDots label="Wird verworfen" /> : 'Entwurf verwerfen'}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Entwurf verwerfen?</AlertDialogTitle>
                <AlertDialogDescription>
                  Deine Angaben, Fotos und die Gewerbeanmeldung werden gelöscht. Das kann nicht rückgängig gemacht werden.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Abbrechen</AlertDialogCancel>
                <AlertDialogAction onClick={discard} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Verwerfen
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
      {problem && <p className="text-sm font-medium text-destructive" role="alert">{problem}</p>}
    </div>
  )
}
