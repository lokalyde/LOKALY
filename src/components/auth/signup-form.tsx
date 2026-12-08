'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/auth/password-input'
import { authErrorMessage } from '@/lib/auth/errors'
import { safeNext } from '@/lib/auth/redirect'
import { PASSWORD_MIN, signUpSchema, type SignUpInput } from '@/lib/auth/schemas'
import { createClient } from '@/lib/supabase/client'

export const PENDING_EMAIL_KEY = 'lokaly:pending-confirmation-email'

interface SignUpFormProps {
  next?: string | null
}

export function SignUpForm({ next }: SignUpFormProps) {
  const router = useRouter()
  const [error, setError] = React.useState<string | null>(null)
  const form = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { firstName: '', email: '', password: '' },
  })

  async function onSubmit(values: SignUpInput) {
    setError(null)
    const callback = new URL('/auth/callback', window.location.origin)
    const target = safeNext(next, '')
    if (target) callback.searchParams.set('weiter', target)

    const { error } = await createClient().auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        emailRedirectTo: callback.toString(),
        data: { first_name: values.firstName },
      },
    })
    if (error) {
      setError(authErrorMessage(error))
      return
    }
    // Same result whether or not the address already had an account (Supabase does not tell).
    sessionStorage.setItem(PENDING_EMAIL_KEY, values.email)
    router.push(target ? `/registrieren/fast-geschafft?weiter=${encodeURIComponent(target)}` : '/registrieren/fast-geschafft')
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
          name="firstName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Vorname</FormLabel>
              <FormControl>
                <Input autoComplete="given-name" maxLength={50} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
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
              <FormLabel>Passwort</FormLabel>
              <FormControl>
                <PasswordInput autoComplete="new-password" {...field} />
              </FormControl>
              <FormDescription className="text-xs">Mindestens {PASSWORD_MIN} Zeichen.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <p className="text-xs text-pebble">
          Wie wir deine Daten verarbeiten, erklären wir in unserer{' '}
          <Link href="/datenschutz" className="text-ink underline underline-offset-4">
            Datenschutzerklärung
          </Link>
          .
        </p>
        <Button type="submit" variant="brand" size="form" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
          Konto anlegen
        </Button>
      </form>
    </Form>
  )
}
