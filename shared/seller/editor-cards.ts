import { sectionSummary, type SectionId, type Shop, type Summary } from '../shop-editor/shop'
import { openSteps } from './tasks'

/**
 * PROJ-7 (redesign 2026-12-21): "Shop bearbeiten" in the layout of the Airbnb listing
 * editor. The cards of the left list in their order, and the list behind the gear
 * ("Einstellungen"). The payouts are no longer part of it (moved to PROJ-53).
 * Since 2026-12-22 the cards are split into three tabs, "Dein Shop", "Services" and
 * "Rechtliches" (founder's HTML prototype); the gear keeps only "Sichtbarkeit".
 */

export type CardSection = Extract<
  SectionId,
  'fotos' | 'name' | 'geschichte' | 'adresse' | 'portraet' | 'team' | 'logo' | 'gewerk' | 'highlights' | 'barrierefreiheit' | 'oeffnungszeiten' | 'sonderzeiten' | 'versand' | 'kontakt'
>
export type SettingsSection = Extract<SectionId, 'sichtbarkeit'>
export type EditorSection = CardSection | SettingsSection

export type EditorTab = 'shop' | 'services' | 'rechtliches'

/** The three tabs above the card list, in this order. */
export const EDITOR_TABS: { id: EditorTab; label: string }[] = [
  { id: 'shop', label: 'Dein Shop' },
  { id: 'services', label: 'Services' },
  { id: 'rechtliches', label: 'Rechtliches' },
]

export const CARD_SECTIONS: { id: CardSection; title: string; tab: EditorTab }[] = [
  { id: 'fotos', title: 'Fotos', tab: 'shop' },
  { id: 'name', title: 'Ladenname', tab: 'shop' },
  { id: 'geschichte', title: 'Geschichte', tab: 'shop' },
  { id: 'adresse', title: 'Ort', tab: 'shop' },
  { id: 'portraet', title: 'Über dich', tab: 'shop' },
  { id: 'team', title: 'Team', tab: 'shop' },
  { id: 'logo', title: 'Logo', tab: 'shop' },
  { id: 'gewerk', title: 'Gewerk', tab: 'shop' },
  { id: 'highlights', title: 'Highlights', tab: 'shop' },
  { id: 'barrierefreiheit', title: 'Angaben zur Barrierefreiheit', tab: 'shop' },
  { id: 'oeffnungszeiten', title: 'Öffnungszeiten', tab: 'shop' },
  { id: 'sonderzeiten', title: 'Sonderzeiten', tab: 'shop' },
  { id: 'versand', title: 'Versand & Abholung', tab: 'services' },
  { id: 'kontakt', title: 'Kontakt', tab: 'rechtliches' },
]

export const SETTINGS_SECTIONS: { id: SettingsSection; title: string }[] = [{ id: 'sichtbarkeit', title: 'Sichtbarkeit' }]

/** The cards of one tab, in order. */
export const cardsOfTab = (tab: EditorTab) => CARD_SECTIONS.filter((c) => c.tab === tab)

/** The tab a card belongs to (sections behind the gear count as "Dein Shop"). */
export const tabOf = (id: EditorSection | string): EditorTab => CARD_SECTIONS.find((c) => c.id === id)?.tab ?? 'shop'

export const isEditorTab = (v: unknown): v is EditorTab => EDITOR_TABS.some((t) => t.id === v)

/** Section that opens on a computer when "Shop bearbeiten" is opened without one. */
export const DEFAULT_SECTION: CardSection = 'fotos'

export const isCardSection = (v: unknown): v is CardSection => CARD_SECTIONS.some((c) => c.id === v)
export const isSettingsSection = (v: unknown): v is SettingsSection => SETTINGS_SECTIONS.some((c) => c.id === v)

export const editorTitle = (id: EditorSection) =>
  [...CARD_SECTIONS, ...SETTINGS_SECTIONS].find((c) => c.id === id)?.title ?? ''

/** What a card says under its title. */
export interface CardSummary {
  state: 'ok' | 'fehlt' | 'leer'
  /** Text of the warning dot (missing) or the value (ok); "Hinzufügen" for empty optional cards */
  text: string
}

export function cardSummary(shop: Shop, id: EditorSection, today: string): CardSummary {
  const s: Summary = sectionSummary(shop, id, today)
  if (s.state === 'leer') return { state: 'leer', text: 'Hinzufügen' }
  if (s.state === 'ok') return { state: 'ok', text: s.text }
  const step = openSteps(shop).find((o) => o.id === id)
  if (id === 'fotos') return { state: 'fehlt', text: 'Mindestens 1 Foto fehlt' }
  if (step?.hint) return { state: 'fehlt', text: step.hint }
  return { state: 'fehlt', text: 'Fehlt noch' }
}

/** Text of the bar at the top of an open section with a missing required detail (null = nothing missing). */
export function sectionMissingText(shop: Shop, id: EditorSection): string | null {
  const step = openSteps(shop).find((o) => o.id === id)
  if (!step) return null
  switch (step.id) {
    case 'fotos':
      return 'Für die Veröffentlichung brauchst du mindestens ein Foto.'
    case 'geschichte':
      return step.hint ? `Deine Geschichte braucht noch ${step.hint.replace('Noch ', '').toLowerCase()}.` : 'Erzähl deine Geschichte, mindestens 150 Zeichen.'
    case 'versand':
      return 'Wähle mindestens Versand oder Abholung.'
    default:
      return 'Diese Angabe ist für die Veröffentlichung erforderlich.'
  }
}

/** "Auf LOKALY seit 2026" */
export const sinceLabel = (year: number | null) => (year ? `Auf LOKALY seit ${year}` : 'Neu auf LOKALY')
