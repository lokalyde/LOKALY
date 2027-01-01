import { CRAFTS, OTHER_CRAFT } from '../seller-application/lists'
import { formatEuro, tierFor, type ShippingRates, type ShippingTier } from '../shop-editor/shipping'

/**
 * PROJ-10: Products of a shop – shared by the website and the app.
 * Rules of the spec (limits, which questions a category brings, what publishing needs),
 * the order of the pages of "Produkt einstellen", base price and shipping size.
 * The database checks the same rules again (/backend).
 */

// --- Limits ---------------------------------------------------------------------------------------

export const NAME_MIN = 3
export const NAME_MAX = 80
export const DESCRIPTION_MIN = 30
export const DESCRIPTION_MAX = 2000
export const MATERIAL_MAX = 60
/** Tags (founder's prototype 2026-12-30): at most this many, each at most TAG_MAX characters */
export const TAGS_MAX = 10
export const TAG_MAX = 24
export const PRICE_MIN_CENTS = 50
export const PRICE_MAX_CENTS = 1_000_000
export const STOCK_MIN = 0
export const STOCK_MAX = 9999
export const STOCK_DEFAULT = 1
/** "Nur noch X verfügbar" up to this many */
export const LOW_STOCK = 5
export const PHOTOS_MIN = 1
export const PHOTOS_MAX = 10
export const INGREDIENTS_MIN = 3
export const INGREDIENTS_MAX = 1000
export const ALCOHOL_MIN = 0.1
export const ALCOHOL_MAX = 80
/** Packed size: whole numbers above 0, at most this (larger is never shippable anyway) */
export const WEIGHT_MAX_G = 100_000
export const SIDE_MAX_CM = 300

// --- Categories -----------------------------------------------------------------------------------

/** Categories are the crafts of the application (founder's decision 2026-12-28). */
export const CATEGORIES = CRAFTS
export const categoryName = (slug: string | null) => CRAFTS.find((c) => c.slug === slug)?.name ?? ''

/** "Enthält dein Produkt Alkohol?" is asked only here. */
export const ALCOHOL_CATEGORIES = ['getraenke', 'lebensmittel']
/** Food information (quantity, ingredients, allergens) is required here. */
export const FOOD_CATEGORIES = ['getraenke', 'lebensmittel']
/** Quantity is asked (optional) here. */
export const COSMETIC_CATEGORIES = ['naturkosmetik']

export const asksAlcohol = (category: string | null) => !!category && ALCOHOL_CATEGORIES.includes(category)
export const needsFoodInfo = (category: string | null) => !!category && FOOD_CATEGORIES.includes(category)
export const asksCosmeticQuantity = (category: string | null) => !!category && COSMETIC_CATEGORIES.includes(category)

/** The shop's craft as preselection (not "Sonstiges Handwerk", which needs a conscious choice). */
export const preselectedCategory = (mainCraft: string) => (mainCraft && mainCraft !== OTHER_CRAFT ? mainCraft : null)

// --- Allergens (EU 1169/2011, Annex II) -------------------------------------------------------------

export const ALLERGENS = [
  { slug: 'gluten', name: 'Glutenhaltiges Getreide' },
  { slug: 'krebstiere', name: 'Krebstiere' },
  { slug: 'eier', name: 'Eier' },
  { slug: 'fisch', name: 'Fisch' },
  { slug: 'erdnuesse', name: 'Erdnüsse' },
  { slug: 'soja', name: 'Soja' },
  { slug: 'milch', name: 'Milch (auch Laktose)' },
  { slug: 'schalenfruechte', name: 'Schalenfrüchte (Nüsse)' },
  { slug: 'sellerie', name: 'Sellerie' },
  { slug: 'senf', name: 'Senf' },
  { slug: 'sesam', name: 'Sesam' },
  { slug: 'sulfite', name: 'Schwefeldioxid und Sulfite' },
  { slug: 'lupinen', name: 'Lupinen' },
  { slug: 'weichtiere', name: 'Weichtiere' },
] as const

export type AllergenSlug = (typeof ALLERGENS)[number]['slug']
export const allergenName = (slug: string) => ALLERGENS.find((a) => a.slug === slug)?.name ?? slug
export const NO_ALLERGENS_LABEL = 'Enthält keine der Hauptallergene'

// --- Quantity and base price ---------------------------------------------------------------------

export const UNITS = ['g', 'kg', 'ml', 'l'] as const
export type Unit = (typeof UNITS)[number]

