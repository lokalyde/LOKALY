import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
import { TextField } from '@/components/form/text-field'
import { ErrorAlert } from '@/components/lokaly/error-alert'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { GENERIC_ERROR } from '@shared/auth/errors'
import { FIRST_NAME_MAX, firstNameOnlySchema } from '@shared/auth/schemas'
import { useAuth } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { offlineMessage } from '@/lib/network'

type Values = { firstName: string }

interface FirstNameFormProps {
  defaultValue?: string
  submitLabel?: string
  /** Big main button (sign-in step) or a quiet one (settings) */
  primary?: boolean
  onSaved?: () => void
}

/** PROJ-3: Save the first name in the own profile (the database allows only the own row). */
export function FirstNameForm({ defaultValue = '', submitLabel = 'Speichern', primary = false, onSaved }: FirstNameFormProps) {
  const { userId } = useAuth()
  const queryClient = useQueryClient()
  const [error, setError] = React.useState<string | null>(null)
  const [saved, setSaved] = React.useState(false)
  const form = useForm<Values>({ resolver: zodResolver(firstNameOnlySchema), defaultValues: { firstName: defaultValue } })

  React.useEffect(() => form.reset({ firstName: defaultValue }), [defaultValue, form])

  async function onSubmit({ firstName }: Values) {
    setError(null)
    setSaved(false)
    const offline = offlineMessage()
    if (offline) return setError(offline)
    if (!userId) return setError('Bitte melde dich erneut an.')
    const { data, error } = await supabase.from('profiles').update({ first_name: firstName }).eq('id', userId).select('id')
    if (error || !data?.length) return setError(GENERIC_ERROR)
    await queryClient.invalidateQueries({ queryKey: ['profile', userId] })
    setSaved(true)
    onSaved?.()
  }

  return (
    <View className="gap-4">
      {error && <ErrorAlert>{error}</ErrorAlert>}
      {saved && !primary && <ErrorAlert tone="info">Gespeichert.</ErrorAlert>}
      <TextField
        control={form.control}
        name="firstName"
        label="Vorname"
        hideLabel={primary}
        autoComplete="given-name"
        textContentType="givenName"
        maxLength={FIRST_NAME_MAX}
        autoFocus={primary}
        returnKeyType="done"
        onSubmitEditing={() => void form.handleSubmit(onSubmit)()}
      />
      <Button
        variant={primary ? 'brand' : 'outline'}
        size={primary ? 'form' : 'default'}
        className={primary ? undefined : 'self-start'}
        onPress={() => void form.handleSubmit(onSubmit)()}
        disabled={form.formState.isSubmitting}
      >
        <Text>{submitLabel}</Text>
      </Button>
    </View>
  )
}
