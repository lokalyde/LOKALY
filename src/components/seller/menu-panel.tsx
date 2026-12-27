'use client'

import * as React from 'react'
import { Menu, X } from 'lucide-react'
import type { MenuMode } from '@shared/seller/menu'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { closeButtonClass } from '@/components/close-button'
import { MenuBody } from './menu-body'

import { roundButton } from './round-button'

export { roundButton }

interface MenuPanelProps {
  signedIn: boolean
  seller: boolean
  mode: MenuMode
  firstName?: string | null
  /** Extra classes for the round menu button (e.g. hidden on phones, where a tab opens the menu) */
  triggerClassName?: string
  /** Slimmer, balanced three lines for the 36 px button of the seller bar (2026-12-25) */
  compactIcon?: boolean
}

/**
 * PROJ-52: The menu as a side panel that slides in from the right over a light veil
 * (founder's request 2026-12-22). On phones in the seller area the tab "Menü" shows the
 * same content as a page instead (/mein-laden/menue).
 */
/**
 * Fixed id for the panel. The automatic id sometimes came out differently in the browser than on
 * the server in development mode (hydration warning on "Shop bearbeiten", 2026-12-22; the built
 * site was not affected). Only one menu exists per page.
 */
const MENU_ID = 'lokaly-menue'

export function MenuPanel({ signedIn, seller, mode, firstName = null, triggerClassName, compactIcon = false }: MenuPanelProps) {
  const [open, setOpen] = React.useState(false)
  // After "Abmelden" (or a mode switch) the page stays the same, so close the menu once the
  // signed-in state or the mode has changed – otherwise it would stay open (2026-12-27).
  const [seen, setSeen] = React.useState({ signedIn, mode })
  if (seen.signedIn !== signedIn || seen.mode !== mode) {
    setSeen({ signedIn, mode })
    setOpen(false)
  }
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className={cn(roundButton, triggerClassName)} aria-label="Menü" aria-controls={MENU_ID}>
        {compactIcon ? (
          // 16 px: three 14 px lines, 1.5 px thick, 4 px apart – optically centred in the 36 px circle
          <svg viewBox="0 0 32 32" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true" focusable="false">
            <path d="M2 8h28M2 16h28M2 24h28" />
          </svg>
        ) : (
          <Menu className="h-5 w-5" aria-hidden="true" />
        )}
      </SheetTrigger>
      <SheetContent
        id={MENU_ID}
        side="right-lg"
        showClose={false}
        className="flex w-full flex-col gap-0 border-l-0 bg-snow p-0 pb-[env(safe-area-inset-bottom)] shadow-[0_0_40px_rgba(0,0,0,0.12)] lg:h-full lg:max-w-[480px] lg:rounded-l-[32px]"
      >
        <SheetDescription className="sr-only">Konto, Benachrichtigungen, Wechsel zwischen Einkaufen und deinem Laden, Abmelden</SheetDescription>
        <MenuBody
          signedIn={signedIn}
          seller={seller}
          mode={mode}
          firstName={firstName}
          variant="sheet"
          Title={SheetTitle}
          onNavigate={() => setOpen(false)}
          close={
            <SheetClose className={cn(closeButtonClass, 'h-12 w-12')} aria-label="Menü schließen">
              <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </SheetClose>
          }
        />
      </SheetContent>
    </Sheet>
  )
}
