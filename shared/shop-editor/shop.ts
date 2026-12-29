import { craftName, highlightName, OTHER_CRAFT } from '../seller-application/lists'
import {
  STORY_MIN,
  WEEKDAYS,
  type OpeningHours,
  type TimeRange,
  type Weekday,
} from '../seller-application/schemas'
import { PAYOUT_STATUS_LABELS, payoutStatus, payoutsMissing, type PayoutAccount } from './payouts'
import { deliverySummary, hasDeliveryOption, type ShippingRates, type ShippingSettings } from './shipping'
import type { ShopLocation } from './location'

/**
 * PROJ-7: The shop editor ("Meine Ladenseite"), shared by web, app and tests.
 * Types, the sections, what is missing for publishing, short summaries and the rules
 * for special days. The database checks the essential rules again (backend).
 */

export type Region = 'luebeck' | 'ostholstein'
export const REGION_LABELS: Record<Region, string> = { luebeck: 'Lübeck', ostholstein: 'Ostholstein' }
export const OUTSIDE_REGION = 'Außerhalb der Startregion'
export const regionLabel = (region: Region | null) => (region ? REGION_LABELS[region] : OUTSIDE_REGION)

export const GALLERY_MAX = 10
export const SPECIAL_MAX = 30
export const SPECIAL_NOTE_MAX = 80
export const SHOP_STORY_MAX = 3000
export const LOGO_MAX_BYTES = 5 * 1024 * 1024
export const LOGO_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export type ImageKind = 'galerie' | 'portraet' | 'logo'

export interface ShopImage {
  id: string
  kind: ImageKind
  /** Address the editor shows the picture from (private until published). */
  url: string
  position: number
  isCover: boolean
}

export type SpecialKind = 'tag' | 'urlaub'

export interface SpecialDay {
  id: string
  kind: SpecialKind
  /** YYYY-MM-DD (Berlin calendar) */
  from: string
  /** YYYY-MM-DD, same as `from` for a single day */
  to: string
  /** Single day: closed, or different hours in `ranges`. A holiday is always closed. */
  closed: boolean
  ranges: TimeRange[]
  note: string
}

export type Visibility = 'entwurf' | 'veroeffentlicht'

export interface Shop {
  id: string
  name: string
  street: string
  houseNumber: string
  postalCode: string
  city: string
  region: Region | null
  story: string
  mainCraft: string
  extraCrafts: string[]
  otherCraft: string
  highlights: string[]
  openingHours: OpeningHours | null
  openingHoursNote: string
  publicPhone: string
  showPhone: boolean
  publicEmail: string
  showEmail: boolean
  images: ShopImage[]
  specialDays: SpecialDay[]
  visibility: Visibility
  /** When the shop was published this time (null while not published). */
  publishedSince: string | null
  /** Fixed address of the public page, given at the first publication. */
  slug: string | null
  /** PROJ-8: shipping and pickup of the shop */
  shipping: ShippingSettings
  /** PROJ-8: current DHL price list (the same for every shop, read only) */
  rates: ShippingRates
  /** PROJ-9: payout status reported by Stripe (no bank or ID data) */
  payouts: PayoutAccount
  /** PROJ-7 redesign: when the shop was approved (ISO time), for "Auf LOKALY seit"; null if unknown */
  memberSince?: string | null
  /** PROJ-7 "Ort" (2026-12-25): map point and what is around the shop; missing = empty */
  location?: ShopLocation
  /** PROJ-10: numbers of the own products; missing = not known (no check) */
  products?: ShopProductCounts
}

/** PROJ-10: How many products are online, sold out or lack shipping data. */
export interface ShopProductCounts {
  online: number
  soldOut: number
  needShipping: number
}

// --- Sections ------------------------------------------------------------------------

export type SectionId =
  | 'name'
  | 'adresse'
  | 'geschichte'
  | 'fotos'
  | 'portraet'
  | 'logo'
  | 'gewerk'
  | 'highlights'
  | 'barrierefreiheit'
  | 'team'
  | 'oeffnungszeiten'
  | 'sonderzeiten'
  | 'versand'
  | 'auszahlungen'
  | 'kontakt'
  | 'sichtbarkeit'

