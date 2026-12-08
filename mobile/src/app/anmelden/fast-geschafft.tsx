import { useLocalSearchParams } from 'expo-router'
import { MailCheck } from 'lucide-react-native'
import { View } from 'react-native'
import { AuthScreen } from '@/components/auth/auth-screen'
import { ResendButton } from '@/components/auth/resend-button'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'
import { safeReturn } from '@/lib/navigation'

/** PROJ-3: After "Konto anlegen": please confirm the e-mail (link opens the app when installed). */
export default function CheckEmailScreen() {
  const params = useLocalSearchParams<{ email?: string; weiter?: string }>()
  const email = typeof params.email === 'string' ? params.email : ''
  const returnTo = safeReturn(params.weiter, '') || undefined
  return (
    <AuthScreen title="Fast geschafft!">
      <View className="flex-row items-start gap-3">
        <Icon as={MailCheck} size={20} className="mt-0.5 text-tealy" />
        <Text className="flex-1 text-sm leading-5 text-ink">
          Wir haben dir eine E-Mail{email ? ' an ' : ''}
          {email ? <Text className="text-sm font-semibold text-ink">{email}</Text> : null} geschickt. Tippe auf den Link darin,
          um dein Konto zu bestätigen. Danach bist du angemeldet.
        </Text>
      </View>
      <Text className="text-xs text-pebble">Keine E-Mail bekommen? Schau bitte auch im Spam-Ordner nach.</Text>
      {email ? <ResendButton email={email} returnTo={returnTo} /> : null}
    </AuthScreen>
  )
}
