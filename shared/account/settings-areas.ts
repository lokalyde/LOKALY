/**
 * PROJ-53: Areas of the account settings. Changes and additions reserved (notifications,
 * languages, the customer tab "Zahlungen" with gift cards come with their features).
 */

export type SettingsAreaId = 'persoenliche-daten' | 'anmeldung-und-sicherheit' | 'zahlungen-und-auszahlungen'

export interface SettingsArea {
  id: SettingsAreaId
  title: string
  /** Short line under the title in the list */
  description: string
}

const AREAS: SettingsArea[] = [
  { id: 'persoenliche-daten', title: 'Persönliche Daten', description: 'Vorname und E-Mail-Adresse' },
  { id: 'anmeldung-und-sicherheit', title: 'Anmeldung & Sicherheit', description: 'Passwort, Zwei-Faktor-Anmeldung, Konto löschen' },
  { id: 'zahlungen-und-auszahlungen', title: 'Zahlungen & Auszahlungen', description: 'Guthaben, Auszahlungen und Bankkonto' },
]

export interface AreaContext {
  /** Approved seller with a shop (role "merchant"); also when the shop is locked */
  seller: boolean
}

/** Areas this person sees, in this order. */
export const settingsAreas = (ctx: AreaContext): SettingsArea[] =>
  AREAS.filter((a) => a.id !== 'zahlungen-und-auszahlungen' || ctx.seller)

export const DEFAULT_AREA: SettingsAreaId = 'persoenliche-daten'

export const isSettingsArea = (v: unknown): v is SettingsAreaId => AREAS.some((a) => a.id === v)
export const areaTitle = (id: SettingsAreaId) => AREAS.find((a) => a.id === id)!.title

/** Tabs of "Zahlungen & Auszahlungen": only "Auszahlungen" for now ("Zahlungen" comes with PROJ-45/46). */
export const PAYMENT_TABS = [{ id: 'auszahlungen', label: 'Auszahlungen' }] as const

/** "kathrin@lokaly.de" → "k***@lokaly.de" */
export function maskEmail(email: string): string {
  const at = email.lastIndexOf('@')
  if (at < 1) return email
  return `${email[0]}***${email.slice(at)}`
}

export const ADMIN_MFA_NOTE = 'Für Admins Pflicht'
export const BALANCE_BLOCKS_DELETE =
  'Du hast noch Guthaben bei Stripe. Sobald alles auf deinem Bankkonto ist, kannst du dein Konto löschen.'
