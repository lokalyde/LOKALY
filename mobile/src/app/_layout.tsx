import '@/global.css'

import { PortalHost } from '@rn-primitives/portal'
import { QueryClientProvider } from '@tanstack/react-query'
import { useFonts } from 'expo-font'
import { router, Stack, useSegments } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import * as React from 'react'
import { View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaInsetsContext, SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context'
import { OfflineBanner } from '@/components/lokaly/offline-banner'
import { TestBanner } from '@/components/lokaly/test-banner'
import { UpdateGate } from '@/components/lokaly/update-gate'
import { Text } from '@/components/ui/text'
import { AuthProvider, useAuth } from '@/lib/auth'
import { appConfig, configOk } from '@/lib/config'
import { ModeProvider, useMode } from '@/lib/mode'
import { queryClient } from '@/lib/query'

void SplashScreen.preventAutoHideAsync()

// BUG-1: Screens opened directly (e-mail links, /anmelden at start) always have the
// shopping tabs underneath, so closing the sign-in card has somewhere to go.
export const unstable_settings = { anchor: '(einkaufen)' }

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    'LokalySans-Regular': require('../../../assets/fonts/LokalySans/TTF/LokalySans-Regular.ttf'),
    'LokalySans-Medium': require('../../../assets/fonts/LokalySans/TTF/LokalySans-Medium.ttf'),
    'LokalySans-SemiBold': require('../../../assets/fonts/LokalySans/TTF/LokalySans-SemiBold.ttf'),
    'LokalySans-Bold': require('../../../assets/fonts/LokalySans/TTF/LokalySans-Bold.ttf'),
    'LokalySans-Black': require('../../../assets/fonts/LokalySans/TTF/LokalySans-Black.ttf'),
  })
  if (!fontsLoaded && !fontError) return null

  return (
    // Gestures (e.g. sorting the shop photos by dragging, PROJ-7) need this root.
    <GestureHandlerRootView style={{ flex: 1 }}>
    <SafeAreaProvider>
      <StatusBar style={appConfig.appEnv === 'test' ? 'light' : 'dark'} />
      {configOk ? (
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <ModeProvider>
              <AppFrame />
            </ModeProvider>
          </AuthProvider>
        </QueryClientProvider>
      ) : (
        <ConfigMissing />
      )}
    </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}

/**
 * PROJ-3: Notices on top (test environment, offline), then the screens.
 * The screens below get a top inset of 0 when the test notice already covers the notch.
 */
function AppFrame() {
  const insets = useSafeAreaInsets()
  const { ready: authReady, session, needsCode, needsMfaSetup, fullAccess, isMerchant } = useAuth()
  const { ready: modeReady, mode } = useMode()
  const segments = useSegments()
  // The two-factor state is read from the stored sign-in (no internet needed).
  const assuranceSettled = !session || fullAccess || needsCode || needsMfaSetup
  const ready = authReady && modeReady && assuranceSettled
  const area = segments[0] as string | undefined

  React.useEffect(() => {
    if (ready) void SplashScreen.hideAsync()
  }, [ready])

  // Show the tabs of the current mode (remembered per account, merchants only).
  React.useEffect(() => {
    if (!ready || area === 'anmelden' || area === 'auth' || area === 'konto') return
    // "Produkt einstellen" (PROJ-10) lies above the tabs but belongs to "Mein Laden".
    const inShop = area === '(laden)' || area === 'produkt-einstellen'
    if (mode === 'laden' && fullAccess && !inShop) router.replace('/heute')
    if ((mode === 'einkaufen' || !fullAccess) && inShop) router.replace('/')
  }, [ready, mode, area, fullAccess])

  // Two-factor: code first (and admins must set it up first) – same rule as the website.
  // Also catches an app restart in the middle of a sign-in.
  React.useEffect(() => {
    if (!ready || !session || area === 'anmelden' || area === 'auth') return
    if (needsCode) router.push('/anmelden/code')
    else if (needsMfaSetup) router.push('/anmelden/zwei-faktor-einrichten')
  }, [ready, session, needsCode, needsMfaSetup, area])

  const testNotice = appConfig.appEnv === 'test'

  return (
    <View className="flex-1 bg-snow">
      <TestBanner />
      <SafeAreaInsetsContext.Provider value={{ ...insets, top: testNotice ? 0 : insets.top }}>
        <OfflineBanner />
        <UpdateGate>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#ffffff' } }}>
            <Stack.Screen name="(einkaufen)" />
            <Stack.Protected guard={isMerchant && fullAccess}>
              <Stack.Screen name="(laden)" />
              <Stack.Screen name="produkt-einstellen" />
            </Stack.Protected>
            <Stack.Protected guard={fullAccess}>
              <Stack.Screen name="konto" />
            </Stack.Protected>
            <Stack.Screen name="anmelden" options={{ presentation: 'modal' }} />
            <Stack.Screen name="auth/bestaetigen" />
            <Stack.Screen name="+not-found" />
          </Stack>
        </UpdateGate>
        <PortalHost />
      </SafeAreaInsetsContext.Provider>
    </View>
  )
}

/** Developer hint when the Supabase settings are missing (no values are shown). */
function ConfigMissing() {
  return (
    <View className="flex-1 items-center justify-center bg-snow px-8">
      <Text className="text-center text-base text-ink">
        Die App ist noch nicht eingerichtet: NEXT_PUBLIC_SUPABASE_URL und NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY fehlen in der
        .env.local der Website.
      </Text>
    </View>
  )
}
