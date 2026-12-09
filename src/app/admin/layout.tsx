import type { Metadata } from 'next'
import { EnvironmentBanner } from '@/components/environment-banner'
import { getPublicEnv } from '@/lib/env'

/**
 * PROJ-4: Frame of the admin panel (served on admin.lokaly.de, see src/lib/supabase/proxy.ts).
 * Test notice on every page, including the sign-in. Never indexed by search engines.
 */
export const metadata: Metadata = {
  title: { default: 'LOKALY Admin', template: '%s · LOKALY Admin' },
  robots: { index: false, follow: false, nocache: true },
}

/**
 * Smooth page changes inside the admin panel: when one page replaces another
 * (e.g. sign-in → code → start page), the browser cross-fades them and the
 * sign-in card glides to its new size. Browsers without this feature simply
 * show the new page. Rules: docs/design-system.md → "Bewegung und Übergänge".
 */
const PAGE_TRANSITIONS = `
@view-transition { navigation: auto; }
::view-transition-old(root), ::view-transition-new(root) { animation-duration: 250ms; animation-timing-function: cubic-bezier(0.2, 0, 0, 1); }
::view-transition-group(auth-card) { animation-duration: 350ms; animation-timing-function: cubic-bezier(0.2, 0, 0, 1); }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; }
}
`

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const { appEnv } = getPublicEnv()
  return (
    <div className="flex min-h-dvh flex-col bg-snow">
      <style>{PAGE_TRANSITIONS}</style>
      <div className="sticky top-0 z-50">
        <EnvironmentBanner appEnv={appEnv} />
      </div>
      {children}
    </div>
  )
}
