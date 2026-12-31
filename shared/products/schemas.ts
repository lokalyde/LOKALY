import { z } from 'zod'
import { guessType } from '../seller-application/schemas'
import {
  ALCOHOL_MAX,
  ALCOHOL_MIN,
  ALLERGENS,
  CATEGORIES,
  DESCRIPTION_MAX,
  DESCRIPTION_MIN,
  INGREDIENTS_MAX,
  INGREDIENTS_MIN,
  MATERIAL_MAX,
  TAG_MAX,
  TAGS_MAX,
  NAME_MAX,
  NAME_MIN,
  PRICE_MAX_CENTS,
  PRICE_MIN_CENTS,
  SIDE_MAX_CM,
  STOCK_MAX,
  STOCK_MIN,
  UNITS,
  WEIGHT_MAX_G,
  type StepSlug,
} from './product'

/**
 * PROJ-10: Rules for saving one page of "Produkt einstellen" or one area of the product
 * editor (web, app, tests). Prices in cents, sizes as whole numbers. The database checks again.
 */

const text = (min: number, max: number, what: string) =>
  z
    .string()
    .trim()
    .min(min, min > 1 ? `Bitte schreib mindestens ${min} Zeichen.` : `Bitte gib ${what} ein.`)
    .max(max, `Bitte fasse dich kürzer: höchstens ${max} Zeichen.`)

export const nameSchema = z.object({
  name: text(NAME_MIN, NAME_MAX, 'einen Namen'),
  description: z
    .string()
    .trim()
    .min(DESCRIPTION_MIN, `Bitte beschreib dein Produkt mit mindestens ${DESCRIPTION_MIN} Zeichen.`)
    .max(DESCRIPTION_MAX, `Bitte fasse dich kürzer: höchstens ${DESCRIPTION_MAX} Zeichen.`),
})

export const categorySchema = z.object({
  category: z.string().refine((v) => CATEGORIES.some((c) => c.slug === v), 'Bitte wähle eine Kategorie.'),
})

export const alcoholSchema = z.object({
  alcohol: z.boolean({ error: 'Bitte wähle Ja oder Nein.' }),
})

export const quantitySchema = z
  .object({
    amount: z.number({ error: 'Bitte gib die Füllmenge als Zahl an, z. B. 250 oder 0,5.' }),
    unit: z.enum(UNITS, { error: 'Bitte wähle eine Einheit.' }),
  })
  .superRefine((q, ctx) => {
    const whole = q.unit === 'g' || q.unit === 'ml'
    const ok = whole ? Number.isInteger(q.amount) && q.amount >= 1 && q.amount <= 100_000 : q.amount >= 0.01 && q.amount <= 1000
    if (!ok) {
      ctx.addIssue({
        code: 'custom',
        path: ['amount'],
        message: whole ? `Bitte gib eine ganze Zahl von 1 bis 100.000 ${q.unit} an.` : `Bitte gib eine Menge von 0,01 bis 1.000 ${q.unit} an.`,
      })
    }
  })

const allergenSlugs = ALLERGENS.map((a) => a.slug) as [string, ...string[]]

export const foodSchema = z
  .object({
    quantity: quantitySchema,
    ingredients: text(INGREDIENTS_MIN, INGREDIENTS_MAX, 'die Zutaten'),
    allergens: z.array(z.enum(allergenSlugs)).max(ALLERGENS.length),
    noAllergens: z.boolean(),
    /** Only when the product contains alcohol */
    alcoholVolume: z.number().nullable(),
    /** Whether the product contains alcohol (from the page before) – decides about alcoholVolume */
    alcohol: z.boolean().nullable(),
  })
  .superRefine((v, ctx) => {
    if (v.noAllergens && v.allergens.length) {
      ctx.addIssue({ code: 'custom', path: ['allergens'], message: 'Entweder Allergene ankreuzen oder „keine“ wählen.' })
    }
    if (!v.noAllergens && v.allergens.length === 0) {
      ctx.addIssue({ code: 'custom', path: ['allergens'], message: 'Bitte kreuze die enthaltenen Allergene an oder wähle „keine“.' })
    }
    if (v.alcohol === true) {
      const volume = v.alcoholVolume
      if (volume === null || !(volume >= ALCOHOL_MIN && volume <= ALCOHOL_MAX)) {
        ctx.addIssue({ code: 'custom', path: ['alcoholVolume'], message: `Bitte gib den Alkoholgehalt von ${ALCOHOL_MIN.toLocaleString('de-DE')} bis ${ALCOHOL_MAX} % vol an.` })
      }
    }
  })

