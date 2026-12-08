'use client'

import * as React from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { authErrorMessage } from '@shared/auth/errors'
import { safeNext } from '@/lib/auth/redirect'
import { createClient } from '@/lib/supabase/client'

interface ResendConfirmationButtonProps {
  email: string
  next?: string | null
}

const COOLDOWN_SECONDS = 60

/** PROJ-2: Sends the confirmation e-mail again, with a 60-second pause between attempts. */
export function ResendConfirmationButton({ email, next }: ResendConfirmationButtonProps) {
  const [status, setStatus] = React.useState<'idle' | 'sending' | 'sent'>('idle')
  const [message, setMessage] = React.useState<string | null>(null)
  const [cooldown, setCooldown] = React.useState(0)

  React.useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  async function resend() {
    setStatus('sending')
    setMessage(null)
    const callback = new URL('/auth/callback', window.location.origin)
    const target = safeNext(next, '')
    if (target) callback.searchParams.set('weiter', target)
    const { error } = await createClient().auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: callback.toString() },
    })
    setStatus(error ? 'idle' : 'sent')
    setMessage(error ? authErrorMessage(error) : 'Wir haben dir die E-Mail erneut geschickt.')
    setCooldown(COOLDOWN_SECONDS)
  }

  return (
    <div className="space-y-2">
      <Button type="button" variant="outline" size="sm" onClick={resend} disabled={status === 'sending' || cooldown > 0}>
        {status === 'sending' && <Loader2 className="animate-spin" aria-hidden="true" />}
        {cooldown > 0 ? `Erneut senden (in ${cooldown} s)` : 'Bestätigungs-E-Mail erneut senden'}
      </Button>
      {message && (
        <p className="text-xs text-pebble" role="status">
          {message}
        </p>
      )}
    </div>
  )
}
