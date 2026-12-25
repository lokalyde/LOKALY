'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowLeftRight, Bell, Camera, ChevronRight, LogIn, LogOut, ScrollText, Settings, Sparkles, Store, UserPlus, type LucideIcon } from 'lucide-react'
import { isNew, menuEntries, type MenuEntryId, type MenuMode } from '@shared/seller/menu'
import { berlinToday } from '@shared/shop-editor/shop'
import { LoadingDots } from '@/components/loading-dots'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { signOut } from '@/lib/auth/actions'
import { switchMode } from '@/lib/seller/actions'

const ICONS: Record<MenuEntryId, LucideIcon> = {
  kontoeinstellungen: Settings,
  'zum-laden': ArrowLeftRight,
  'zum-einkaufen': ArrowLeftRight,
  'verkaeufer-werden': Store,
  abmelden: LogOut,
  anmelden: LogIn,
  registrieren: UserPlus,
}

const HREFS: Partial<Record<MenuEntryId, string>> = {
  kontoeinstellungen: '/konto/einstellungen',
  'verkaeufer-werden': '/verkaeufer-werden/antrag',
  anmelden: '/anmelden',
  registrieren: '/registrieren',
}

/** Shortest time the three dots show when switching between menu and notifications. */
const MIN_DOTS_MS = 450

/** Round grey button of the menu's top bar (bell, back). */
export const menuRoundButton =
  'flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-paper text-ink transition-[background-color,transform] duration-150 hover:bg-linen active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:active:scale-100'

const row =
  'flex w-full items-center gap-5 rounded-xl px-3 py-4 text-left text-[17px] text-ink transition-colors duration-150 hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

type View = 'menu' | 'benachrichtigungen'

export interface MenuBodyProps {
  signedIn: boolean
  seller: boolean
  mode: MenuMode
  firstName: string | null
  /** Own portrait for the round account button; the initial shows without one */
  photo?: string | null
  /** "sheet": side panel on the computer; "page": the tab "Menü" on the phone */
  variant: 'sheet' | 'page'
  /** Renders the big heading (SheetTitle inside the side panel, h1 on the page) */
  Title: React.ElementType
  /** The close button of the side panel (right of the bell) */
  close?: React.ReactNode
  /** Called before a link leaves the menu (closes the side panel) */
  onNavigate?: () => void
}

/**
 * PROJ-52 (founder's request 2026-12-22, after Airbnb's host menu): big heading "Menü", a card
 * for getting started, a list of rows, and a bell that opens "Benachrichtigungen" in place –
 * with the three dots in between. Laid out a little differently from Airbnb (LOKALY colours,
 * card with symbols instead of photos, the switch to shopping as a floating button on phones).
 */
