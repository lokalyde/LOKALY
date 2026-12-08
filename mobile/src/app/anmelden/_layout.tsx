import { Stack } from 'expo-router'

/** PROJ-3: Sign-in screens – open as a card from below, above the tabs. */
export default function SignInLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#ffffff' } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="code" options={{ gestureEnabled: false }} />
      <Stack.Screen name="zwei-faktor-einrichten" options={{ gestureEnabled: false }} />
    </Stack>
  )
}
