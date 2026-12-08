import { Tabs } from 'expo-router'
import { CircleUserRound, Compass, Heart, Search } from 'lucide-react-native'
import { tabIcon, tabScreenOptions } from '@/components/lokaly/tab-options'

/** PROJ-3: Shopping mode – for everyone, also without an account. */
export default function ShoppingTabs() {
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen name="index" options={{ title: 'Entdecken', tabBarIcon: tabIcon(Compass) }} />
      <Tabs.Screen name="suche" options={{ title: 'Suche', tabBarIcon: tabIcon(Search) }} />
      <Tabs.Screen name="merkliste" options={{ title: 'Merkliste', tabBarIcon: tabIcon(Heart) }} />
      <Tabs.Screen name="konto" options={{ title: 'Konto', tabBarIcon: tabIcon(CircleUserRound) }} />
    </Tabs>
  )
}
