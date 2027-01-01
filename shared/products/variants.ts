import { formatEuro } from '../shop-editor/shipping'
import {
  basePriceText,
  categoryName,
  PRICE_MAX_CENTS,
  PRICE_MIN_CENTS,
  type Product,
  type Quantity,
  type Variant,
  type VariantOption,
} from './product'

/**
 * PROJ-11: Variants of a product – shared by the website and the app.
 * Limits, the combinations that options make, prices from base price + surcharges,
 * suggested SKUs, suggestions for options (founder's prototype) and short texts for
 * list, review and preview. The database checks the same limits again (/backend).
 */

// --- Limits ---------------------------------------------------------------------------------------

export const OPTIONS_MAX = 4
export const VALUES_MAX = 20
export const VARIANTS_MIN = 2
export const VARIANTS_MAX = 100
/** From here on a hint suggests fewer values (prototype) */
export const VARIANTS_WARN = 30
export const OPTION_NAME_MAX = 30
export const VALUE_NAME_MAX = 30
export const SKU_MAX = 40
/** The preview under the options shows this many combinations, then "+N weitere" */
export const PREVIEW_COMBOS = 8

export const TOO_MANY_OPTIONS = `Mehr als ${OPTIONS_MAX} Attribute sind nicht möglich.`
export const DUPLICATE_OPTION = 'Dieses Attribut gibt es schon.'
export const MANY_VARIANTS = 'Das sind viele Varianten. Weniger Werte machen dein Angebot übersichtlicher.'
export const TOO_MANY_VARIANTS = `Höchstens ${VARIANTS_MAX} Varianten`
export const NEEDS_ACTIVE = 'Mindestens eine Variante muss aktiv sein.'
export const DUPLICATE_SKU = 'Diese Artikelnummer gibt es in deinem Laden schon.'
export const PHOTOS_ONE_OPTION = 'Fotos kannst du den Werten eines Attributs zuordnen, z. B. der Farbe.'

// --- Names ----------------------------------------------------------------------------------------

const same = (a: string, b: string) => a.toLocaleLowerCase('de-DE') === b.toLocaleLowerCase('de-DE')

/**
 * Typed name of an option or value → cleaned ("  blau " → "Blau", "250ML" → "250 ml");
 * null when empty, too long or with characters that are not allowed.
 */
