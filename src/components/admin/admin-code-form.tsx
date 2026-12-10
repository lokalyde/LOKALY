'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Form } from '@/components/ui/form'
import { CodeInput } from '@/components/admin/code-input'
import { LoadingDots } from '@/components/loading-dots'
import { SpotlightButton } from '@/components/auth/spotlight-button'
import { authErrorMessage } from '@shared/auth/errors'
import { totpCodeSchema } from '@shared/auth/schemas'
import { safeNext } from '@/lib/auth/redirect'
import { createClient } from '@/lib/supabase/client'

type Values = { code: string }

/**
 * PROJ-4: Second step of the admin sign-in: the code from the authenticator app.
 * Sends itself as soon as six digits are typed (same check as PROJ-2's code form).
 */
export function AdminCodeForm({ next }: { next: string | null }) {
  const [error, setError] = React.useState<string | null>(null)
  // Stays true while the browser opens the next page, so the dots keep going.
  const [leaving, setLeaving] = React.useState(false)
  const form = useForm<Values>({ resolver: zodResolver(totpCodeSchema), defaultValues: { code: '' } })

  async function onSubmit({ code }: Values) {
    setError(null)
    const supabase = createClient()
    const { data: factors, error: listError } = await supabase.auth.mfa.listFactors()
    const factor = factors?.totp?.[0]
    if (listError || !factor) {
      setError(authErrorMessage(listError))
      return
    }
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code })
    if (error) {
      setError(authErrorMessage(error))
      form.reset({ code: '' })
      form.setFocus('code')
      return
    }
    setLeaving(true)
    window.location.assign(safeNext(next))
  }

  const submit = form.handleSubmit(onSubmit)
  const busy = form.formState.isSubmitting || leaving

  return (
    <Form {...form}>
      <form onSubmit={submit} className="space-y-5" noValidate>
        {error && (
          <Alert variant="destructive" role="alert" className="motion-safe:animate-fade-in">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <CodeInput control={form.control} name="code" label="6-stelliger Code" hideLabel autoFocus onComplete={() => !busy && submit()} />
        <SpotlightButton type="submit" size="form" className="font-semibold" disabled={busy}>
          {busy ? <LoadingDots label="Bestätigen …" /> : 'Bestätigen'}
        </SpotlightButton>
      </form>
    </Form>
  )
}
