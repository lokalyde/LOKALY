import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthCard } from '@/components/auth/auth-card'
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form'

export const metadata: Metadata = { title: 'Passwort vergessen · LOKALY' }

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Passwort vergessen?"
      description="Gib deine E-Mail-Adresse ein. Wir schicken dir einen Link, mit dem du ein neues Passwort festlegst."
      footer={
        <Link href="/anmelden" className="font-medium text-ink underline underline-offset-4">
          Zurück zur Anmeldung
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  )
}
