import * as React from 'react'
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form'
import { View, type TextInputProps } from 'react-native'
import { bigInput } from '@/components/form/styles'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'

interface TextFieldProps<T extends FieldValues> extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  control: Control<T>
  name: Path<T>
  label: string
  /** Hide the label visually (placeholder carries it), still read by screen readers */
  hideLabel?: boolean
  hint?: string
}

/** PROJ-3: Label + input + German error message below, wired to react-hook-form. */
export function TextField<T extends FieldValues>({ control, name, label, hideLabel, hint, className, ...props }: TextFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <View className="gap-1.5">
          {!hideLabel && <Label nativeID={`${name}-label`}>{label}</Label>}
          <Input
            accessibilityLabel={label}
            aria-labelledby={hideLabel ? undefined : `${name}-label`}
            placeholder={hideLabel ? label : undefined}
            placeholderTextColor="#6a6a6a"
            value={field.value ?? ''}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            aria-invalid={Boolean(fieldState.error)}
            className={cn(bigInput, fieldState.error && 'border-destructive', className)}
            {...props}
          />
          {hint && !fieldState.error && <Text className="text-xs text-pebble">{hint}</Text>}
          {fieldState.error?.message && (
            <Text accessibilityLiveRegion="polite" className="text-sm text-destructive">
              {fieldState.error.message}
            </Text>
          )}
        </View>
      )}
    />
  )
}
