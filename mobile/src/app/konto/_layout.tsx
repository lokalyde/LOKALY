import { Stack } from 'expo-router'

/** PROJ-3: Account screens (own header with back button, see ScreenHeader). */
export default function AccountLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#ffffff' } }} />
}
