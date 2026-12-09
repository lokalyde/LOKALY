import { zodResolver } from '@hookform/resolvers/zod'
import { useLocalSearchParams } from 'expo-router'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
import { AuthScreen } from '@/components/auth/auth-screen'
import { TextField } from '@/components/form/text-field'
import { ErrorAlert } from '@/components/lokaly/error-alert'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { authErrorMessage } from '@shared/auth/errors'
import { emailOnlySchema } from '@shared/auth/schemas'
import { websiteCallback } from '@/lib/sign-in-steps'
import { supabase } from '@/lib/supabase'
import { offlineMessage } from '@/lib/network'

type Values = { email: string }

/** PROJ-3: Always the same confirmation – never reveals whether an account exists (as on the website). */
export default function ForgotPasswordScreen() {
  const params = useLocalSearchParams<{ email?: string }>()
  const [sent, setSent] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(emailOnlySchema), defaultValues: { email: params.email ?? '' } })

  const submit = form.handleSubmit(async ({ email }) => {
    setError(null)
    const offline = offlineMessage()
    if (offline) return setError(offline)
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: websiteCallback('/passwort-neu') })
    // Only the per-device request limit is shown; everything else looks like success.
    if (error?.code === 'over_request_rate_limit' || error?.name === 'AuthRetryableFetchError') {
      setError(authErrorMessage(error))
      return
    }
    setSent(true)
  })

  return (
    <AuthScreen
      title="Passwort vergessen"
      description={sent ? undefined : 'Gib deine E-Mail-Adresse ein. Wir schicken dir einen Link, mit dem du ein neues Passwort festlegst.'}
    >
      {sent ? (
        <ErrorAlert tone="info">
          Schau in dein Postfach: Falls es zu dieser Adresse ein Konto gibt, haben wir dir einen Link zum Zurücksetzen geschickt.
          Bitte prüfe auch den Spam-Ordner. Keine E-Mail bekommen? Versuche es in ein paar Minuten noch einmal.
        </ErrorAlert>
      ) : (
        <View className="gap-4">
          {error && <ErrorAlert>{error}</ErrorAlert>}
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
            returnKeyType="send"
            onSubmitEditing={() => void submit()}
          />
          <Button variant="brand" size="form" onPress={() => void submit()} disabled={form.formState.isSubmitting}>
            <Text>{form.formState.isSubmitting ? 'Wird gesendet …' : 'Link anfordern'}</Text>
          </Button>
        </View>
      )}
    </AuthScreen>
  )
}
