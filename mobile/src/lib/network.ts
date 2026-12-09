import { onlineManager } from '@tanstack/react-query'
import { NETWORK_ERROR } from '@shared/auth/errors'

/**
 * PROJ-3 (BUG-3): Without internet, requests to Supabase can hang until the
 * connection is back and only then fail. Every save action asks this first and
 * shows the message right away; what the person typed stays in the form.
 * The online state comes from NetInfo (see query.ts), the same as the offline banner.
 */
export function offlineMessage(): string | null {
  return onlineManager.isOnline() ? null : NETWORK_ERROR
}
