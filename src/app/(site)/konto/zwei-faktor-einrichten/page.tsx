import type { Metadata } from 'next'
import { AuthCard } from '@/components/auth/auth-card'
import { AuthShell } from '@/components/auth/auth-shell'
import { RequiredMfaSetup } from '@/components/auth/required-mfa-setup'
import { SignOutButton } from '@/components/auth/sign-out-button'

export const metadata: Metadata = { title: 'Zwei-Faktor-Anmeldung einrichten · LOKALY' }

export default function RequiredMfaSetupPage() {
  return (
    <AuthShell>
      <AuthCard
        title="Zwei-Faktor-Anmeldung einrichten"
        description="Dein Konto hat Admin-Rechte. Zum Schutz aller Händler- und Kundendaten ist dafür ein zweiter Faktor Pflicht. Das dauert etwa zwei Minuten."
        footer={<SignOutButton label="Später – jetzt abmelden" />}
      >
        <RequiredMfaSetup />
      </AuthCard>
    </AuthShell>
  )
}
