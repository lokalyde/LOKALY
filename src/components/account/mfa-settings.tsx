'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, ShieldCheck } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import { MfaActiveNotice, MfaSetup } from '@/components/auth/mfa-setup'
import { TotpCodeField } from '@/components/auth/totp-code-field'
import { authErrorMessage } from '@shared/auth/errors'
import { totpCodeSchema } from '@shared/auth/schemas'
import { createClient } from '@/lib/supabase/client'

interface MfaSettingsProps {
  /** Verified authenticator app, if any */
  factorId: string | null
  /** Admins must keep two-factor sign-in */
  isAdmin: boolean
}

type Values = { code: string }

/** PROJ-2: Turn two-factor sign-in on (all users) or off (not admins; needs a current code). */
export function MfaSettings({ factorId, isAdmin }: MfaSettingsProps) {
  const router = useRouter()
  const [justEnabled, setJustEnabled] = React.useState(false)

  if (!factorId) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-ink">
          Schütze dein Konto zusätzlich: Nach dem Passwort fragen wir einen Code aus einer Authenticator-App ab.
          Empfohlen für Händler.
        </p>
        <MfaSetup
          onDone={() => {
            setJustEnabled(true)
            router.refresh()
          }}
        />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {justEnabled ? (
        <MfaActiveNotice />
      ) : (
        <div className="flex items-center gap-2 text-sm text-ink">
          <ShieldCheck className="h-4 w-4 text-tealy" aria-hidden="true" />
          Zwei-Faktor-Anmeldung
          <Badge variant="secondary" className="rounded-full bg-paper font-medium text-ink">
            aktiv
          </Badge>
        </div>
      )}
      {isAdmin ? (
        <p className="text-xs text-pebble">Für Admin-Konten ist die Zwei-Faktor-Anmeldung Pflicht und kann nicht ausgeschaltet werden.</p>
      ) : (
        <DisableMfaDialog factorId={factorId} onDone={() => router.refresh()} />
      )}
    </div>
  )
}

function DisableMfaDialog({ factorId, onDone }: { factorId: string; onDone: () => void }) {
  const [open, setOpen] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(totpCodeSchema), defaultValues: { code: '' } })

  async function onSubmit({ code }: Values) {
    setError(null)
    const supabase = createClient()
    const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({ factorId, code })
    if (verifyError) {
      setError(authErrorMessage(verifyError))
      form.reset({ code: '' })
      return
    }
    const { error } = await supabase.auth.mfa.unenroll({ factorId })
    if (error) {
      setError(authErrorMessage(error))
      return
    }
    setOpen(false)
    onDone()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) {
          setError(null)
          form.reset({ code: '' })
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">Ausschalten</Button>
      </DialogTrigger>
      <DialogContent className="rounded-lg sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Zwei-Faktor-Anmeldung ausschalten?</DialogTitle>
          <DialogDescription>
            Dein Konto ist dann nur noch durch das Passwort geschützt. Zur Bestätigung gib bitte den aktuellen Code ein.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {error && (
              <Alert variant="destructive" role="alert">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <TotpCodeField control={form.control} name="code" />
            <DialogFooter className="gap-2 sm:gap-0">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Abbrechen
              </Button>
              <Button type="submit" variant="destructive" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
                Ausschalten
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
