import { zodResolver } from '@hookform/resolvers/zod'
import { router } from 'expo-router'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { AuthScreen } from '@/components/auth/auth-screen'
import { PasswordField } from '@/components/form/password-field'
import { ErrorAlert } from '@/components/lokaly/error-alert'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { authErrorMessage } from '@shared/auth/errors'
import { PASSWORD_MIN, setPasswordSchema } from '@shared/auth/schemas'
import { useAuth } from '@/lib/auth'
import { finishSignIn } from '@/lib/navigation'
import { supabase } from '@/lib/supabase'
import { offlineMessage } from '@/lib/network'

type Values = { password: string }

/** PROJ-3: Target of the "Passwort zurücksetzen" e-mail. The link has already signed the person in. */
export default function SetPasswordScreen() {
  const { session } = useAuth()
  const [error, setError] = React.useState<string | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(setPasswordSchema), defaultValues: { password: '' } })

  const submit = form.handleSubmit(async ({ password }) => {
    setError(null)
    const offline = offlineMessage()
    if (offline) return setError(offline)
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      setError(authErrorMessage(error))
      return
    }
    // A reset usually means the old password may be known to someone else: sign out everywhere else.
    await supabase.auth.signOut({ scope: 'others' })
    finishSignIn('/konto?hinweis=passwort-neu')
  })

  if (!session) {
    return (
      <AuthScreen title="Neues Passwort festlegen">
        <ErrorAlert>Der Link ist abgelaufen oder wurde schon benutzt. Bitte fordere einen neuen an.</ErrorAlert>
        <Button variant="brand" size="form" onPress={() => router.replace('/anmelden/passwort-vergessen')}>
          <Text>Neuen Link anfordern</Text>
        </Button>
      </AuthScreen>
    )
  }

  return (
    <AuthScreen title="Neues Passwort festlegen" description="Wähle ein neues Passwort für dein LOKALY-Konto.">
      {error && <ErrorAlert>{error}</ErrorAlert>}
      <PasswordField
        control={form.control}
        name="password"
        label="Neues Passwort"
        hideLabel
        autoComplete="new-password"
        autoFocus
        hint={`Mindestens ${PASSWORD_MIN} Zeichen.`}
        onSubmitEditing={() => void submit()}
      />
      <Button variant="brand" size="form" onPress={() => void submit()} disabled={form.formState.isSubmitting}>
        <Text>{form.formState.isSubmitting ? 'Wird gespeichert …' : 'Passwort speichern'}</Text>
      </Button>
    </AuthScreen>
  )
}
