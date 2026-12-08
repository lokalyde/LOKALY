import { ReceiptText } from 'lucide-react-native'
import { PageTitle } from '@/components/lokaly/page-title'
import { Placeholder } from '@/components/lokaly/placeholder'
import { Screen } from '@/components/lokaly/screen'

/** PROJ-3: Placeholder in "Mein Laden" – content comes with PROJ-16. */
export default function BestellungenScreen() {
  return (
    <Screen>
      <PageTitle>Bestellungen</PageTitle>
      <Placeholder icon={ReceiptText} title="Noch keine Bestellungen" text="Hier siehst du bald neue Bestellungen und markierst sie als abholbereit oder versendet." />
    </Screen>
  )
}
