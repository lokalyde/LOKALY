import { zodResolver } from '@hookform/resolvers/zod'
import { router, useLocalSearchParams } from 'expo-router'
import * as WebBrowser from 'expo-web-browser'
import { ChevronLeft } from 'lucide-react-native'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { Pressable, View } from 'react-native'
import { z } from 'zod'
import { AuthScreen, OrDivider, TextLink } from '@/components/auth/auth-screen'
import { ResendButton } from '@/components/auth/resend-button'
import { SocialButtons } from '@/components/auth/social-buttons'
import { PasswordField } from '@/components/form/password-field'
import { TextField } from '@/components/form/text-field'
import { ErrorAlert } from '@/components/lokaly/error-alert'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'
import { authErrorMessage } from '@shared/auth/errors'
import { emailOnlySchema, FIRST_NAME_MAX, firstNameSchema, newPasswordSchema, PASSWORD_MIN } from '@shared/auth/schemas'
import { appConfig } from '@/lib/config'
import { safeReturn } from '@/lib/navigation'
import { continueAfterSignIn, websiteCallback } from '@/lib/sign-in-steps'
import { supabase } from '@/lib/supabase'
import { offlineMessage } from '@/lib/network'

type Step = 'email' | 'password' | 'signup'

const TITLES: Record<Step, string> = {
  email: 'Anmelden oder registrieren',
  password: 'Mit Passwort anmelden',
  signup: 'Konto anlegen',
}

/**
 * PROJ-3: One entry point for signing in and signing up – same flow as the website (PROJ-2).
 * 1. E-mail → "Weiter" (or Apple/Google)
 * 2. Everyone gets the SAME next step: password, plus "Neu bei LOKALY? Konto anlegen".
 *    We never look up whether the address is registered.
 */
export default function SignInScreen() {
  const params = useLocalSearchParams<{ weiter?: string }>()
  const returnTo = safeReturn(params.weiter, '') || undefined
  const [step, setStep] = React.useState<Step>('email')
  const [email, setEmail] = React.useState('')

  const back = (
    <Pressable
      onPress={() => setStep('email')}
      accessibilityRole="button"
      accessibilityLabel={`${email} – andere E-Mail-Adresse verwenden`}
      hitSlop={8}
      className="flex-row items-center gap-1 self-center"
    >
      <Icon as={ChevronLeft} size={16} className="text-pebble" />
      <Text className="text-sm text-pebble">{email}</Text>
    </Pressable>
  )

  return (
    <AuthScreen title={TITLES[step]}>
      {step === 'email' && (
        <>
          <EmailStep
            defaultEmail={email}
            onContinue={(value) => {
              setEmail(value)
              setStep('password')
            }}
          />
          <OrDivider />
          <SocialButtons returnTo={returnTo} />
        </>
      )}
      {step === 'password' && (
        <>
          {back}
          <PasswordStep email={email} returnTo={returnTo} />
          <View className="mt-2 gap-2 border-t border-linen pt-5">
            <Text className="text-center text-sm text-pebble">Neu bei LOKALY?</Text>
            <Button variant="outline" size="form" className="border-ink" onPress={() => setStep('signup')}>
              <Text className="text-ink">Konto anlegen</Text>
            </Button>
          </View>
        </>
      )}
      {step === 'signup' && (
        <>
          {back}
          <SignUpStep email={email} returnTo={returnTo} />
          <View className="flex-row justify-center gap-1">
            <Text className="text-sm text-pebble">Schon ein Konto?</Text>
            <Pressable onPress={() => setStep('password')} accessibilityRole="button" hitSlop={8}>
              <Text className="text-sm font-medium text-ink underline">Anmelden</Text>
            </Pressable>
          </View>
        </>
      )}
    </AuthScreen>
  )
}

function EmailStep({ defaultEmail, onContinue }: { defaultEmail: string; onContinue: (email: string) => void }) {
  const form = useForm<{ email: string }>({ resolver: zodResolver(emailOnlySchema), defaultValues: { email: defaultEmail } })
  const submit = form.handleSubmit(({ email }) => onContinue(email))
  return (
    <View className="gap-4">
      <TextField
        control={form.control}
        name="email"
        label="E-Mail-Adresse"
        hideLabel
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        autoFocus
        returnKeyType="next"
        onSubmitEditing={() => void submit()}
      />
      <Button variant="brand" size="form" onPress={() => void submit()}>
        <Text>Weiter</Text>
      </Button>
    </View>
  )
}