export interface SectionInfo {
  id: SectionId
  title: string
  /** Needed for publishing */
  required: boolean
  group: 'laden' | 'bilder' | 'angebot' | 'zeiten' | 'verkauf' | 'kontakt'
}

export const SECTIONS: SectionInfo[] = [
  { id: 'name', title: 'Ladenname', required: true, group: 'laden' },
  { id: 'adresse', title: 'Ort', required: true, group: 'laden' },
  { id: 'geschichte', title: 'Geschichte', required: true, group: 'laden' },
  { id: 'fotos', title: 'Fotos', required: true, group: 'bilder' },
  { id: 'portraet', title: 'Porträt', required: false, group: 'bilder' },
  { id: 'logo', title: 'Logo', required: false, group: 'bilder' },
  { id: 'team', title: 'Team', required: false, group: 'bilder' },
  { id: 'gewerk', title: 'Gewerk', required: true, group: 'angebot' },
  { id: 'highlights', title: 'Highlights', required: false, group: 'angebot' },
  { id: 'barrierefreiheit', title: 'Angaben zur Barrierefreiheit', required: false, group: 'angebot' },
  { id: 'oeffnungszeiten', title: 'Öffnungszeiten', required: false, group: 'zeiten' },
  { id: 'sonderzeiten', title: 'Sonderzeiten', required: false, group: 'zeiten' },
  { id: 'versand', title: 'Versand und Abholung', required: true, group: 'verkauf' },
  { id: 'auszahlungen', title: 'Auszahlungen', required: true, group: 'verkauf' },
  { id: 'kontakt', title: 'Kontakt für Kund:innen', required: false, group: 'kontakt' },
  { id: 'sichtbarkeit', title: 'Sichtbarkeit', required: false, group: 'kontakt' },
]

export const SECTION_GROUPS: { id: SectionInfo['group']; title: string }[] = [
  { id: 'laden', title: 'Dein Laden' },
  { id: 'bilder', title: 'Bilder' },
  { id: 'angebot', title: 'Was du machst' },
  { id: 'zeiten', title: 'Zeiten' },
  { id: 'verkauf', title: 'Verkauf' },
  { id: 'kontakt', title: 'Kontakt und Sichtbarkeit' },
]

export const sectionInfo = (id: SectionId) => SECTIONS.find((s) => s.id === id)!
export const isSectionId = (value: unknown): value is SectionId => SECTIONS.some((s) => s.id === value)

export const gallery = (shop: Pick<Shop, 'images'>) =>
  shop.images.filter((i) => i.kind === 'galerie').sort((a, b) => a.position - b.position)
export const portrait = (shop: Pick<Shop, 'images'>) => shop.images.find((i) => i.kind === 'portraet') ?? null
export const logo = (shop: Pick<Shop, 'images'>) => shop.images.find((i) => i.kind === 'logo') ?? null
/** The title photo is always the first photo of the gallery (decision 2026-12-22). */
export const cover = (shop: Pick<Shop, 'images'>) => gallery(shop)[0] ?? null

// --- Publishing ------------------------------------------------------------------------

/** Where a missing point is fixed: a section of "Shop bearbeiten" or the products (PROJ-10). */
export type MissingTarget = SectionId | 'produkte'

export interface Missing {
  section: MissingTarget
  text: string
}

/** What is still needed before the shop can be published (empty = ready). */
export function missingForPublish(shop: Shop): Missing[] {
  const missing: Missing[] = []
  if (shop.name.trim().length < 2) missing.push({ section: 'name', text: 'Ladenname' })
  if (![shop.street, shop.houseNumber, shop.city].every((v) => v.trim()) || !/^\d{5}$/.test(shop.postalCode)) {
    missing.push({ section: 'adresse', text: 'Vollständige Adresse' })
  }
  const storyLength = shop.story.trim().length
  if (storyLength < STORY_MIN) {
    missing.push({
      section: 'geschichte',
      text: storyLength ? `Geschichte mit mindestens ${STORY_MIN} Zeichen (noch ${STORY_MIN - storyLength})` : 'Geschichte',
    })
  }
  if (gallery(shop).length === 0) missing.push({ section: 'fotos', text: 'Mindestens ein Foto als Titelfoto' })
  if (!shop.mainCraft) missing.push({ section: 'gewerk', text: 'Haupt-Gewerk' })
  if (!hasDeliveryOption(shop.shipping)) missing.push({ section: 'versand', text: 'Versand oder Abholung' })
  if (shop.products && shop.products.online === 0) missing.push({ section: 'produkte', text: 'Mindestens ein Produkt online' })
  if (payoutsMissing(shop.payouts)) missing.push({ section: 'auszahlungen', text: 'Auszahlungen' })
  return missing
}

