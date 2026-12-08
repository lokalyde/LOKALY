import type { LucideIcon } from 'lucide-react-native'
import type { ColorValue } from 'react-native'

/** PROJ-3: Bottom tabs in the design system: white, Ink when active, Pebble otherwise. */
export const tabScreenOptions = {
  headerShown: false,
  tabBarActiveTintColor: '#222222',
  tabBarInactiveTintColor: '#6a6a6a',
  tabBarStyle: { backgroundColor: '#ffffff', borderTopColor: '#ebebeb' },
  tabBarLabelStyle: { fontFamily: 'LokalySans-Medium', fontSize: 12, lineHeight: 16, paddingBottom: 2 },
  sceneStyle: { backgroundColor: '#ffffff' },
} as const

export function tabIcon(Glyph: LucideIcon) {
  // Lucide directly (not <Icon>): the colour comes from the tab bar, not from a class.
  function TabIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
    return <Glyph size={24} color={String(color)} strokeWidth={focused ? 2.25 : 1.75} />
  }
  return TabIcon
}