export const cosmeticQuantitySchema = z.object({ quantity: quantitySchema.nullable() })

export const materialSchema = z.object({
  material: z.string().trim().max(MATERIAL_MAX, `Bitte fasse dich kürzer: höchstens ${MATERIAL_MAX} Zeichen.`),
})

export const tagsSchema = z.object({
  tags: z
    .array(z.string().trim().min(1, 'Bitte gib einen Tag ein.').max(TAG_MAX, `Ein Tag hat höchstens ${TAG_MAX} Zeichen.`).regex(/^[^#,<>\p{Cc}]+$/u, 'Bitte ohne #, Komma und spitze Klammern.'))
    .max(TAGS_MAX, `Maximal ${TAGS_MAX} Tags pro Produkt.`)
    .refine((tags) => new Set(tags.map((t) => t.toLocaleLowerCase('de-DE'))).size === tags.length, 'Diesen Tag gibt es schon.'),
})

const euroText = (cents: number) => (cents / 100).toLocaleString('de-DE', { minimumFractionDigits: 2 })

export const priceSchema = z.object({
  priceCents: z
    .number({ error: 'Bitte gib einen Preis ein, z. B. 24,90.' })
    .refine((v) => Number.isInteger(v), 'Bitte gib einen Preis ein, z. B. 24,90.')
    .refine((v) => v >= PRICE_MIN_CENTS, `Der Preis muss mindestens ${euroText(PRICE_MIN_CENTS)} € sein.`)
    .refine((v) => v <= PRICE_MAX_CENTS, `Der Preis darf höchstens ${euroText(PRICE_MAX_CENTS)} € sein.`),
  stock: z
    .number({ error: 'Bitte gib den Bestand als ganze Zahl an.' })
    .int('Bitte gib den Bestand als ganze Zahl an.')
    .min(STOCK_MIN, 'Der Bestand kann nicht negativ sein.')
    .max(STOCK_MAX, `Der Bestand darf höchstens ${STOCK_MAX.toLocaleString('de-DE')} sein.`),
})

const whole = (max: number, what: string) =>
  z
    .number({ error: `Bitte gib ${what} als ganze Zahl an.` })
    .int(`Bitte gib ${what} als ganze Zahl an.`)
    .min(1, `Bitte gib ${what} an.`)
    .max(max, `${what[0].toUpperCase()}${what.slice(1)} ist zu groß.`)

export const shippingSchema = z.object({
  weightG: whole(WEIGHT_MAX_G, 'das Gewicht'),
  sizeCm: z.tuple([whole(SIDE_MAX_CM, 'die Länge'), whole(SIDE_MAX_CM, 'die Breite'), whole(SIDE_MAX_CM, 'die Höhe')]),
})

/** The pages and editor areas that save values (photos save on their own). */
export const stepSchemas = {
  name: nameSchema,
  kategorie: categorySchema,
  alkohol: alcoholSchema,
  lebensmittel: foodSchema,
  fuellmenge: cosmeticQuantitySchema,
  material: materialSchema,
  tags: tagsSchema,
  preis: priceSchema,
  versand: shippingSchema,
} satisfies Partial<Record<StepSlug, z.ZodType>>

export type SavingStep = keyof typeof stepSchemas
export type StepValues<S extends SavingStep> = z.infer<(typeof stepSchemas)[S]>

export const isSavingStep = (slug: string): slug is SavingStep => slug in stepSchemas

/** First problem per field ("name", "sizeCm.0" …), for showing below the inputs. */
export function stepProblems(step: SavingStep, values: unknown): Record<string, string> {
  const result = stepSchemas[step].safeParse(values)
  if (result.success) return {}
  const problems: Record<string, string> = {}
  for (const issue of result.error.issues) {
    const key = issue.path.join('.') || '_'
    problems[key] ??= issue.message
  }
  return problems
}

// --- Photos -------------------------------------------------------------------------------------

export const PRODUCT_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
export const PRODUCT_PHOTO_MAX_BYTES = 15 * 1024 * 1024

export function productPhotoProblem(file: { type: string; size: number; name: string }): string | null {
  const type = file.type || guessType(file.name)
  if (!PRODUCT_PHOTO_TYPES.includes(type)) return 'Bitte wähle ein Foto als JPG, PNG, WebP oder HEIC.'
  if (file.size > PRODUCT_PHOTO_MAX_BYTES) return 'Das Foto ist größer als 15 MB. Bitte wähle ein kleineres.'
  return null
}
