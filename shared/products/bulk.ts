import { z } from 'zod'
import { PRICE_MAX_CENTS, PRICE_MIN_CENTS, STOCK_MAX, TAG_MAX, TAGS_MAX, tagText, usesVariants, type Product } from './product'
import { priceRange, rangeText } from './variants'

/**
 * PROJ-10: Changing several products at once from the list (Airbnb "2 Inserate bearbeiten",
 * founder 2026-12-30): price, stock, online/hidden, tags, delete. Each rule is worked out per
 * product on the server from its current values, so a change made meanwhile is not overwritten
 * with an old number. What does not fit a product is skipped with a reason, never forced.
 * Shared by web and app.
 */

export const BULK_MAX = 500

export type PriceMode = 'setzen' | 'prozent' | 'betrag'
export type Rounding = 'keine' | '90' | 'ganz'

export interface PriceRule {
  mode: PriceMode
  /** Cents for "setzen" and "betrag", whole percent for "prozent". */
  value: number
  /** +1 more, −1 less (not used by "setzen"). */
  direction: 1 | -1
  round: Rounding
}

export interface StockRule {
  mode: 'setzen' | 'aendern'
  /** The new stock, or how many more (negative: fewer). */
  value: number
}

export interface TagsRule {
  add: string[]
  remove: string[]
}

/** Earlier values, to undo a change ("Rückgängig"). */
export interface BulkValues {
  id: string
  priceCents?: number | null
  /** PROJ-11: prices of the variants before (custom = typed in, otherwise base price + surcharges) */
  variantPrices?: { id: string; priceCents: number | null; custom: boolean }[]
  stock?: number
  hidden?: boolean
  tags?: string[]
}

export type BulkChange =
  | { kind: 'preis'; rule: PriceRule }
  | { kind: 'bestand'; rule: StockRule }
  | { kind: 'sichtbarkeit'; hidden: boolean }
  | { kind: 'tags'; rule: TagsRule }
  | { kind: 'loeschen' }
  | { kind: 'werte'; items: BulkValues[] }

const clampPrice = (cents: number) => Math.min(PRICE_MAX_CENTS, Math.max(PRICE_MIN_CENTS, cents))

function rounded(cents: number, round: Rounding): number {
  if (round === 'ganz') return Math.max(100, Math.round(cents / 100) * 100)
  // Nearest price ending in ,90 (24,90 · 25,90 …).
  if (round === '90') return Math.max(90, Math.round((cents + 10) / 100) * 100 - 10)
  return cents
}

/** The new price, or null when there is nothing to work from (no price yet, not "setzen"). */
export function newPrice(cents: number | null, rule: PriceRule): number | null {
  let next: number
  if (rule.mode === 'setzen') next = rule.value
  else if (cents === null) return null
  else if (rule.mode === 'prozent') next = Math.round(cents * (1 + (rule.direction * rule.value) / 100))
  else next = cents + rule.direction * rule.value
  return clampPrice(rounded(next, rule.round))
}

export function newStock(stock: number | null, rule: StockRule): number {
  const next = rule.mode === 'setzen' ? rule.value : (stock ?? 0) + rule.value
  return Math.min(STOCK_MAX, Math.max(0, Math.round(next)))
}

const sameTag = (a: string, b: string) => a.toLocaleLowerCase('de-DE') === b.toLocaleLowerCase('de-DE')

/** Tags after adding and removing; null when more than the maximum would come out. */
export function newTags(tags: string[], rule: TagsRule): string[] | null {
  const kept = tags.filter((t) => !rule.remove.some((r) => sameTag(r, t)))
  for (const raw of rule.add) {
    const tag = tagText(raw)
    if (tag && !kept.some((t) => sameTag(t, tag))) kept.push(tag)
  }
  return kept.length > TAGS_MAX ? null : kept
}

const draft = (p: Pick<Product, 'status'>) => p.status === 'entwurf'

/** Why a change leaves this product alone (null: it applies). */
export function bulkSkip(product: Product, change: BulkChange): string | null {
  switch (change.kind) {
    case 'preis':
      return newPrice(product.priceCents, change.rule) === null ? 'Noch ohne Preis' : null
    case 'bestand':
      if (usesVariants(product)) return 'Varianten: Bestand je Variante ändern'
      return draft(product) ? 'Entwurf: Bestand beim Einstellen festlegen' : null
    case 'sichtbarkeit':
      if (draft(product)) return 'Entwurf: erst fertig einstellen'
      return (product.status === 'ausgeblendet') === change.hidden ? (change.hidden ? 'Schon ausgeblendet' : 'Schon online') : null
    case 'tags':
      return newTags(product.tags, change.rule) === null ? `Mehr als ${TAGS_MAX} Tags` : null
    default:
      return null
  }
}

