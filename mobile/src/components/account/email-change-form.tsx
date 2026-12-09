import { zodResolver } from '@hookform/resolvers/zod'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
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

/** PROJ-3: The new address only becomes active after confirming the link sent to it (as on the website). */
export function EmailChangeForm({ currentEmail }: { currentEmail: string }) {
  const [error, setError] = React.useState<string | null>(null)
  const [sentTo, setSentTo] = React.useState<string | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(emailOnlySchema), defaultValues: { email: '' } })

  const submit = form.handleSubmit(async ({ email }) => {
    setError(null)
    if (email.toLowerCase() === currentEmail.toLowerCase()) {
      form.setError('email', { message: 'Das ist schon deine aktuelle E-Mail-Adresse.' })
      return
    }
    const offline = offlineMessage()
    if (offline) return setError(offline)
    const { error } = await supabase.auth.updateUser(
      { email },
      { emailRedirectTo: websiteCallback('/konto/einstellungen?email=bestaetigt') }
    )
    if (error) {
      setError(authErrorMessage(error))
      return
    }
    setSentTo(email)
    form.reset({ email: '' })
  })

  return (
    <View className="gap-4">
      <Text className="text-sm text-ink">
        Aktuell: <Text className="text-sm font-medium text-ink">{currentEmail}</Text>
      </Text>
      {sentTo && (
        <ErrorAlert tone="info">
          Fast fertig: Bitte bestätige den Link, den wir an {sentTo} geschickt haben. Bis dahin gilt deine bisherige Adresse.
        </ErrorAlert>
      )}
      {error && <ErrorAlert>{error}</ErrorAlert>}
      <TextField
        control={form.control}
        name="email"
        label="Neue E-Mail-Adresse"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={() => void submit()}
      />
      <Button variant="outline" className="self-start" onPress={() => void submit()} disabled={form.formState.isSubmitting}>
        <Text>E-Mail-Adresse ändern</Text>
      </Button>
    </View>
  )
}
