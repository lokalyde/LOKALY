'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import * as React from 'react'
import { CalendarCheck, Menu, MessageSquare, Package, Sparkles, Store, type LucideIcon } from 'lucide-react'
import { SELLER_TABS, type SellerTab } from '@shared/seller/menu'
import { cn } from '@/lib/utils'

export const SELLER_BASE = '/mein-laden'

const HREF: Record<SellerTab, string> = {
  heute: SELLER_BASE,
  produkte: `${SELLER_BASE}/produkte`,
  laden: `${SELLER_BASE}/shop`,
  erlebnisse: `${SELLER_BASE}/erlebnisse`,
  nachrichten: `${SELLER_BASE}/nachrichten`,
}

const ICON: Record<SellerTab, LucideIcon> = {
  heute: CalendarCheck,
  produkte: Package,
  laden: Store,
  erlebnisse: Sparkles,
  nachrichten: MessageSquare,
}

/** Phones: the tab "Menü" (rightmost) opens the menu as a page, like the app. */
export const MENU_PATH = `${SELLER_BASE}/menue`

function activeTab(path: string): SellerTab {
  if (path.startsWith(HREF.produkte)) return 'produkte'
  if (path.startsWith(HREF.laden)) return 'laden'
  if (path.startsWith(HREF.erlebnisse)) return 'erlebnisse'
  if (path.startsWith(HREF.nachrichten)) return 'nachrichten'
  return 'heute'
}

/** PROJ-52: Heute · Produkte · Laden · Erlebnisse · Nachrichten in the middle of the top bar (computer, tablet). 14 px (2026-12-23); tighter like the Airbnb host bar (2026-12-25). */
export function SellerTopNav() {
  const active = activeTab(usePathname())
  return (
    <nav aria-label="Verkaufs-Bereich" className="hidden lg:block">
      <ul className="flex items-center gap-1">
        {SELLER_TABS.map((tab) => (
          <li key={tab.id}>
            <Link
              href={HREF[tab.id]}
              aria-current={active === tab.id ? 'page' : undefined}
              className={cn(
                'relative block rounded-full px-3 py-2.5 text-sm font-medium transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                active === tab.id ? 'text-ink' : 'text-pebble hover:text-ink',
              )}
            >
              {tab.label}
              <span
                aria-hidden="true"
                className={cn(
                  'absolute inset-x-3 bottom-1.5 h-0.5 rounded-full bg-ink transition-transform duration-200 motion-reduce:transition-none',
                  active === tab.id ? 'scale-x-100' : 'scale-x-0',
                )}
              />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** Phones: Heute, Produkte, Laden plus Menü; Erlebnisse and Nachrichten are not in the bottom bar yet (2026-12-23), Bestellungen are on "Heute" (2026-12-25). */
const PHONE_TABS: SellerTab[] = ['heute', 'produkte', 'laden']

const BOTTOM_TABS: { id: SellerTab | 'menue'; label: string; href: string; Icon: LucideIcon }[] = [
  ...SELLER_TABS.filter((tab) => PHONE_TABS.includes(tab.id)).map((tab) => ({ ...tab, href: HREF[tab.id], Icon: ICON[tab.id] })),
  { id: 'menue', label: 'Menü', href: MENU_PATH, Icon: Menu },
]

/** PROJ-52: The three points plus "Menü" as a bar at the bottom on phones and tablets in portrait (below 1024 px since 2026-12-23, six tabs no longer fit on top). Hidden inside an open shop section. */
export function SellerBottomNav() {
  const path = usePathname()
  const active = path.startsWith(MENU_PATH) ? 'menue' : activeTab(path)
  const insideSection = path.startsWith(`${HREF.laden}/`)
  if (insideSection) return null
  return (
    <nav aria-label="Verkaufs-Bereich" className="fixed inset-x-0 bottom-0 z-40 border-t border-linen bg-snow pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="grid grid-cols-4">
        {BOTTOM_TABS.map(({ id, label, href, Icon }) => (
          <li key={id}>
            <Link
              href={href}
              aria-current={active === id ? 'page' : undefined}
              className={cn(
                'flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                active === id ? 'text-tealy' : 'text-pebble',
              )}
            >
              <Icon className="h-6 w-6" strokeWidth={active === id ? 2 : 1.5} aria-hidden="true" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** Hides the top bar on phones while the menu page is open (it has its own bar, like the app). */
export function HiddenOnPhoneMenu({ children }: { children: React.ReactNode }) {
  const onMenu = usePathname().startsWith(MENU_PATH)
  return <div className={onMenu ? 'max-lg:hidden' : undefined}>{children}</div>
}
