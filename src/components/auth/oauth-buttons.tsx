'use client'

import * as React from 'react'
import { Loader2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { authErrorMessage } from '@shared/auth/errors'
import { safeNext } from '@/lib/auth/redirect'
import { createClient } from '@/lib/supabase/client'

type Provider = 'apple' | 'google'

interface OAuthButtonsProps {
  next?: string | null
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M16.37 12.68c-.02-2.33 1.9-3.45 1.99-3.5-1.09-1.59-2.78-1.8-3.38-1.83-1.43-.15-2.8.85-3.53.85-.73 0-1.85-.83-3.04-.8-1.56.02-3.01.91-3.81 2.31-1.63 2.82-.42 6.99 1.17 9.28.78 1.12 1.7 2.38 2.91 2.33 1.17-.05 1.61-.75 3.02-.75 1.41 0 1.81.75 3.04.73 1.26-.02 2.05-1.14 2.82-2.27.89-1.3 1.25-2.56 1.27-2.62-.03-.01-2.43-.93-2.46-3.73ZM14.05 5.83c.64-.78 1.08-1.86.96-2.94-.93.04-2.05.62-2.72 1.4-.6.69-1.12 1.79-.98 2.85 1.03.08 2.09-.53 2.74-1.31Z" />
    </svg>
  )
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.29 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.28a12 12 0 0 0 0 10.78l4.01-3.1Z" />
      <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.97 11.97 0 0 0 12 0 12 12 0 0 0 1.28 6.61l4.01 3.1C6.23 6.86 8.88 4.75 12 4.75Z" />
    </svg>
  )
}

/** PROJ-2: "Mit Google/Apple anmelden" as square icon buttons – an account is created on first use. */
export function OAuthButtons({ next }: OAuthButtonsProps) {
  const [pending, setPending] = React.useState<Provider | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  async function signIn(provider: Provider) {
    setPending(provider)
    setError(null)
    const callback = new URL('/auth/callback', window.location.origin)
    const target = safeNext(next, '')
    if (target) callback.searchParams.set('weiter', target)

    const { error } = await createClient().auth.signInWithOAuth({
      provider,
      options: { redirectTo: callback.toString() },
    })
    // On success the browser leaves the page; only errors come back here.
    if (error) {
      setError(authErrorMessage(error))
      setPending(null)
    }
  }

  const iconButton = 'h-14 w-14 rounded-sm border-mist bg-snow p-0 hover:bg-paper [&_svg]:size-6'
  return (
    <div className="space-y-3">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <div className="flex justify-center gap-4">
        <Button
          type="button"
          variant="outline"
          className={iconButton}
          disabled={pending !== null}
          onClick={() => signIn('google')}
          aria-label="Mit Google anmelden"
          title="Mit Google anmelden"
        >
          {pending === 'google' ? <Loader2 className="animate-spin" aria-hidden="true" /> : <GoogleIcon />}
        </Button>
        <Button
          type="button"
          variant="outline"
          className={`${iconButton} text-black`}
          disabled={pending !== null}
          onClick={() => signIn('apple')}
          aria-label="Mit Apple anmelden"
          title="Mit Apple anmelden"
        >
          {pending === 'apple' ? <Loader2 className="animate-spin" aria-hidden="true" /> : <AppleIcon />}
        </Button>
      </div>
    </div>
  )
}

/** Divider "oder" between social and e-mail sign-in. */
export function OrDivider() {
  return (
    <div className="flex items-center gap-4 text-sm text-ink" role="separator" aria-label="oder">
      <Separator className="flex-1 bg-linen" />
      <span aria-hidden="true">oder</span>
      <Separator className="flex-1 bg-linen" />
    </div>
  )
}
