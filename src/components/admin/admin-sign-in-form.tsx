'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/auth/password-input'
import { LoadingDots } from '@/components/loading-dots'
import { SpotlightButton } from '@/components/auth/spotlight-button'
import { floatingInput, floatingLabel } from '@/components/auth/styles'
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
  // Stays true while the browser opens the next page, so the dots keep going.
  const [leaving, setLeaving] = React.useState(false)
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
    setLeaving(true)
    window.location.assign(safeNext(next))
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {notice && !error && (
          <Alert variant={notice.tone === 'error' ? 'destructive' : 'default'} role={notice.tone === 'error' ? 'alert' : 'status'} className="motion-safe:animate-fade-in">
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
          <Alert variant="destructive" role="alert" className="motion-safe:animate-fade-in">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <div className="group relative">
                <FormControl>
                  <Input type="email" autoComplete="username" inputMode="email" autoFocus placeholder=" " className={floatingInput} {...field} />
                </FormControl>
                <FormLabel className={floatingLabel}>E-Mail-Adresse</FormLabel>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <div className="group relative">
                <FormControl>
                  <PasswordInput autoComplete="current-password" placeholder=" " className={`${floatingInput} pr-12`} {...field} />
                </FormControl>
                <FormLabel className={floatingLabel}>Passwort</FormLabel>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <SpotlightButton type="submit" size="form" className="font-semibold" disabled={form.formState.isSubmitting || leaving}>
          {form.formState.isSubmitting || leaving ? <LoadingDots label="Anmelden …" /> : 'Anmelden'}
        </SpotlightButton>
        <div className="text-center">
          <a href={`${shopUrl}/passwort-vergessen`} className="text-sm text-ink underline underline-offset-4">
            Passwort vergessen?
          </a>
        </div>
      </form>
    </Form>
  )
}
