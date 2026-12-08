import { Store } from 'lucide-react-native'
import { PageTitle } from '@/components/lokaly/page-title'
import { Placeholder } from '@/components/lokaly/placeholder'
import { Screen } from '@/components/lokaly/screen'

/** PROJ-3: Placeholder in "Mein Laden" – content comes with PROJ-7. */
export default function LadenScreen() {
  return (
    <Screen>
      <PageTitle>Laden</PageTitle>
      <Placeholder icon={Store} title="Deine Ladenseite kommt bald" text="Bald erzählst du hier die Geschichte deines Ladens und pflegst Fotos, Adresse und Öffnungszeiten." />
    </Screen>
  )
}
