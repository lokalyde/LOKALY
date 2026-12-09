import type { Metadata } from 'next'
import { AuthCard } from '@/components/auth/auth-card'
import { RequiredMfaSetup } from '@/components/auth/required-mfa-setup'
import { SignOutLink } from '@/components/admin/sign-out-link'

export const metadata: Metadata = { title: 'Zwei-Faktor einrichten' }

/** PROJ-4: Admins without a second factor set it up before anything else (PROJ-2 component). */
export default function AdminMfaSetupPage() {
  return (
    <AuthCard
      title="Zwei-Faktor-Anmeldung einrichten"
      description="Für den Admin-Bereich brauchst du einen zweiten Faktor. Scanne den QR-Code mit einer Authenticator-App und bestätige den ersten Code."
      footer={<SignOutLink label="Abbrechen und abmelden" />}
    >
      <RequiredMfaSetup />
    </AuthCard>
  )
}
