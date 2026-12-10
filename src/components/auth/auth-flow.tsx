'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronLeft, Loader2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { AuthCard } from '@/components/auth/auth-card'
import { OAuthButtons, OrDivider } from '@/components/auth/oauth-buttons'
import { PasswordInput } from '@/components/auth/password-input'
import { ResendConfirmationButton } from '@/components/auth/resend-confirmation-button'
import { bigInput } from '@/components/auth/styles'
import { PENDING_EMAIL_KEY } from '@/lib/auth/constants'
import { authErrorMessage } from '@shared/auth/errors'
import { safeNext } from '@/lib/auth/redirect'
import { emailOnlySchema, firstNameSchema, newPasswordSchema, PASSWORD_MIN } from '@shared/auth/schemas'
import { createClient } from '@/lib/supabase/client'
import { z } from 'zod'

type Step = 'email' | 'password' | 'signup'

interface AuthFlowProps {
  next?: string | null
  /** "/registrieren" starts the same flow but goes straight to "Konto anlegen" after the e-mail */
  intent?: 'signin' | 'signup'
}

const TITLES: Record<Step, string> = {
  email: 'Anmelden oder registrieren',
  password: 'Mit Passwort anmelden',
  signup: 'Konto anlegen',
}


/**
 * PROJ-2: One entry point for signing in and signing up.
 * 1. E-mail → "Weiter"   (or Google/Apple)
 * 2. Everyone gets the SAME next step: password to sign in, plus "Neu bei LOKALY? Konto anlegen".
 *    We never look up whether the address is registered, so nobody can probe for accounts.
 */
export function AuthFlow({ next, intent = 'signin' }: AuthFlowProps) {
  const [step, setStep] = React.useState<Step>('email')
  const [email, setEmail] = React.useState('')

  const back = (
    <button
      type="button"
      onClick={() => setStep('email')}
      className="inline-flex items-center gap-1 text-sm text-pebble underline-offset-4 hover:text-ink hover:underline"
    >
      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      <span>
        {email} <span className="sr-only">– andere E-Mail-Adresse verwenden</span>
      </span>
    </button>
  )

  return (
    <AuthCard title={TITLES[step]}>
      {step === 'email' && (
        <>
          <EmailStep
            defaultEmail={email}
            onContinue={(value) => {
              setEmail(value)
              setStep(intent === 'signup' ? 'signup' : 'password')
            }}
          />
          <OrDivider />
          <OAuthButtons next={next} />
        </>
      )}
      {step === 'password' && (
        <>
          <div className="flex justify-center">{back}</div>
          <PasswordStep email={email} next={next} />
          <div className="space-y-2 border-t border-linen pt-5 text-center">
            <p className="text-sm text-pebble">Neu bei LOKALY?</p>
            <Button type="button" variant="outline" size="form" className="border-ink" onClick={() => setStep('signup')}>
              Konto anlegen
            </Button>
          </div>
        </>
      )}
      {step === 'signup' && (
        <>
          <div className="flex justify-center">{back}</div>
          <SignUpStep email={email} next={next} />
          <p className="text-center text-sm text-pebble">
            Schon ein Konto?{' '}
            <button type="button" onClick={() => setStep('password')} className="font-medium text-ink underline underline-offset-4">
              Anmelden
            </button>
          </p>
        </>
      )}
    </AuthCard>
  )
}

function ErrorAlert({ children }: { children: React.ReactNode }) {
  return (
    <Alert variant="destructive" role="alert">
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  )
}

function EmailStep({ defaultEmail, onContinue }: { defaultEmail: string; onContinue: (email: string) => void }) {
  const form = useForm<{ email: string }>({ resolver: zodResolver(emailOnlySchema), defaultValues: { email: defaultEmail } })
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(({ email }) => onContinue(email))} className="space-y-4" noValidate>
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="sr-only">E-Mail-Adresse</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="E-Mail-Adresse"
                  autoFocus
                  className={bigInput}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" variant="brand" size="form">
          Weiter
        </Button>
      </form>
    </Form>
  )
}

const passwordStepSchema = z.object({ password: z.string().min(1, 'Bitte gib dein Passwort ein.') })

function PasswordStep({ email, next }: { email: string; next?: string | null }) {
  const [error, setError] = React.useState<string | null>(null)
  const [unconfirmed, setUnconfirmed] = React.useState(false)
  const form = useForm<{ password: string }>({ resolver: zodResolver(passwordStepSchema), defaultValues: { password: '' } })

  async function onSubmit({ password }: { password: string }) {
    setError(null)
    setUnconfirmed(false)
    const { error } = await createClient().auth.signInWithPassword({ email, password })
    if (error) {
      setUnconfirmed(error.code === 'email_not_confirmed')
      setError(authErrorMessage(error))
      form.reset({ password: '' })
      return
    }
    // Full page load so the server (and the two-factor check) sees the new sign-in.
    window.location.assign(safeNext(next))
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {error && (
          <Alert variant={unconfirmed ? 'default' : 'destructive'} role="alert">
            <AlertDescription className="space-y-3">
              <p>{error}</p>
              {unconfirmed && <ResendConfirmationButton email={email} next={next} />}
            </AlertDescription>
          </Alert>
        )}
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="sr-only">Passwort</FormLabel>
              <FormControl>
                <PasswordInput autoComplete="current-password" placeholder="Passwort" autoFocus className={bigInput} {...field} />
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
          <Link href="/passwort-vergessen" className="text-sm text-ink underline underline-offset-4">
            Passwort vergessen?
          </Link>
        </div>
      </form>
    </Form>
  )
}

const signUpStepSchema = z.object({ firstName: firstNameSchema, password: newPasswordSchema })

function SignUpStep({ email, next }: { email: string; next?: string | null }) {
  const router = useRouter()
  const [error, setError] = React.useState<string | null>(null)
  const form = useForm<{ firstName: string; password: string }>({
    resolver: zodResolver(signUpStepSchema),
    defaultValues: { firstName: '', password: '' },
  })

  async function onSubmit(values: { firstName: string; password: string }) {
    setError(null)
    const callback = new URL('/auth/callback', window.location.origin)
    const target = safeNext(next, '')
    if (target) callback.searchParams.set('weiter', target)

    const { error } = await createClient().auth.signUp({
      email,
      password: values.password,
      options: { emailRedirectTo: callback.toString(), data: { first_name: values.firstName } },
    })
    // The e-mail sending limit only applies when a mail would really be sent (new
    // address), so it is treated like success: otherwise the reply would reveal
    // whether the address is already registered. "Fast geschafft" offers "Erneut senden".
    if (error && error.code !== 'over_email_send_rate_limit') {
      setError(authErrorMessage(error))
      return
    }
    // Same result whether or not the address already had an account (Supabase does not tell).
    sessionStorage.setItem(PENDING_EMAIL_KEY, email)
    router.push(target ? `/registrieren/fast-geschafft?weiter=${encodeURIComponent(target)}` : '/registrieren/fast-geschafft')
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {error && <ErrorAlert>{error}</ErrorAlert>}
        <FormField
          control={form.control}
          name="firstName"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="sr-only">Vorname</FormLabel>
              <FormControl>
                <Input autoComplete="given-name" placeholder="Vorname" maxLength={50} autoFocus className={bigInput} {...field} />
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
              <FormLabel className="sr-only">Passwort</FormLabel>
              <FormControl>
                <PasswordInput autoComplete="new-password" placeholder="Passwort" className={bigInput} {...field} />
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
