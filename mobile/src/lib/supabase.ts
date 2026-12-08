import 'react-native-url-polyfill/auto'
import { createClient } from '@supabase/supabase-js'
import { AppState, Platform } from 'react-native'
import { appConfig } from '@/lib/config'
import { sessionStorage } from '@/lib/session-storage'

/**
 * PROJ-3: The app talks to the same Supabase project as the website, with the
 * public key only. All rights are checked by the database (PROJ-1/2).
 */
export const supabase = createClient(
  appConfig.supabaseUrl || 'https://not-configured.invalid',
  appConfig.supabasePublishableKey || 'not-configured',
  {
    auth: {
      storage: sessionStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
)

// Keep the sign-in fresh only while the app is in the foreground (Supabase recommendation).
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh()
    else supabase.auth.stopAutoRefresh()
  })
}
