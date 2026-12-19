import type { PayoutAccount } from '@shared/shop-editor/payouts'
import type { ApplicationStatus, SellerApplication } from '@shared/seller-application/application'

/**
 * PROJ-6: Shared types and pure rules of the review area ("Verkäufer:innen") in the
 * admin panel. No data access here – see data.ts (loading) and actions.ts (decisions).
 */

export type Region = 'luebeck' | 'ostholstein'

export const REGION_LABELS: Record<Region, string> = { luebeck: 'Lübeck', ostholstein: 'Ostholstein' }
export const OUTSIDE_REGION = 'Außerhalb der Startregion'
export const regionLabel = (region: Region | null) => (region ? REGION_LABELS[region] : OUTSIDE_REGION)

// --- Tabs -----------------------------------------------------------------------------

export type ReviewTab = 'zu-pruefen' | 'rueckfrage' | 'entwuerfe' | 'freigegeben' | 'abgelehnt' | 'zurueckgezogen'

export const REVIEW_TABS: { id: ReviewTab; title: string; status: ApplicationStatus; empty: { title: string; text: string } }[] = [
  {
    id: 'zu-pruefen',
    title: 'Zu prüfen',
    status: 'in_pruefung',
    empty: { title: 'Alles geprüft', text: 'Keine offenen Anträge. Neue Anträge erscheinen hier, sobald sie abgesendet sind.' },
  },
  {
    id: 'rueckfrage',
    title: 'Rückfrage',
    status: 'rueckfrage',
    empty: { title: 'Keine offenen Rückfragen', text: 'Anträge mit einer Rückfrage warten hier auf die Antwort der Verkäufer:in.' },
  },
  {
    id: 'entwuerfe',
    title: 'Entwürfe',
    status: 'entwurf',
    empty: { title: 'Keine Entwürfe', text: 'Hier siehst du Anträge, die gerade vorbereitet und noch nicht abgesendet wurden.' },
  },
  {
    id: 'freigegeben',
    title: 'Freigegeben',
    status: 'freigegeben',
    empty: { title: 'Noch niemand freigegeben', text: 'Freigegebene Verkäufer:innen erscheinen hier.' },
  },
  {
    id: 'abgelehnt',
    title: 'Abgelehnt',
    status: 'abgelehnt',
    empty: { title: 'Keine Ablehnungen', text: 'Abgelehnte Anträge erscheinen hier.' },
  },
  {
    id: 'zurueckgezogen',
    title: 'Zurückgezogen',
    status: 'zurueckgezogen',
    empty: { title: 'Nichts zurückgezogen', text: 'Anträge, die Verkäufer:innen selbst zurückgezogen haben, erscheinen hier.' },
  },
]

export const DEFAULT_TAB: ReviewTab = 'zu-pruefen'
export const tabOf = (status: ApplicationStatus) => REVIEW_TABS.find((t) => t.status === status)!.id
export const parseTab = (value: unknown): ReviewTab =>
  REVIEW_TABS.some((t) => t.id === value) ? (value as ReviewTab) : DEFAULT_TAB

/** Address of the list (tab, search, page) – the state lives in the address. */
export function listHref({ tab, query, page }: { tab?: ReviewTab; query?: string; page?: number }) {
  const params = new URLSearchParams()
  if (tab) params.set('reiter', tab)
  if (query) params.set('suche', query)
  if (page && page > 1) params.set('seite', String(page))
  return params.size ? `/verkaeuferinnen?${params}` : '/verkaeuferinnen'
}

export const LIST_PAGE_SIZE = 50
export const SEARCH_MAX = 100

// --- Checklist and rejection ----------------------------------------------------------

export type ChecklistKey = 'nachweis' | 'herstellung' | 'laden' | 'sortiment'

export const CHECKLIST: { key: ChecklistKey; title: string; hint: string }[] = [
  { key: 'nachweis', title: 'Gewerbenachweis passt', hint: 'Lesbar, Name und Adresse passen zum Antrag.' },
  { key: 'herstellung', title: 'Eigene Herstellung glaubhaft', hint: 'Text und Fotos zeigen, dass selbst hergestellt wird.' },
  { key: 'laden', title: 'Laden oder Werkstatt mit Verkauf', hint: 'Es gibt einen Ort, an dem man vor Ort kaufen kann.' },
  { key: 'sortiment', title: 'Sortiment passt zu LOKALY', hint: 'Keine Hobby-Verkäufe, keine reine Handelsware.' },
]

export const checklistComplete = (checked: Partial<Record<ChecklistKey, boolean>>) => CHECKLIST.every((c) => checked[c.key])

export interface RejectionReason {
  slug: string
  name: string
}

export const TEXT_MAX = 2000

// --- Overdue (more than 3 working days Mo–Fr) -------------------------------------------

export const OVERDUE_WORKDAYS = 3

/** Berlin calendar date (yyyy-mm-dd) of an instant. */
function berlinDate(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
}

/**
 * Full working days (Mo–Fr, no public holidays) between the day of `from` and the day
 * of `to` (Berlin time), not counting the day of `from` itself.
 * Submitted Friday → Monday = 1, Tuesday = 2, Wednesday = 3, Thursday = 4.
 */
