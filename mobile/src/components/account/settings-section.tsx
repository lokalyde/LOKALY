import { View } from 'react-native'
import { Text } from '@/components/ui/text'

/** PROJ-3: One block of the account settings (title, optional explanation, content). */
export function SettingsSection({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <View className="gap-3 border-b border-linen py-6">
      <View className="gap-1">
        <Text role="heading" className="text-lg font-semibold text-ink">
          {title}
        </Text>
        {description && <Text className="text-sm text-pebble">{description}</Text>}
      </View>
      {children}
    </View>
  )
}
