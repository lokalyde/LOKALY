import Image from 'next/image'
import Link from 'next/link'
import { AccountMenu } from '@/components/account-menu'
import { Button } from '@/components/ui/button'
import { firstNameFromMetadata } from '@/lib/auth/roles'
import { createClient } from '@/lib/supabase/server'

/**
 * PROJ-2: Simple top bar on every page – logo + sign-in / account menu.
 * Will grow into the full navigation (tabs, search) with PROJ-13.
 */
export async function SiteHeader() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims
  const firstName = claims ? firstNameFromMetadata(claims.user_metadata as Record<string, unknown>) : null

  return (
    <header className="border-b border-linen bg-snow">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 md:h-20 md:px-10">
        <Link href="/" className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Image src="/brand/lokaly-teal.svg" alt="LOKALY – zur Startseite" width={112} height={25} priority />
        </Link>
        {claims ? (
          <AccountMenu firstName={firstName} />
        ) : (
          <Button asChild variant="outline" className="border-ink">
            <Link href="/anmelden">Anmelden</Link>
          </Button>
        )}
      </div>
    </header>
  )
}
