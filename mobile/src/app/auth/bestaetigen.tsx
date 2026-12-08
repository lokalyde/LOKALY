import type { EmailOtpType } from '@supabase/supabase-js'
import { router, useLocalSearchParams } from 'expo-router'
import * as React from 'react'
import { ActivityIndicator, View } from 'react-native'
import { Text } from '@/components/ui/text'
import { supabase } from '@/lib/supabase'

const ALLOWED_TYPES: EmailOtpType[] = ['signup', 'email', 'recovery', 'email_change', 'invite', 'magiclink']

/**
 * PROJ-3: The links in our e-mails (https://lokaly.de/auth/bestaetigen?token_hash=…&type=…)
 * open this screen when the app is installed – same handling as the website route.
 */
export default function ConfirmLinkScreen() {
  const params = useLocalSearchParams<{ token_hash?: string; type?: string }>()
  const handled = React.useRef(false)

  React.useEffect(() => {
    if (handled.current) return
    handled.current = true
    const tokenHash = typeof params.token_hash === 'string' ? params.token_hash : ''
    const type = params.type as EmailOtpType | undefined

    void (async () => {
      if (!tokenHash || !type || !ALLOWED_TYPES.includes(type)) {
        router.replace('/anmelden/link-fehler')
        return
      }
      const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
      if (error) router.replace('/anmelden/link-fehler')
      else if (type === 'recovery') router.replace('/anmelden/passwort-neu')
      else if (type === 'email_change') router.replace('/konto?hinweis=email-bestaetigt')
      else router.replace('/konto?hinweis=willkommen')
    })()
  }, [params.token_hash, params.type])

  return (
    <View className="flex-1 items-center justify-center gap-3 bg-snow">
      <ActivityIndicator color="#222222" />
      <Text className="text-sm text-pebble">Link wird geprüft …</Text>
    </View>
  )
}
