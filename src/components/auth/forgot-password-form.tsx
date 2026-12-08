'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, MailCheck } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { bigInput } from '@/components/auth/styles'
import { authErrorMessage } from '@shared/auth/errors'
import { emailOnlySchema } from '@shared/auth/schemas'
import { createClient } from '@/lib/supabase/client'

type Values = { email: string }

/** PROJ-2: Always shows the same confirmation – never reveals whether an account exists. */
export function ForgotPasswordForm() {
  const [sent, setSent] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(emailOnlySchema), defaultValues: { email: '' } })

  async function onSubmit({ email }: Values) {
    setError(null)
    const callback = new URL('/auth/callback', window.location.origin)
    callback.searchParams.set('weiter', '/passwort-neu')
    const { error } = await createClient().auth.resetPasswordForEmail(email, { redirectTo: callback.toString() })
    // Only the per-device request limit is shown. Everything else – including the
    // e-mail sending limit, which only hits existing accounts – looks like success,
    // so the page never reveals whether an address is registered.
    if (error?.code === 'over_request_rate_limit') {
      setError(authErrorMessage(error))
      return
    }
    setSent(true)
  }

  if (sent) {
    return (
      <Alert role="status">
        <MailCheck className="h-4 w-4" aria-hidden="true" />
        <AlertTitle>Schau in dein Postfach</AlertTitle>
        <AlertDescription>
          Falls es zu dieser Adresse ein Konto gibt, haben wir dir einen Link zum Zurücksetzen geschickt. Bitte prüfe auch den
          Spam-Ordner. Keine E-Mail bekommen? Versuche es in ein paar Minuten noch einmal.
        </AlertDescription>
      </Alert>
    )
  }

  return (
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
              <FormLabel className="sr-only">E-Mail-Adresse</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="email" inputMode="email" placeholder="E-Mail-Adresse" className={bigInput} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" variant="brand" size="form" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
          Link anfordern
        </Button>
      </form>
    </Form>
  )
}
