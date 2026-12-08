import { router } from 'expo-router'
import { AuthScreen, TextLink } from '@/components/auth/auth-screen'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

/** PROJ-3: An e-mail link was expired, already used or incomplete. */
export default function LinkErrorScreen() {
  return (
    <AuthScreen
      title="Dieser Link funktioniert nicht mehr"
      description="Der Link ist abgelaufen oder wurde schon benutzt. Aus Sicherheitsgründen gilt jeder Link nur einmal und nur für kurze Zeit."
    >
      <Button variant="brand" size="form" onPress={() => router.replace('/anmelden/passwort-vergessen')}>
        <Text>Neuen Link zum Zurücksetzen anfordern</Text>
      </Button>
      <TextLink onPress={() => router.replace('/anmelden')}>Zur Anmeldung</TextLink>
    </AuthScreen>
  )
}
