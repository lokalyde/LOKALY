'use client'

import * as React from 'react'
import { REGEXP_ONLY_DIGITS } from 'input-otp'
import type { Control, FieldValues, Path } from 'react-hook-form'
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'

interface TotpCodeFieldProps<T extends FieldValues> {
  control: Control<T>
  name: Path<T>
  label?: string
  /** Called once all six digits are in, e.g. to send the form right away. */
  onComplete?: () => void
  autoFocus?: boolean
}

const BOX =
  'h-14 w-11 rounded-lg border border-mist text-2xl font-semibold tabular-nums text-ink transition-[border-color,box-shadow] duration-150 first:rounded-l-lg first:border-l last:rounded-r-lg sm:h-16 sm:w-14 data-[active=true]:border-ink data-[active=true]:ring-1 data-[active=true]:ring-ink data-[active=true]:ring-offset-0'

/**
 * PROJ-2: 6-digit code from an authenticator app in six single boxes. The cursor jumps
 * to the next box by itself, pasting a whole code fills all boxes, iOS/Android suggest
 * the code, and `onComplete` fires after the last digit (the form is sent right away).
 */
export function TotpCodeField<T extends FieldValues>({ control, name, label = 'Code', onComplete, autoFocus }: TotpCodeFieldProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <InputOTP
              maxLength={6}
              pattern={REGEXP_ONLY_DIGITS}
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus={autoFocus}
              value={field.value ?? ''}
              onChange={(value) => field.onChange(value)}
              onBlur={field.onBlur}
              onComplete={() => onComplete?.()}
              ref={field.ref}
              name={field.name}
              containerClassName="gap-1.5 sm:gap-3"
            >
              <InputOTPGroup className="gap-1.5 sm:gap-3">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <InputOTPSlot key={i} index={i} className={BOX} />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
