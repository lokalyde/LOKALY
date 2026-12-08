import { Tabs } from 'expo-router'
import { CircleUserRound, Package, ReceiptText, Store } from 'lucide-react-native'
import { tabIcon, tabScreenOptions } from '@/components/lokaly/tab-options'

/** PROJ-3: "Mein Laden" – only for accounts with the merchant role (guarded in the root layout). */
export default function ShopTabs() {
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen name="bestellungen" options={{ title: 'Bestellungen', tabBarIcon: tabIcon(ReceiptText) }} />
      <Tabs.Screen name="produkte" options={{ title: 'Produkte', tabBarIcon: tabIcon(Package) }} />
      <Tabs.Screen name="laden" options={{ title: 'Laden', tabBarIcon: tabIcon(Store) }} />
      <Tabs.Screen name="laden-konto" options={{ title: 'Konto', tabBarIcon: tabIcon(CircleUserRound) }} />
    </Tabs>
  )
}
