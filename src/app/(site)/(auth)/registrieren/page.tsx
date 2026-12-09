import type { Metadata } from 'next'
import { AuthFlow } from '@/components/auth/auth-flow'

export const metadata: Metadata = { title: 'Registrieren · LOKALY' }

/** Same flow as /anmelden, but goes straight to "Konto anlegen" after the e-mail. */
export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ weiter?: string }> }) {
  const { weiter } = await searchParams
  return <AuthFlow next={weiter} intent="signup" />
}
