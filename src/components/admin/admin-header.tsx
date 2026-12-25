'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LogOut, Menu } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { isActive, menuOnlySections, navTabs } from '@/lib/admin/sections'
import type { AppEnv } from '@/lib/env'
import { cn } from '@/lib/utils'

interface AdminHeaderProps {
  firstName: string | null
  /** Open tasks per area id (only areas that have a counter). */
  counts: Record<string, number>
  appEnv: AppEnv
  /** Address of the shop, for the "Zu lokaly.de" link. */
  shopUrl: string
}

function CountBadge({ count }: { count?: number }) {
  if (!count) return null
  return (
    <span
      aria-label={`${count} offen`}
      className="ml-1.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ink px-1 text-[11px] font-semibold leading-none text-snow"
    >
      {count > 99 ? '99+' : count}
    </span>
  )
}

/**
 * Tabs with one shared underline that glides to the clicked tab (Airbnb host area).
 * The tab turns active right on click, before the new page has loaded.
 */
function Tabs({ counts, className }: { counts: Record<string, number>; className: string }) {
  const pathname = usePathname()
  const tabs = navTabs()
  const [pending, setPending] = React.useState<string | null>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const labelRefs = React.useRef<Record<string, HTMLSpanElement | null>>({})
  const [bar, setBar] = React.useState<{ left: number; width: number; animate: boolean } | null>(null)

  const activeId = pending ?? tabs.find((t) => isActive(t.href, pathname))?.id ?? null

  // The new page is there: the address decides again.
  React.useEffect(() => setPending(null), [pathname])

  const measure = React.useCallback(
    (animate: boolean) => {
      const label = activeId ? labelRefs.current[activeId] : null
      const list = listRef.current
      if (!label || !list) return setBar(null)
      const box = label.getBoundingClientRect()
      const listBox = list.getBoundingClientRect()
      setBar({ left: box.left - listBox.left + list.scrollLeft, width: box.width, animate })
    },
    [activeId]
  )

  React.useLayoutEffect(() => {
    measure(bar !== null)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-measure only when the active tab changes
  }, [activeId])

  React.useEffect(() => {
    const onResize = () => measure(false)
    window.addEventListener('resize', onResize)
    // Web font loaded later → label widths change.
    void document.fonts?.ready.then(() => measure(false))
    return () => window.removeEventListener('resize', onResize)
  }, [measure])

  return (
    <nav aria-label="Admin-Menü" className={className}>
      <div ref={listRef} className="relative flex items-center">
        {tabs.map((section) => {
          const active = section.id === activeId
          return (
            <Link
              key={section.id}
              href={section.href}
              aria-current={active ? 'page' : undefined}
              onClick={() => setPending(section.id)}
              className={cn(
                'group flex h-12 shrink-0 items-center rounded-full px-3.5 text-[15px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                active ? 'text-ink' : 'text-pebble hover:text-ink'
              )}
            >
              <span ref={(el) => void (labelRefs.current[section.id] = el)} className="inline-flex items-center">
                {section.title}
                <CountBadge count={counts[section.id]} />
              </span>
            </Link>
          )
        })}
        {bar && (
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute bottom-1.5 left-0 h-0.5 rounded-full bg-ink',
              bar.animate && 'transition-[transform,width] duration-300 [transition-timing-function:cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none'
            )}
            style={{ width: bar.width, transform: `translateX(${bar.left}px)` }}
          />
        )}
      </div>
    </nav>
  )
}

/**
 * PROJ-4: Top bar of the admin panel after Airbnb's host area (founder's recording
 * 2026-12-09): logo left, tabs in the middle (own row below on phones), on the right
 * "Zu lokaly.de", the avatar and a round grey menu button. White, no line below.
 */
export function AdminHeader({ firstName, counts, appEnv, shopUrl }: AdminHeaderProps) {
  const signOutForm = React.useRef<HTMLFormElement>(null)
  const more = menuOnlySections()
  const initial = (firstName?.trim()[0] ?? 'A').toUpperCase()

  return (
    <header className={cn('sticky z-40 bg-snow', appEnv === 'test' ? 'top-[44px] sm:top-7' : 'top-0')}>
      <div className="relative flex h-20 items-center justify-between gap-6 px-6 md:px-10">
        <Link href="/" className="flex shrink-0 items-baseline gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Image src="/brand/lokaly-teal.svg" alt="LOKALY" width={104} height={23} priority />
          <span className="text-sm font-semibold text-ink">Admin</span>
          {appEnv === 'live' && (
            <span className="rounded-full bg-cloud px-2 py-0.5 text-[11px] font-medium text-pebble">Live</span>
          )}
        </Link>

        <Tabs counts={counts} className="absolute left-1/2 hidden -translate-x-1/2 md:block" />

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={shopUrl}
            className="mr-2 hidden rounded-full px-3 py-2.5 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-cloud lg:inline-block"
          >
            Zu lokaly.de
          </a>
          <span
            title={firstName ?? undefined}
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-tealy/10 text-sm font-semibold text-tealy"
          >
            {initial}
          </span>
          <form ref={signOutForm} action="/abmelden" method="post" className="hidden" />
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Menü öffnen"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-cloud text-ink transition-colors duration-200 hover:bg-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-linen"
            >
              <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              sideOffset={10}
              className="w-64 rounded-xl border-none p-0 py-2 shadow-[0_6px_20px_rgba(0,0,0,0.2)]"
            >
              {firstName && (
                <>
                  <DropdownMenuLabel className="px-4 py-3 text-sm font-semibold text-ink">Hallo {firstName}</DropdownMenuLabel>
                  <DropdownMenuSeparator className="my-1 bg-linen" />
                </>
              )}
              {more.map((section) => (
                <DropdownMenuItem key={section.id} asChild className="cursor-pointer rounded-none px-4 py-3 text-sm text-ink focus:bg-paper">
                  <Link href={section.href}>
                    {section.title}
                    <CountBadge count={counts[section.id]} />
                  </Link>
                </DropdownMenuItem>
              ))}
              {more.length > 0 && <DropdownMenuSeparator className="my-1 bg-linen" />}
              <DropdownMenuItem asChild className="cursor-pointer rounded-none px-4 py-3 text-sm text-ink focus:bg-paper lg:hidden">
                <a href={shopUrl}>Zu lokaly.de</a>
              </DropdownMenuItem>
              <DropdownMenuItem
                className="cursor-pointer rounded-none px-4 py-3 text-sm text-ink focus:bg-paper"
                onSelect={() => signOutForm.current?.requestSubmit()}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Abmelden
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Tabs counts={counts} className="overflow-x-auto px-3 [scrollbar-width:none] md:hidden" />
    </header>
  )
}