export function optionText(raw: string, max = VALUE_NAME_MAX): string | null {
  let text = raw.replace(/\s+/g, ' ').trim()
  text = text.replace(/^(\d+(?:[.,]\d+)?)\s*(ml|cl|l|cm|mm|m|g|kg)$/i, (_m, n: string, u: string) => `${n} ${u.toLowerCase()}`)
  if (!text || text.length > max || /[<>#\p{Cc}]/u.test(text)) return null
  return text[0].toLocaleUpperCase('de-DE') + text.slice(1)
}

export const hasName = (list: readonly { name: string }[], name: string) => list.some((x) => same(x.name, name))

// --- Combinations ---------------------------------------------------------------------------------

/** Options that make variants (a name and at least one value). */
const usable = (options: readonly VariantOption[]) => options.filter((o) => o.name.trim() && o.values.length)

/** How many variants the options make. */
export const comboCount = (options: readonly VariantOption[]) => (usable(options).length ? usable(options).reduce((n, o) => n * o.values.length, 1) : 0)

/** All combinations as value ids, one per option, in the order of options and values (at most VARIANTS_MAX). */
export function combos(options: readonly VariantOption[]): string[][] {
  const list = usable(options)
  if (!list.length) return []
  return list.reduce<string[][]>((rows, o) => rows.flatMap((row) => o.values.map((v) => [...row, v.id])), [[]]).slice(0, VARIANTS_MAX)
}

export const comboKey = (valueIds: readonly string[]) => valueIds.join('|')

/** The names of a combination: ["Blau", "Groß"]. */
export function valueNames(options: readonly VariantOption[], valueIds: readonly string[]): string[] {
  return valueIds.map((id) => options.flatMap((o) => o.values).find((v) => v.id === id)?.name ?? '?')
}

/** "Blau · Groß" */
export const variantLabel = (options: readonly VariantOption[], valueIds: readonly string[]) => valueNames(options, valueIds).join(' · ')

/** The variants in the order of the combinations (those the options no longer make are left out). */
export function orderedVariants(product: Pick<Product, 'options' | 'variants'>): Variant[] {
  const byKey = new Map(product.variants.map((v) => [comboKey(v.valueIds), v]))
  return combos(product.options)
    .map((c) => byKey.get(comboKey(c)))
    .filter((v): v is Variant => !!v)
}

// --- Prices ---------------------------------------------------------------------------------------

/** Base price + the surcharges of the values (what a variant costs unless typed in). */
export function suggestedPrice(baseCents: number | null, options: readonly VariantOption[], valueIds: readonly string[]): number | null {
  if (baseCents === null) return null
  const values = options.flatMap((o) => o.values)
  return valueIds.reduce((sum, id) => sum + (values.find((v) => v.id === id)?.surchargeCents ?? 0), baseCents)
}

export const priceInRange = (cents: number | null) => cents !== null && Number.isInteger(cents) && cents >= PRICE_MIN_CENTS && cents <= PRICE_MAX_CENTS

/** Lowest and highest price of the active variants (or null without any). */
export function priceRange(product: Pick<Product, 'priceCents' | 'hasVariants' | 'variants'>): { min: number; max: number } | null {
  if (product.hasVariants !== true) return product.priceCents === null ? null : { min: product.priceCents, max: product.priceCents }
  const prices = product.variants.filter((v) => v.active && v.priceCents !== null).map((v) => v.priceCents as number)
  return prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : null
}

/** "ab 12,00 €" (list, card) or "12,00 €" when all cost the same; null without price. */
export function fromPriceText(product: Pick<Product, 'priceCents' | 'hasVariants' | 'variants'>): string | null {
  const range = priceRange(product)
  if (!range) return null
  return range.min === range.max ? formatEuro(range.min) : `ab ${formatEuro(range.min)}`
}

/** "12,00 € – 18,00 €" (review, table summary) */
export function rangeText(product: Pick<Product, 'priceCents' | 'hasVariants' | 'variants'>): string | null {
  const range = priceRange(product)
  if (!range) return null
  return range.min === range.max ? formatEuro(range.min) : `${formatEuro(range.min)} – ${formatEuro(range.max)}`
}

// --- Quantity -------------------------------------------------------------------------------------

/** The fill quantity of a variant (its own amount in the product's unit, or the product's). */
export function variantQuantity(product: Pick<Product, 'quantity'>, variant: Pick<Variant, 'quantityAmount'>): Quantity | null {
  if (!product.quantity) return null
  return variant.quantityAmount !== null ? { amount: variant.quantityAmount, unit: product.quantity.unit } : product.quantity
}

/** "19,80 €/kg" for a variant */
export const variantBasePriceText = (product: Pick<Product, 'quantity'>, variant: Pick<Variant, 'quantityAmount' | 'priceCents'>) =>
  basePriceText(variant.priceCents, variantQuantity(product, variant))

// --- SKU ------------------------------------------------------------------------------------------

const letters = (text: string) => text.replace(/[^A-Za-zÄÖÜäöüß]/g, '')
const upper = (text: string) => text.toLocaleUpperCase('de-DE').replace(/ß/g, 'SS')

/** Suggested article number from the product name and the values: "BEC-BLA-KLE", numbers stay numbers ("TAS-300"). */
export function skuSuggestion(productName: string, names: readonly string[]): string {
  const head = upper(letters(productName).slice(0, 3)) || 'PRD'
  const parts = names.map((n) => {
    const digits = /\d+/.exec(n)
    return digits ? digits[0] : upper(letters(n).slice(0, 3)) || 'X'
  })
  return [head, ...parts].join('-').slice(0, SKU_MAX)
}

export const skuText = (raw: string) => raw.replace(/\s+/g, '').toLocaleUpperCase('de-DE').slice(0, SKU_MAX)

// --- Summary --------------------------------------------------------------------------------------

export interface VariantSummary {
  count: number
  active: number
  stock: number
  /** Active variants without stock given */
  withoutStock: number
  /** Active variants with stock 0 */
  soldOut: number
}

export function variantSummary(variants: readonly Pick<Variant, 'active' | 'stock'>[]): VariantSummary {
  const active = variants.filter((v) => v.active)
  return {
    count: variants.length,
    active: active.length,
    stock: active.reduce((n, v) => n + (v.stock ?? 0), 0),
    withoutStock: active.filter((v) => v.stock === null).length,
    soldOut: active.filter((v) => v.stock === 0).length,
  }
}

export const variantsWord = (n: number) => `${n} ${n === 1 ? 'Variante' : 'Varianten'}`

// --- Suggestions (founder's prototype) ------------------------------------------------------------

export interface OptionSuggestion {
  name: string
  values: string[]
  /** "Kategorie Keramik und Töpferei", "Stichwort „tasse“ in deinen Angaben" */
  why: string[]
}

/** Options that fit a category (prototype "CD", extended to all crafts). */
const BY_CATEGORY: Record<string, Record<string, string[]>> = {
  keramik: { Farbe: ['Weiß', 'Blau', 'Grün', 'Braun'], Glasur: ['Matt', 'Glänzend'] },
  holz: { Holzart: ['Eiche', 'Buche', 'Esche'], Oberfläche: ['Geölt', 'Gewachst'] },
  textil: { Größe: ['S', 'M', 'L'], Farbe: ['Natur', 'Grau', 'Schwarz'] },
  schmuck: { Metall: ['Silber 925', 'Bronze'], Länge: ['40 cm', '45 cm'] },
  leder: { Farbe: ['Natur', 'Braun', 'Schwarz'], Größe: ['Klein', 'Mittel', 'Groß'] },
  glas: { Farbe: ['Klar', 'Grün', 'Blau', 'Bernstein'], Größe: ['Klein', 'Mittel', 'Groß'] },
  papier: { Format: ['A6', 'A5', 'A4'], Papier: ['Recycling', 'Baumwolle'] },
  kunst: { Format: ['30 × 40 cm', '50 × 70 cm'], Rahmen: ['Ohne Rahmen', 'Mit Rahmen'] },
  naturkosmetik: { Duft: ['Lavendel', 'Rose', 'Ohne Duft'], Gewicht: ['100 g', '150 g'] },
  wohnen: { Farbe: ['Weiß', 'Natur', 'Grau'], Größe: ['Klein', 'Mittel', 'Groß'] },
  spielzeug: { Farbe: ['Natur', 'Bunt'], Größe: ['Klein', 'Groß'] },
  lebensmittel: { Menge: ['250 g', '500 g'], Sorte: ['Klassisch', 'Würzig', 'Mild'] },
  getraenke: { Menge: ['0,33 l', '0,5 l', '0,75 l'], Sorte: ['Hell', 'Dunkel'] },
}

/** Words in name, description or material that bring options (prototype "RU"). */
const BY_WORD: [RegExp, Record<string, string[]>][] = [
  [/tasse|becher|krug/, { Fassungsvermögen: ['200 ml', '300 ml', '400 ml'] }],
  [/teller|schale|schüssel|vase/, { Durchmesser: ['15 cm', '20 cm', '26 cm'] }],
  [/brett|löffel|tisch|regal|holz/, { Holzart: ['Eiche', 'Buche', 'Nussbaum', 'Esche'], Größe: ['Klein', 'Mittel', 'Groß'] }],
  [/schal|mütze|pullover|socken|tasche|kissen|strick/, { Größe: ['S', 'M', 'L', 'XL'], Material: ['Merinowolle', 'Baumwolle', 'Leinen'] }],
  [/ring|kette|armband|ohrring|anhänger/, { Ringgröße: ['50', '52', '54', '56', '58'], Länge: ['40 cm', '45 cm', '50 cm'] }],
  [/seife|kerze|balsam|creme/, { Duft: ['Lavendel', 'Rose', 'Zitrone', 'Ohne Duft'], Gewicht: ['80 g', '100 g', '150 g'] }],
]

/** Suggested options for a product, best first (from its category and words in its details). */
export function optionSuggestions(product: Pick<Product, 'category' | 'name' | 'description' | 'material'>): OptionSuggestion[] {
  const found = new Map<string, OptionSuggestion & { score: number }>()
  const add = (name: string, values: string[], weight: number, why: string) => {
    const key = name.toLocaleLowerCase('de-DE')
    const entry = found.get(key) ?? { name, values: [], why: [], score: 0 }
    entry.score += weight
    if (!entry.why.includes(why)) entry.why.push(why)
    for (const v of values) if (!entry.values.some((x) => same(x, v))) entry.values.push(v)
    found.set(key, entry)
  }
  const category = product.category ? BY_CATEGORY[product.category] : undefined
  if (category) for (const [name, values] of Object.entries(category)) add(name, values, 1, `Kategorie ${categoryName(product.category)}`)
  const text = `${product.name} ${product.description} ${product.material}`.toLocaleLowerCase('de-DE')
  for (const [pattern, options] of BY_WORD) {
    const match = pattern.exec(text)
    if (match) for (const [name, values] of Object.entries(options)) add(name, values, 2, `Stichwort „${match[0]}“ in deinen Angaben`)
  }
  return [...found.values()].sort((a, b) => b.score - a.score).map(({ name, values, why }) => ({ name, values, why }))
}

/** Values suggested for an option name (from the suggestions, otherwise none). */
export function valueSuggestions(suggestions: readonly OptionSuggestion[], optionName: string): string[] {
  return suggestions.find((s) => same(s.name, optionName))?.values ?? []
}

/**
 * Recommendation for a product without options yet (prototype "Empfehlung"): the two best
 * suggestions not used yet, with at most 4 values, trimmed to at most 12 variants.
 */
export function recommendation(suggestions: readonly OptionSuggestion[], used: readonly { name: string }[]): OptionSuggestion[] {
  const list = suggestions
    .filter((s) => !hasName(used, s.name) && s.values.length >= 2)
    .slice(0, 2)
    .map((s) => ({ ...s, values: s.values.slice(0, 4) }))
  const count = () => list.reduce((n, s) => n * s.values.length, 1)
  while (list.length && count() > 12) {
    const biggest = list.reduce((m, s) => (s.values.length > m.values.length ? s : m), list[0])
    biggest.values = biggest.values.slice(0, -1)
  }
  return list
}

// --- Saving the table from stored values (bulk price, undo) ---------------------------------------

/**
 * The values of the page "Lege Preis und Bestand fest" from the product as stored; `prices`
 * replaces single prices (a number = typed in, null = base price + surcharges).
 */
export function tableValues(product: Pick<Product, 'options' | 'variants'>, prices?: ReadonlyMap<string, number | null>) {
  return {
    surcharges: product.options.flatMap((o) => o.values.map((v) => ({ valueId: v.id, cents: v.surchargeCents }))),
    variants: product.variants.map((v) => ({
      id: v.id,
      priceCents: prices?.has(v.id) ? (prices.get(v.id) ?? null) : v.priceCustom ? v.priceCents : null,
      stock: v.stock,
      sku: v.sku,
      active: v.active,
      quantityAmount: v.quantityAmount,
    })),
  }
}
