import { router, type Href } from 'expo-router'

/**
 * PROJ-3: Only same-app paths are accepted as return targets (like safeNext on the website).
 */
export function safeReturn(value: string | string[] | undefined | null, fallback = '/'): string {
  const v = Array.isArray(value) ? value[0] : value
  if (!v || !v.startsWith('/') || v.startsWith('//') || v.startsWith('/\\') || /[\u0000-\u001f]/.test(v)) return fallback
  return v
}

/** Close the sign-in screens and continue where the person wanted to go. */
export function finishSignIn(returnTo?: string | string[] | null) {
  // BUG-1: Without a return target, show the account, so it is clear the sign-in worked
  // (also when the card was opened directly, e.g. from an e-mail link).
  const target = safeReturn(returnTo, '/konto')
  if (router.canDismiss()) {
    router.dismissAll()
    router.navigate(target as Href)
  } else {
    router.replace(target as Href)
  }
}
