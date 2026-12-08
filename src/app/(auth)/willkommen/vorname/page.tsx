import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthCard } from '@/components/auth/auth-card'
import { FirstNameForm } from '@/components/auth/first-name-form'
import { safeNext } from '@/lib/auth/redirect'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Willkommen · LOKALY' }

export default async function FirstNamePage({ searchParams }: { searchParams: Promise<{ weiter?: string }> }) {
  const { weiter } = await searchParams
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  if (!data?.claims) redirect('/anmelden')

  return (
    <AuthCard title="Willkommen bei LOKALY" description="Wie dürfen wir dich ansprechen?">
      <FirstNameForm next={safeNext(weiter)} submitLabel="Weiter" />
    </AuthCard>
  )
}