export function workdaysBetween(from: Date, to: Date): number {
  const start = new Date(`${berlinDate(from)}T12:00:00Z`)
  const end = new Date(`${berlinDate(to)}T12:00:00Z`)
  let days = 0
  for (const d = new Date(start); d < end; ) {
    d.setUTCDate(d.getUTCDate() + 1)
    const weekday = d.getUTCDay()
    if (weekday !== 0 && weekday !== 6) days++
  }
  return days
}

/** "Überfällig": in review for more than 3 working days since the last submission. */
export function isOverdue(status: ApplicationStatus, submittedAt: string | null, now: Date = new Date()): boolean {
  if (status !== 'in_pruefung' || !submittedAt) return false
  return workdaysBetween(new Date(submittedAt), now) > OVERDUE_WORKDAYS
}

// --- What changed since the question ---------------------------------------------------

export type ChangeKey =
  | 'businessName'
  | 'owner'
  | 'address'
  | 'phone'
  | 'highlights'
  | 'openingHours'
  | 'crafts'
  | 'story'
  | 'links'
  | 'fotos'
  | 'nachweise'

export const CHANGE_LABELS: Record<ChangeKey, string> = {
  businessName: 'Name des Ladens',
  owner: 'Inhaber:in',
  address: 'Adresse',
  phone: 'Telefon',
  highlights: 'Highlights',
  openingHours: 'Öffnungszeiten',
  crafts: 'Gewerk',
  story: 'Herstellung',
  links: 'Website und Instagram',
  fotos: 'Fotos',
  nachweise: 'Gewerbenachweis',
}

/** The answers of one submission (what the database keeps as a copy on every submit). */
export type Submission = Pick<
  SellerApplication,
  | 'businessName'
  | 'ownerFirstName'
  | 'ownerLastName'
  | 'street'
  | 'houseNumber'
  | 'postalCode'
  | 'city'
  | 'phone'
  | 'highlights'
  | 'openingHours'
  | 'openingHoursNote'
  | 'mainCraft'
  | 'extraCrafts'
  | 'otherCraft'
  | 'story'
  | 'website'
  | 'instagram'
> & { fileIds: { foto: string[]; nachweis: string[] } }

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const sameSet = (a: string[], b: string[]) => same([...a].sort(), [...b].sort())

/** Areas that differ between the previous and the latest submission (in display order). */
export function changedSince(previous: Submission, latest: Submission): ChangeKey[] {
  const checks: [ChangeKey, boolean][] = [
    ['businessName', previous.businessName.trim() === latest.businessName.trim()],
    [
      'owner',
      previous.ownerFirstName.trim() === latest.ownerFirstName.trim() && previous.ownerLastName.trim() === latest.ownerLastName.trim(),
    ],
    [
      'address',
      same(
        [previous.street, previous.houseNumber, previous.postalCode, previous.city].map((v) => v.trim()),
        [latest.street, latest.houseNumber, latest.postalCode, latest.city].map((v) => v.trim())
      ),
    ],
    ['phone', previous.phone === latest.phone],
    ['highlights', sameSet(previous.highlights, latest.highlights)],
    ['openingHours', same(previous.openingHours, latest.openingHours) && previous.openingHoursNote.trim() === latest.openingHoursNote.trim()],
    [
      'crafts',
      previous.mainCraft === latest.mainCraft &&
        sameSet(previous.extraCrafts, latest.extraCrafts) &&
        previous.otherCraft.trim() === latest.otherCraft.trim(),
    ],
    ['story', previous.story.trim() === latest.story.trim()],
    ['links', previous.website.trim() === latest.website.trim() && previous.instagram.trim() === latest.instagram.trim()],
    ['fotos', sameSet(previous.fileIds.foto, latest.fileIds.foto)],
    ['nachweise', sameSet(previous.fileIds.nachweis, latest.fileIds.nachweis)],
  ]
  return checks.filter(([, unchanged]) => !unchanged).map(([key]) => key)
}

// --- Data shapes of the pages ----------------------------------------------------------

export interface ReviewListItem {
  id: string
  status: ApplicationStatus
  businessName: string
  ownerName: string
  email: string
  city: string
  mainCraft: string
  otherCraft: string
  region: Region | null
  /** Submitted (open tabs), last change (drafts) or decided (closed tabs). */
  date: string
  overdue: boolean
  mailFailed: boolean
  /** Approved, but the approval was revoked later. */
  revoked: boolean
  hasEarlier: boolean
  /** PROJ-7: last time the seller changed shop name or address (null = never). */
  nameAddressChangedAt: string | null
}

export interface ReviewList {
  tab: ReviewTab
  query: string
  page: number
  total: number
  counts: Record<ReviewTab, number>
  items: ReviewListItem[]
}

