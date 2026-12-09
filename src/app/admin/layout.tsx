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

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const { appEnv } = getPublicEnv()
  return (
    <div className="min-h-dvh bg-paper">
      <div className="sticky top-0 z-50">
        <EnvironmentBanner appEnv={appEnv} />
      </div>
      {children}
    </div>
  )
}
