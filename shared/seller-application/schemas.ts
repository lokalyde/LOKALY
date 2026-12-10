import { isValidPhoneNumber, parsePhoneNumberWithError } from 'libphonenumber-js'
import { z } from 'zod'
import { CRAFTS, OTHER_CRAFT, ALL_HIGHLIGHTS } from './lists'

/**
 * PROJ-5: Rules of the seller application, shared by web, app and tests.
 * The database checks the essential ones again (backend).
 * Messages are shown to people directly: German, friendly, inclusive.
 */

export const NAME_MIN = 2
export const NAME_MAX = 80
export const STORY_MIN = 150
export const STORY_MAX = 2000
export const OTHER_CRAFT_MAX = 80
export const HOURS_NOTE_MAX = 200
export const EXTRA_CRAFTS_MAX = 2
export const FILES_MIN = 1
export const FILES_MAX = 3
export const FILE_MAX_BYTES = 10 * 1024 * 1024

export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
export const DOCUMENT_TYPES = ['application/pdf', 'image/jpeg', 'image/png']

// --- Single fields -----------------------------------------------------------------

const required = (label: string) => z.string().trim().min(1, `Bitte gib ${label} ein.`)

export const businessNameSchema = required('den Namen deines Ladens')
  .min(NAME_MIN, `Der Name braucht mindestens ${NAME_MIN} Zeichen.`)
  .max(NAME_MAX, `Der Name darf höchstens ${NAME_MAX} Zeichen lang sein.`)

export const ownerSchema = z.object({
  ownerFirstName: required('deinen Vornamen').max(50, 'Der Vorname darf höchstens 50 Zeichen lang sein.'),
  ownerLastName: required('deinen Nachnamen').max(50, 'Der Nachname darf höchstens 50 Zeichen lang sein.'),
})

export const addressSchema = z.object({
  street: required('die Straße').max(100, 'Die Straße darf höchstens 100 Zeichen lang sein.'),
  houseNumber: required('die Hausnummer')
    .max(10, 'Die Hausnummer darf höchstens 10 Zeichen lang sein.')
    .regex(/^\d+\s?[a-zA-Z]?(\s?[-/]\s?\d+\s?[a-zA-Z]?)?$/, 'Bitte gib eine gültige Hausnummer ein, z. B. 12 oder 12a.'),
  postalCode: z.string().trim().regex(/^\d{5}$/, 'Bitte gib eine 5-stellige Postleitzahl ein.'),
  city: required('den Ort').max(60, 'Der Ort darf höchstens 60 Zeichen lang sein.'),
})

/** German landline or mobile number; stored as +49… */
export const phoneSchema = z
  .string()
  .trim()
  .min(1, 'Bitte gib eine Telefonnummer ein.')
  .refine((v) => isValidPhoneNumber(v, 'DE') && parsePhoneNumberWithError(v, 'DE').country === 'DE', {
    message: 'Bitte gib eine gültige deutsche Telefonnummer ein, z. B. 0451 123456.',
  })
  .transform((v) => parsePhoneNumberWithError(v, 'DE').number as string)

export const highlightsSchema = z
  .array(z.string())
  .refine((list) => list.every((s) => ALL_HIGHLIGHTS.some((h) => h.slug === s)), 'Bitte wähle nur Highlights aus der Liste.')
  .transform((list) => Array.from(new Set(list)))

// --- Opening hours ------------------------------------------------------------------

export const WEEKDAYS = ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'] as const
export type Weekday = (typeof WEEKDAYS)[number]
export const WEEKDAY_NAMES: Record<Weekday, string> = {
  mo: 'Montag',
  di: 'Dienstag',
  mi: 'Mittwoch',
  do: 'Donnerstag',
  fr: 'Freitag',
  sa: 'Samstag',
  so: 'Sonntag',
}
export const WORKDAYS: Weekday[] = ['mo', 'di', 'mi', 'do', 'fr', 'sa']

export interface TimeRange {
  from: string
  to: string
}
export interface OpeningDay {
  open: boolean
  ranges: TimeRange[]
}
export type OpeningHours = Record<Weekday, OpeningDay>

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

export function emptyOpeningHours(): OpeningHours {
  return Object.fromEntries(WEEKDAYS.map((d) => [d, { open: false, ranges: [] }])) as unknown as OpeningHours
}

/** Problems per weekday (empty object = all fine). */
export function openingHoursProblems(hours: OpeningHours): Partial<Record<Weekday, string>> {
  const problems: Partial<Record<Weekday, string>> = {}
  for (const day of WEEKDAYS) {
    const { open, ranges } = hours[day]
    if (!open) continue
    if (ranges.length === 0) problems[day] = 'Bitte gib eine Uhrzeit an oder markiere den Tag als geschlossen.'
    else if (ranges.length > 2) problems[day] = 'Höchstens zwei Zeitspannen pro Tag.'
    else if (ranges.some((r) => !TIME.test(r.from) || !TIME.test(r.to))) problems[day] = 'Bitte gib vollständige Uhrzeiten an.'
    else if (ranges.some((r) => r.from >= r.to)) problems[day] = 'Das Ende muss nach dem Beginn liegen.'
    else if (ranges.length === 2 && ranges[1].from < ranges[0].to) problems[day] = 'Die zweite Zeitspanne muss nach der ersten beginnen.'
  }
  return problems
}