// --- Summaries for the overview ----------------------------------------------------------

export type SummaryState = 'ok' | 'fehlt' | 'leer'

export interface Summary {
  state: SummaryState
  text: string
}

const SHORT_DAY: Record<Weekday, string> = { mo: 'Mo', di: 'Di', mi: 'Mi', do: 'Do', fr: 'Fr', sa: 'Sa', so: 'So' }

/** "10:00" → "10", "10:30" → "10:30" */
const shortTime = (t: string) => (t.endsWith(':00') ? String(Number(t.slice(0, 2))) : `${Number(t.slice(0, 2))}:${t.slice(3)}`)
export const formatRanges = (ranges: TimeRange[]) => ranges.map((r) => `${shortTime(r.from)}–${shortTime(r.to)}`).join(', ') + ' Uhr'

/** "Mo–Fr 10–18 Uhr · Sa 10–14 Uhr" (days with the same hours are joined). */
export function formatOpeningHours(hours: OpeningHours | null): string {
  if (!hours) return ''
  const parts: string[] = []
  let i = 0
  while (i < WEEKDAYS.length) {
    const day = hours[WEEKDAYS[i]]
    if (!day.open) {
      i++
      continue
    }
    const key = JSON.stringify(day.ranges)
    let j = i
    while (j + 1 < WEEKDAYS.length && hours[WEEKDAYS[j + 1]].open && JSON.stringify(hours[WEEKDAYS[j + 1]].ranges) === key) j++
    const days = i === j ? SHORT_DAY[WEEKDAYS[i]] : `${SHORT_DAY[WEEKDAYS[i]]}–${SHORT_DAY[WEEKDAYS[j]]}`
    parts.push(`${days} ${formatRanges(day.ranges)}`)
    i = j + 1
  }
  return parts.join(' · ')
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export function sectionSummary(shop: Shop, section: SectionId, today: string): Summary {
  const fehlt = (text = 'Fehlt noch'): Summary => ({ state: 'fehlt', text })
  const leer: Summary = { state: 'leer', text: 'Noch nicht ausgefüllt' }
  const ok = (text: string): Summary => ({ state: 'ok', text })
  const missing = missingForPublish(shop)
  const isMissing = missing.some((m) => m.section === section)

  switch (section) {
    case 'name':
      return isMissing ? fehlt() : ok(shop.name)
    case 'adresse':
      return isMissing ? fehlt() : ok(`${shop.street} ${shop.houseNumber}, ${shop.postalCode} ${shop.city}`)
    case 'geschichte': {
      if (!shop.story.trim()) return fehlt()
      if (isMissing) return fehlt(`Fehlt noch: mindestens ${STORY_MIN} Zeichen`)
      return ok(shop.story.trim().replace(/\s+/g, ' '))
    }
    case 'fotos': {
      const n = gallery(shop).length
      return n ? ok(plural(n, 'Foto', 'Fotos')) : fehlt()
    }
    case 'portraet':
      return portrait(shop) ? ok('Porträt hinzugefügt') : leer
    case 'logo':
      return logo(shop) ? ok('Logo hinzugefügt') : leer
    case 'gewerk': {
      if (!shop.mainCraft) return fehlt()
      const names = [shop.mainCraft, ...shop.extraCrafts].map((s) => (s === OTHER_CRAFT && shop.otherCraft ? shop.otherCraft : craftName(s)))
      return ok(names.join(', '))
    }
    case 'highlights':
      return shop.highlights.length ? ok(shop.highlights.map(highlightName).join(', ')) : leer
    case 'oeffnungszeiten': {
      const text = formatOpeningHours(shop.openingHours)
      return text ? ok(text) : shop.openingHoursNote.trim() ? ok(shop.openingHoursNote.trim()) : leer
    }
    case 'sonderzeiten': {
      const n = upcomingSpecialDays(shop.specialDays, today).length
      return n ? ok(plural(n, 'kommender Eintrag', 'kommende Einträge')) : leer
    }
    case 'versand':
      return isMissing ? fehlt() : ok(deliverySummary(shop.shipping) ?? '')
    case 'auszahlungen': {
      const status = payoutStatus(shop.payouts)
      const label = PAYOUT_STATUS_LABELS[status]
      return status === 'eingerichtet' || status === 'in_pruefung' ? ok(label) : fehlt(label)
    }
    case 'kontakt': {
      const shown = [shop.showPhone && shop.publicPhone && 'Telefon', shop.showEmail && shop.publicEmail && 'E-Mail'].filter(Boolean)
      if (shown.length) return ok(`${shown.join(' und ')} sichtbar`)
      if (shop.publicPhone || shop.publicEmail) return ok('Eingetragen, aber nicht sichtbar')
      return leer
    }
    case 'barrierefreiheit':
    case 'team':
      // Kept per browser tab until /backend; the card reads it there (editor-shell)
      return leer
    case 'sichtbarkeit':
      return shop.visibility === 'veroeffentlicht' ? ok('Veröffentlicht') : { state: 'leer', text: 'Nicht veröffentlicht' }
  }
}

// --- Typed times (app) ---

/**
 * Typed time → "hh:mm": "9" → "09:00", "18" → "18:00", "930" → "09:30", "1830" or "18:30" → "18:30".
 * Anything else stays as typed, so the check shows "Bitte gib vollständige Uhrzeiten an."
 */
export function normalizeTime(text: string): string {
  const trimmed = text.trim()
  const parts = trimmed.split(':')
  if (parts.length === 2 && /^\d{1,2}$/.test(parts[0]) && /^\d{2}$/.test(parts[1])) return `${parts[0].padStart(2, '0')}:${parts[1]}`
  const digits = trimmed.replace(/\D/g, '')
  if (digits !== trimmed) return trimmed
  if (digits.length === 1 || digits.length === 2) return `${digits.padStart(2, '0')}:00`
  if (digits.length === 3) return `0${digits[0]}:${digits.slice(1)}`
  if (digits.length === 4) return `${digits.slice(0, 2)}:${digits.slice(2)}`
  return trimmed
}

// --- Special days ---------------------------------------------------------------------

const DATE = /^\d{4}-\d{2}-\d{2}$/
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

/** Today in the Berlin calendar as YYYY-MM-DD. */
export function berlinToday(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

/** Entries that are not over yet (running holidays included), sorted by date. */
export function upcomingSpecialDays(list: SpecialDay[], today: string): SpecialDay[] {
  return list.filter((s) => s.to >= today).sort((a, b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to))
}

export function formatDate(date: string, withWeekday = true): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Intl.DateTimeFormat('de-DE', {
    weekday: withWeekday ? 'short' : undefined,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, d)))
}

