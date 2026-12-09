import type { Metadata } from 'next'
import { AuthCard } from '@/components/auth/auth-card'
import { AdminCodeForm } from '@/components/admin/admin-code-form'
import { SignOutLink } from '@/components/admin/sign-out-link'

export const metadata: Metadata = { title: 'Code eingeben' }

/** PROJ-4: Second step of the admin sign-in . */
export default async function AdminCodePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams
  const next = typeof params.weiter === 'string' ? params.weiter : null
  return (
    <AuthCard
      title="Code eingeben"
      description="Öffne deine Authenticator-App und gib den 6-stelligen Code für LOKALY ein."
      footer={<SignOutLink label="Mit anderem Konto anmelden" />}
    >
      <AdminCodeForm next={next} />
    </AuthCard>
  )
}
