import { router } from 'expo-router'
import { MapPinOff } from 'lucide-react-native'
import { Placeholder } from '@/components/lokaly/placeholder'
import { Screen } from '@/components/lokaly/screen'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

/** PROJ-3: Unknown link or screen. */
export default function NotFoundScreen() {
  return (
    <Screen>
      <Placeholder icon={MapPinOff} title="Diese Seite gibt es nicht" text="Vielleicht ist der Link veraltet. Auf der Startseite geht es weiter.">
        <Button variant="brand" size="form" className="mt-4" onPress={() => router.replace('/')}>
          <Text>Zur Startseite</Text>
        </Button>
      </Placeholder>
    </Screen>
  )
}