export const openingHoursSchema = z
  .object({
    hours: z.custom<OpeningHours>(),
    note: z.string().trim().max(HOURS_NOTE_MAX, `Der Hinweis darf höchstens ${HOURS_NOTE_MAX} Zeichen lang sein.`),
  })
  .superRefine((value, ctx) => {
    for (const [day, message] of Object.entries(openingHoursProblems(value.hours))) {
      ctx.addIssue({ code: 'custom', path: ['hours', day], message })
    }
  })

// --- Crafts, story, links -----------------------------------------------------------

const craftSlug = z.string().refine((s) => CRAFTS.some((c) => c.slug === s), 'Bitte wähle ein Gewerk aus der Liste.')

export const craftsSchema = z
  .object({
    mainCraft: z.string({ error: 'Bitte wähle dein Haupt-Gewerk.' }).min(1, 'Bitte wähle dein Haupt-Gewerk.').pipe(craftSlug),
    extraCrafts: z.array(craftSlug).max(EXTRA_CRAFTS_MAX, `Du kannst höchstens ${EXTRA_CRAFTS_MAX} weitere Gewerke wählen.`),
    otherCraft: z.string().trim().max(OTHER_CRAFT_MAX, `Bitte beschreibe dein Handwerk in höchstens ${OTHER_CRAFT_MAX} Zeichen.`),
  })
  .superRefine((v, ctx) => {
    if (v.extraCrafts.includes(v.mainCraft)) {
      ctx.addIssue({ code: 'custom', path: ['extraCrafts'], message: 'Das Haupt-Gewerk musst du nicht noch einmal wählen.' })
    }
    const usesOther = v.mainCraft === OTHER_CRAFT || v.extraCrafts.includes(OTHER_CRAFT)
    if (usesOther && v.otherCraft.length === 0) {
      ctx.addIssue({ code: 'custom', path: ['otherCraft'], message: 'Bitte beschreibe kurz dein Handwerk.' })
    }
  })

export const storySchema = z
  .string()
  .trim()
  .min(STORY_MIN, `Bitte schreib mindestens ${STORY_MIN} Zeichen, damit wir deine Herstellung verstehen.`)
  .max(STORY_MAX, `Bitte fasse dich kürzer: höchstens ${STORY_MAX} Zeichen.`)

/** Accepts "meinladen.de" or a full address; stored with https://. Empty = none. */
export const websiteSchema = z
  .string()
  .trim()
  .transform((v) => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v))
  .refine((v) => {
    if (!v) return true
    try {
      const url = new URL(v)
      return /^https?:$/.test(url.protocol) && /\.[a-z]{2,}$/i.test(url.hostname)
    } catch {
      return false
    }
  }, 'Bitte gib eine gültige Web-Adresse ein, z. B. meinladen.de.')

/** Accepts "@name", "name" or an instagram.com link; stored as the plain name. Empty = none. */
export const instagramSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/\/.*$/, ''))
  .refine((v) => v === '' || /^[A-Za-z0-9._]{1,30}$/.test(v), 'Bitte gib deinen Instagram-Namen ein, z. B. @meinladen.')

export const linksSchema = z.object({ website: websiteSchema, instagram: instagramSchema })

export const confirmationsSchema = z.object({
  confirmedOwnProduction: z.literal(true, { error: 'Bitte bestätige, dass du deine Produkte selbst herstellst.' }),
  acceptedTerms: z.literal(true, { error: 'Bitte stimme den Bedingungen für Verkäufer:innen zu.' }),
})

// --- Files -------------------------------------------------------------------------

export type FileKind = 'foto' | 'nachweis'

/** Message for a file that cannot be used, or null if it is fine. */
export function fileProblem(kind: FileKind, file: { type: string; size: number; name: string }): string | null {
  const types = kind === 'foto' ? PHOTO_TYPES : DOCUMENT_TYPES
  const type = file.type || guessType(file.name)
  if (!types.includes(type)) {
    return kind === 'foto' ? 'Bitte lade ein Foto als JPG, PNG, WebP oder HEIC hoch.' : 'Bitte lade ein PDF, JPG oder PNG bis 10 MB hoch.'
  }
  if (file.size > FILE_MAX_BYTES) {
    return kind === 'foto' ? 'Das Foto ist größer als 10 MB. Bitte wähle ein kleineres.' : 'Bitte lade ein PDF, JPG oder PNG bis 10 MB hoch.'
  }
  return null
}

/** Some phones send HEIC photos without a type: fall back to the file name. */
export function guessType(name: string): string {
  const ext = name.toLowerCase().split('.').pop() ?? ''
  return (
    { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif', pdf: 'application/pdf' }[ext] ?? ''
  )
}
