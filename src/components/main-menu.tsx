'use client'

import * as React from 'react'
import Link from 'next/link'
import { LogIn, LogOut, Menu, Settings, Store, UserPlus } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { signOut } from '@/lib/auth/actions'

interface MainMenuProps {
  signedIn: boolean
  firstName: string | null
}

/** PROJ-2: Round menu button in the header. Later features add Hilfe-Center, … */
export function MainMenu({ signedIn, firstName }: MainMenuProps) {
  const signOutForm = React.useRef<HTMLFormElement>(null)

  return (
    <>
      {/* Menu items close the menu before a click reaches them, so the form lives outside and is submitted on select. */}
      <form ref={signOutForm} action={signOut} className="hidden" />
      <DropdownMenu>
        <DropdownMenuTrigger
          className="flex h-12 w-12 items-center justify-center rounded-full bg-paper text-ink transition-colors hover:bg-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Menü"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={8} className="w-60 rounded-lg p-2 shadow-[0_6px_20px_rgba(0,0,0,0.2)]">
          {signedIn ? (
            <>
              <DropdownMenuLabel className="font-normal text-pebble">{firstName ? `Hallo ${firstName}` : 'Mein Konto'}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild className="cursor-pointer py-2.5">
                <Link href="/konto/einstellungen">
                  <Settings className="h-4 w-4" aria-hidden="true" />
                  Kontoeinstellungen
                </Link>
              </DropdownMenuItem>
              <SellerItem />
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer py-2.5" onSelect={() => signOutForm.current?.requestSubmit()}>
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Abmelden
              </DropdownMenuItem>
            </>
          ) : (
            <>
              <DropdownMenuItem asChild className="cursor-pointer py-2.5 font-medium">
                <Link href="/anmelden">
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Anmelden
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="cursor-pointer py-2.5">
                <Link href="/registrieren">
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  Registrieren
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <SellerItem />
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}

/** PROJ-5: Entry to the seller application (later the landing page from PROJ-49). */
function SellerItem() {
  return (
    <DropdownMenuItem asChild className="cursor-pointer py-2.5">
      <Link href="/verkaeufer-werden/antrag">
        <Store className="h-4 w-4" aria-hidden="true" />
        Verkäufer:in werden
      </Link>
    </DropdownMenuItem>
  )
}