export interface Quantity {
  amount: number
  unit: Unit
}

/** Base price per 1 kg or 1 l (German price rules since 2022). null without quantity. */
export function basePrice(priceCents: number | null, quantity: Quantity | null): { cents: number; per: 'kg' | 'l' } | null {
  if (priceCents === null || !quantity || !(quantity.amount > 0)) return null
  const inBase = quantity.unit === 'g' || quantity.unit === 'ml' ? quantity.amount / 1000 : quantity.amount
  return { cents: Math.round(priceCents / inBase), per: quantity.unit === 'g' || quantity.unit === 'kg' ? 'kg' : 'l' }
}

/** "23,60 €/kg" */
export function basePriceText(priceCents: number | null, quantity: Quantity | null): string | null {
  const base = basePrice(priceCents, quantity)
  return base ? `${formatEuro(base.cents)}/${base.per}` : null
}

/** 0.5 l → "0,5 l", 250 g → "250 g" */
export const quantityText = (q: Quantity) => `${q.amount.toLocaleString('de-DE', { maximumFractionDigits: 3 })} ${q.unit}`

/** "12,5 % vol" */
export const alcoholText = (volume: number) => `${volume.toLocaleString('de-DE', { maximumFractionDigits: 1 })} % vol`

// --- Product ---------------------------------------------------------------------------------------

export type ProductStatus = 'entwurf' | 'online' | 'ausgeblendet'

export interface ProductImage {
  id: string
  /** Signed address for the owner (expires after an hour) */
  url: string
  path: string
}

/** PROJ-11: one value of an option ("Blau" of "Farbe") */
export interface VariantValue {
  id: string
  name: string
  /** Added to the base price for every variant with this value (may be negative); null = none */
  surchargeCents: number | null
  /** One of the product's photos, shown when customers choose this value */
  imageId: string | null
}

/** PROJ-11: an option ("Farbe", "Größe") with its values, in order */
export interface VariantOption {
  id: string
  name: string
  /** Photos belong to the values of this option (at most one option per product) */
  photos: boolean
  values: VariantValue[]
}

/** PROJ-11: one combination of values, with its own price, stock and parcel */
export interface Variant {
  id: string
  /** One value per option, in the order of the options */
  valueIds: string[]
  /** The price customers pay; follows base price + surcharges unless typed in (priceCustom) */
  priceCents: number | null
  priceCustom: boolean
  /** null = not given yet (new variant of a draft) */
  stock: number | null
  sku: string
  active: boolean
  /** Fill quantity in the product's unit; null = the product's */
  quantityAmount: number | null
  /** Own parcel; null = the product's (standard) parcel */
  weightG: number | null
  sizeCm: [number, number, number] | null
}

export interface Product {
  id: string
  status: ProductStatus
  name: string
  description: string
  category: string | null
  material: string
  /** Up to TAGS_MAX words that help customers find the product */
  tags: string[]
  priceCents: number | null
  stock: number | null
  /** null = not asked (category without the question) or not answered yet */
  alcohol: boolean | null
  alcoholVolume: number | null
  quantity: Quantity | null
  ingredients: string
  allergens: string[]
  noAllergens: boolean
  weightG: number | null
  /** Length, width, height in cm (packed) */
  sizeCm: [number, number, number] | null
  /** In order; the first is the title photo */
  images: ProductImage[]
  /** PROJ-11: null = not asked yet (counts as "no variants"); with variants, priceCents is the base price */
  hasVariants: boolean | null
  options: VariantOption[]
  /** Not deleted variants, in the order of the combinations */
  variants: Variant[]
  /** Last page reached in "Produkt einstellen" (to continue a draft) */
  lastStep: string | null
  firstPublishedAt: string | null
  updatedAt: string
}

/** What a product needs to know about its shop. */
export interface ProductShop {
  published: boolean
  shipEnabled: boolean
  pickupEnabled: boolean
  warensendung: boolean
  rates: ShippingRates
  mainCraft: string
}

// --- Shown state ----------------------------------------------------------------------------------

export type ShownStatus = 'entwurf' | 'online' | 'bereit' | 'ausverkauft' | 'ausgeblendet'

export const STATUS_LABEL: Record<ShownStatus, string> = {
  entwurf: 'Entwurf',
  online: 'Online',
  bereit: 'Bereit',
  ausverkauft: 'Ausverkauft',
  ausgeblendet: 'Ausgeblendet',
}

