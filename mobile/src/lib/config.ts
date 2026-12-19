import Constants, { ExecutionEnvironment } from 'expo-constants'

/** PROJ-3: Public settings baked into the app by app.config.ts (never secrets). */
type Extra = {
  appEnv: 'test' | 'live'
  supabaseUrl: string
  supabasePublishableKey: string
  googleWebClientId: string
  googleIosClientId: string
  websiteUrl: string
  stripePublishableKey: string
}

const extra = (Constants.expoConfig?.extra ?? {}) as Partial<Extra>

export const appConfig: Extra = {
  appEnv: extra.appEnv === 'live' ? 'live' : 'test',
  supabaseUrl: extra.supabaseUrl ?? '',
  supabasePublishableKey: extra.supabasePublishableKey ?? '',
  googleWebClientId: extra.googleWebClientId ?? '',
  googleIosClientId: extra.googleIosClientId ?? '',
  websiteUrl: extra.websiteUrl ?? 'https://lokaly.de',
  stripePublishableKey: /^pk_(test|live)_/.test(extra.stripePublishableKey ?? '') ? (extra.stripePublishableKey as string) : '',
}

export const configOk = Boolean(appConfig.supabaseUrl && appConfig.supabasePublishableKey)

/** True inside the Expo Go test app (no own native modules such as Google sign-in). */
export const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient

/** Version of the installed app, e.g. "1.0.0" (compared with the minimum version). */
export const appVersion = Constants.expoConfig?.version ?? '0.0.0'
