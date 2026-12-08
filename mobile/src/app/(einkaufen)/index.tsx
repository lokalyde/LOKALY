import { Compass } from 'lucide-react-native'
import { View } from 'react-native'
import { Logo } from '@/components/lokaly/logo'
import { Placeholder } from '@/components/lokaly/placeholder'
import { Screen } from '@/components/lokaly/screen'

/** PROJ-3: Start tab. Products and shops follow with PROJ-12/13. */
export default function DiscoverScreen() {
  return (
    <Screen>
      <View className="h-11 justify-center">
        <Logo width={104} />
      </View>
      <Placeholder
        icon={Compass}
        title="Bald entdeckst du hier lokale Lieblingsstücke"
        text="Produkte aus Läden in Ostholstein und Lübeck – hergestellt von den Menschen, die dahinterstehen. Wir bereiten gerade alles vor."
      />
    </Screen>
  )
}
