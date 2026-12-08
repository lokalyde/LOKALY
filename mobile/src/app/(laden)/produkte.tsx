import { Package } from 'lucide-react-native'
import { PageTitle } from '@/components/lokaly/page-title'
import { Placeholder } from '@/components/lokaly/placeholder'
import { Screen } from '@/components/lokaly/screen'

/** PROJ-3: Placeholder in "Mein Laden" – content comes with PROJ-10/11. */
export default function ProdukteScreen() {
  return (
    <Screen>
      <PageTitle>Produkte</PageTitle>
      <Placeholder icon={Package} title="Deine Produkte kommen bald" text="Bald stellst du hier Produkte ein – mit Fotos direkt von der Handykamera, Preis, Bestand und Varianten." />
    </Screen>
  )
}
