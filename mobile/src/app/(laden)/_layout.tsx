import { Tabs } from 'expo-router'
import { CalendarCheck, CircleUserRound, Package, Store } from 'lucide-react-native'
import { tabIcon, tabScreenOptions } from '@/components/lokaly/tab-options'

/** PROJ-3: "Mein Laden" – only for accounts with the merchant role (guarded in the root layout). */
export default function ShopTabs() {
  return (
    <Tabs screenOptions={tabScreenOptions}>
      {/* No tab "Bestellungen" (2026-12-25): the orders are on "Heute", like on the website */}
      <Tabs.Screen name="heute" options={{ title: 'Heute', tabBarIcon: tabIcon(CalendarCheck) }} />
      <Tabs.Screen name="produkte" options={{ title: 'Produkte', tabBarIcon: tabIcon(Package) }} />
      <Tabs.Screen name="laden" options={{ title: 'Laden', tabBarIcon: tabIcon(Store) }} />
      <Tabs.Screen name="laden-konto" options={{ title: 'Konto', tabBarIcon: tabIcon(CircleUserRound) }} />
    </Tabs>
  )
}
