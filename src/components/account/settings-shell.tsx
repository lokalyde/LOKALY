'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSelectedLayoutSegment } from 'next/navigation'
import { ArrowLeft, ChevronRight, CircleUserRound, CreditCard, ShieldCheck, type LucideIcon } from 'lucide-react'
import { DEFAULT_AREA, type SettingsArea, type SettingsAreaId } from '@shared/account/settings-areas'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const SETTINGS_PATH = '/konto/einstellungen'
const ORIGIN_KEY = 'lokaly:einstellungen-herkunft'

const ICONS: Record<SettingsAreaId, LucideIcon> = {
  'persoenliche-daten': CircleUserRound,
  'anmeldung-und-sicherheit': ShieldCheck,
  'zahlungen-und-auszahlungen': CreditCard,
}

interface SettingsContextValue {
  dirty: boolean
  setDirty: (dirty: boolean) => void
  /** Goes to `href`, after asking when a row has unsaved changes. */
  leave: (href: string) => void
}

const SettingsContext = React.createContext<SettingsContextValue | null>(null)

export function useSettings() {
  const value = React.useContext(SettingsContext)
  if (!value) throw new Error('useSettings outside of SettingsShell')
  return value
}

/**
 * PROJ-53: Frame of the account settings like Airbnb. Own quiet bar with the logo and
 * "Fertig" (back to where one came from). Computer: list of areas left, area right.
 * Phone: first the list, an area opens as its own page from the right.
 */
export function SettingsShell({ areas, fallbackHref, children }: { areas: SettingsArea[]; fallbackHref: string; children: React.ReactNode }) {
  const raw = useSelectedLayoutSegment()
  const segment = (raw && !raw.startsWith('__') ? raw : null) as SettingsAreaId | null
  const router = useRouter()
  const [dirty, setDirty] = React.useState(false)
  const [pending, setPending] = React.useState<string | null>(null)
  const active = segment ?? DEFAULT_AREA
  const listOnly = segment === null

  // Remember where the person came from, for "Fertig" (only addresses of this site).
  React.useEffect(() => {
    try {
      const ref = document.referrer ? new URL(document.referrer) : null
      if (ref && ref.origin === window.location.origin && !ref.pathname.startsWith(SETTINGS_PATH)) {
        sessionStorage.setItem(ORIGIN_KEY, ref.pathname + ref.search)
      }
    } catch {
      // no referrer or storage: "Fertig" uses the start page of the mode
    }
  }, [])

  // Closing the tab or reloading with unsaved changes: the browser asks.
  React.useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const leave = React.useCallback(
    (href: string) => {
      if (dirty) return setPending(href)
      router.push(href)
    },
    [dirty, router],
  )

  function done() {
    let target = fallbackHref
    try {
      target = sessionStorage.getItem(ORIGIN_KEY) ?? fallbackHref
    } catch {
      // keep the fallback
    }
    leave(target)
  }

  const value = React.useMemo(() => ({ dirty, setDirty, leave }), [dirty, leave])

  return (
    <SettingsContext.Provider value={value}>
      <header className="sticky top-0 z-40 border-b border-linen bg-snow">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 md:h-20 md:px-10">
          <Image src="/brand/lokaly-teal.svg" alt="LOKALY" width={120} height={27} priority />
          <Button
            type="button"
            variant="secondary"
            onClick={done}
            className="h-10 rounded-full bg-paper px-5 text-sm font-semibold text-ink hover:bg-linen"
          >
            Fertig
          </Button>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1280px] flex-1">
        <nav
          aria-label="Bereiche der Kontoeinstellungen"
          className={cn(
            'w-full shrink-0 px-6 pb-16 pt-8 lg:block lg:w-[380px] lg:border-r lg:border-linen lg:px-10 lg:pt-12',
            listOnly ? 'block' : 'hidden',
          )}
        >
          <h1 className="text-[28px] font-medium leading-tight tracking-[-0.02em] text-ink md:text-[32px]">Kontoeinstellungen</h1>
          <ul className="mt-8 space-y-1">
            {areas.map((area) => {
              const Icon = ICONS[area.id]
              const current = !listOnly && area.id === active
              const highlighted = area.id === active
              return (
                <li key={area.id}>
                  <AreaLink
                    href={`${SETTINGS_PATH}/${area.id}`}
                    aria-current={current ? 'page' : undefined}
                    className={cn(
                      '-mx-3 flex items-center gap-4 rounded-xl px-3 py-4 transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      highlighted && 'lg:bg-paper',
                    )}
                  >
                    <Icon className="h-7 w-7 shrink-0 text-ink" strokeWidth={1.25} aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-base text-ink">{area.title}</span>
                      <span className="block truncate text-sm text-pebble">{area.description}</span>
                    </span>
                    <ChevronRight className="h-5 w-5 shrink-0 text-ink lg:hidden" aria-hidden="true" />
                  </AreaLink>
                </li>
              )
            })}
          </ul>
        </nav>

        <main className={cn('min-w-0 flex-1', listOnly ? 'hidden lg:block' : 'block')}>
          <div key={active} className="mx-auto w-full max-w-[720px] px-6 pb-16 pt-6 motion-safe:animate-step-forward lg:px-12 lg:pt-12 motion-safe:lg:animate-fade-in">
            <AreaLink
              href={SETTINGS_PATH}
              aria-label="Zurück zu den Kontoeinstellungen"
              className="mb-6 inline-flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink transition-colors hover:bg-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </AreaLink>
            {children}
          </div>
        </main>
      </div>

      <AlertDialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Änderungen verwerfen?</AlertDialogTitle>
            <AlertDialogDescription>Du hast etwas geändert und noch nicht gespeichert.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Weiter bearbeiten</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const href = pending
                setDirty(false)
                setPending(null)
                if (href) router.push(href)
              }}
            >
              Verwerfen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SettingsContext.Provider>
  )
}

/** Link inside the settings that asks before unsaved changes are lost. */
export function AreaLink({ href, onClick, ...props }: React.ComponentProps<typeof Link> & { href: string }) {
  const { dirty, leave } = useSettings()
  return (
    <Link
      href={href}
      {...props}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || !dirty || event.metaKey || event.ctrlKey || event.shiftKey) return
        event.preventDefault()
        leave(href)
      }}
    />
  )
}