export const READY_HINT = 'Sichtbar, sobald dein Laden veröffentlicht ist'

type StockOf = Pick<Product, 'stock'> & Partial<Pick<Product, 'hasVariants' | 'variants'>>

/** PROJ-11: whether the product is sold in variants (null = not asked = no). */
export const usesVariants = (p: Partial<Pick<Product, 'hasVariants'>>) => p.hasVariants === true

/** The variants customers can buy. */
export const activeVariants = (p: Partial<Pick<Product, 'hasVariants' | 'variants'>>) => (usesVariants(p) ? (p.variants ?? []).filter((v) => v.active) : [])

/** Pieces in stock: the product's, or with variants the sum of the active variants. */
export function productStock(p: StockOf): number | null {
  if (!usesVariants(p)) return p.stock
  const list = activeVariants(p)
  return list.length ? list.reduce((sum, v) => sum + (v.stock ?? 0), 0) : 0
}

/** PROJ-11: active variants with stock 0 (list: "2 Varianten ausverkauft"). */
export const soldOutVariants = (p: Partial<Pick<Product, 'hasVariants' | 'variants'>>) => activeVariants(p).filter((v) => v.stock === 0).length

export function shownStatus(product: Pick<Product, 'status'> & StockOf, shopPublished: boolean): ShownStatus {
  if (product.status === 'entwurf') return 'entwurf'
  if (product.status === 'ausgeblendet') return 'ausgeblendet'
  if (!shopPublished) return 'bereit'
  if (productStock(product) === 0) return 'ausverkauft'
  return 'online'
}

/** What customers see about the stock (also the preview). */
export function availabilityText(stock: number | null): { tone: 'ok' | 'knapp' | 'aus'; text: string } {
  if (stock === 0) return { tone: 'aus', text: 'Ausverkauft' }
  if (stock !== null && stock <= LOW_STOCK) return { tone: 'knapp', text: `Nur noch ${stock} verfügbar` }
  return { tone: 'ok', text: 'Auf Lager' }
}

export const AGE_LABEL = 'Ab 18'

// --- Shipping size ----------------------------------------------------------------------------------

export type ShippingResult =
  | { kind: 'keine-angaben' }
  | { kind: 'stufe'; tier: ShippingTier }
  /** The price list has no tiers yet (DHL unreachable): size known, price not */
  | { kind: 'ohne-preis' }
  | { kind: 'zu-gross' }

export function productShipping(product: Pick<Product, 'weightG' | 'sizeCm' | 'alcohol'>, shop: Pick<ProductShop, 'rates' | 'warensendung'>): ShippingResult {
  if (!product.weightG || !product.sizeCm || product.sizeCm.some((s) => !(s > 0))) return { kind: 'keine-angaben' }
  if (shop.rates.tiers.length === 0) return { kind: 'ohne-preis' }
  const tier = tierFor({ weightG: product.weightG, cm: product.sizeCm, alcohol: product.alcohol === true }, shop.rates, { warensendung: shop.warensendung })
  return tier ? { kind: 'stufe', tier } : { kind: 'zu-gross' }
}

export const TOO_BIG_TEXT = 'Zu groß für den Versand mit DHL. Das Produkt ist nur zur Abholung bestellbar.'
export const TOO_BIG_NO_PICKUP_TEXT = 'Zu groß für den Versand mit DHL. Biete in „Versand und Abholung“ auch Abholung an, um es zu verkaufen.'
export const NO_PRICE_TEXT = 'Preis gerade nicht verfügbar'

/** "Päckchen M · 5,19 €" */
export const tierText = (tier: ShippingTier) => `${tier.name} · ${formatEuro(tier.priceCents)}`

// --- Pages of "Produkt einstellen" ------------------------------------------------------------------

export type FlowSection = 'fotos' | 'produktdaten' | 'varianten' | 'versand' | 'ueberpruefen'

export const FLOW_SECTIONS: { id: FlowSection; title: string }[] = [
  { id: 'fotos', title: 'Fotos' },
  { id: 'produktdaten', title: 'Produktdaten' },
  { id: 'varianten', title: 'Varianten' },
  { id: 'versand', title: 'Versand' },
  { id: 'ueberpruefen', title: 'Überprüfen' },
]

export type StepSlug =
  | 'start'
  | 'fotos'
  | 'galerie'
  | 'name'
  | 'kategorie'
  | 'alkohol'
  | 'lebensmittel'
  | 'fuellmenge'
  | 'material'
  | 'tags'
  | 'preis'
  | 'ausfuehrungen'
  | 'merkmale'
  | 'varianten'
  | 'versand'
  | 'ueberpruefen'
  | 'fertig'

