'use client'

import * as React from 'react'
import { MailCheck } from 'lucide-react'
import { ResendConfirmationButton } from '@/components/auth/resend-confirmation-button'
import { PENDING_EMAIL_KEY } from '@/components/auth/signup-form'

/** PROJ-2: "Fast geschafft" – shows the address just typed in (kept only in this browser tab). */
export function CheckEmailNotice({ next }: { next?: string | null }) {
  const [email, setEmail] = React.useState<string | null>(null)
  React.useEffect(() => setEmail(sessionStorage.getItem(PENDING_EMAIL_KEY)), [])

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-tealy" aria-hidden="true" />
        <p className="text-sm text-ink">
          Wir haben dir eine E-Mail{email ? <> an <strong className="font-semibold">{email}</strong></> : null} geschickt.
          Klicke auf den Link darin, um dein Konto zu bestätigen. Danach kannst du dich anmelden.
        </p>
      </div>
      <p className="text-xs text-pebble">Keine E-Mail bekommen? Schau bitte auch im Spam-Ordner nach.</p>
      {email && <ResendConfirmationButton email={email} next={next} />}
    </div>
  )
}
