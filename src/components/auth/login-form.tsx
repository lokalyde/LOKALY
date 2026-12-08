'use client'

import * as React from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/auth/password-input'
import { ResendConfirmationButton } from '@/components/auth/resend-confirmation-button'
import { authErrorMessage } from '@/lib/auth/errors'
import { safeNext } from '@/lib/auth/redirect'
import { signInSchema, type SignInInput } from '@/lib/auth/schemas'
import { createClient } from '@/lib/supabase/client'

interface LoginFormProps {
  next?: string | null
}

export function LoginForm({ next }: LoginFormProps) {
  const [error, setError] = React.useState<string | null>(null)
  const [unconfirmedEmail, setUnconfirmedEmail] = React.useState<string | null>(null)
  const form = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  })

  async function onSubmit(values: SignInInput) {
    setError(null)
    setUnconfirmedEmail(null)
    const { error } = await createClient().auth.signInWithPassword(values)
    if (error) {
      if (error.code === 'email_not_confirmed') setUnconfirmedEmail(values.email)
      setError(authErrorMessage(error))
      form.resetField('password')
      return
    }
    // Full page load so the server (and the two-factor check) sees the new sign-in.
    window.location.href = safeNext(next)
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {error && (
          <Alert variant={unconfirmedEmail ? 'default' : 'destructive'} role="alert">
            <AlertDescription className="space-y-3">
              <p>{error}</p>
              {unconfirmedEmail && <ResendConfirmationButton email={unconfirmedEmail} next={next} />}
            </AlertDescription>
          </Alert>
        )}
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>E-Mail</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="email" inputMode="email" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-baseline justify-between">
                <FormLabel>Passwort</FormLabel>
                <Link href="/passwort-vergessen" className="text-xs text-pebble underline-offset-4 hover:text-ink hover:underline">
                  Passwort vergessen?
                </Link>
              </div>
              <FormControl>
                <PasswordInput autoComplete="current-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" variant="brand" size="form" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
          Anmelden
        </Button>
      </form>
    </Form>
  )
}