export interface FlowStep {
  slug: StepSlug
  section: FlowSection | null
  /** May be skipped ("Überspringen") */
  optional?: boolean
}

const ALL_STEPS: FlowStep[] = [
  { slug: 'start', section: null },
  { slug: 'fotos', section: 'fotos' },
  { slug: 'galerie', section: 'fotos' },
  { slug: 'name', section: 'produktdaten' },
  { slug: 'kategorie', section: 'produktdaten' },
  { slug: 'alkohol', section: 'produktdaten' },
  { slug: 'lebensmittel', section: 'produktdaten' },
  { slug: 'fuellmenge', section: 'produktdaten', optional: true },
  { slug: 'material', section: 'produktdaten', optional: true },
  { slug: 'preis', section: 'produktdaten' },
  { slug: 'tags', section: 'produktdaten', optional: true },
  { slug: 'ausfuehrungen', section: 'varianten' },
  { slug: 'merkmale', section: 'varianten' },
  { slug: 'varianten', section: 'varianten' },
  { slug: 'versand', section: 'versand' },
  { slug: 'ueberpruefen', section: 'ueberpruefen' },
  { slug: 'fertig', section: null },
]

export const isStepSlug = (slug: string): slug is StepSlug => ALL_STEPS.some((s) => s.slug === slug)

/**
 * PROJ-11: Whether the section "Varianten" is shown. `undefined` leaves it out (a surface that
 * does not know variants yet, e.g. an older app); otherwise the product's answer: null/false
 * shows only the question, true also options and table.
 */
export type VariantsShown = boolean | null | undefined

/** The pages this product goes through (depending on category, variants and the shop's shipping). */
export function flowSteps(category: string | null, shop: Pick<ProductShop, 'shipEnabled'>, variants?: VariantsShown): FlowStep[] {
  return ALL_STEPS.filter((s) => {
    if (s.slug === 'alkohol') return asksAlcohol(category)
    if (s.slug === 'lebensmittel') return needsFoodInfo(category)
    if (s.slug === 'fuellmenge') return asksCosmeticQuantity(category)
    if (s.slug === 'ausfuehrungen') return variants !== undefined
    if (s.slug === 'merkmale' || s.slug === 'varianten') return variants === true
    if (s.slug === 'versand') return shop.shipEnabled
    return true
  })
}

export const flowSections = (shop: Pick<ProductShop, 'shipEnabled'>, variants?: VariantsShown) =>
  FLOW_SECTIONS.filter((s) => (s.id !== 'versand' || shop.shipEnabled) && (s.id !== 'varianten' || variants !== undefined))

export function nextStep(slug: StepSlug, category: string | null, shop: Pick<ProductShop, 'shipEnabled'>, variants?: VariantsShown): StepSlug | null {
  const steps = flowSteps(category, shop, variants)
  const i = steps.findIndex((s) => s.slug === slug)
  return i >= 0 && i < steps.length - 1 ? steps[i + 1].slug : null
}

export function previousStep(slug: StepSlug, category: string | null, shop: Pick<ProductShop, 'shipEnabled'>, variants?: VariantsShown): StepSlug | null {
  const steps = flowSteps(category, shop, variants)
  const i = steps.findIndex((s) => s.slug === slug)
  return i > 0 ? steps[i - 1].slug : null
}

/** "Schritt 2 von 4" counts the sections (as in the prototype). */
export function sectionPosition(slug: StepSlug, shop: Pick<ProductShop, 'shipEnabled'>, variants?: VariantsShown): { index: number; count: number; title: string } | null {
  const step = ALL_STEPS.find((s) => s.slug === slug)
  const sections = flowSections(shop, variants)
  const index = sections.findIndex((s) => s.id === step?.section)
  return index >= 0 ? { index: index + 1, count: sections.length, title: sections[index].title } : null
}

// --- What is missing ---------------------------------------------------------------------------------

export interface ProductMissing {
  /** Page of "Produkt einstellen" that fixes it */
  step: StepSlug
  text: string
}

