import type { Metadata } from 'next'
import { AdminSignInForm } from '@/components/admin/admin-sign-in-form'
import { AuthCard } from '@/components/auth/auth-card'
import { currentShopUrl } from '@/lib/admin/server'

export const metadata: Metadata = { title: 'Anmelden' }

const NOTICES: Record<string, { tone: 'error' | 'info'; text: string }> = {
  'kein-zugang': { tone: 'error', text: 'Für dieses Konto gibt es keinen Zugang zum Admin-Bereich.' },
  abgelaufen: { tone: 'info', text: 'Du wurdest nach 8 Stunden ohne Aktivität abgemeldet. Bitte melde dich erneut an.' },
  abgemeldet: { tone: 'info', text: 'Du bist abgemeldet.' },
}

/** PROJ-4: Admin sign-in – e-mail and password, the code follows on the next page. */
export default async function AdminSignInPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams
  const hint = typeof params.hinweis === 'string' ? NOTICES[params.hinweis] : undefined
  const next = typeof params.weiter === 'string' ? params.weiter : null
  const shop = await currentShopUrl()

  return (
    <AuthCard title="Admin-Bereich" description="Nur für LOKALY-Admins. Anmeldung mit Passwort und Zwei-Faktor-Code.">
      <AdminSignInForm next={next} notice={hint ?? null} shopUrl={shop} />
    </AuthCard>
  )
}
