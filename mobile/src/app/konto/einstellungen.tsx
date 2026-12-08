import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams } from 'expo-router'
import { ActivityIndicator, View } from 'react-native'
import { ChangePasswordForm } from '@/components/account/change-password-form'
import { DeleteAccountDialog } from '@/components/account/delete-account-dialog'
import { EmailChangeForm } from '@/components/account/email-change-form'
import { MfaSettings } from '@/components/account/mfa-settings'
import { SettingsSection } from '@/components/account/settings-section'
import { FirstNameForm } from '@/components/auth/first-name-form'
import { ErrorAlert } from '@/components/lokaly/error-alert'
import { Screen } from '@/components/lokaly/screen'
import { ScreenHeader } from '@/components/lokaly/screen-header'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { authErrorMessage } from '@shared/auth/errors'
import { useAuth, useFirstName } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

const PROVIDER_NAMES: Record<string, string> = { email: 'E-Mail und Passwort', apple: 'Apple', google: 'Google' }

/** PROJ-3: Same settings and rules as /konto/einstellungen on the website. */
export default function AccountSettingsScreen() {
  const { userId, isAdmin, refreshAssurance } = useAuth()
  const { email: emailStatus } = useLocalSearchParams<{ email?: string }>()
  const firstName = useFirstName()
  // Fresh from the server: e-mail, connected sign-ins and two-factor apps
  const user = useQuery({
    queryKey: ['user', userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await supabase.auth.getUser()
      if (error) throw error
      return data.user
    },
  })

  const header = <ScreenHeader title="Kontoeinstellungen" />

  if (user.isPending) {
    return (
      <Screen header={header} safeTop>
        <View className="flex-1 items-center justify-center py-16">
          <ActivityIndicator color="#222222" />
        </View>
      </Screen>
    )
  }
  if (user.isError || !user.data) {
    return (
      <Screen header={header}>
        <View className="gap-4 py-6">
          <ErrorAlert>{authErrorMessage(user.error as { name?: string })}</ErrorAlert>
          <Button variant="outline" className="self-start" onPress={() => void user.refetch()}>
            <Text>Erneut versuchen</Text>
          </Button>
        </View>
      </Screen>
    )
  }

  const account = user.data
  const factor = account.factors?.find((f) => f.factor_type === 'totp' && f.status === 'verified') ?? null
  const providers = Array.from(new Set((account.identities ?? []).map((i) => i.provider)))
  const hasPassword = providers.includes('email')

  return (
    <Screen header={header} contentClassName="pt-0">
      {emailStatus === 'bestaetigt' && (
        <View className="pt-4">
          <ErrorAlert tone="info">Danke! Deine E-Mail-Adresse ist bestätigt.</ErrorAlert>
        </View>
      )}
      <SettingsSection title="Persönliches">
        <FirstNameForm defaultValue={firstName.data ?? ''} />
      </SettingsSection>
      <SettingsSection title="E-Mail-Adresse" description="An diese Adresse schicken wir Bestellbestätigungen und Abholcodes.">
        <EmailChangeForm currentEmail={account.email ?? ''} />
      </SettingsSection>
      <SettingsSection title="Passwort">
        {hasPassword ? (
          <ChangePasswordForm email={account.email ?? ''} />
        ) : (
          <Text className="text-sm text-pebble">
            Du meldest dich mit {providers.map((p) => PROVIDER_NAMES[p] ?? p).join(' oder ')} an und brauchst kein Passwort.
          </Text>
        )}
      </SettingsSection>
      <SettingsSection title="Verbundene Anmeldungen">
        {providers.map((p) => (
          <Text key={p} className="text-sm text-ink">
            • {PROVIDER_NAMES[p] ?? p}
          </Text>
        ))}
      </SettingsSection>
      <SettingsSection title="Zwei-Faktor-Anmeldung">
        <MfaSettings
          factorId={factor?.id ?? null}
          isAdmin={isAdmin}
          onChanged={async () => {
            await refreshAssurance()
            await user.refetch()
          }}
        />
      </SettingsSection>
      <SettingsSection title="Konto löschen">
        <DeleteAccountDialog hasPassword={hasPassword} isAdmin={isAdmin} />
      </SettingsSection>
    </Screen>
  )
}
