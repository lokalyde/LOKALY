'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, ShieldCheck } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { TotpCodeField } from '@/components/auth/totp-code-field'
import { authErrorMessage } from '@shared/auth/errors'
import { totpCodeSchema } from '@shared/auth/schemas'
import { createClient } from '@/lib/supabase/client'

type Values = { code: string }
type Enrollment = { factorId: string; qrCode: string; secret: string }

interface MfaSetupProps {
  /** Called after the first code was confirmed. */
  onDone: () => void
  startLabel?: string
}

/**
 * PROJ-2: Set up two-factor sign-in with an authenticator app.
 * 1. "Einrichten" → QR code (image delivered by Supabase) + key to type in manually
 * 2. First code confirms the app → sign-in now has the higher security level
 */
export function MfaSetup({ onDone, startLabel = 'Zwei-Faktor-Anmeldung einrichten' }: MfaSetupProps) {
  const [enrollment, setEnrollment] = React.useState<Enrollment | null>(null)
  const [starting, setStarting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(totpCodeSchema), defaultValues: { code: '' } })

  async function start() {
    setStarting(true)
    setError(null)
    const supabase = createClient()
    // Remove half-finished earlier attempts first (they would block a new one).
    const { data: existing } = await supabase.auth.mfa.listFactors()
    for (const f of existing?.all ?? []) {
      if (f.status === 'unverified') await supabase.auth.mfa.unenroll({ factorId: f.id })
    }
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Authenticator-App' })
    setStarting(false)
    if (error || !data) {
      setError(authErrorMessage(error))
      return
    }
    setEnrollment({ factorId: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret })
  }

  async function verify({ code }: Values) {
    if (!enrollment) return
    setError(null)
    const { error } = await createClient().auth.mfa.challengeAndVerify({ factorId: enrollment.factorId, code })
    if (error) {
      setError(authErrorMessage(error))
      form.reset({ code: '' })
      setTimeout(() => form.setFocus('code'), 0)
      return
    }
    onDone()
  }

  if (!enrollment) {
    return (
      <div className="space-y-3">
        {error && (
          <Alert variant="destructive" role="alert">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <Button type="button" variant="outline" onClick={start} disabled={starting}>
          {starting ? <Loader2 className="animate-spin" aria-hidden="true" /> : <ShieldCheck aria-hidden="true" />}
          {startLabel}
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <ol className="list-inside list-decimal space-y-1 text-sm text-ink">
        <li>Öffne eine Authenticator-App (z. B. Google Authenticator, Microsoft Authenticator oder die Passwörter-App am iPhone).</li>
        <li>Scanne den QR-Code oder gib den Schlüssel von Hand ein.</li>
        <li>Gib den 6-stelligen Code aus der App unten ein.</li>
      </ol>
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- QR code is an inline SVG data URL from Supabase */}
        <img
          src={enrollment.qrCode}
          alt="QR-Code zum Einrichten der Authenticator-App"
          width={176}
          height={176}
          className="rounded-sm border border-linen bg-snow p-2"
        />
        <div className="space-y-1">
          <p className="text-xs text-pebble">Schlüssel zum Eintippen:</p>
          <code className="block break-all rounded-sm bg-paper px-2 py-1 font-mono text-xs text-ink">{enrollment.secret}</code>
        </div>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(verify)} className="space-y-4" noValidate>
          {error && (
            <Alert variant="destructive" role="alert">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <TotpCodeField control={form.control} name="code" onComplete={() => !form.formState.isSubmitting && form.handleSubmit(verify)()} />
          <Button type="submit" variant="brand" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
            Code bestätigen
          </Button>
        </form>
      </Form>
    </div>
  )
}

/** Shown after a successful setup. */
export function MfaActiveNotice() {
  return (
    <Alert role="status">
      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
      <AlertTitle>Zwei-Faktor-Anmeldung ist aktiv</AlertTitle>
      <AlertDescription>Ab der nächsten Anmeldung fragen wir nach dem Passwort zusätzlich den Code aus deiner App.</AlertDescription>
    </Alert>
  )
}
