import { router } from 'expo-router'
import { X } from 'lucide-react-native'
import { Pressable, View } from 'react-native'
import { Logo } from '@/components/lokaly/logo'
import { Screen } from '@/components/lokaly/screen'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'

interface AuthScreenProps {
  title: string
  description?: string
  children: React.ReactNode
  /** Hide "close" where the step must be finished (two-factor code, required setup) */
  closable?: boolean
}

/** PROJ-3: Frame of the sign-in screens (card from below): logo, title, close button. */
export function AuthScreen({ title, description, children, closable = true }: AuthScreenProps) {
  return (
    <Screen contentClassName="pt-3">
      <View className="mb-6 h-11 flex-row items-center justify-between">
        <Logo width={96} />
        {closable && (
          <Pressable
            onPress={() => (router.canDismiss() ? router.dismissAll() : router.replace('/'))}
            accessibilityRole="button"
            accessibilityLabel="Schließen"
            hitSlop={8}
            className="h-11 w-11 items-center justify-center rounded-full bg-paper active:bg-linen"
          >
            <Icon as={X} size={20} className="text-ink" />
          </Pressable>
        )}
      </View>
      <Text role="heading" className="text-[28px] font-bold leading-tight tracking-tight text-ink">
        {title}
      </Text>
      {description && <Text className="mt-2 text-sm leading-5 text-pebble">{description}</Text>}
      <View className="mt-6 gap-4">{children}</View>
    </Screen>
  )
}

/** "oder" divider between e-mail and Apple/Google (as on the website). */
export function OrDivider() {
  return (
    <View className="my-2 flex-row items-center gap-3">
      <View className="h-px flex-1 bg-linen" />
      <Text className="text-xs text-pebble">oder</Text>
      <View className="h-px flex-1 bg-linen" />
    </View>
  )
}

/** Small underlined text link. */
export function TextLink({ children, onPress, label }: { children: React.ReactNode; onPress: () => void; label?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" accessibilityLabel={label} hitSlop={8} className="self-center py-1">
      <Text className="text-sm text-ink underline">{children}</Text>
    </Pressable>
  )
}
