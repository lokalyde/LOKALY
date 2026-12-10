import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { ApplicationProvider } from '@/components/seller-application/application-context'
import { EnvironmentBanner } from '@/components/environment-banner'
import { getPublicEnv } from '@/lib/env'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Verkäufer:in werden · LOKALY', robots: { index: false } }

/** PROJ-5: Frame of the seller application (own header, no shop navigation). Sign-in required. */
export default async function ApplicationLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const userId = data?.claims?.sub
  if (!userId) redirect('/anmelden?weiter=%2Fverkaeufer-werden%2Fantrag')
  const { appEnv } = getPublicEnv()
  return (
    <>
      <EnvironmentBanner appEnv={appEnv} />
      <ApplicationProvider userId={userId}>{children}</ApplicationProvider>
    </>
  )
}
