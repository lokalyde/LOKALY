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
import { DUPLICATE_OPTION, NEEDS_ACTIVE, OPTION_NAME_MAX, OPTIONS_MAX, SKU_MAX, TOO_MANY_OPTIONS, TOO_MANY_VARIANTS, VALUE_NAME_MAX, VALUES_MAX, VARIANTS_MAX, VARIANTS_MIN } from './variants'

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

const parcel = {
  weightG: whole(WEIGHT_MAX_G, 'das Gewicht'),
  sizeCm: z.tuple([whole(SIDE_MAX_CM, 'die Länge'), whole(SIDE_MAX_CM, 'die Breite'), whole(SIDE_MAX_CM, 'die Höhe')]),
}

const uuid = z.string().uuid()

export const shippingSchema = z.object({
  ...parcel,
  /** PROJ-11: variants with their own parcel (all others use the standard parcel above) */
  variantParcels: z
    .array(z.object({ id: uuid, ...parcel }))
    .max(VARIANTS_MAX)
    .refine((list) => new Set(list.map((v) => v.id)).size === list.length, 'Jede Variante nur einmal.')
    .optional(),
})

// --- PROJ-11: variants -----------------------------------------------------------------------------

const variantName = (max: number, what: string) =>
  z
    .string()
    .trim()
    .min(1, `Bitte gib ${what} ein.`)
    .max(max, `Höchstens ${max} Zeichen.`)
    .regex(/^[^<>#\p{Cc}]+$/u, 'Bitte ohne #, spitze Klammern und Steuerzeichen.')

const lower = (t: string) => t.toLocaleLowerCase('de-DE')

export const hasVariantsSchema = z.object({
  hasVariants: z.boolean({ error: 'Bitte wähle eine Antwort.' }),
})

/** Options with their values; new ones without id. The database makes the variants from them. */
export const optionsSchema = z
  .object({
    options: z
      .array(
        z.object({
          id: uuid.nullable(),
          name: variantName(OPTION_NAME_MAX, 'einen Namen für das Attribut'),
          photos: z.boolean(),
          values: z
            .array(z.object({ id: uuid.nullable(), name: variantName(VALUE_NAME_MAX, 'einen Wert'), imageId: uuid.nullable() }))
            .min(1, 'Jedes Attribut braucht mindestens einen Wert.')
            .max(VALUES_MAX, `Höchstens ${VALUES_MAX} Werte pro Attribut.`),
        }),
      )
      .min(1, 'Lege mindestens ein Attribut an.')
      .max(OPTIONS_MAX, TOO_MANY_OPTIONS),
  })
  .superRefine(({ options }, ctx) => {
    const names = options.map((o) => lower(o.name.trim()))
    names.forEach((n, i) => names.indexOf(n) !== i && ctx.addIssue({ code: 'custom', path: ['options', i, 'name'], message: DUPLICATE_OPTION }))
    options.forEach((o, i) => {
      const values = o.values.map((v) => lower(v.name.trim()))
      values.forEach((v, j) => values.indexOf(v) !== j && ctx.addIssue({ code: 'custom', path: ['options', i, 'values', j, 'name'], message: 'Diesen Wert gibt es schon.' }))
      if (!o.photos && o.values.some((v) => v.imageId)) ctx.addIssue({ code: 'custom', path: ['options', i, 'photos'], message: 'Fotos gehören zu den Werten eines Attributs.' })
    })
    if (options.filter((o) => o.photos).length > 1) ctx.addIssue({ code: 'custom', path: ['options'], message: 'Fotos kannst du den Werten eines Attributs zuordnen.' })
    const count = options.reduce((n, o) => n * o.values.length, 1)
    if (count < VARIANTS_MIN) ctx.addIssue({ code: 'custom', path: ['options'], message: 'Dein Produkt braucht mindestens 2 Varianten. Gib einem Attribut mindestens 2 Werte.' })
    if (count > VARIANTS_MAX) ctx.addIssue({ code: 'custom', path: ['options'], message: TOO_MANY_VARIANTS })
  })

const cents = z.number().int('Bitte gib einen Preis ein, z. B. 24,90.')

/** Price, stock, SKU, active and fill quantity of every variant, plus the surcharges of the values. */
export const variantsTableSchema = z
  .object({
    surcharges: z.array(z.object({ valueId: uuid, cents: cents.min(-PRICE_MAX_CENTS).max(PRICE_MAX_CENTS).nullable() })).max(OPTIONS_MAX * VALUES_MAX),
    variants: z
      .array(
        z.object({
          id: uuid,
          /** null = follows base price + surcharges */
          priceCents: cents.min(PRICE_MIN_CENTS, `Der Preis muss mindestens ${euroText(PRICE_MIN_CENTS)} € sein.`).max(PRICE_MAX_CENTS, `Der Preis darf höchstens ${euroText(PRICE_MAX_CENTS)} € sein.`).nullable(),
          stock: z.number().int('Bitte gib den Bestand als ganze Zahl an.').min(STOCK_MIN, 'Der Bestand kann nicht negativ sein.').max(STOCK_MAX, `Höchstens ${STOCK_MAX.toLocaleString('de-DE')}.`).nullable(),
          sku: z.string().trim().max(SKU_MAX, `Höchstens ${SKU_MAX} Zeichen.`).regex(/^[A-Za-z0-9ÄÖÜäöüß._\/-]*$/, 'Nur Buchstaben, Ziffern, Punkt, Strich und Schrägstrich.'),
          active: z.boolean(),
          quantityAmount: z.number().positive('Bitte gib die Füllmenge an.').max(100_000).nullable(),
        }),
      )
      .min(VARIANTS_MIN)
      .max(VARIANTS_MAX),
  })
  .superRefine(({ variants }, ctx) => {
    if (!variants.some((v) => v.active)) ctx.addIssue({ code: 'custom', path: ['variants'], message: NEEDS_ACTIVE })
    variants.forEach((v, i) => v.active && v.stock === null && ctx.addIssue({ code: 'custom', path: ['variants', i, 'stock'], message: 'Bitte gib den Bestand an.' }))
    const skus = variants.map((v) => lower(v.sku.trim()))
    skus.forEach((s, i) => s && skus.indexOf(s) !== i && ctx.addIssue({ code: 'custom', path: ['variants', i, 'sku'], message: 'Diese Artikelnummer kommt doppelt vor.' }))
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
  ausfuehrungen: hasVariantsSchema,
  merkmale: optionsSchema,
  varianten: variantsTableSchema,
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
