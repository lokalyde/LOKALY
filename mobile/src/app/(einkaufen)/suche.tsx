import { Search } from 'lucide-react-native'
import { PageTitle } from '@/components/lokaly/page-title'
import { Placeholder } from '@/components/lokaly/placeholder'
import { Screen } from '@/components/lokaly/screen'

/** PROJ-3: Placeholder – search, categories and filters come with PROJ-13. */
export default function SearchScreen() {
  return (
    <Screen>
      <PageTitle>Suche</PageTitle>
      <Placeholder
        icon={Search}
        title="Suche kommt bald"
        text="Hier findest du bald Produkte und Läden – nach Kategorie, Ort, Preis und ob du direkt im Laden abholen kannst."
      />
    </Screen>
  )
}
