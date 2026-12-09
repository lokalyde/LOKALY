import { EnvironmentBanner } from '@/components/environment-banner'
import { SiteHeader } from '@/components/site-header'
import { getPublicEnv } from '@/lib/env'

/** Frame of the shop (lokaly.de): test notice and header on every page. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const { appEnv } = getPublicEnv()
  return (
    <>
      {/* Banner and header stick together, so the header never shifts while scrolling */}
      <div className="sticky top-0 z-40">
        <EnvironmentBanner appEnv={appEnv} />
        <SiteHeader />
      </div>
      {children}
    </>
  )
}