export type HistoryKind =
  | 'abgesendet'
  | 'rueckfrage'
  | 'erneut_abgesendet'
  | 'freigegeben'
  | 'abgelehnt'
  | 'zurueckgezogen'
  | 'region_geaendert'
  | 'freigabe_entzogen'
  | 'wieder_freigeschaltet'
  // PROJ-7: steps of the seller in the shop editor (text = "old → new")
  | 'laden_veroeffentlicht'
  | 'laden_offline'
  | 'laden_name_geaendert'
  | 'laden_adresse_geaendert'

export const HISTORY_LABELS: Record<HistoryKind, string> = {
  abgesendet: 'Antrag abgesendet',
  rueckfrage: 'Rückfrage gestellt',
  erneut_abgesendet: 'Erneut abgesendet',
  freigegeben: 'Freigegeben',
  abgelehnt: 'Abgelehnt',
  zurueckgezogen: 'Zurückgezogen',
  region_geaendert: 'Region geändert',
  freigabe_entzogen: 'Freigabe entzogen',
  wieder_freigeschaltet: 'Wieder freigeschaltet',
  laden_veroeffentlicht: 'Laden veröffentlicht',
  laden_offline: 'Laden offline genommen',
  laden_name_geaendert: 'Ladenname geändert',
  laden_adresse_geaendert: 'Laden-Adresse geändert',
}

export interface HistoryEvent {
  id: string
  kind: HistoryKind
  at: string
  /** Admin name; null for steps of the applicant. */
  adminName: string | null
  text: string | null
  reason: string | null
  checklist: ChecklistKey[] | null
  ownApplication: boolean
}

export interface ReviewNote {
  id: string
  text: string
  at: string
  adminName: string
}

export interface ReviewFile {
  id: string
  kind: 'foto' | 'nachweis'
  name: string
  type: string
  size: number
  /** Short-lived personal link (a few minutes). */
  url: string | null
}

export interface EarlierApplication {
  id: string
  status: ApplicationStatus
  businessName: string
  date: string
}

export interface Confirmations {
  ownProductionAt: string | null
  termsAcceptedAt: string | null
  termsVersion: string | null
}

export interface ReviewDetail {
  application: SellerApplication
  email: string
  region: Region | null
  /** Changes on every update; sent along with each decision (two admins at once). */
  version: string
  files: ReviewFile[]
  history: HistoryEvent[]
  notes: ReviewNote[]
  earlier: EarlierApplication[]
  /** Areas changed since the last question (only after a re-submission). */
  changes: ChangeKey[]
  rejectionReason: string | null
  /** Active reasons for the rejection dialog (from the database). */
  rejectionReasons: RejectionReason[]
  mailFailed: boolean
  /** When the applicant ticked the two confirmations, and which terms version (proof in disputes). */
  confirmations: Confirmations
  /** The signed-in admin is the applicant (test application). */
  ownApplication: boolean
  /** Only for approved: shop access state. */
  shop: { access: 'aktiv' | 'entzogen'; visibility: 'entwurf' | 'veroeffentlicht'; payouts: PayoutAccount } | null
  decidedAt: string | null
  /** PROJ-7: last time the seller changed shop name or address (null = never). */
  nameAddressChangedAt: string | null
}

// --- Decisions -------------------------------------------------------------------------

export type DecisionResult =
  | { ok: true; message: string }
  | { ok: false; code: 'conflict' | 'withdrawn' | 'gone' | 'invalid' | 'forbidden' | 'failed'; message: string }

/** Database messages → sentences for people. */
export function decisionError(error: { message?: string; details?: string | null; code?: string }): DecisionResult {
  const name = error.details?.trim()
  switch (error.message) {
    case 'conflict':
      return { ok: false, code: 'conflict', message: `Dieser Antrag wurde gerade${name ? ` von ${name}` : ''} bearbeitet. Du siehst jetzt den neuen Stand.` }
    case 'withdrawn':
      return { ok: false, code: 'withdrawn', message: 'Der Antrag wurde zurückgezogen.' }
    case 'not_found':
      return { ok: false, code: 'gone', message: 'Diesen Antrag gibt es nicht mehr.' }
    case 'invalid_status':
      return { ok: false, code: 'invalid', message: 'Das geht in diesem Status nicht (mehr). Lade die Seite neu, um den aktuellen Stand zu sehen.' }
    case 'checklist_incomplete':
      return { ok: false, code: 'invalid', message: 'Freigeben geht erst, wenn alle vier Punkte der Prüfliste abgehakt sind.' }
    case 'invalid_reason':
      return { ok: false, code: 'invalid', message: 'Bitte wähle einen Grund aus.' }
    case 'invalid_text':
      return { ok: false, code: 'invalid', message: `Bitte schreib einen Text (höchstens ${TEXT_MAX} Zeichen).` }
    case 'invalid_region':
      return { ok: false, code: 'invalid', message: 'Diese Region gibt es nicht.' }
  }
  if (error.message === 'forbidden' || error.code === '42501') {
    return { ok: false, code: 'forbidden', message: 'Dafür fehlen dir die Rechte. Bitte melde dich neu an.' }
  }
  return { ok: false, code: 'failed', message: 'Das hat nicht geklappt. Bitte versuch es noch einmal.' }
}
