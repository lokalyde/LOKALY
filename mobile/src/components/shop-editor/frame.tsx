import { router, usePreventRemove } from 'expo-router'
import { Check, ChevronLeft } from 'lucide-react-native'
import * as React from 'react'
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, View, type TextInputProps } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { sectionInfo, type SectionId } from '@shared/shop-editor/shop'
import { SECTION_TEXTS } from '@shared/shop-editor/texts'
import { bigInput } from '@/components/form/styles'
import { ErrorAlert } from '@/components/lokaly/error-alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'

/**
 * PROJ-7 (App): Frame of one section of the shop editor: back to the overview, heading,
 * short explanation, the content, and a bar at the bottom ("Abbrechen"/"Speichern" or
 * "Fertig"). Leaving with unsaved changes asks first.
 */

export const goToOverview = () => (router.canGoBack() ? router.back() : router.replace('/laden'))

export function SectionFrame({
  section,
  dirty = false,
  footer,
  children,
}: {
  section: SectionId
  dirty?: boolean
  footer: React.ReactNode
  children: React.ReactNode
}) {
  const insets = useSafeAreaInsets()
  const texts = SECTION_TEXTS[section]
  const [leave, setLeave] = React.useState<(() => void) | null>(null)
  const disable = usePreventRemove(dirty, ({ repeat }) => setLeave(() => repeat))

  return (
    <View className="flex-1 bg-snow" style={{ paddingTop: insets.top }}>
      <View className="h-14 flex-row items-center px-2">
        <Pressable
          onPress={goToOverview}
          accessibilityRole="button"
          accessibilityLabel="Zur Übersicht"
          hitSlop={8}
          className="h-11 w-11 items-center justify-center rounded-full bg-cloud active:bg-linen"
        >
          <Icon as={ChevronLeft} size={22} className="text-ink" />
        </Pressable>
      </View>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="flex-grow px-5 pb-10 pt-2">
          <View className="mb-6 gap-2">
            <Text className="text-sm font-medium text-pebble">{sectionInfo(section).required ? 'Pflichtangabe' : 'Freiwillig'}</Text>
            <Text role="heading" className="text-[26px] font-medium leading-tight tracking-tight text-ink">
              {texts.heading}
            </Text>
            <Text className="text-base leading-normal text-pebble">{texts.intro}</Text>
          </View>
          {children}
        </ScrollView>
        <View className="min-h-[72px] flex-row items-center justify-between gap-4 border-t border-linen bg-snow px-5 py-3">{footer}</View>
      </KeyboardAvoidingView>

      <AlertDialog open={leave !== null} onOpenChange={(open) => !open && setLeave(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Änderungen verwerfen?</AlertDialogTitle>
            <AlertDialogDescription>Du hast in diesem Bereich etwas geändert und noch nicht gespeichert.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>Weiter bearbeiten</Text>
            </AlertDialogCancel>
            <AlertDialogAction
              onPress={() => {
                const go = leave
                setLeave(null)
                disable()
                go?.()
              }}
            >
              <Text>Verwerfen</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  )
}

/** Footer of a section with a form: "Abbrechen" and "Speichern". */
export function SaveBar({ dirty, busy, saved, onSave }: { dirty: boolean; busy: boolean; saved: boolean; onSave: () => void }) {
  return (
    <>
      <Pressable onPress={goToOverview} accessibilityRole="button" className="rounded-md px-1 py-2 active:bg-paper">
        <Text className="text-base font-semibold text-ink underline">{dirty ? 'Abbrechen' : 'Zur Übersicht'}</Text>
      </Pressable>
      <View className="flex-row items-center gap-3">
        {saved && (
          <View className="flex-row items-center gap-1" accessibilityLiveRegion="polite">
            <Icon as={Check} size={16} className="text-pebble" />
            <Text className="text-sm text-pebble">Gespeichert</Text>
          </View>
        )}
        <Button variant="brand" disabled={busy || !dirty} onPress={onSave} className="h-12 min-w-[132px] rounded-lg px-6">
          {busy ? <ActivityIndicator color="#ffffff" accessibilityLabel="Wird gespeichert" /> : <Text className="text-base font-semibold">Speichern</Text>}
        </Button>
      </View>
    </>
  )
}

/** Footer of sections that save each step right away (pictures, special days, visibility). */
export function DoneBar({ note }: { note?: string }) {
  return (
    <>
      <Text className="flex-1 text-sm text-pebble">{note ?? 'Änderungen werden sofort gespeichert.'}</Text>
      <Button onPress={goToOverview} className="h-12 min-w-[110px] rounded-lg bg-ink px-6 active:bg-ink/90">
        <Text className="text-base font-semibold text-snow">Fertig</Text>
      </Button>
    </>
  )
}

// --- Small building blocks ---------------------------------------------------------------------

/** Label, input and the message below it. */
export function Field({
  label,
  value,
  onChange,
  error,
  className,
  inputClassName,
  ...input
}: {
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  className?: string
  inputClassName?: string
} & Omit<TextInputProps, 'value' | 'onChangeText' | 'onChange'>) {
  return (
    <View className={cn('gap-1.5', className)}>
      <Label>{label}</Label>
      <Input
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        aria-invalid={Boolean(error)}
        placeholderTextColor="#6a6a6a"
        className={cn(bigInput, error && 'border-destructive', inputClassName)}
        {...input}
      />
      {error && (
        <Text accessibilityLiveRegion="polite" className="text-sm font-medium text-destructive">
          {error}
        </Text>
      )}
    </View>
  )
}

/** "120 / 3000" or "Noch 30 Zeichen" (as on the website). */
export function CharCount({ value, min, max }: { value: string; min?: number; max: number }) {
  const length = value.trim().length
  const short = min !== undefined && length < min
  return (
    <Text className={cn('text-right text-sm', short ? 'text-pebble' : 'text-ink')}>
      {short ? `Noch ${min - length} Zeichen` : `${length} / ${max}`}
    </Text>
  )
}

/** Error below a section (read out by screen readers). */
export function Problem({ children }: { children: React.ReactNode }) {
  return (
    <View className="mt-6">
      <ErrorAlert>{children}</ErrorAlert>
    </View>
  )
}

/** Grey box with a short note (empty states, hints). */
export function Note({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <View className={cn('rounded-xl bg-paper p-5', className)}>
      <Text className="text-base text-pebble">{children}</Text>
    </View>
  )
}
