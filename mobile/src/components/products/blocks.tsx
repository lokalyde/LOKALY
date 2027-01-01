import * as React from 'react'
import { Pressable, View, type TextInputProps } from 'react-native'
import { Check } from 'lucide-react-native'
import { bigInput } from '@/components/form/styles'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'

/** PROJ-10/11 (App): Building blocks of the question screens (product flow and editor). */

export function Heading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <View className="mb-6 gap-2">
      <Text role="heading" className="text-[26px] font-medium leading-tight tracking-tight text-ink">
        {title}
      </Text>
      {children ? <Text className="text-base leading-normal text-pebble">{children}</Text> : null}
    </View>
  )
}

export function Problem({ text }: { text?: string }) {
  if (!text) return null
  return (
    <Text accessibilityLiveRegion="polite" className="text-sm font-medium text-destructive">
      {text}
    </Text>
  )
}

/** Label, input (optionally with a unit on the right) and its problem. */
export function TextField({
  label,
  value,
  onChange,
  problem,
  shown = true,
  suffix,
  className,
  hideLabel,
  ...input
}: {
  label: string
  value: string
  onChange: (value: string) => void
  problem?: string
  shown?: boolean
  suffix?: string
  className?: string
  hideLabel?: boolean
} & Omit<TextInputProps, 'value' | 'onChangeText' | 'onChange'>) {
  const invalid = Boolean(problem && shown)
  return (
    <View className={cn('gap-1.5', className)}>
      {!hideLabel && <Label>{label}</Label>}
      <View>
        <Input
          accessibilityLabel={label}
          value={value}
          onChangeText={onChange}
          aria-invalid={invalid}
          placeholderTextColor="#6a6a6a"
          className={cn(bigInput, suffix && 'pr-14', invalid && 'border-destructive')}
          {...input}
        />
        {suffix && (
          <View pointerEvents="none" className="absolute bottom-0 right-4 top-0 justify-center">
            <Text className="text-base text-pebble">{suffix}</Text>
          </View>
        )}
      </View>
      {shown && <Problem text={problem} />}
    </View>
  )
}

export function ChoiceTile({ label, on, onPress, children, className }: { label: string; on: boolean; onPress: () => void; children?: React.ReactNode; className?: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      aria-checked={on}
      accessibilityLabel={label}
      className={cn('min-h-[72px] justify-between gap-3 rounded-xl border bg-snow p-4 active:scale-[0.98]', on ? 'border-2 border-ink bg-paper' : 'border-linen', className)}
    >
      {children}
      <Text className="text-[15px] font-medium leading-snug text-ink">{label}</Text>
      {on && (
        <View className="absolute right-3 top-3 rounded-full bg-ink p-1">
          <Icon as={Check} size={12} className="text-snow" />
        </View>
      )}
    </Pressable>
  )
}

