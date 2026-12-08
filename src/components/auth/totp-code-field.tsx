'use client'

import type { Control, FieldValues, Path } from 'react-hook-form'
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'

interface TotpCodeFieldProps<T extends FieldValues> {
  control: Control<T>
  name: Path<T>
  label?: string
}

/** PROJ-2: 6-digit code from an authenticator app (numeric keyboard on phones, autofill from iOS/Android). */
export function TotpCodeField<T extends FieldValues>({ control, name, label = 'Code' }: TotpCodeFieldProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={6}
              placeholder="123456"
              className="max-w-[12rem] text-center font-mono text-lg tracking-[0.4em] placeholder:tracking-[0.4em]"
              {...field}
              onChange={(e) => field.onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
