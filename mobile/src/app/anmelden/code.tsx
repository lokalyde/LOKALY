import { zodResolver } from '@hookform/resolvers/zod'
import { router, useLocalSearchParams } from 'expo-router'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { AuthScreen, TextLink } from '@/components/auth/auth-screen'
import { CodeField } from '@/components/form/code-field'
import { ErrorAlert } from '@/components/lokaly/error-alert'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { authErrorMessage } from '@shared/auth/errors'
import { totpCodeSchema } from '@shared/auth/schemas'
import { useAuth } from '@/lib/auth'
import { continueAfterSignIn } from '@/lib/sign-in-steps'
import { supabase } from '@/lib/supabase'
import { offlineMessage } from '@/lib/network'

type Values = { code: string }

/** PROJ-3: Second step after the password for accounts with two-factor sign-in. */
export default function CodeScreen() {
  const params = useLocalSearchParams<{ weiter?: string }>()
  const { refreshAssurance, signOut } = useAuth()
  const [error, setError] = React.useState<string | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(totpCodeSchema), defaultValues: { code: '' } })

  const submit = form.handleSubmit(async ({ code }) => {
    setError(null)
    const offline = offlineMessage()
    if (offline) return setError(offline)
    const { data: factors, error: listError } = await supabase.auth.mfa.listFactors()
    const factor = factors?.totp?.[0]
    if (listError || !factor) {
      setError(authErrorMessage(listError))
      return
    }
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code })
    if (error) {
      setError(authErrorMessage(error))
      form.reset({ code: '' })
      return
    }
    await refreshAssurance()
    await continueAfterSignIn(params.weiter)
  })

  return (
    <AuthScreen
      title="Bestätigungscode"
      description="Gib den 6-stelligen Code aus deiner Authenticator-App ein."
      closable={false}
    >
      {error && <ErrorAlert>{error}</ErrorAlert>}
      <CodeField control={form.control} name="code" />
      <Button variant="brand" size="form" onPress={() => void submit()} disabled={form.formState.isSubmitting}>
        <Text>{form.formState.isSubmitting ? 'Wird geprüft …' : 'Bestätigen'}</Text>
      </Button>
      <TextLink
        onPress={async () => {
          await signOut()
          if (router.canDismiss()) router.dismissAll()
        }}
      >
        Abbrechen und abmelden
      </TextLink>
    </AuthScreen>
  )
}
