import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { EnvironmentBanner } from '@/components/environment-banner'
import { MenuPanel } from '@/components/seller/menu-panel'
import { HiddenOnPhoneMenu, SellerBottomNav, SellerTopNav } from '@/components/seller/seller-nav'
import { AccountButton } from '@/components/site-header'
import { getPublicEnv } from '@/lib/env'
import { switchMode } from '@/lib/seller/actions'
import { getViewer, hasWithdrawnShop } from '@/lib/seller/viewer'
import { readOwnPortraitUrl } from '@shared/shop-editor/client'
import { createClient } from '@/lib/supabase/server'

/**
 * PROJ-52: Frame of the seller area (/mein-laden): own top bar with Heute ·
 * Produkte · Laden; on phones a bar at the bottom. Only for approved sellers (role) and for
 * sellers whose approval was withdrawn (they see the red card).
 */
export default async function SellerLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer()
  if (!viewer.signedIn) redirect('/anmelden?weiter=/mein-laden')
  const supabase = await createClient()
  // BUG-1 (2026-12-26): withdrawing the approval also takes the role away, but the seller must
  // still get in to see the red card "Dein Laden ist gesperrt" (orders and payouts stay reachable).
  if (!viewer.seller && !(await hasWithdrawnShop(supabase))) redirect('/')
  const { appEnv } = getPublicEnv()
  const photo = await readOwnPortraitUrl(supabase)

  return (
    <>
      <div data-sticky-header className="sticky top-0 z-40">
        <EnvironmentBanner appEnv={appEnv} />
        <HiddenOnPhoneMenu>
        <header className="border-b border-linen bg-snow">
          <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto] items-center px-4 md:h-20 lg:grid-cols-[1fr_auto_1fr] md:px-10">
            <Link href="/mein-laden" className="justify-self-start rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {/* Computer: smaller like the Airbnb host bar, more air around it (2026-12-25) */}
              <Image src="/brand/lokaly-teal.svg" alt="LOKALY – zu Heute" width={120} height={27} priority className="h-auto w-[120px] lg:w-[110px]" />
            </Link>
            <SellerTopNav />
            <div className="flex items-center justify-self-end gap-3 lg:gap-2.5">
              <form action={switchMode.bind(null, 'einkaufen')} className="hidden lg:block">
                <button
                  type="submit"
                  className="whitespace-nowrap rounded-full px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Zum Einkaufen wechseln"
                >
                  {/* Short below 1280 px so six tabs fit next to it (2026-12-23) */}
                  <span className="xl:hidden">Einkaufen</span>
                  <span className="hidden xl:inline">Zum Einkaufen wechseln</span>
                </button>
              </form>
              <div className="hidden lg:block">
                <AccountButton signedIn firstName={viewer.firstName} photo={photo} compact />
              </div>
              <MenuPanel signedIn seller mode="laden" firstName={viewer.firstName} triggerClassName="hidden lg:flex lg:h-9 lg:w-9"
                compactIcon />
            </div>
          </div>
        </header>
        </HiddenOnPhoneMenu>
      </div>
      <div className="bg-snow pb-20 lg:pb-0 has-[[data-editor-section]]:pb-0">{children}</div>
      <SellerBottomNav />
    </>
  )
}