export function describeSpecialDay(s: SpecialDay): string {
  if (s.kind === 'urlaub') return s.from === s.to ? formatDate(s.from) : `${formatDate(s.from)} bis ${formatDate(s.to)}`
  return formatDate(s.from)
}

export type SpecialDraft = Omit<SpecialDay, 'id'> & { id?: string }

/**
 * Problem with a new or changed entry, or null if it can be saved.
 * `existing` are all entries of the shop (the edited one is skipped by id).
 */
export function specialDayProblem(entry: SpecialDraft, existing: SpecialDay[], today: string): string | null {
  if (!DATE.test(entry.from) || !DATE.test(entry.to)) return 'Bitte wähle ein Datum.'
  const isEdit = Boolean(entry.id)
  const before = isEdit ? existing.find((s) => s.id === entry.id) : undefined
  // A running holiday may keep its start in the past (e.g. to end it early).
  const startUnchanged = before && before.from === entry.from
  if (entry.from < today && !startUnchanged) {
    return entry.kind === 'urlaub' ? 'Der Urlaub kann nicht in der Vergangenheit beginnen.' : 'Bitte wähle ein Datum ab heute.'
  }
  if (entry.to < entry.from) return 'Das Bis-Datum darf nicht vor dem Von-Datum liegen.'
  if (entry.to < today) return 'Das Bis-Datum darf nicht in der Vergangenheit liegen.'
  if (entry.kind === 'tag' && entry.to !== entry.from) return 'Ein Einzeltag hat nur ein Datum.'
  if (entry.note.trim().length > SPECIAL_NOTE_MAX) return `Der Hinweis darf höchstens ${SPECIAL_NOTE_MAX} Zeichen lang sein.`
  if (entry.kind === 'tag' && !entry.closed) {
    const { ranges } = entry
    if (ranges.length === 0) return 'Bitte gib eine Uhrzeit an oder wähle „Geschlossen“.'
    if (ranges.length > 2) return 'Höchstens zwei Zeitspannen pro Tag.'
    if (ranges.some((r) => !TIME.test(r.from) || !TIME.test(r.to))) return 'Bitte gib vollständige Uhrzeiten an.'
    if (ranges.some((r) => r.from >= r.to)) return 'Das Ende muss nach dem Beginn liegen.'
    if (ranges.length === 2 && ranges[1].from < ranges[0].to) return 'Die zweite Zeitspanne muss nach der ersten beginnen.'
  }
  const others = upcomingSpecialDays(existing, today).filter((s) => s.id !== entry.id)
  const clash = others.find((s) => s.from <= entry.to && entry.from <= s.to)
  if (clash) {
    const what = clash.kind === 'urlaub' ? `dem Urlaub ${describeSpecialDay(clash)}` : `dem Eintrag für ${describeSpecialDay(clash)}`
    return `Dieses Datum überschneidet sich mit ${what}.`
  }
  if (!isEdit && others.length >= SPECIAL_MAX) {
    return `Du kannst höchstens ${SPECIAL_MAX} kommende Sonderzeiten eintragen. Lösche bitte zuerst einen Eintrag, den du nicht mehr brauchst.`
  }
  return null
}

