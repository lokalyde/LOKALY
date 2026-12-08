'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { authErrorMessage } from '@/lib/auth/errors'
import { safeNext } from '@/lib/auth/redirect'
import { firstNameOnlySchema } from '@/lib/auth/schemas'
import { createClient } from '@/lib/supabase/client'

type Values = { firstName: string }

interface FirstNameFormProps {
  /** Where to go after saving; when absent the form stays and shows "Gespeichert". */
  next?: string | null
  defaultValue?: string
  submitLabel?: string
}

/**
 * PROJ-2: Saves the first name. Used once after Apple/Google sign-in (if no name
 * was supplied) and in the account settings.
 * Frontend stores it on the account; /backend moves it into the profile table.
 */
export function FirstNameForm({ next, defaultValue = '', submitLabel = 'Speichern' }: FirstNameFormProps) {
  const [error, setError] = React.useState<string | null>(null)
  const [saved, setSaved] = React.useState(false)
  const form = useForm<Values>({ resolver: zodResolver(firstNameOnlySchema), defaultValues: { firstName: defaultValue } })

  async function onSubmit({ firstName }: Values) {
    setError(null)
    setSaved(false)
    const { error } = await createClient().auth.updateUser({ data: { first_name: firstName } })
    if (error) {
      setError(authErrorMessage(error))
      return
    }
    if (next !== undefined) {
      window.location.href = safeNext(next)
      return
    }
    setSaved(true)
    form.reset({ firstName })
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
