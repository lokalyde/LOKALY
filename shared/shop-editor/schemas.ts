import { z } from 'zod'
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
