'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { authErrorMessage } from '@shared/auth/errors'
import { emailOnlySchema } from '@shared/auth/schemas'
import { createClient } from '@/lib/supabase/client'

type Values = { email: string }

/** PROJ-2: New address only becomes active after confirming the link sent to it. */
export function EmailChangeForm({
  currentEmail,
  onDone,
  onDirtyChange,
}: {
  currentEmail: string
  /** PROJ-53: called with the new address once the confirmation mail is sent */
  onDone?: (sentTo: string) => void
  onDirtyChange?: (dirty: boolean) => void
}) {
  const [error, setError] = React.useState<string | null>(null)
  const [sentTo, setSentTo] = React.useState<string | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(emailOnlySchema), defaultValues: { email: '' } })

  // PROJ-53: the settings row asks before unsaved changes are lost
  const isDirty = form.formState.isDirty
  React.useEffect(() => onDirtyChange?.(isDirty), [isDirty, onDirtyChange])

  async function onSubmit({ email }: Values) {
    setError(null)
    if (email.toLowerCase() === currentEmail.toLowerCase()) {
      form.setError('email', { message: 'Das ist schon deine aktuelle E-Mail-Adresse.' })
      return
    }
    const callback = new URL('/auth/callback', window.location.origin)
    callback.searchParams.set('weiter', '/konto/einstellungen/persoenliche-daten?email=bestaetigt')
    const { error } = await createClient().auth.updateUser({ email }, { emailRedirectTo: callback.toString() })
    if (error) {
      setError(authErrorMessage(error))
      return
    }
    form.reset({ email: '' })
    if (onDone) return onDone(email)
    setSentTo(email)
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink">
        Aktuell: <span className="font-medium">{currentEmail}</span>
      </p>
      {sentTo && (
        <Alert role="status">
          <AlertDescription>
            Fast fertig: Bitte bestätige den Link, den wir an <strong className="font-semibold">{sentTo}</strong> geschickt
            haben. Bis dahin gilt deine bisherige Adresse.
          </AlertDescription>
        </Alert>
      )}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {error && (
            <Alert variant="destructive" role="alert">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Neue E-Mail-Adresse</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="email" inputMode="email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" variant="outline" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
            E-Mail-Adresse ändern
          </Button>
        </form>
      </Form>
    </div>
  )
}
