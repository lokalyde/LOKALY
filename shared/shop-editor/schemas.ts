import { z } from 'zod'
import { DIRECTIONS_MAX, NEIGHBOURHOOD_MAX, pinInside, SIGHT_SLUGS, SURROUNDING_SLUGS } from './location'
import {
  addressSchema,
  fileProblem,
  guessType,
  businessNameSchema,
  craftsSchema,
  highlightsSchema,
  openingHoursSchema,
  phoneSchema,
  STORY_MIN,
  type OpeningHours,
} from '../seller-application/schemas'
import {
  EXTRA_ITEM_MAX_CENTS,
  FREE_FROM_MAX_CENTS,
  FREE_FROM_MIN_CENTS,
  PICKUP_HOLD_MAX,
  PICKUP_HOLD_MIN,
  PICKUP_NOTE_MAX,
  PICKUP_READY_MAX,
  READY_MAX,
  READY_MIN,
} from './shipping'
import { LOGO_MAX_BYTES, LOGO_TYPES, SHOP_STORY_MAX, type ImageKind } from './shop'

/**
 * PROJ-7: Rules for saving one section of the shop editor (web, app, tests).
 * Same lists and formats as the application (PROJ-5). The database checks again.
 */

export const shopStorySchema = z
  .string()
  .trim()
  .min(STORY_MIN, `Bitte schreib mindestens ${STORY_MIN} Zeichen, damit Kund:innen dich kennenlernen.`)
  .max(SHOP_STORY_MAX, `Bitte fasse dich kürzer: höchstens ${SHOP_STORY_MAX} Zeichen.`)

/** Empty is allowed; otherwise the value must pass `schema` (its message is shown). */
function optional<T extends z.ZodType<string, string>>(schema: T) {
  return z
    .string()
    .trim()
    .transform((value, ctx) => {
      if (!value) return ''
      const result = schema.safeParse(value)
      if (result.success) return result.data
      ctx.addIssue({ code: 'custom', message: result.error.issues[0]?.message ?? 'Bitte prüfe deine Eingabe.' })
      return z.NEVER
    })
}

const optionalPhone = optional(phoneSchema)
const optionalEmail = optional(
  z
    .string()
    .max(254, 'Die E-Mail-Adresse ist zu lang.')
    .pipe(z.email('Bitte gib eine gültige E-Mail-Adresse ein, z. B. laden@beispiel.de.'))
    .transform((v) => v.toLowerCase()),
)

export const contactSchema = z
  .object({
    publicPhone: optionalPhone,
    showPhone: z.boolean(),
    publicEmail: optionalEmail,
    showEmail: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.showPhone && !v.publicPhone) {
      ctx.addIssue({ code: 'custom', path: ['publicPhone'], message: 'Bitte gib eine Telefonnummer ein oder schalte die Anzeige aus.' })
    }
    if (v.showEmail && !v.publicEmail) {
      ctx.addIssue({ code: 'custom', path: ['publicEmail'], message: 'Bitte gib eine E-Mail-Adresse ein oder schalte die Anzeige aus.' })
    }
  })

const wholeDays = (min: number, max: number, message: string) =>
  z.number({ message }).int({ message }).min(min, { message }).max(max, { message })

/**
 * PROJ-8: Shipping and pickup. Amounts in cents. Choices of an option that is switched off
 * are kept (switching it on again restores them), but must still be valid if given.
 */
