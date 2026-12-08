import { router, useLocalSearchParams } from 'expo-router'
import { ArrowLeftRight, ChevronRight, CircleUserRound, Settings } from 'lucide-react-native'
import * as React from 'react'
import { Pressable, View } from 'react-native'
import { ErrorAlert } from '@/components/lokaly/error-alert'
import { PageTitle } from '@/components/lokaly/page-title'
import { Placeholder } from '@/components/lokaly/placeholder'
import { Screen } from '@/components/lokaly/screen'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'
import { useAuth, useFirstName } from '@/lib/auth'
import { appConfig, appVersion } from '@/lib/config'
import { useMode, type AppMode } from '@/lib/mode'

const NOTICES: Record<string, string> = {
  willkommen: 'Willkommen bei LOKALY! Deine E-Mail-Adresse ist bestätigt.',
  'email-bestaetigt': 'Danke! Deine E-Mail-Adresse ist bestätigt.',
  'passwort-neu': 'Dein neues Passwort ist gespeichert.',
  geloescht: 'Dein Konto wurde gelöscht. Schade, dass du gehst!',
}

function Row({ icon, label, onPress }: { icon: typeof Settings; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="min-h-14 flex-row items-center gap-3 border-b border-linen py-3 active:bg-paper"
    >
      <Icon as={icon} size={20} className="text-ink" />
      <Text className="flex-1 text-base text-ink">{label}</Text>
      <Icon as={ChevronRight} size={18} className="text-pebble" />
    </Pressable>
  )
}

/**
 * PROJ-3: The "Konto" tab of both modes.
 * Visitors: invitation to sign in. Signed in: greeting, settings, mode switch (merchants only), sign out.
 */
export function AccountHome({ mode }: { mode: AppMode }) {
  const { session, isMerchant, signOut } = useAuth()
  const { setMode } = useMode()
  const { data: firstName } = useFirstName()
  const { hinweis } = useLocalSearchParams<{ hinweis?: string }>()
  const [signingOut, setSigningOut] = React.useState(false)
  const notice = hinweis ? NOTICES[hinweis] : undefined

  const footer = (
    <Text className="mt-8 text-center text-xs text-pebble">
      LOKALY {appVersion}
      {appConfig.appEnv === 'test' ? ' · Testumgebung' : ''}
    </Text>
  )

  if (!session) {
    return (
      <Screen>
        <PageTitle>Konto</PageTitle>
        {notice && <ErrorAlert tone="info">{notice}</ErrorAlert>}
        <Placeholder
          icon={CircleUserRound}
          title="Schön, dass du da bist"
          text="Mit einem kostenlosen Konto siehst du deine Bestellungen, merkst dir Produkte und folgst deinen Lieblingsläden."
        >
          <Button variant="brand" size="form" className="mt-4" onPress={() => router.push('/anmelden')}>
            <Text>Anmelden oder registrieren</Text>
          </Button>
        </Placeholder>
        {footer}
      </Screen>
    )
  }

  return (
    <Screen>
      <PageTitle>{firstName ? `Hallo ${firstName}` : 'Konto'}</PageTitle>
      {notice && (
        <View className="mb-4">
          <ErrorAlert tone="info">{notice}</ErrorAlert>
        </View>
      )}
      <Text className="mb-4 text-sm text-pebble">{session.user.email}</Text>
      <View className="border-t border-linen">
        <Row icon={Settings} label="Kontoeinstellungen" onPress={() => router.push('/konto/einstellungen')} />
        {isMerchant && (
          <Row
            icon={ArrowLeftRight}
            label={mode === 'einkaufen' ? 'Zu Mein Laden wechseln' : 'Zum Einkaufen wechseln'}
            onPress={() => void setMode(mode === 'einkaufen' ? 'laden' : 'einkaufen')}
          />
        )}
      </View>
      <Button
        variant="outline"
        size="form"
        className="mt-8 border-ink"
        disabled={signingOut}
        onPress={async () => {
          setSigningOut(true)
          await signOut()
          setSigningOut(false)
          router.replace('/konto')
        }}
      >
        <Text className="text-ink">{signingOut ? 'Wird abgemeldet …' : 'Abmelden'}</Text>
      </Button>
      {footer}
    </Screen>
  )
}
