'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import type { MenuMode } from '@shared/seller/menu'
import { MODE_COOKIE } from './viewer'

const ONE_YEAR = 60 * 60 * 24 * 365

/** PROJ-52: "Zu Mein Laden wechseln" / "Zum Einkaufen wechseln" – remembers the mode on this device. */
export async function switchMode(mode: MenuMode) {
  const store = await cookies()
  store.set(MODE_COOKIE, mode === 'laden' ? 'laden' : 'einkaufen', {
    path: '/',
    maxAge: ONE_YEAR,
    sameSite: 'lax',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
  })
  redirect(mode === 'laden' ? '/mein-laden' : '/')
}
