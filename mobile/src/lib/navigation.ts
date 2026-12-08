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
  if (router.canDismiss()) router.dismissAll()
  const target = safeReturn(returnTo, '')
  if (target) router.navigate(target as Href)
}
