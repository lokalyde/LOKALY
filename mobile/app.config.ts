import type { ConfigContext, ExpoConfig } from 'expo/config'

/**
 * PROJ-3: App configuration.
 * The public Supabase settings are read from the website's .env.local (same test
 * project, no second copy). Only PUBLIC values end up in the app – never the
 * secret key. Store builds get their values from EAS environment variables.
 */
try {
  process.loadEnvFile('../.env.local')
} catch {
  // EAS / CI provide the variables directly
}

const appEnv = process.env.NEXT_PUBLIC_APP_ENV === 'live' ? 'live' : 'test'
const googleIosUrlScheme = process.env.EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: appEnv === 'live' ? 'LOKALY' : 'LOKALY Test',
  slug: 'lokaly',
  version: '1.0.0',
  orientation: 'portrait',
  scheme: 'lokaly',
  // Light design only (design system has no dark theme)
  userInterfaceStyle: 'light',
  icon: './assets/brand/icon.png',
  ios: {
    bundleIdentifier: appEnv === 'live' ? 'de.lokaly.app' : 'de.lokaly.app.test',
    supportsTablet: false,
    usesAppleSignIn: true,
    // Links from e-mails (https://lokaly.de/auth/…) open the app – needs the
    // association file on the website (PROJ-3 /backend) and the live domain.
    associatedDomains: ['applinks:lokaly.de'],
  },
  android: {
    package: appEnv === 'live' ? 'de.lokaly.app' : 'de.lokaly.app.test',
    adaptiveIcon: {
      backgroundColor: '#00626d',
      foregroundImage: './assets/brand/android-foreground.png',
    },
    intentFilters: [
      {
        action: 'VIEW',
        autoVerify: true,
        data: [{ scheme: 'https', host: 'lokaly.de', pathPrefix: '/auth/bestaetigen' }],
        category: ['BROWSABLE', 'DEFAULT'],
      },
    ],
  },
  web: { output: 'single', favicon: './assets/brand/favicon.png' },
  plugins: [
    'expo-router',
    'expo-secure-store',
    'expo-apple-authentication',
    // PROJ-7: Photos of the shop from the camera or the photo library
    [
      'expo-image-picker',
      {
        photosPermission: 'LOKALY braucht Zugriff auf deine Fotos, damit du Bilder für deine Ladenseite und deine Produkte auswählen kannst.',
        cameraPermission: 'LOKALY braucht Zugriff auf die Kamera, damit du Fotos für deine Ladenseite und deine Produkte aufnehmen kannst.',
        microphonePermission: false,
      },
    ],
    // PROJ-10: Own camera screen for product photos (several in a row, no video, no sound)
    [
      'expo-camera',
      {
        cameraPermission: 'LOKALY braucht Zugriff auf die Kamera, damit du Fotos für deine Ladenseite und deine Produkte aufnehmen kannst.',
        microphonePermission: false,
        recordAudioAndroid: false,
      },
    ],
    ['expo-splash-screen', { backgroundColor: '#00626d', image: './assets/brand/splash-logo.png', imageWidth: 200 }],
    ...(googleIosUrlScheme
      ? [['@react-native-google-signin/google-signin', { iosUrlScheme: googleIosUrlScheme }] as [string, object]]
      : []),
  ],
  experiments: { typedRoutes: true, reactCompiler: true },
  extra: {
    appEnv,
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
    supabasePublishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '',
    googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '',
    googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '',
    websiteUrl: process.env.EXPO_PUBLIC_WEBSITE_URL ?? 'https://lokaly.de',
    // PROJ-9: public Stripe key (pk_…) for the embedded payout forms, same as the website's
    stripePublishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? '',
  },
})
