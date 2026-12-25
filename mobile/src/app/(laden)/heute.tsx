import { ReceiptText } from 'lucide-react-native'
import { PageTitle } from '@/components/lokaly/page-title'
import { Placeholder } from '@/components/lokaly/placeholder'
import { Screen } from '@/components/lokaly/screen'

/**
 * PROJ-52: "Heute" – first tab of "Mein Laden". Like the website, the orders live here and have
 * no tab of their own (founder's request 2026-12-25). For now only the empty orders state; the
 * rest of "Heute" (steps, insights, team, help) follows in the app part of PROJ-52.
 */
export default function HeuteScreen() {
  return (
    <Screen>
      <PageTitle>Heute</PageTitle>
      <Placeholder icon={ReceiptText} title="Noch keine Bestellungen" text="Hier siehst du bald neue Bestellungen und markierst sie als abholbereit oder versendet." />
    </Screen>
  )
}
