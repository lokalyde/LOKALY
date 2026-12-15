'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { TotpCodeField } from '@/components/auth/totp-code-field'
import { authErrorMessage } from '@shared/auth/errors'
import { safeNext } from '@/lib/auth/redirect'
import { totpCodeSchema } from '@shared/auth/schemas'
import { createClient } from '@/lib/supabase/client'

type Values = { code: string }

interface MfaChallengeFormProps {
  next?: string | null
}

/** PROJ-2: Second step after the password for accounts with two-factor sign-in. */
export function MfaChallengeForm({ next }: MfaChallengeFormProps) {
  const [error, setError] = React.useState<string | null>(null)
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
      // Wrong code: boxes empty again, cursor back in the first one.
      form.reset({ code: '' })
      setTimeout(() => form.setFocus('code'), 0)
      return
    }
    window.location.assign(safeNext(next))
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {error && (
          <Alert variant="destructive" role="alert">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <TotpCodeField
          control={form.control}
          name="code"
          label="Code aus deiner Authenticator-App"
          autoFocus
          onComplete={() => !form.formState.isSubmitting && form.handleSubmit(onSubmit)()}
        />
        <Button type="submit" variant="brand" size="form" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
          Bestätigen
        </Button>
      </form>
    </Form>
  )
}
