import * as React from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { cn } from '@/lib/utils'

interface ScreenProps {
  children: React.ReactNode
  /** Scrollable content (default) or a fixed layout */
  scroll?: boolean
  /** Keep clear of the notch / status bar (off inside modals and screens with a header) */
  safeTop?: boolean
  className?: string
  contentClassName?: string
  /** Fixed bar above the content (e.g. ScreenHeader) */
  header?: React.ReactNode
}

/**
 * PROJ-3: Base for every screen: white background, notch safe, keyboard aware.
 * Uses the inset values from the app frame, which already accounts for the
 * "Testumgebung" notice above (see AppFrame).
 */
export function Screen({ children, scroll = true, safeTop = true, className, contentClassName, header }: ScreenProps) {
  const insets = useSafeAreaInsets()
  const style = { paddingTop: safeTop ? insets.top : 0 }
  const body = scroll ? (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName={cn('flex-grow px-5 pb-10 pt-4', contentClassName)}>
      {children}
    </ScrollView>
  ) : (
    <View className={cn('flex-1 px-5 pt-4', contentClassName)}>{children}</View>
  )
  return (
    <View className={cn('flex-1 bg-snow', className)} style={style}>
      {header}
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {body}
      </KeyboardAvoidingView>
    </View>
  )
}
