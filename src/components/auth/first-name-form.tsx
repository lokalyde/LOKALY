'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { saveFirstName } from '@/lib/auth/actions'
import { GENERIC_ERROR } from '@shared/auth/errors'
import { safeNext } from '@/lib/auth/redirect'
import { firstNameOnlySchema } from '@shared/auth/schemas'

type Values = { firstName: string }

interface FirstNameFormProps {
  /** Where to go after saving; when absent the form stays and shows "Gespeichert". */
  next?: string | null
  defaultValue?: string
  submitLabel?: string
  /** PROJ-53: called after saving (the settings row closes) */
  onDone?: () => void
  onDirtyChange?: (dirty: boolean) => void
}

/**
 * PROJ-2: Saves the first name. Used once after Apple/Google sign-in (if no name
 * was supplied) and in the account settings.
 * Stored in the own profile (public.profiles) through a server action.
 */
export function FirstNameForm({ next, defaultValue = '', submitLabel = 'Speichern', onDone, onDirtyChange }: FirstNameFormProps) {
  const [error, setError] = React.useState<string | null>(null)
  const [saved, setSaved] = React.useState(false)
  const form = useForm<Values>({ resolver: zodResolver(firstNameOnlySchema), defaultValues: { firstName: defaultValue } })

  // PROJ-53: the settings row asks before unsaved changes are lost
  const isDirty = form.formState.isDirty
  React.useEffect(() => onDirtyChange?.(isDirty), [isDirty, onDirtyChange])

  async function onSubmit({ firstName }: Values) {
    setError(null)
    setSaved(false)
    const result = await saveFirstName({ firstName }).catch(() => null)
    if (!result?.ok) {
      setError(result && !result.ok ? result.error : GENERIC_ERROR)
      return
    }
    if (next !== undefined) {
      window.location.assign(safeNext(next))
      return
    }
    form.reset({ firstName })
    if (onDone) return onDone()
    setSaved(true)
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {error && (
          <Alert variant="destructive" role="alert">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <FormField
          control={form.control}
          name="firstName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Vorname</FormLabel>
              <FormControl>
                <Input autoComplete="given-name" maxLength={50} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex items-center gap-3">
          <Button
            type="submit"
            variant={next !== undefined ? 'brand' : 'outline'}
            size={next !== undefined ? 'form' : 'default'}
            disabled={form.formState.isSubmitting || (next === undefined && !form.formState.isDirty)}
          >
            {form.formState.isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
            {submitLabel}
          </Button>
          {saved && (
            <span className="text-xs text-pebble" role="status">
              Gespeichert
            </span>
          )}
        </div>
      </form>
    </Form>
  )
}
