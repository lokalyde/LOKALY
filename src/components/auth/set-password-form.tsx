'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { PasswordInput } from '@/components/auth/password-input'
import { bigInput } from '@/components/auth/styles'
import { authErrorMessage } from '@shared/auth/errors'
import { PASSWORD_MIN, setPasswordSchema } from '@shared/auth/schemas'
import { createClient } from '@/lib/supabase/client'

type Values = { password: string }

/** PROJ-2: Target of the "Passwort zurücksetzen" e-mail. The link has already signed the person in. */
export function SetPasswordForm() {
  const [error, setError] = React.useState<string | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(setPasswordSchema), defaultValues: { password: '' } })

  async function onSubmit({ password }: Values) {
    setError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      setError(authErrorMessage(error))
      return
    }
    // A reset usually means the old password may be known to someone else: sign out everywhere else.
    await supabase.auth.signOut({ scope: 'others' })
    window.location.assign('/?passwort=neu')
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
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="sr-only">Neues Passwort</FormLabel>
              <FormControl>
                <PasswordInput autoComplete="new-password" autoFocus placeholder="Neues Passwort" className={bigInput} {...field} />
              </FormControl>
              <FormDescription className="text-xs">Mindestens {PASSWORD_MIN} Zeichen.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" variant="brand" size="form" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
          Passwort speichern
        </Button>
      </form>
    </Form>
  )
}
