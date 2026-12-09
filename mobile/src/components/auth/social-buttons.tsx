import * as React from 'react'
import { ActivityIndicator, Platform, Pressable, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { ErrorAlert } from '@/components/lokaly/error-alert'
import { authErrorMessage } from '@shared/auth/errors'
import { continueAfterSignIn, saveSuppliedFirstName } from '@/lib/sign-in-steps'
import { signInWithApple, signInWithGoogle, type SocialResult } from '@/lib/social-sign-in'
import { offlineMessage } from '@/lib/network'

type Provider = 'apple' | 'google'

function AppleIcon() {
  return (
    <Svg viewBox="0 0 24 24" width={24} height={24} fill="#222222">
      <Path d="M16.37 12.68c-.02-2.33 1.9-3.45 1.99-3.5-1.09-1.59-2.78-1.8-3.38-1.83-1.43-.15-2.8.85-3.53.85-.73 0-1.85-.83-3.04-.8-1.56.02-3.01.91-3.81 2.31-1.63 2.82-.42 6.99 1.17 9.28.78 1.12 1.7 2.38 2.91 2.33 1.17-.05 1.61-.75 3.02-.75 1.41 0 1.81.75 3.04.73 1.26-.02 2.05-1.14 2.82-2.27.89-1.3 1.25-2.56 1.27-2.62-.03-.01-2.43-.93-2.46-3.73ZM14.05 5.83c.64-.78 1.08-1.86.96-2.94-.93.04-2.05.62-2.72 1.4-.6.69-1.12 1.79-.98 2.85 1.03.08 2.09-.53 2.74-1.31Z" />
    </Svg>
  )
}

function GoogleIcon() {
  return (
    <Svg viewBox="0 0 24 24" width={24} height={24}>
      <Path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81Z" />
      <Path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24Z" />
      <Path fill="#FBBC05" d="M5.29 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.28a12 12 0 0 0 0 10.78l4.01-3.1Z" />
      <Path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.97 11.97 0 0 0 12 0 12 12 0 0 0 1.28 6.61l4.01 3.1C6.23 6.86 8.88 4.75 12 4.75Z" />
    </Svg>
  )
}

/**
 * PROJ-3: "Mit Apple/Google anmelden" as square icon buttons (like the website).
 * Uses the phone's own sign-in sheet. Apple only on the iPhone.
 * Cancelling simply returns – no error message.
 */
export function SocialButtons({ returnTo }: { returnTo?: string }) {
  const [pending, setPending] = React.useState<Provider | null>(null)
  const [message, setMessage] = React.useState<{ text: string; tone: 'error' | 'info' } | null>(null)

  async function run(provider: Provider) {
    const offline = offlineMessage()
    if (offline) return setMessage({ text: offline, tone: 'error' })
    setPending(provider)
    setMessage(null)
    const result: SocialResult = provider === 'apple' ? await signInWithApple() : await signInWithGoogle()
    if (result.status === 'signed-in') {
      await saveSuppliedFirstName(result.suppliedFirstName)
      await continueAfterSignIn(returnTo)
    } else if (result.status === 'unavailable') {
      setMessage({ text: result.reason, tone: 'info' })
    } else if (result.status === 'error') {
      setMessage({ text: authErrorMessage(result.error as { code?: string }), tone: 'error' })
    }
    setPending(null)
  }

  const providers: { id: Provider; label: string; icon: React.ReactNode }[] = [
    ...(Platform.OS === 'ios' ? [{ id: 'apple' as const, label: 'Mit Apple anmelden', icon: <AppleIcon /> }] : []),
    { id: 'google', label: 'Mit Google anmelden', icon: <GoogleIcon /> },
  ]

  return (
    <View className="gap-4">
      {message && <ErrorAlert tone={message.tone}>{message.text}</ErrorAlert>}
      <View className="flex-row justify-center gap-4">
        {providers.map((p) => (
          <Pressable
            key={p.id}
            onPress={() => void run(p.id)}
            disabled={pending !== null}
            accessibilityRole="button"
            accessibilityLabel={p.label}
            className="h-14 w-14 items-center justify-center rounded-sm border border-mist bg-snow active:bg-paper disabled:opacity-50"
          >
            {pending === p.id ? <ActivityIndicator color="#222222" /> : p.icon}
          </Pressable>
        ))}
      </View>
    </View>
  )
}