export const shippingSchema = z
  .object({
    shipEnabled: z.boolean(),
    warensendung: z.boolean(),
    readyFrom: wholeDays(READY_MIN, READY_MAX, `Bitte wähle ${READY_MIN} bis ${READY_MAX} Werktage.`).nullable(),
    readyTo: wholeDays(READY_MIN, READY_MAX, `Bitte wähle ${READY_MIN} bis ${READY_MAX} Werktage.`).nullable(),
    extraItemCents: wholeDays(0, EXTRA_ITEM_MAX_CENTS, 'Bitte gib einen Betrag von 0 bis 5 € ein.'),
    freeFromCents: wholeDays(FREE_FROM_MIN_CENTS, FREE_FROM_MAX_CENTS, 'Bitte gib einen Betrag von 10 bis 500 € ein.').nullable(),
    pickupEnabled: z.boolean(),
    pickupReadyDays: wholeDays(0, PICKUP_READY_MAX, 'Bitte wähle, wann Bestellungen meist abholbereit sind.').nullable(),
    pickupHoldDays: wholeDays(PICKUP_HOLD_MIN, PICKUP_HOLD_MAX, `Bitte wähle ${PICKUP_HOLD_MIN} bis ${PICKUP_HOLD_MAX} Tage.`),
    pickupNote: z.string().trim().max(PICKUP_NOTE_MAX, `Höchstens ${PICKUP_NOTE_MAX} Zeichen.`),
  })
  .superRefine((v, ctx) => {
    if (v.shipEnabled) {
      if (v.readyFrom === null) ctx.addIssue({ code: 'custom', path: ['readyFrom'], message: 'Bitte wähle, ab wann versandfertig.' })
      if (v.readyTo === null) ctx.addIssue({ code: 'custom', path: ['readyTo'], message: 'Bitte wähle, bis wann versandfertig.' })
    }
    if (v.readyFrom !== null && v.readyTo !== null && v.readyTo < v.readyFrom) {
      ctx.addIssue({ code: 'custom', path: ['readyTo'], message: '„Bis“ darf nicht kleiner sein als „von“.' })
    }
    if (v.pickupEnabled && v.pickupReadyDays === null) {
      ctx.addIssue({ code: 'custom', path: ['pickupReadyDays'], message: 'Bitte wähle, wann Bestellungen meist abholbereit sind.' })
    }
  })

/** A list of known slugs, each once, sorted (as the database keeps it). */
function slugList(known: string[]) {
  return z
    .array(z.string().refine((s) => known.includes(s), 'Unbekannter Eintrag.'))
    .transform((list) => [...new Set(list)].sort())
}

/** Values each section sends when saving. */
export const sectionSchemas = {
  name: z.object({ name: businessNameSchema }),
  adresse: addressSchema,
  geschichte: z.object({ story: shopStorySchema }),
  gewerk: craftsSchema,
  highlights: z.object({ highlights: highlightsSchema }),
  oeffnungszeiten: openingHoursSchema.transform((v) => ({
    openingHours: (Object.values(v.hours as OpeningHours).some((d) => d.open) ? v.hours : null) as OpeningHours | null,
    openingHoursNote: v.note,
  })),
  kontakt: contactSchema,
  versand: shippingSchema,
  // PROJ-7 "Ort" (2026-12-25)
  standort: z
    .object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
      anchorLatitude: z.number().min(-90).max(90),
      anchorLongitude: z.number().min(-180).max(180),
    })
    .refine(
      (v) => pinInside({ latitude: v.latitude, longitude: v.longitude }, { latitude: v.anchorLatitude, longitude: v.anchorLongitude }),
      { message: 'Die Stecknadel muss innerhalb des Kreises bleiben.', path: ['latitude'] },
    ),
  umgebung: z.object({ surroundings: slugList(SURROUNDING_SLUGS) }),
  ausflugsziele: z.object({ sights: slugList(SIGHT_SLUGS) }),
  nachbarschaft: z.object({ neighbourhood: z.string().trim().max(NEIGHBOURHOOD_MAX, `Höchstens ${NEIGHBOURHOOD_MAX} Zeichen.`) }),
  anfahrt: z.object({ directions: z.string().trim().max(DIRECTIONS_MAX, `Höchstens ${DIRECTIONS_MAX} Zeichen.`) }),
} as const

export type FormSection = keyof typeof sectionSchemas
export const FORM_SECTIONS = Object.keys(sectionSchemas) as FormSection[]
export const isFormSection = (value: unknown): value is FormSection => FORM_SECTIONS.includes(value as FormSection)

/** Messages per field (first one each), for showing next to the fields. */
export function fieldProblems(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path.map(String).join('.') || 'form'
    out[key] ??= issue.message
  }
  return out
}

/** Problem with a picture before it is prepared and uploaded (photos as in PROJ-5), or null. */
export function shopImageProblem(kind: ImageKind, file: { type: string; size: number; name: string }): string | null {
  if (kind !== 'logo') return fileProblem('foto', file)
  const type = file.type || guessType(file.name)
  if (!LOGO_TYPES.includes(type)) return 'Bitte lade dein Logo als JPG, PNG oder WebP hoch.'
  if (file.size > LOGO_MAX_BYTES) return 'Das Logo ist größer als 5 MB. Bitte wähle ein kleineres.'
  return null
}
