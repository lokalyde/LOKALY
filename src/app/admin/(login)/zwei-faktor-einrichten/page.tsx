import type { Metadata } from 'next'
import { AuthCard } from '@/components/auth/auth-card'
import { AdminMfaSetup } from '@/components/admin/admin-mfa-setup'
import { SignOutLink } from '@/components/admin/sign-out-link'

export const metadata: Metadata = { title: 'Zwei-Faktor einrichten' }

/** PROJ-4: Admins without a second factor set it up before anything else. */
export default function AdminMfaSetupPage() {
  return (
    <AuthCard
      title="Zwei-Faktor einrichten"
      description="Einmalig nötig: Ab jetzt fragt die Anmeldung zusätzlich nach einem Code aus deiner App."
      footer={<SignOutLink label="Abbrechen und abmelden" />}
    >
      <AdminMfaSetup />
    </AuthCard>
  )
}
