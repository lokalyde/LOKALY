import { router, useLocalSearchParams } from 'expo-router'
import { AuthScreen, TextLink } from '@/components/auth/auth-screen'
import { MfaSetup } from '@/components/auth/mfa-setup'
import { useAuth } from '@/lib/auth'
import { continueAfterSignIn } from '@/lib/sign-in-steps'

/** PROJ-3: Admins must set up two-factor sign-in before they can continue (same rule as the website). */
export default function RequiredMfaSetupScreen() {
  const params = useLocalSearchParams<{ weiter?: string }>()
  const { refreshAssurance, signOut } = useAuth()
  return (
    <AuthScreen
      title="Zwei-Faktor-Anmeldung einrichten"
      description="Für Admin-Konten ist die Zwei-Faktor-Anmeldung Pflicht. Richte sie jetzt einmalig ein."
      closable={false}
    >
      <MfaSetup
        startLabel="Jetzt einrichten"
        onDone={async () => {
          await refreshAssurance()
          await continueAfterSignIn(params.weiter)
        }}
      />
      <TextLink
        onPress={async () => {
          await signOut()
          if (router.canDismiss()) router.dismissAll()
        }}
      >
        Abbrechen und abmelden
      </TextLink>
    </AuthScreen>
  )
}