// --- Fixed address (slug) ----------------------------------------------------------------

/** "Töpferei Holm & Söhne" → "toepferei-holm-soehne". The database gives the final one. */
export function slugify(text: string): string {
  return text
    .toLocaleLowerCase('de')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '')
}

/** First free address: name, then name + city, then with a running number. */
export function uniqueSlug(name: string, city: string, taken: (slug: string) => boolean): string {
  const base = slugify(name) || 'laden'
  if (!taken(base)) return base
  const withCity = slugify(`${name} ${city}`) || base
  if (!taken(withCity)) return withCity
  for (let n = 2; ; n++) if (!taken(`${withCity}-${n}`)) return `${withCity}-${n}`
}

export const SHOP_PATH = 'lokaly.de/laden/'

// --- Results of saving ---------------------------------------------------------------------

export type EditorErrorCode = 'invalid' | 'conflict' | 'gesperrt' | 'regel' | 'failed'

export type EditorResult =
  | { ok: true; shop: Shop; message?: string }
  | {
      ok: false
      code: EditorErrorCode
      message: string
      /** Messages per field (invalid input) */
      fields?: Record<string, string>
      /** Current state, e.g. after "changed on another device" */
      shop?: Shop
    }

export const LOCKED_MESSAGE = 'Dein Zugang ist gesperrt. Bei Fragen schreib uns.'
export const CONFLICT_MESSAGE = 'Dieser Bereich wurde inzwischen geändert, zum Beispiel auf einem anderen Gerät.'
export const FAILED_MESSAGE = 'Das hat nicht geklappt. Bitte versuch es noch einmal.'
export const NEEDS_PHOTO_MESSAGE = 'Ein veröffentlichter Laden braucht mindestens ein Foto.'
