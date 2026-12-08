'use client'

import * as React from 'react'
import Link from 'next/link'
import { ChevronDown, LogOut, Settings, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { signOut } from '@/lib/auth/actions'

/** PROJ-2: Account menu in the header for signed-in people. */
export function AccountMenu({ firstName }: { firstName: string | null }) {
  const signOutForm = React.useRef<HTMLFormElement>(null)
  return (
    <>
    {/* Menu items close the menu before a click reaches them, so the form lives outside and is submitted on select. */}
    <form ref={signOutForm} action={signOut} className="hidden" />
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="gap-2 px-3 hover:bg-paper">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-paper">
            <User className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="max-w-[10rem] truncate">{firstName ?? 'Mein Konto'}</span>
          <ChevronDown className="h-4 w-4 text-pebble" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 rounded-lg">
        <DropdownMenuLabel className="font-normal text-pebble">{firstName ? `Hallo ${firstName}` : 'Mein Konto'}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/konto/einstellungen" className="cursor-pointer">
            <Settings className="h-4 w-4" aria-hidden="true" />
            Kontoeinstellungen
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="cursor-pointer" onSelect={() => signOutForm.current?.requestSubmit()}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Abmelden
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    </>
  )
}
