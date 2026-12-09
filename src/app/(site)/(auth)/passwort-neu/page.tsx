import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthCard } from '@/components/auth/auth-card'
import { SetPasswordForm } from '@/components/auth/set-password-form'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Neues Passwort · LOKALY' }

export default async function SetPasswordPage() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()

  if (!data?.claims) {
    return (
      <AuthCard title="Link abgelaufen" description="Dieser Link ist nicht mehr gültig. Fordere einfach einen neuen an.">
        <Button asChild variant="brand" size="form">
          <Link href="/passwort-vergessen">Neuen Link anfordern</Link>
        </Button>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Neues Passwort festlegen" description="Danach bist du angemeldet. Andere Geräte werden zur Sicherheit abgemeldet.">
      <SetPasswordForm />
    </AuthCard>
  )
}
