import type { Metadata } from 'next'
import { AuthFlow } from '@/components/auth/auth-flow'

export const metadata: Metadata = { title: 'Anmelden oder registrieren · LOKALY' }

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ weiter?: string }> }) {
  const { weiter } = await searchParams
  return <AuthFlow next={weiter} />
}
