import type { Metadata } from 'next'
import { AuthCard } from '@/components/auth/auth-card'
import { MfaChallengeForm } from '@/components/auth/mfa-challenge-form'
import { SignOutButton } from '@/components/auth/sign-out-button'

export const metadata: Metadata = { title: 'Code eingeben · LOKALY' }

export default async function MfaChallengePage({ searchParams }: { searchParams: Promise<{ weiter?: string }> }) {
  const { weiter } = await searchParams
  return (
    <AuthCard
      title="Bestätigungs-Code"
      description="Dein Konto ist mit einer Zwei-Faktor-Anmeldung geschützt. Öffne deine Authenticator-App und gib den aktuellen Code ein."
      footer={
        <>
          <p>Kein Zugriff auf deine App? Schreib uns über das Kontaktformular – wir helfen dir weiter.</p>
          <SignOutButton label="Abbrechen und abmelden" />
        </>
      }
    >
      <MfaChallengeForm next={weiter} />
    </AuthCard>
  )
}
