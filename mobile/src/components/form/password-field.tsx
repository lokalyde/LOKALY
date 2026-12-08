import { Eye, EyeOff } from 'lucide-react-native'
import * as React from 'react'
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form'
import { Pressable, View } from 'react-native'
import { bigInput } from '@/components/form/styles'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'

interface PasswordFieldProps<T extends FieldValues> {
  control: Control<T>
  name: Path<T>
  label: string
  hideLabel?: boolean
  hint?: string
  autoComplete?: 'current-password' | 'new-password'
  autoFocus?: boolean
  onSubmitEditing?: () => void
}

/** PROJ-3: Password input with "show/hide", same rules as the website. */
export function PasswordField<T extends FieldValues>({
  control,
  name,
  label,
  hideLabel,
  hint,
  autoComplete = 'current-password',
  autoFocus,
  onSubmitEditing,
}: PasswordFieldProps<T>) {
  const [visible, setVisible] = React.useState(false)
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <View className="gap-1.5">
          {!hideLabel && <Label>{label}</Label>}
          <View className="justify-center">
            <Input
              accessibilityLabel={label}
              placeholder={hideLabel ? label : undefined}
              placeholderTextColor="#6a6a6a"
              value={field.value ?? ''}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              secureTextEntry={!visible}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete={autoComplete}
              textContentType={autoComplete === 'new-password' ? 'newPassword' : 'password'}
              autoFocus={autoFocus}
              returnKeyType="go"
              onSubmitEditing={onSubmitEditing}
              aria-invalid={Boolean(fieldState.error)}
              className={cn(bigInput, 'pr-14', fieldState.error && 'border-destructive')}
            />
            <Pressable
              onPress={() => setVisible((v) => !v)}
              accessibilityRole="button"
              accessibilityLabel={visible ? 'Passwort verbergen' : 'Passwort anzeigen'}
              hitSlop={8}
              className="absolute right-2 h-11 w-11 items-center justify-center"
            >
              <Icon as={visible ? EyeOff : Eye} size={20} className="text-pebble" />
            </Pressable>
          </View>
          {hint && !fieldState.error && <Text className="text-xs text-pebble">{hint}</Text>}
          {fieldState.error?.message && <Text className="text-sm text-destructive">{fieldState.error.message}</Text>}
        </View>
      )}
    />
  )
}
