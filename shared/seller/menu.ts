/**
 * PROJ-52: Entries of the menu (web side panel, app tab "Menü" and customer tab "Konto").
 * Later features (Team-Center, Erlebnisse, Einblicke, Hilfe-Center) add an entry here with
 * the day they go live; before that they are missing, for some weeks after it they carry "Neu".
 */

export type MenuMode = 'einkaufen' | 'laden'

export type MenuEntryId =
  | 'kontoeinstellungen'
  | 'zum-laden'
  | 'zum-einkaufen'
  | 'verkaeufer-werden'
  | 'abmelden'
  | 'anmelden'
  | 'registrieren'

export interface MenuEntry {
  id: MenuEntryId
  label: string
  /** Shown with the "Neu" badge until this day (YYYY-MM-DD), for entries added later. */
  newUntil?: string
}

export interface MenuContext {
  signedIn: boolean
  /** Approved seller (role "merchant") */
  seller: boolean
  mode: MenuMode
}

/** How long a new entry carries the badge "Neu" (days after it went live). */
export const NEW_BADGE_DAYS = 28

const ENTRIES: Record<MenuEntryId, MenuEntry> = {
  kontoeinstellungen: { id: 'kontoeinstellungen', label: 'Kontoeinstellungen' },
  'zum-laden': { id: 'zum-laden', label: 'Zu Mein Laden wechseln' },
  'zum-einkaufen': { id: 'zum-einkaufen', label: 'Zum Einkaufen wechseln' },
  'verkaeufer-werden': { id: 'verkaeufer-werden', label: 'Verkäufer:in werden' },
  abmelden: { id: 'abmelden', label: 'Abmelden' },
  anmelden: { id: 'anmelden', label: 'Anmelden' },
  registrieren: { id: 'registrieren', label: 'Registrieren' },
}

/** Entries of the menu, in this order, for who is looking and in which mode. */
export function menuEntries(ctx: MenuContext): MenuEntry[] {
  if (!ctx.signedIn) return [ENTRIES.anmelden, ENTRIES.registrieren, ENTRIES['verkaeufer-werden']]
  if (ctx.seller && ctx.mode === 'laden') return [ENTRIES.kontoeinstellungen, ENTRIES['zum-einkaufen'], ENTRIES.abmelden]
  return [ENTRIES.kontoeinstellungen, ctx.seller ? ENTRIES['zum-laden'] : ENTRIES['verkaeufer-werden'], ENTRIES.abmelden]
}

/** Whether an entry shows "Neu" today (YYYY-MM-DD, Berlin). */
export const isNew = (entry: MenuEntry, today: string) => Boolean(entry.newUntil && today <= entry.newUntil)

// --- Seller area tabs --------------------------------------------------------------------

export type SellerTab = 'heute' | 'produkte' | 'laden' | 'erlebnisse' | 'nachrichten'

export const SELLER_TABS: { id: SellerTab; label: string }[] = [
  { id: 'heute', label: 'Heute' },
  // No tab "Bestellungen" (founder's request 2026-12-25): orders are on "Heute"
  { id: 'produkte', label: 'Produkte' },
  { id: 'laden', label: 'Laden' },
  // Added 2026-12-23 (founder's request); placeholders until PROJ-31 (Erlebnisse) and a messages feature exist
  { id: 'erlebnisse', label: 'Erlebnisse' },
  { id: 'nachrichten', label: 'Nachrichten' },
]

export const EMPTY_EXPERIENCES = {
  title: 'Noch keine Erlebnisse',
  text: 'Bald kannst du hier Workshops und Führungen mit Terminen und Tickets anbieten.',
}

export const EMPTY_MESSAGES = {
  title: 'Noch keine Nachrichten',
  text: 'Wenn Kund:innen dir schreiben, findest du ihre Nachrichten hier.',
}

export const EMPTY_PRODUCTS = {
  title: 'Noch keine Produkte',
  text: 'Bald kannst du hier deine Produkte mit Fotos, Preis und Bestand anlegen.',
}
