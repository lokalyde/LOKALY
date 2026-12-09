import { zodResolver } from '@hookform/resolvers/zod'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
import { PasswordField } from '@/components/form/password-field'
import { ErrorAlert } from '@/components/lokaly/error-alert'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { authErrorMessage } from '@shared/auth/errors'
import { changePasswordSchema, PASSWORD_MIN, type ChangePasswordInput } from '@shared/auth/schemas'
import { checkPassword } from '@/lib/sign-in-steps'
import { supabase } from '@/lib/supabase'
import { offlineMessage } from '@/lib/network'

/** PROJ-3: Old password required; other devices are signed out afterwards (as on the website). */
export function ChangePasswordForm({ email }: { email: string }) {
  const [error, setError] = React.useState<string | null>(null)
  const [done, setDone] = React.useState(false)
  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '' },
  })

  const submit = form.handleSubmit(async ({ currentPassword, newPassword }) => {
    setError(null)
    setDone(false)
    const offline = offlineMessage()
    if (offline) return setError(offline)
    const wrong = await checkPassword(email, currentPassword)
    if (wrong) {
      if (wrong.code === 'invalid_credentials') form.setError('currentPassword', { message: 'Das bisherige Passwort stimmt nicht.' })
      else setError(authErrorMessage(wrong))
      return
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) {
      form.setError('newPassword', { message: authErrorMessage(error) })
      return
    }
    await supabase.auth.signOut({ scope: 'others' })
    setDone(true)
    form.reset()
  })

  return (
    <View className="gap-4">
      {error && <ErrorAlert>{error}</ErrorAlert>}
      {done && <ErrorAlert tone="info">Dein Passwort wurde geändert. Andere Geräte wurden abgemeldet.</ErrorAlert>}
      <PasswordField control={form.control} name="currentPassword" label="Bisheriges Passwort" />
      <PasswordField
        control={form.control}
        name="newPassword"
        label="Neues Passwort"
        autoComplete="new-password"
        hint={`Mindestens ${PASSWORD_MIN} Zeichen.`}
        onSubmitEditing={() => void submit()}
      />
      <Button variant="outline" className="self-start" onPress={() => void submit()} disabled={form.formState.isSubmitting}>
        <Text>{form.formState.isSubmitting ? 'Wird geändert …' : 'Passwort ändern'}</Text>
      </Button>
    </View>
  )
}
