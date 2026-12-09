import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthCard } from '@/components/auth/auth-card'
import { AuthShell } from '@/components/auth/auth-shell'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = { title: 'Link ungültig · LOKALY' }

/** PROJ-2: Expired, already used or broken links from e-mails and Apple/Google. */
export default function AuthErrorPage() {
  return (
    <AuthShell>
      <AuthCard
        title="Dieser Link funktioniert nicht mehr"
        description="Er ist abgelaufen oder wurde schon benutzt. Das ist kein Problem."
      >
        <ul className="list-inside list-disc space-y-1 text-sm text-ink">
          <li>Hast du deine E-Mail-Adresse schon bestätigt? Dann melde dich einfach an.</li>
          <li>Sonst kannst du dir bei der Anmeldung eine neue Bestätigungs-E-Mail schicken lassen.</li>
          <li>Beim Zurücksetzen des Passworts fordere bitte einen neuen Link an.</li>
        </ul>
        <div className="space-y-3">
          <Button asChild variant="brand" size="form">
            <Link href="/anmelden">Zur Anmeldung</Link>
          </Button>
          <Button asChild variant="outline" size="form">
            <Link href="/passwort-vergessen">Neuen Link zum Zurücksetzen anfordern</Link>
          </Button>
        </div>
      </AuthCard>
    </AuthShell>
  )
}