export function MenuBody({ signedIn, seller, mode, firstName, photo = null, variant, Title, close, onNavigate }: MenuBodyProps) {
  const [view, setView] = React.useState<View>('menu')
  const [switching, setSwitching] = React.useState(false)
  // The content only glides in after a switch; on opening, the whole panel slides in instead.
  const [switched, setSwitched] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  function go(next: View) {
    setSwitching(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setView(next)
      setSwitched(true)
      setSwitching(false)
    }, MIN_DOTS_MS)
  }

  const page = variant === 'page'
  const collapsed = useCollapsedTitle(page)
  const heading = view === 'menu' ? 'Menü' : 'Benachrichtigungen'

  const bell = signedIn && (
    <button type="button" onClick={() => go('benachrichtigungen')} aria-label="Benachrichtigungen" className={menuRoundButton}>
      <Bell className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
    </button>
  )
  const back = (
    <button type="button" onClick={() => go('menu')} aria-label="Zurück zum Menü" className={menuRoundButton}>
      <ArrowLeft className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
    </button>
  )
  const avatar = page && signedIn && (
    <Link
      href="/konto/einstellungen"
      aria-label="Mein Konto"
      className={cn(
        'flex h-12 w-12 items-center justify-center rounded-full text-lg font-semibold text-tealy transition-transform duration-150 active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        // With a photo: thin light grey ring, a little white, then the photo (as in the top bar)
        photo ? 'border border-[#e6e6e6] bg-snow p-[4px]' : 'bg-tealy/10',
      )}
    >
      {photo ? (
        <Image src={photo} alt="" width={96} height={96} unoptimized className="h-full w-full rounded-full object-cover" />
      ) : firstName ? (
        firstName.charAt(0).toUpperCase()
      ) : (
        <Settings className="h-5 w-5" aria-hidden="true" />
      )}
    </Link>
  )

  return (
    <div className={cn('flex min-h-0 flex-1 flex-col', page && 'min-h-[calc(100dvh-80px)]')}>
      {/* Top bar: on the phone it stays at the top and takes the small heading once the big one scrolled away. */}
      <div
        className={cn(
          'flex shrink-0 items-center justify-between gap-3',
          page
            ? cn(
                'sticky top-0 z-50 h-[72px] border-b bg-snow px-6 transition-colors duration-200 lg:static lg:border-transparent',
                collapsed ? 'border-linen' : 'border-transparent',
              )
            : 'h-20 px-8 pt-4',
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          {view === 'benachrichtigungen' && back}
          {page && (
            <span
              aria-hidden="true"
              className={cn(
                'truncate text-[22px] font-semibold tracking-[-0.02em] text-ink transition-[opacity,transform] duration-200 motion-reduce:transition-none',
                collapsed ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0',
              )}
            >
              {heading}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {view === 'menu' && bell}
          {view === 'menu' && avatar}
          {close}
        </div>
      </div>

      <div className={cn('relative flex min-h-0 flex-1 flex-col', page ? 'px-6' : 'overflow-y-auto px-8')}>
        {switching ? (
          <div className="flex flex-1 items-center justify-center py-24 text-pebble motion-safe:animate-fade-in">
            <LoadingDots />
          </div>
        ) : (
          <div key={view} className={cn('flex flex-1 flex-col', switched && 'motion-safe:animate-step-forward')}>
            <Title data-menu-title className="mb-10 mt-4 break-words text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[40px]">
              {heading}
            </Title>
            {view === 'menu' ? (
              <MenuList signedIn={signedIn} seller={seller} mode={mode} page={page} onNavigate={onNavigate} />
            ) : (
              <Notifications />
            )}
          </div>
        )}
      </div>

      {page && seller && mode === 'laden' && view === 'menu' && (
        <form action={switchMode.bind(null, 'einkaufen')} className="pointer-events-none fixed inset-x-0 bottom-[calc(84px+env(safe-area-inset-bottom))] z-40 flex justify-center lg:hidden">
          <button
            type="submit"
            className="pointer-events-auto inline-flex h-14 items-center gap-3 rounded-full bg-ink px-7 text-[17px] font-semibold text-snow shadow-[0_6px_20px_rgba(0,0,0,0.22)] transition-transform duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:active:scale-100"
          >
            <ArrowLeftRight className="h-5 w-5" aria-hidden="true" />
            Zum Einkaufen wechseln
          </button>
        </form>
      )}
    </div>
  )
}

/** On the page: true once the big heading has scrolled under the top bar. */
function useCollapsedTitle(enabled: boolean) {
  const [collapsed, setCollapsed] = React.useState(false)
  React.useEffect(() => {
    if (!enabled) return
    const onScroll = () => {
      const title = document.querySelector('[data-menu-title]')
      setCollapsed(title ? title.getBoundingClientRect().bottom < 72 : window.scrollY > 60)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [enabled])
  return collapsed
}

function MenuList({
  signedIn,
  seller,
  mode,
  page,
  onNavigate,
}: {
  signedIn: boolean
  seller: boolean
  mode: MenuMode
  page: boolean
  onNavigate?: () => void
}) {
  const today = berlinToday()
  // In the seller area the switch to shopping sits in the top bar (computer) or floats above the tabs (phone).
  const entries = menuEntries({ signedIn, seller, mode }).filter((e) => !(mode === 'laden' && e.id === 'zum-einkaufen'))

  return (
    <nav aria-label="Menü" className={cn('flex-1', page ? 'pb-44 lg:pb-12' : 'pb-10')}>
      {seller && mode === 'laden' && <StartCard onNavigate={onNavigate} />}
      <ul className="-mx-3 space-y-1">
        {entries.map((entry) => {
          const Icon = ICONS[entry.id]
          const label = (
            <>
              <Icon className="h-7 w-7 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span className="flex-1">{entry.label}</span>
              {isNew(entry, today) && <Badge className="rounded-full bg-ink px-2 text-xs text-snow hover:bg-ink">Neu</Badge>}
              {page && entry.id !== 'abmelden' && <ChevronRight className="h-5 w-5 shrink-0 text-pebble" aria-hidden="true" />}
            </>
          )
          const separated = entry.id === 'abmelden' || (!signedIn && entry.id === 'verkaeufer-werden')
          return (
            <li key={entry.id} className={separated ? 'mx-3 mt-4 border-t border-linen pt-4 [&>*]:-mx-3 [&>*]:w-[calc(100%+24px)]' : undefined}>
              {entry.id === 'abmelden' ? (
                <form action={signOut}>
                  <button type="submit" className={row}>
                    {label}
                  </button>
                </form>
              ) : entry.id === 'zum-laden' || entry.id === 'zum-einkaufen' ? (
                <form action={switchMode.bind(null, entry.id === 'zum-laden' ? 'laden' : 'einkaufen')}>
                  <button type="submit" className={row}>
                    {label}
                  </button>
                </form>
              ) : (
                <Link href={HREFS[entry.id]!} onClick={onNavigate} className={row}>
                  {label}
                </Link>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

/** Card at the top of the seller menu: three tilted tiles, a short text and "Loslegen". */
function StartCard({ onNavigate }: { onNavigate?: () => void }) {
  const tiles: { Icon: LucideIcon; tilt: string }[] = [
    { Icon: Camera, tilt: '-rotate-[8deg] translate-y-2' },
    { Icon: ScrollText, tilt: 'z-10 -mx-3 -translate-y-1' },
    { Icon: Sparkles, tilt: 'rotate-[8deg] translate-y-2' },
  ]
  return (
    <section aria-labelledby="menu-start-titel" className="mb-8 rounded-[28px] bg-paper px-6 pb-8 pt-9 text-center">
      <div aria-hidden="true" className="mb-7 flex justify-center">
        {tiles.map(({ Icon, tilt }, i) => (
          <span key={i} className={cn('flex h-24 w-20 items-center justify-center rounded-2xl bg-snow text-ink shadow-[0_6px_18px_rgba(0,0,0,0.12)]', tilt)}>
            <Icon className="h-8 w-8" strokeWidth={1.25} />
          </span>
        ))}
      </div>
      <h2 id="menu-start-titel" className="text-[20px] font-semibold tracking-[-0.01em] text-ink">
        Neu auf LOKALY?
      </h2>
      <p className="mx-auto mt-2 max-w-[300px] text-[15px] leading-snug text-pebble">Zeig deinen Laden von seiner besten Seite: mit Fotos, deiner Geschichte und Highlights.</p>
      <Link
        href="/mein-laden/shop"
        onClick={onNavigate}
        className="mx-auto mt-6 flex h-12 max-w-[280px] items-center justify-center rounded-lg bg-snow text-[15px] font-semibold text-ink shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-[box-shadow,transform] duration-150 hover:shadow-[0_2px_8px_rgba(0,0,0,0.1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Loslegen
      </Link>
    </section>
  )
}

/** "Benachrichtigungen": empty until orders and hints arrive (PROJ-16, PROJ-28). */
function Notifications() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-2 pb-24 pt-12 text-center">
      <p className="text-[18px] font-semibold text-ink">Noch keine Benachrichtigungen</p>
      <p className="mt-2 max-w-[340px] text-[15px] leading-relaxed text-pebble">Hier erscheinen neue Bestellungen und wichtige Hinweise. Wir sagen dir Bescheid, sobald es etwas Neues gibt.</p>
    </div>
  )
}
