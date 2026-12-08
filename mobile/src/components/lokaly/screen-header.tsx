import { router } from 'expo-router'
import { ChevronLeft } from 'lucide-react-native'
import { Pressable, View } from 'react-native'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'

/**
 * PROJ-3: Back button + title. Own component instead of the system header so it
 * sits correctly below the "Testumgebung" notice on every phone.
 */
export function ScreenHeader({ title }: { title: string }) {
  return (
    <View className="h-14 flex-row items-center border-b border-linen bg-snow px-2">
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/konto'))}
        accessibilityRole="button"
        accessibilityLabel="Zurück"
        hitSlop={8}
        className="h-11 w-11 items-center justify-center rounded-full active:bg-paper"
      >
        <Icon as={ChevronLeft} size={24} className="text-ink" />
      </Pressable>
      <Text role="heading" numberOfLines={1} className="flex-1 pr-11 text-center text-[17px] font-semibold text-ink">
        {title}
      </Text>
    </View>
  )
}