/** Everything still needed before the product can be published (empty = ready). */
export function missingForPublish(product: Product, shop: Pick<ProductShop, 'shipEnabled' | 'pickupEnabled' | 'rates' | 'warensendung'>): ProductMissing[] {
  const missing: ProductMissing[] = []
  if (product.images.length < PHOTOS_MIN) missing.push({ step: 'fotos', text: 'Mindestens ein Foto' })
  const name = product.name.trim().length
  if (name < NAME_MIN) missing.push({ step: 'name', text: 'Name' })
  const description = product.description.trim().length
  if (description < DESCRIPTION_MIN) {
    missing.push({ step: 'name', text: description ? `Beschreibung (noch ${DESCRIPTION_MIN - description} Zeichen)` : 'Beschreibung' })
  }
  if (!product.category) missing.push({ step: 'kategorie', text: 'Kategorie' })
  if (asksAlcohol(product.category) && product.alcohol === null) missing.push({ step: 'alkohol', text: 'Angabe zu Alkohol' })
  if (needsFoodInfo(product.category)) {
    const food = foodProblems(product)
    if (food.length) missing.push({ step: 'lebensmittel', text: `Angaben zu Lebensmitteln (${food.join(', ')})` })
  }
  if (product.priceCents === null || product.priceCents < PRICE_MIN_CENTS || product.priceCents > PRICE_MAX_CENTS) missing.push({ step: 'preis', text: 'Preis' })
  if (usesVariants(product)) missing.push(...variantsMissing(product))
  else if (product.stock === null) missing.push({ step: 'preis', text: 'Bestand' })
  if (shop.shipEnabled) {
    const shipping = productShipping(product, shop)
    if (shipping.kind === 'keine-angaben') missing.push({ step: 'versand', text: 'Gewicht und Maße für den Versand' })
    else if (shipping.kind === 'zu-gross' && !shop.pickupEnabled) missing.push({ step: 'versand', text: 'Versand nicht möglich: zu groß für DHL' })
    else if (!shop.pickupEnabled && activeVariants(product).some((v) => v.weightG && v.sizeCm && productShipping({ ...v, alcohol: product.alcohol }, shop).kind === 'zu-gross'))
      missing.push({ step: 'versand', text: 'Versand nicht möglich: eine Variante ist zu groß für DHL' })
  }
  return missing
}

/** PROJ-11: what the variants still need (at least 2, one active, price and stock for each active one). */
function variantsMissing(p: Product): ProductMissing[] {
  if (p.variants.length < 2) return [{ step: 'merkmale', text: 'Ausführungen (mindestens 2 Varianten)' }]
  const active = p.variants.filter((v) => v.active)
  if (!active.length) return [{ step: 'varianten', text: 'Mindestens eine aktive Variante' }]
  const open = active.filter((v) => v.stock === null || v.priceCents === null || v.priceCents < PRICE_MIN_CENTS || v.priceCents > PRICE_MAX_CENTS).length
  if (open) return [{ step: 'varianten', text: `Preis und Bestand für ${open} ${open === 1 ? 'Variante' : 'Varianten'}` }]
  return []
}

function foodProblems(p: Product): string[] {
  const list: string[] = []
  if (!p.quantity) list.push('Füllmenge')
  if (p.ingredients.trim().length < INGREDIENTS_MIN) list.push('Zutaten')
  if (!p.noAllergens && p.allergens.length === 0) list.push('Allergene')
  if (p.alcohol === true && p.alcoholVolume === null) list.push('Alkoholgehalt')
  return list
}

/** The first page where something is still missing (to continue a draft). */
export function resumeStep(product: Product, shop: Pick<ProductShop, 'shipEnabled' | 'pickupEnabled' | 'rates' | 'warensendung'>, variants?: VariantsShown): StepSlug {
  const steps = flowSteps(product.category, shop, variants)
  const missing = new Set(missingForPublish(product, shop).map((m) => m.step))
  const first = steps.find((s) => missing.has(s.slug))
  if (first) return first.slug === 'fotos' && product.images.length ? 'galerie' : first.slug
  return 'ueberpruefen'
}

// --- Prices ------------------------------------------------------------------------------------------

/**
 * Typed price → cents: "5", "5,9", "5,90", "5.90", "1.250,00", "10000" → cents.
 * Empty → null; anything else → NaN.
 */
export function parsePrice(text: string): number | null {
  const t = text.replace(/€/g, '').replace(/\s/g, '')
  if (!t) return null
  // "1.250,00" (thousands with dot, decimals with comma)
  const de = /^(\d{1,2})\.(\d{3}),(\d{1,2})$/.exec(t)
  if (de) return Number(de[1] + de[2]) * 100 + Number(de[3].padEnd(2, '0'))
  const plain = /^(\d{1,5})(?:[.,](\d{1,2}))?$/.exec(t)
  if (!plain) return Number.NaN
  return Number(plain[1]) * 100 + Number((plain[2] ?? '0').padEnd(2, '0'))
}

