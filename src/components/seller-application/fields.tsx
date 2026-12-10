'use client'

import * as React from 'react'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'
import { floatingInput, floatingLabel } from '@/components/auth/styles'
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

/** Big question of a step (Airbnb host onboarding): 32px Medium, short grey line below. */
export function StepHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 space-y-2">
      <h1 tabIndex={-1} className="text-[26px] font-medium leading-tight tracking-[-0.02em] text-ink outline-none md:text-[32px]">
        {title}
      </h1>
      {children && <p className="text-base leading-normal text-pebble md:text-lg">{children}</p>}
    </div>
  )
}

interface FloatingFieldProps<T extends FieldValues> {
  control: Control<T>
  name: FieldPath<T>
  label: string
  type?: string
  autoComplete?: string
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']
  autoFocus?: boolean
  className?: string
  maxLength?: number
}

/** Field with its label inside, shrinking to the top edge (design system pattern). */
export function FloatingField<T extends FieldValues>({ control, name, label, className, ...input }: FloatingFieldProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={className}>
          <div className="group relative">
            <FormControl>
              <Input placeholder=" " className={floatingInput} {...input} {...field} value={field.value ?? ''} />
            </FormControl>
            <FormLabel className={floatingLabel}>{label}</FormLabel>
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

/** Small grey count below long texts, e.g. "152 / 2000". */
export function CharCount({ value, min, max, className }: { value: string; min?: number; max: number; className?: string }) {
  const length = value.trim().length
  const short = min !== undefined && length < min
  return (
    <p className={cn('text-right text-sm tabular-nums', short || length > max ? 'text-pebble' : 'text-ink', className)} aria-live="polite">
      {short ? `Noch ${min - length} Zeichen` : `${length} / ${max}`}
    </p>
  )
}
