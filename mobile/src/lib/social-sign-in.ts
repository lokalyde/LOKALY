import * as AppleAuthentication from 'expo-apple-authentication'
import * as Crypto from 'expo-crypto'
import { Platform } from 'react-native'
import { appConfig, isExpoGo } from '@/lib/config'
import { supabase } from '@/lib/supabase'

export type SocialResult =
  | { status: 'signed-in'; suppliedFirstName: string | null }
  | { status: 'cancelled' }
  | { status: 'unavailable'; reason: string }
  | { status: 'error'; error: unknown }

/**
 * PROJ-3: Apple sign-in with the phone's own Apple sheet. Apple sends the name
 * only on the very first sign-in, so it is returned for the profile.
 */
export async function signInWithApple(): Promise<SocialResult> {
  if (Platform.OS !== 'ios') return { status: 'unavailable', reason: 'Mit Apple anmelden gibt es in der App nur auf dem iPhone.' }
  if (!(await AppleAuthentication.isAvailableAsync())) {
    return { status: 'unavailable', reason: 'Mit Apple anmelden ist auf diesem Gerät nicht verfügbar.' }
  }
  try {
    const rawNonce = Crypto.randomUUID()
    const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce)
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
      nonce: hashedNonce,
    })
    if (!credential.identityToken) return { status: 'error', error: new Error('no identity token') }
    const { error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token: credential.identityToken, nonce: rawNonce })
    if (error) return { status: 'error', error }
    return { status: 'signed-in', suppliedFirstName: credential.fullName?.givenName ?? null }
  } catch (error) {
    if ((error as { code?: string }).code === 'ERR_REQUEST_CANCELED') return { status: 'cancelled' }
    return { status: 'error', error }
  }
}

/**
 * PROJ-3: Google sign-in with the phone's own account picker. The native module
 * is not part of Expo Go, so it is only loaded in the LOKALY test/store app.
 */
export async function signInWithGoogle(): Promise<SocialResult> {
  if (Platform.OS === 'web' || isExpoGo) {
    return { status: 'unavailable', reason: 'Mit Google anmelden funktioniert nur in der LOKALY-Test-App, nicht in Expo Go.' }
  }
  if (!appConfig.googleWebClientId) {
    return { status: 'unavailable', reason: 'Mit Google anmelden ist noch nicht eingerichtet.' }
  }
  try {
    // Loaded on demand so that Expo Go (which lacks the module) does not crash.
    const { GoogleSignin, isSuccessResponse, isErrorWithCode, statusCodes } = await import('@react-native-google-signin/google-signin')
    GoogleSignin.configure({ webClientId: appConfig.googleWebClientId, iosClientId: appConfig.googleIosClientId || undefined })
    try {
      await GoogleSignin.hasPlayServices()
      const response = await GoogleSignin.signIn()
      if (!isSuccessResponse(response)) return { status: 'cancelled' }
      const token = response.data.idToken
      if (!token) return { status: 'error', error: new Error('no id token') }
      const { error } = await supabase.auth.signInWithIdToken({ provider: 'google', token })
      if (error) return { status: 'error', error }
      return { status: 'signed-in', suppliedFirstName: response.data.user.givenName ?? null }
    } catch (error) {
      if (isErrorWithCode(error) && error.code === statusCodes.IN_PROGRESS) return { status: 'cancelled' }
      return { status: 'error', error }
    }
  } catch (error) {
    return { status: 'error', error }
  }
}