/** Typed decimal number ("0,5", "12.5") → number; empty → null; else NaN. */
export function parseDecimal(text: string, maxDecimals: number): number | null {
  const t = text.replace(/\s/g, '')
  if (!t) return null
  const match = new RegExp(`^(\\d{1,6})(?:[.,](\\d{1,${maxDecimals}}))?$`).exec(t)
  if (!match) return Number.NaN
  return Number(`${match[1]}.${match[2] ?? '0'}`)
}

/** 0.5 → "0,5" for an input field */
export const decimalInput = (n: number | null) => (n === null ? '' : n.toLocaleString('de-DE', { maximumFractionDigits: 3, useGrouping: false }))

/** "Kopie von Tasse" (kept within the name limit) */
export const copyName = (name: string) => `Kopie von ${name}`.slice(0, NAME_MAX)

// --- Lists --------------------------------------------------------------------------------------------

export interface ProductTotals {
  online: number
  stock: number
}

/** "Produkte online" and "Stück im Bestand" at the top of the list. */
export function productTotals(products: (Pick<Product, 'status'> & StockOf)[]): ProductTotals {
  return {
    online: products.filter((p) => p.status === 'online').length,
    stock: products.filter((p) => p.status !== 'entwurf').reduce((sum, p) => sum + (productStock(p) ?? 0), 0),
  }
}

/** A product whose shipping data is missing while the shop ships (list and "Heute"). */
export const needsShippingData = (p: Pick<Product, 'status' | 'weightG' | 'sizeCm'>, shop: Pick<ProductShop, 'shipEnabled'>) =>
  shop.shipEnabled && p.status !== 'entwurf' && (!p.weightG || !p.sizeCm)

// --- Tags --------------------------------------------------------------------------------------------

/** "#handgemacht  " → "Handgemacht" (no "#", single spaces, first letter capital); null when not allowed. */
export function tagText(raw: string): string | null {
  const text = raw.replace(/^#+/, '').replace(/\s+/g, ' ').trim()
  if (!text || text.length > TAG_MAX || /[#,<>\p{Cc}]/u.test(text)) return null
  return text[0].toLocaleUpperCase('de-DE') + text.slice(1)
}

const sameTag = (a: string, b: string) => a.toLocaleLowerCase('de-DE') === b.toLocaleLowerCase('de-DE')
export const hasTag = (tags: readonly string[], tag: string) => tags.some((t) => sameTag(t, tag))

const CATEGORY_TAGS: Record<string, string[]> = {
  keramik: ['Keramik', 'Töpferei', 'Steinzeug'],
  holz: ['Holz', 'Holzhandwerk', 'Möbel'],
  textil: ['Textil', 'Mode', 'Strick'],
  schmuck: ['Schmuck', 'Goldschmiede'],
  leder: ['Leder', 'Lederwaren'],
  glas: ['Glas', 'Glaskunst'],
  papier: ['Papier', 'Druck', 'Buchbinderei'],
  kunst: ['Kunst', 'Malerei', 'Unikat'],
  naturkosmetik: ['Naturkosmetik', 'Seife', 'Kerze'],
  wohnen: ['Wohnen', 'Deko'],
  spielzeug: ['Spielzeug', 'Für Kinder'],
  lebensmittel: ['Feinkost', 'Lebensmittel'],
  getraenke: ['Getränk', 'Genuss'],
}
const GENERAL_TAGS = ['Handgemacht', 'Regional', 'Nachhaltig', 'Ostholstein', 'Geschenkidee']

/** Suggestions (prototype "Vorschläge"): the category's words, general ones and the material, without those already chosen. */
export function suggestedTags(category: string | null, material: string, chosen: readonly string[]): string[] {
  const words = [
    ...(category ? (CATEGORY_TAGS[category] ?? [categoryName(category)].filter(Boolean)) : []),
    ...GENERAL_TAGS,
    ...material.split(/[,/&]|\bund\b/).map((w) => w.trim()),
  ]
  const out: string[] = []
  for (const w of words) {
    const tag = tagText(w)
    if (tag && !hasTag(chosen, tag) && !hasTag(out, tag)) out.push(tag)
  }
  return out.slice(0, 10)
}
