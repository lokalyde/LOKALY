import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form'
import { View } from 'react-native'
import { bigInput } from '@/components/form/styles'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'

/** PROJ-3: 6-digit code from the authenticator app (number pad, one-time-code autofill). */
export function CodeField<T extends FieldValues>({ control, name, autoFocus = true }: { control: Control<T>; name: Path<T>; autoFocus?: boolean }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <View className="gap-1.5">
          <Label>Code</Label>
          <Input
            accessibilityLabel="Code"
            value={field.value ?? ''}
            onChangeText={(v) => field.onChange(v.replace(/\D/g, '').slice(0, 6))}
            onBlur={field.onBlur}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            maxLength={6}
            autoFocus={autoFocus}
            placeholder="123456"
            placeholderTextColor="#c1c1c1"
            className={cn(bigInput, 'text-center text-2xl tracking-[8px]', fieldState.error && 'border-destructive')}
          />
          {fieldState.error?.message && <Text className="text-sm text-destructive">{fieldState.error.message}</Text>}
        </View>
      )}
    />
  )
}
