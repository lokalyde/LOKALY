import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthCard } from '@/components/auth/auth-card'
import { CheckEmailNotice } from '@/components/auth/check-email-notice'
import { withNext } from '@/lib/auth/redirect'

export const metadata: Metadata = { title: 'Fast geschafft · LOKALY' }

export default async function CheckEmailPage({ searchParams }: { searchParams: Promise<{ weiter?: string }> }) {
  const { weiter } = await searchParams
  return (
    <AuthCard
      title="Fast geschafft"
      footer={
        <Link href={withNext('/anmelden', weiter)} className="font-medium text-ink underline underline-offset-4">
          Zur Anmeldung
        </Link>
      }
    >
      <CheckEmailNotice next={weiter} />
    </AuthCard>
  )
}