const passwordStepSchema = z.object({ password: z.string().min(1, 'Bitte gib dein Passwort ein.') })

function PasswordStep({ email, returnTo }: { email: string; returnTo?: string }) {
  const [error, setError] = React.useState<string | null>(null)
  const [unconfirmed, setUnconfirmed] = React.useState(false)
  const form = useForm<{ password: string }>({ resolver: zodResolver(passwordStepSchema), defaultValues: { password: '' } })

  const submit = form.handleSubmit(async ({ password }) => {
    setError(null)
    setUnconfirmed(false)
    const offline = offlineMessage()
    if (offline) return setError(offline)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setUnconfirmed(error.code === 'email_not_confirmed')
      setError(authErrorMessage(error))
      form.reset({ password: '' })
      return
    }
    await continueAfterSignIn(returnTo)
  })

  return (
    <View className="gap-4">
      {error && (
        <View className="gap-3">
          <ErrorAlert tone={unconfirmed ? 'info' : 'error'}>{error}</ErrorAlert>
          {unconfirmed && <ResendButton email={email} returnTo={returnTo} />}
        </View>
      )}
      <PasswordField control={form.control} name="password" label="Passwort" hideLabel autoFocus onSubmitEditing={() => void submit()} />
      <Button variant="brand" size="form" onPress={() => void submit()} disabled={form.formState.isSubmitting}>
        <Text>{form.formState.isSubmitting ? 'Wird angemeldet …' : 'Anmelden'}</Text>
      </Button>
      <TextLink onPress={() => router.push({ pathname: '/anmelden/passwort-vergessen', params: { email } })}>
        Passwort vergessen?
      </TextLink>
    </View>
  )
}

const signUpStepSchema = z.object({ firstName: firstNameSchema, password: newPasswordSchema })

function SignUpStep({ email, returnTo }: { email: string; returnTo?: string }) {
  const [error, setError] = React.useState<string | null>(null)
  const form = useForm<{ firstName: string; password: string }>({
    resolver: zodResolver(signUpStepSchema),
    defaultValues: { firstName: '', password: '' },
  })

  const submit = form.handleSubmit(async (values) => {
    setError(null)
    const offline = offlineMessage()
    if (offline) return setError(offline)
    const { error } = await supabase.auth.signUp({
      email,
      password: values.password,
      options: { emailRedirectTo: websiteCallback(returnTo), data: { first_name: values.firstName } },
    })
    // Same as the website: the sending limit only hits new addresses, so it is
    // treated like success – otherwise the reply would reveal registered addresses.
    if (error && error.code !== 'over_email_send_rate_limit') {
      setError(authErrorMessage(error))
      return
    }
    router.replace({ pathname: '/anmelden/fast-geschafft', params: returnTo ? { email, weiter: returnTo } : { email } })
  })

  return (
    <View className="gap-4">
      {error && <ErrorAlert>{error}</ErrorAlert>}
      <TextField
        control={form.control}
        name="firstName"
        label="Vorname"
        hideLabel
        autoComplete="given-name"
        textContentType="givenName"
        maxLength={FIRST_NAME_MAX}
        autoFocus
        returnKeyType="next"
      />
      <PasswordField
        control={form.control}
        name="password"
        label="Passwort"
        hideLabel
        autoComplete="new-password"
        hint={`Mindestens ${PASSWORD_MIN} Zeichen.`}
        onSubmitEditing={() => void submit()}
      />
      <Text className="text-xs text-pebble">
        Wie wir deine Daten verarbeiten, erklären wir in unserer{' '}
        <Text
          accessibilityRole="link"
          className="text-xs text-ink underline"
          onPress={() => void WebBrowser.openBrowserAsync(new URL('/datenschutz', appConfig.websiteUrl).toString())}
        >
          Datenschutzerklärung
        </Text>
        .
      </Text>
      <Button variant="brand" size="form" onPress={() => void submit()} disabled={form.formState.isSubmitting}>
        <Text>{form.formState.isSubmitting ? 'Einen Moment …' : 'Konto anlegen'}</Text>
      </Button>
    </View>
  )
}
