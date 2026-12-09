import type { Metadata } from 'next'
import { AuthCard } from '@/components/auth/auth-card'
import { MfaChallengeForm } from '@/components/auth/mfa-challenge-form'
import { SignOutLink } from '@/components/admin/sign-out-link'

export const metadata: Metadata = { title: 'Code eingeben' }

/** PROJ-4: Second step of the admin sign-in (component from PROJ-2). */
export default async function AdminCodePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams
  const next = typeof params.weiter === 'string' ? params.weiter : null
  return (
    <AuthCard
      title="Code eingeben"
      description="Gib den 6-stelligen Code aus deiner Authenticator-App ein."
      footer={<SignOutLink label="Mit anderem Konto anmelden" />}
    >
      <MfaChallengeForm next={next} />
    </AuthCard>
  )
}
