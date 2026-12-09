'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { z } from 'zod'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/auth/password-input'
import { bigInput } from '@/components/auth/styles'
import { authErrorMessage } from '@shared/auth/errors'
import { emailOnlySchema } from '@shared/auth/schemas'
import { safeNext } from '@/lib/auth/redirect'
import { createClient } from '@/lib/supabase/client'

const schema = emailOnlySchema.extend({ password: z.string().min(1, 'Bitte gib dein Passwort ein.') })
type Values = z.infer<typeof schema>

interface AdminSignInFormProps {
  next: string | null
  notice: { tone: 'error' | 'info'; text: string } | null
  /** Address of the shop: passwords are reset there, people without admin role go there. */
  shopUrl: string
}

/**
 * PROJ-4: Admin sign-in with e-mail and password (no sign-up, no Apple/Google).
 * Afterwards the proxy takes over: code page, two-factor setup, or "Kein Zugang"
 * for accounts without the admin role. Wrong details get the same neutral message
 * as on lokaly.de, so nobody learns whether an account exists or is an admin.
 */
export function AdminSignInForm({ next, notice, shopUrl }: AdminSignInFormProps) {
  const [error, setError] = React.useState<string | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } })

  async function onSubmit({ email, password }: Values) {
    setError(null)
    const { data, error } = await createClient().auth.signInWithPassword({ email, password })
    if (error || !data.session) {
      setError(authErrorMessage(error))
      form.resetField('password')
      return
    }
    // Full page load, so the proxy sees the new sign-in and asks for the code.
    window.location.href = safeNext(next)
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {notice && !error && (
          <Alert variant={notice.tone === 'error' ? 'destructive' : 'default'} role={notice.tone === 'error' ? 'alert' : 'status'}>
            <AlertDescription className="space-y-1">
              <p>{notice.text}</p>
              {notice.tone === 'error' && (
                <a href={shopUrl} className="font-medium text-ink underline underline-offset-4">
                  Zu lokaly.de
                </a>
              )}
            </AlertDescription>
          </Alert>
        )}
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
              <FormLabel>E-Mail-Adresse</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="username" inputMode="email" autoFocus className={bigInput} {...field} />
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
                <PasswordInput autoComplete="current-password" className={bigInput} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" variant="brand" size="form" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
          Anmelden
        </Button>
        <div className="text-center">
          <a href={`${shopUrl}/passwort-vergessen`} className="text-sm text-ink underline underline-offset-4">
            Passwort vergessen?
          </a>
        </div>
      </form>
    </Form>
  )
}
