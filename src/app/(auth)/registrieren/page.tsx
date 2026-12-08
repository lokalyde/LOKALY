import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthCard } from '@/components/auth/auth-card'
import { OAuthButtons, OrDivider } from '@/components/auth/oauth-buttons'
import { SignUpForm } from '@/components/auth/signup-form'
import { withNext } from '@/lib/auth/redirect'

export const metadata: Metadata = { title: 'Registrieren · LOKALY' }

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ weiter?: string }> }) {
  const { weiter } = await searchParams
  return (
    <AuthCard
      title="Konto anlegen"
      description="Bestellungen, Merkliste und Lieblingsläden an einem Ort."
      footer={
        <p>
          Schon ein Konto?{' '}
          <Link href={withNext('/anmelden', weiter)} className="font-medium text-ink underline underline-offset-4">
            Anmelden
          </Link>
        </p>
      }
    >
      <OAuthButtons next={weiter} />
      <OrDivider />
      <SignUpForm next={weiter} />
    </AuthCard>
  )
}
