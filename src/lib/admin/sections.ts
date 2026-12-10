import { House, ScrollText, Store, type LucideIcon } from 'lucide-react'

/**
 * PROJ-4: Directory of the admin areas. Navigation and start page are built from this list.
 * A later admin feature adds one entry here (and, if it has open tasks, a counter in
 * tasks.ts) – it then shows up in the menu and as a tile on the start page.
 *
 * Paths are as seen on the admin address (admin.lokaly.de/protokoll), never /admin/….
 */
export interface AdminSection {
  id: string
  title: string
  href: string
  icon: LucideIcon
  /** Label of the start-page tile, only for areas with open tasks ("Händler zu prüfen"). */
  taskLabel?: string
}

/** Work areas, in menu order. PROJ-6, PROJ-19, PROJ-25, PROJ-47 … add themselves here. */
export const ADMIN_SECTIONS: AdminSection[] = [
  // PROJ-6: review and approve sellers
  { id: 'verkaeuferinnen', title: 'Verkäufer:innen', href: '/verkaeuferinnen', icon: Store, taskLabel: 'Verkäufer:innen prüfen' },
]

/** Always present: start page (top) and admin log (bottom). */
export const START_SECTION: AdminSection = { id: 'start', title: 'Start', href: '/', icon: House }
export const LOG_SECTION: AdminSection = { id: 'protokoll', title: 'Protokoll', href: '/protokoll', icon: ScrollText }

/** Areas of the admin log filter ("Bereich"): every work area plus the sign-in events. */
export const LOG_AREAS: { id: string; title: string }[] = [
  { id: 'anmeldung', title: 'Anmeldung' },
  ...ADMIN_SECTIONS.map(({ id, title }) => ({ id, title })),
]

/**
 * Top navigation (Airbnb host style): Start, the first TAB_LIMIT work areas, then
 * Protokoll as tabs. Further work areas are listed in the round menu button on the right.
 */
export const TAB_LIMIT = 4

export function navTabs(sections: AdminSection[] = ADMIN_SECTIONS): AdminSection[] {
  return [START_SECTION, ...sections.slice(0, TAB_LIMIT), LOG_SECTION]
}

export function menuOnlySections(sections: AdminSection[] = ADMIN_SECTIONS): AdminSection[] {
  return sections.slice(TAB_LIMIT)
}

export function isActive(sectionHref: string, pathname: string): boolean {
  if (sectionHref === '/') return pathname === '/'
  return pathname === sectionHref || pathname.startsWith(sectionHref + '/')
}
