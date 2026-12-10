'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, ChevronDown, Copy, RotateCw } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Form } from '@/components/ui/form'
import { Skeleton } from '@/components/ui/skeleton'
import { CodeInput } from '@/components/admin/code-input'
import { LoadingDots } from '@/components/loading-dots'
import { SpotlightButton } from '@/components/auth/spotlight-button'
import { authErrorMessage } from '@shared/auth/errors'
import { totpCodeSchema } from '@shared/auth/schemas'
import { createClient } from '@/lib/supabase/client'

type Values = { code: string }
type Enrollment = { factorId: string; qrCode: string; secret: string }

/** One numbered step: number in a soft circle, title, then its content. */
function Step({ number, title, children }: { number: number; title: string; children?: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <span
        aria-hidden="true"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-tealy/10 text-sm font-semibold text-tealy"
      >
        {number}
      </span>
      <div className="min-w-0 flex-1 space-y-3 pt-0.5">
        <h2 className="text-base font-medium leading-tight text-ink">{title}</h2>
        {children}
      </div>
    </li>
  )
}

/** The key spelled out in groups of four, with a copy button. */
function ManualKey({ secret }: { secret: string }) {
  const [copied, setCopied] = React.useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(secret)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked: the key stays visible to copy by hand.
    }
  }
  return (
    <Collapsible>
      <CollapsibleTrigger className="group inline-flex items-center gap-1 rounded-sm text-left text-sm text-pebble underline-offset-4 hover:text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        Scannen klappt nicht? Schlüssel anzeigen
        <ChevronDown className="h-4 w-4 transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" />
      </CollapsibleTrigger>
      <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none">
        <div className="mt-3 flex items-center gap-2 rounded-sm bg-paper p-2 pl-3">
          <code aria-label="Schlüssel" className="min-w-0 flex-1 font-mono text-sm tracking-wider text-ink [word-spacing:0.15em]">
            {secret.match(/.{1,4}/g)?.join(' ')}
          </code>
          <Button type="button" variant="ghost" size="sm" onClick={copy} className="shrink-0">
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {copied ? 'Kopiert' : 'Kopieren'}
          </Button>
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

/**
 * PROJ-4: Required two-factor setup for admins, as three clear steps.
 * The QR code is created right away (no extra click). Sends the first code as soon
 * as six digits are typed; afterwards the admin start page opens.
 */
export function AdminMfaSetup() {
  const [enrollment, setEnrollment] = React.useState<Enrollment | null>(null)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  // Stays true while the browser opens the next page, so the dots keep going.
  const [leaving, setLeaving] = React.useState(false)
  const started = React.useRef(false)
  const form = useForm<Values>({ resolver: zodResolver(totpCodeSchema), defaultValues: { code: '' } })

  const start = React.useCallback(async () => {
    setLoadError(null)
    const supabase = createClient()
    // Remove half-finished earlier attempts first (they would block a new one).
    const { data: existing } = await supabase.auth.mfa.listFactors()
    for (const f of existing?.all ?? []) {
      if (f.status === 'unverified') await supabase.auth.mfa.unenroll({ factorId: f.id })
    }
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Authenticator-App' })
    if (error || !data) {
      setLoadError(authErrorMessage(error))
      return
    }
    setEnrollment({ factorId: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret })
  }, [])

  React.useEffect(() => {
    // Once only, also when React runs effects twice during development.
    if (started.current) return
    started.current = true
    void start()
  }, [start])

  async function verify({ code }: Values) {
    if (!enrollment) return
    setError(null)
    const { error } = await createClient().auth.mfa.challengeAndVerify({ factorId: enrollment.factorId, code })
    if (error) {
      setError(authErrorMessage(error))
      form.reset({ code: '' })
      form.setFocus('code')
      return
    }
    setLeaving(true)
    window.location.assign('/')
  }

  const submit = form.handleSubmit(verify)
  const busy = form.formState.isSubmitting || leaving

  return (
    <ol className="space-y-7">
      <Step number={1} title="Authenticator-App öffnen">
        <p className="text-sm text-pebble">Zum Beispiel die Passwörter-App am iPhone, Google Authenticator oder 1Password.</p>
      </Step>

      <Step number={2} title="QR-Code scannen">
        {loadError ? (
          <Alert variant="destructive" role="alert" className="motion-safe:animate-fade-in">
            <AlertDescription className="space-y-3">
              <p>{loadError}</p>
              <Button type="button" variant="outline" size="sm" onClick={() => void start()}>
                <RotateCw aria-hidden="true" />
                Erneut versuchen
              </Button>
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-3">
            <div className="flex h-[200px] w-[200px] items-center justify-center rounded-[14px] border border-linen bg-snow p-3">
              {enrollment ? (
                // eslint-disable-next-line @next/next/no-img-element -- QR code is an inline SVG data URL from Supabase
                <img src={enrollment.qrCode} alt="QR-Code zum Einrichten der Authenticator-App" width={176} height={176} className="motion-safe:animate-fade-in" />
              ) : (
                <Skeleton className="h-[176px] w-[176px]" aria-label="QR-Code wird erstellt" />
              )}
            </div>
            {enrollment && <ManualKey secret={enrollment.secret} />}
          </div>
        )}
      </Step>

      <Step number={3} title="Code eingeben">
        <p className="text-sm text-pebble">Die App zeigt jetzt einen 6-stelligen Code für LOKALY. Er wechselt alle 30 Sekunden.</p>
        <Form {...form}>
          <form onSubmit={submit} className="space-y-4" noValidate>
            {error && (
              <Alert variant="destructive" role="alert" className="motion-safe:animate-fade-in">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <CodeInput control={form.control} name="code" label="6-stelliger Code" hideLabel onComplete={() => !busy && submit()} />
            <SpotlightButton type="submit" size="form" className="font-semibold" disabled={busy || !enrollment}>
              {busy ? <LoadingDots label="Bestätigen und loslegen …" /> : 'Bestätigen und loslegen'}
            </SpotlightButton>
          </form>
        </Form>
      </Step>
    </ol>
  )
}
