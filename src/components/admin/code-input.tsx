'use client'

import type { Control, FieldValues, Path } from 'react-hook-form'
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface CodeInputProps<T extends FieldValues> {
  control: Control<T>
  name: Path<T>
  label: string
  /** Visually hide the label when a heading next to the field already says what to type. */
  hideLabel?: boolean
  /** Called once six digits are in the field, e.g. to send the form right away. */
  onComplete?: () => void
  autoFocus?: boolean
}

/**
 * PROJ-4: Large field for the 6-digit code of an authenticator app: centered digits
 * with wide spacing, number keyboard on phones, code suggestions from iOS/Android.
 */
export function CodeInput<T extends FieldValues>({ control, name, label, hideLabel, onComplete, autoFocus }: CodeInputProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className={cn('text-sm font-medium text-ink', hideLabel && 'sr-only')}>{label}</FormLabel>
          <FormControl>
            <Input
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={6}
              autoFocus={autoFocus}
              placeholder="000000"
              className="h-16 border-mist transition-[border-color,box-shadow] duration-150 text-center indent-[0.5em] text-[28px] font-semibold tabular-nums tracking-[0.5em] text-ink placeholder:text-linen focus-visible:border-ink focus-visible:ring-1 focus-visible:ring-ink focus-visible:ring-offset-0 md:text-[28px]"
              {...field}
              onChange={(event) => {
                const digits = event.target.value.replace(/\D/g, '').slice(0, 6)
                field.onChange(digits)
                if (digits.length === 6) onComplete?.()
              }}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
