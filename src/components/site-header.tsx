import Image from 'next/image'
import Link from 'next/link'
import { CircleUserRound } from 'lucide-react'
import { MainMenu } from '@/components/main-menu'
import { firstNameFromMetadata } from '@/lib/auth/roles'
import { createClient } from '@/lib/supabase/server'

const circle =
  'flex h-12 w-12 items-center justify-center rounded-full bg-paper text-ink transition-colors hover:bg-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

/**
 * PROJ-2: Top bar on every page – logo left; account and menu as round buttons right.
 * Will grow into the full navigation (tabs, search, "Händler werden") with later features.
 */
export async function SiteHeader() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims
  const firstName = claims ? firstNameFromMetadata(claims.user_metadata as Record<string, unknown>) : null

  return (
    <header className="sticky top-0 z-40 border-b border-linen bg-snow">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 md:h-20 md:px-10">
        <Link href="/" className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Image src="/brand/lokaly-teal.svg" alt="LOKALY – zur Startseite" width={120} height={27} priority />
        </Link>
        <nav aria-label="Konto und Menü" className="flex items-center gap-3">
          <Link
            href={claims ? '/konto/einstellungen' : '/anmelden'}
            className={circle}
            aria-label={claims ? 'Mein Konto' : 'Anmelden oder registrieren'}
            title={claims ? 'Mein Konto' : 'Anmelden oder registrieren'}
          >
            {firstName ? (
              <span className="text-base font-semibold" aria-hidden="true">
                {firstName.charAt(0).toUpperCase()}
              </span>
            ) : (
              <CircleUserRound className="h-6 w-6" aria-hidden="true" />
            )}
          </Link>
          <MainMenu signedIn={Boolean(claims)} firstName={firstName} />
        </nav>
      </div>
    </header>
  )
}
