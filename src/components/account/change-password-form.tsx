'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { PasswordInput } from '@/components/auth/password-input'
import { changePassword } from '@/lib/auth/actions'
import { GENERIC_ERROR } from '@shared/auth/errors'
import { changePasswordSchema, PASSWORD_MIN, type ChangePasswordInput } from '@shared/auth/schemas'

/** PROJ-2: Old password required; other devices are signed out afterwards (server action). */
export function ChangePasswordForm({ onDone, onDirtyChange }: { onDone?: () => void; onDirtyChange?: (dirty: boolean) => void } = {}) {
  const [error, setError] = React.useState<string | null>(null)
  const [done, setDone] = React.useState(false)
  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '' },
  })

  // PROJ-53: the settings row asks before unsaved changes are lost
  const isDirty = form.formState.isDirty
  React.useEffect(() => onDirtyChange?.(isDirty), [isDirty, onDirtyChange])

  async function onSubmit(values: ChangePasswordInput) {
    setError(null)
    setDone(false)
    try {
      const result = await changePassword(values)
      if (!result.ok) {
        if (result.field === 'currentPassword' || result.field === 'newPassword') {
          form.setError(result.field, { message: result.error })
        } else {
          setError(result.error)
        }
        return
      }
      form.reset()
      if (onDone) return onDone()
      setDone(true)
    } catch {
      setError(GENERIC_ERROR)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {error && (
          <Alert variant="destructive" role="alert">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {done && (
          <Alert role="status">
            <AlertDescription>Dein Passwort wurde geändert. Andere Geräte wurden abgemeldet.</AlertDescription>
          </Alert>
        )}
        <FormField
          control={form.control}
          name="currentPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bisheriges Passwort</FormLabel>
              <FormControl>
                <PasswordInput autoComplete="current-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="newPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Neues Passwort</FormLabel>
              <FormControl>
                <PasswordInput autoComplete="new-password" {...field} />
              </FormControl>
              <FormDescription className="text-xs">Mindestens {PASSWORD_MIN} Zeichen.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" variant="outline" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
          Passwort ändern
        </Button>
      </form>
    </Form>
  )
}
