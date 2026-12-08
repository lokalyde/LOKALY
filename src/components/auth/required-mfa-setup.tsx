'use client'

import { MfaSetup } from '@/components/auth/mfa-setup'

/** PROJ-2: Admins land here until two-factor sign-in is set up; afterwards everything is reachable. */
export function RequiredMfaSetup() {
  return <MfaSetup startLabel="Jetzt einrichten" onDone={() => (window.location.href = '/')} />
}
