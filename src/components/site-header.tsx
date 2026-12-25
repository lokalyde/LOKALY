import Image from 'next/image'
import Link from 'next/link'
import { CircleUserRound } from 'lucide-react'
import { MenuPanel } from '@/components/seller/menu-panel'
import { roundButton } from '@/components/seller/round-button'
import { switchMode } from '@/lib/seller/actions'
import { getViewer } from '@/lib/seller/viewer'
import { cn } from '@/lib/utils'

const textLink =
  'hidden rounded-full px-4 py-3 text-sm font-semibold text-ink transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:inline-block'

/**
 * PROJ-2/PROJ-52: Top bar of the shopping mode – logo left; on the right the switch to
 * the own shop (sellers) or "Verkäufer:in werden", the account and the menu.
 */
export async function SiteHeader() {
  const viewer = await getViewer()

  return (
    <header className="border-b border-linen bg-snow">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 md:h-20 md:px-10">
        <Link href="/" className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Image src="/brand/lokaly-teal.svg" alt="LOKALY – zur Startseite" width={120} height={27} priority />
        </Link>
        <nav aria-label="Konto und Menü" className="flex items-center gap-3">
          {viewer.seller ? (
            <form action={switchMode.bind(null, 'laden')}>
              <button type="submit" className={textLink}>
                Zu Mein Laden wechseln
              </button>
            </form>
          ) : (
            <Link href="/verkaeufer-werden/antrag" className={textLink}>
              Verkäufer:in werden
            </Link>
          )}
          <AccountButton signedIn={viewer.signedIn} firstName={viewer.firstName} />
          <MenuPanel signedIn={viewer.signedIn} seller={viewer.seller} mode="einkaufen" />
        </nav>
      </div>
    </header>
  )
}

/**
 * Portrait button like Airbnb's: same 48 px as the other round buttons, a thin light grey ring (#e6e6e6, a little darker than the first #f7f7f7),
 * about 3.5 px of white, then the photo (founder's request 2026-12-24).
 */
export const PHOTO_BUTTON =
  'flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#e6e6e6] bg-snow p-[4px] transition-[border-color,box-shadow,transform] duration-200 hover:border-[#d6d6d6] hover:shadow-[0_2px_8px_rgba(0,0,0,0.10)] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:active:scale-100'

/** Round button with the own portrait or the initial (signed in) or a person icon (signed out). */
/** `compact`: 36 px like the Airbnb host bar (seller area, 2026-12-25) – the photo fills the circle, no ring, no white edge; otherwise 48 px. */
export function AccountButton({ signedIn, firstName, photo = null, compact = false }: { signedIn: boolean; firstName: string | null; photo?: string | null; compact?: boolean }) {
  return (
    <Link
      href={signedIn ? '/konto/einstellungen' : '/anmelden'}
      className={cn(photo ? PHOTO_BUTTON : roundButton, compact && (photo ? 'h-9 w-9 overflow-hidden border-0 p-0 hover:shadow-none' : 'h-9 w-9'))}
      aria-label={signedIn ? 'Mein Konto' : 'Anmelden oder registrieren'}
      title={signedIn ? 'Mein Konto' : 'Anmelden oder registrieren'}
    >
      {photo ? (
        // Own portrait from "Über dich"; the initial only shows without one (2026-12-24)
        <Image src={photo} alt="" width={96} height={96} unoptimized className="h-full w-full rounded-full object-cover" />
      ) : firstName ? (
        <span className={compact ? 'text-sm font-medium' : 'text-base font-semibold'} aria-hidden="true">
          {firstName.charAt(0).toUpperCase()}
        </span>
      ) : (
        <CircleUserRound className={compact ? 'h-5 w-5' : 'h-6 w-6'} aria-hidden="true" />
      )}
    </Link>
  )
}
