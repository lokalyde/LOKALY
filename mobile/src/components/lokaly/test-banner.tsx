import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Text } from '@/components/ui/text'
import { appConfig } from '@/lib/config'

/** PROJ-3: Same notice as on the website – only in the test app. */
export function TestBanner() {
  const insets = useSafeAreaInsets()
  if (appConfig.appEnv !== 'test') return null
  return (
    <View
      accessibilityRole="summary"
      accessibilityLabel="Hinweis zur Umgebung: Testumgebung"
      className="bg-ink px-4 pb-1.5"
      style={{ paddingTop: insets.top + 4 }}
    >
      <Text className="text-center text-xs text-snow">
        <Text className="text-xs font-semibold text-snow">Testumgebung</Text> · keine echten Bestellungen, Zahlungen oder
        Kundendaten
      </Text>
    </View>
  )
}