/** Whether the change would alter anything on this product (for the preview "keine Änderung"). */
export function bulkChanges(product: Product, change: BulkChange): boolean {
  if (bulkSkip(product, change)) return false
  switch (change.kind) {
    case 'preis':
      return newPrice(product.priceCents, change.rule) !== product.priceCents || variantPricesAfter(product, change.rule).some((v, i) => v.priceCents !== product.variants[i].priceCents)
    case 'bestand':
      return newStock(product.stock, change.rule) !== product.stock
    case 'tags': {
      const next = newTags(product.tags, change.rule) ?? product.tags
      return next.length !== product.tags.length || next.some((t, i) => t !== product.tags[i])
    }
    default:
      return true
  }
}

/** What a product looked like before, for "Rückgängig". */
export function valuesOf(product: Product, change: BulkChange): BulkValues {
  switch (change.kind) {
    case 'preis':
      return {
        id: product.id,
        priceCents: product.priceCents,
        ...(usesVariants(product) ? { variantPrices: product.variants.map((v) => ({ id: v.id, priceCents: v.priceCents, custom: v.priceCustom })) } : {}),
      }
    case 'bestand':
      return { id: product.id, stock: product.stock ?? 0 }
    case 'sichtbarkeit':
      return { id: product.id, hidden: product.status === 'ausgeblendet' }
    case 'tags':
      return { id: product.id, tags: product.tags }
    default:
      return { id: product.id }
  }
}

/**
 * PROJ-11: every variant's price after a price rule (the same rule as the base price, spec);
 * the variants then keep these prices as typed in. Variants without price stay as they are.
 */
export function variantPricesAfter(product: Product, rule: PriceRule): { id: string; priceCents: number | null }[] {
  if (!usesVariants(product)) return []
  return product.variants.map((v) => ({ id: v.id, priceCents: v.priceCents === null ? null : newPrice(v.priceCents, rule) }))
}

/** "24,90 € – 30,90 €" now and after the rule (bulk preview of a product with variants, as a range). */
export function priceTextAfter(product: Product, rule: PriceRule): [string, string] {
  const after = variantPricesAfter(product, rule)
  const next = {
    ...product,
    priceCents: newPrice(product.priceCents, rule),
    variants: product.variants.map((v, i) => ({ ...v, priceCents: after[i]?.priceCents ?? v.priceCents })),
  }
  return [rangeText(product) ?? 'ohne Preis', priceRange(next) ? (rangeText(next) ?? '') : 'ohne Preis']
}

const id = z.string().uuid()
const cents = z.number().int().min(PRICE_MIN_CENTS).max(PRICE_MAX_CENTS)
const tagList = z.array(z.string().max(TAG_MAX + 10)).max(TAGS_MAX)

export const bulkIdsSchema = z.array(id).min(1).max(BULK_MAX)

export const bulkChangeSchema: z.ZodType<BulkChange> = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('preis'),
    rule: z
      .object({
        mode: z.enum(['setzen', 'prozent', 'betrag']),
        value: z.number().int().min(1).max(PRICE_MAX_CENTS),
        direction: z.union([z.literal(1), z.literal(-1)]),
        round: z.enum(['keine', '90', 'ganz']),
      })
      .refine((r) => r.mode !== 'setzen' || (r.value >= PRICE_MIN_CENTS && r.value <= PRICE_MAX_CENTS))
      .refine((r) => r.mode !== 'prozent' || r.value <= (r.direction === -1 ? 90 : 500)),
  }),
  z.object({
    kind: z.literal('bestand'),
    rule: z.object({ mode: z.enum(['setzen', 'aendern']), value: z.number().int().min(-STOCK_MAX).max(STOCK_MAX) }).refine((r) => r.mode !== 'setzen' || r.value >= 0),
  }),
  z.object({ kind: z.literal('sichtbarkeit'), hidden: z.boolean() }),
  z.object({ kind: z.literal('tags'), rule: z.object({ add: tagList, remove: tagList }) }),
  z.object({ kind: z.literal('loeschen') }),
  z.object({
    kind: z.literal('werte'),
    items: z
      .array(
        z.object({
          id,
          priceCents: cents.nullable().optional(),
          variantPrices: z.array(z.object({ id, priceCents: cents.nullable(), custom: z.boolean() })).max(100).optional(),
          stock: z.number().int().min(0).max(STOCK_MAX).optional(),
          hidden: z.boolean().optional(),
          tags: tagList.optional(),
        }),
      )
      .min(1)
      .max(BULK_MAX),
  }),
])

export interface BulkResult {
  ok: boolean
  message?: string
  /** Products as they are now (changed ones). */
  products: Product[]
  deleted: string[]
  skipped: { id: string; reason: string }[]
  failed: { id: string; message: string }[]
  /** To undo; null for deleting (cannot be undone). */
  undo: BulkValues[] | null
}

/** "3 Produkte" / "1 Produkt". */
export const productCount = (n: number) => `${n.toLocaleString('de-DE')} ${n === 1 ? 'Produkt' : 'Produkte'}`
