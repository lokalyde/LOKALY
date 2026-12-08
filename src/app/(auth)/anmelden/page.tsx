import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthCard } from '@/components/auth/auth-card'
import { LoginForm } from '@/components/auth/login-form'
import { OAuthButtons, OrDivider } from '@/components/auth/oauth-buttons'
import { withNext } from '@/lib/auth/redirect'

export const metadata: Metadata = { title: 'Anmelden · LOKALY' }

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ weiter?: string }> }) {
  const { weiter } = await searchParams
  return (
    <AuthCard
      title="Anmelden"
      description="Schön, dass du da bist."
      footer={
        <p>
          Noch kein Konto?{' '}
          <Link href={withNext('/registrieren', weiter)} className="font-medium text-ink underline underline-offset-4">
            Registrieren
          </Link>
        </p>
      }
    >
      <OAuthButtons next={weiter} />
      <OrDivider />
      <LoginForm next={weiter} />
    </AuthCard>
  )
}
