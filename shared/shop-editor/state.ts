import { ALL_HIGHLIGHTS } from '../seller-application/lists'
import type { OpeningHours, TimeRange } from '../seller-application/schemas'
import {
  CONFLICT_MESSAGE,
  FAILED_MESSAGE,
  GALLERY_MAX,
  LOCKED_MESSAGE,
  missingForPublish,
  NEEDS_PHOTO_MESSAGE,
  specialDayProblem,
  type EditorResult,
  type ImageKind,
  type Region,
  type SectionId,
  type Shop,
  type SpecialDraft,
} from './shop'
import { payoutsFromRow, type PayoutRow } from './payouts'
import { EMPTY_LOCATION, type ShopLocation } from './location'
import type { FormSection } from './schemas'
import { EMPTY_RATES, EMPTY_SHIPPING, NEEDS_OPTION_MESSAGE, type ShippingRates, type ShippingSettings } from './shipping'

/**
 * PROJ-7: What the database function shop_editor_state returns, and how web and app
 * turn it into a Shop. Also the error words of the shop_* functions and their messages.
 */

export const SHOP_MEDIA_BUCKET = 'shop-media'
/** Signed picture addresses in the editor stay valid this long (seconds). */
export const SIGNED_URL_SECONDS = 60 * 60

export interface EditorStateRow {
  // PROJ-9: payout status columns (payout_*), see payouts.ts
  shop: PayoutRow & {
    id: string
    name: string
    street: string
    house_number: string
    postal_code: string
    city: string
    region: string | null
    story: string
    main_craft: string
    extra_crafts: string[]
    other_craft: string
    highlights: string[]
    opening_hours: OpeningHours | null
    opening_hours_note: string
    public_phone: string
    show_phone: boolean
    public_email: string
    show_email: boolean
    visibility: 'entwurf' | 'veroeffentlicht'
    published_since: string | null
    slug: string | null
    /** PROJ-7 redesign: when the shop was created (approval), for "Auf LOKALY seit" (missing in older answers) */
    created_at?: string | null
    // PROJ-8: shipping and pickup (missing in older answers: all off)
    ship_enabled?: boolean
    ship_warensendung?: boolean
    ship_ready_from?: number | null
    ship_ready_to?: number | null
    ship_extra_item_cents?: number
    ship_free_from_cents?: number | null
    pickup_enabled?: boolean
    pickup_ready_days?: number | null
    pickup_hold_days?: number
    pickup_note?: string
    // PROJ-7 "Ort" (2026-12-25), missing in older answers: empty
    latitude?: number | null
    longitude?: number | null
    anchor_latitude?: number | null
    anchor_longitude?: number | null
    surroundings?: string[]
    nearby_sights?: string[]
    neighbourhood?: string
    directions?: string
  }
  images: { id: string; kind: ImageKind; storage_path: string; position: number; is_cover: boolean }[]
  special_days: { id: string; kind: 'tag' | 'urlaub'; from: string; to: string; closed: boolean; ranges: TimeRange[]; note: string }[]
  /** Application photos still to copy into shop-media (first open), else null. */
  pending_photos: string[] | null
  today: string
  /** PROJ-8: the central DHL price list (cheapest first), null while there is none. */
  shipping_rates?: ShippingRatesRow | null
  /** PROJ-10: numbers of the own products */
  products?: { online: number; sold_out: number; need_shipping: number } | null
}

export interface ShippingRatesRow {
  tiers: {
    code: string
    name: string
    price_cents: number
    max_weight_g: number
    max_length_cm: number
    max_width_cm: number
    max_height_cm: number
  }[]
  age_check_cents: number | null
  updated_at: string | null
}

type ShopRow = EditorStateRow['shop']

export function shippingFromRow(s: ShopRow): ShippingSettings {
  const d = EMPTY_SHIPPING
  return {
    shipEnabled: s.ship_enabled ?? d.shipEnabled,
    warensendung: s.ship_warensendung ?? d.warensendung,
    readyFrom: s.ship_ready_from ?? d.readyFrom,
    readyTo: s.ship_ready_to ?? d.readyTo,
    extraItemCents: s.ship_extra_item_cents ?? d.extraItemCents,
    freeFromCents: s.ship_free_from_cents ?? d.freeFromCents,
    pickupEnabled: s.pickup_enabled ?? d.pickupEnabled,
    pickupReadyDays: s.pickup_ready_days ?? d.pickupReadyDays,
    pickupHoldDays: s.pickup_hold_days ?? d.pickupHoldDays,
    pickupNote: s.pickup_note ?? d.pickupNote,
  }
}

export function ratesFromRow(row: ShippingRatesRow | null | undefined): ShippingRates {
  if (!row) return EMPTY_RATES
  return {
    tiers: row.tiers.map((t) => ({
      code: t.code,
      name: t.name,
      priceCents: t.price_cents,
      maxWeightG: t.max_weight_g,
      maxCm: [t.max_length_cm, t.max_width_cm, t.max_height_cm],
    })),
    ageCheckCents: row.age_check_cents,
    updatedAt: row.updated_at,
  }
}

const REGIONS: Region[] = ['luebeck', 'ostholstein']

/** `urlFor` gives the address to show a stored picture from (signed in the editor). */
export function shopFromState(state: EditorStateRow, urlFor: (path: string) => string): Shop {
  const s = state.shop
  return {
    id: s.id,
    name: s.name,
    street: s.street,
    houseNumber: s.house_number,
    postalCode: s.postal_code,
    city: s.city,
    region: REGIONS.includes(s.region as Region) ? (s.region as Region) : null,
    story: s.story,
    mainCraft: s.main_craft,
    extraCrafts: s.extra_crafts,
    otherCraft: s.other_craft,
    // Retired highlights (e.g. "Barrierefrei", now its own section) are dropped quietly.
    highlights: s.highlights.filter((slug) => ALL_HIGHLIGHTS.some((h) => h.slug === slug)),
    openingHours: s.opening_hours,
    openingHoursNote: s.opening_hours_note,
    publicPhone: s.public_phone,
    showPhone: s.show_phone,
    publicEmail: s.public_email,
    showEmail: s.show_email,
    images: state.images.map((i) => ({ id: i.id, kind: i.kind, url: urlFor(i.storage_path), position: i.position, isCover: i.is_cover })),
    specialDays: state.special_days.map((d) => ({ ...d })),
    visibility: s.visibility,
    publishedSince: s.published_since,
    slug: s.slug,
    shipping: shippingFromRow(s),
    rates: ratesFromRow(state.shipping_rates),
    payouts: payoutsFromRow(s),
    memberSince: s.created_at ?? null,
    location: locationFromRow(s),
    products: state.products
      ? { online: state.products.online, soldOut: state.products.sold_out, needShipping: state.products.need_shipping }
      : undefined,
  }
}

function locationFromRow(s: EditorStateRow['shop']): ShopLocation {
  const point = (lat?: number | null, lon?: number | null) => (typeof lat === 'number' && typeof lon === 'number' ? { latitude: lat, longitude: lon } : null)
  return {
    point: point(s.latitude, s.longitude),
    anchor: point(s.anchor_latitude, s.anchor_longitude),
    surroundings: s.surroundings ?? EMPTY_LOCATION.surroundings,
    sights: s.nearby_sights ?? EMPTY_LOCATION.sights,
    neighbourhood: s.neighbourhood ?? '',
    directions: s.directions ?? '',
  }
}

/**
 * Values of a form section in the shape the database compares (shop_section_values):
 * sent as "state when opened", so a change on another device in between is noticed.
 */
export function sectionBase(shop: Shop, section: SectionId | FormSection): Record<string, unknown> | null {
  const loc = shop.location ?? EMPTY_LOCATION
  switch (section) {
    case 'standort':
      return {
        latitude: loc.point?.latitude ?? null,
        longitude: loc.point?.longitude ?? null,
        anchorLatitude: loc.anchor?.latitude ?? null,
        anchorLongitude: loc.anchor?.longitude ?? null,
      }
    case 'umgebung':
      return { surroundings: loc.surroundings }
    case 'ausflugsziele':
      return { sights: loc.sights }
    case 'nachbarschaft':
      return { neighbourhood: loc.neighbourhood }
    case 'anfahrt':
      return { directions: loc.directions }
    case 'name':
      return { name: shop.name }
    case 'adresse':
      return { street: shop.street, houseNumber: shop.houseNumber, postalCode: shop.postalCode, city: shop.city }
    case 'geschichte':
      return { story: shop.story }
    case 'gewerk':
      return { mainCraft: shop.mainCraft, extraCrafts: shop.extraCrafts, otherCraft: shop.otherCraft }
    case 'highlights':
      return { highlights: shop.highlights }
    case 'oeffnungszeiten':
      return { openingHours: shop.openingHours, openingHoursNote: shop.openingHoursNote }
    case 'kontakt':
      return { publicPhone: shop.publicPhone, showPhone: shop.showPhone, publicEmail: shop.publicEmail, showEmail: shop.showEmail }
    case 'versand':
      return { ...shop.shipping }
    default:
      return null
  }
}

/** Where a new picture goes: <user id>/<random id>.<jpg|png|webp> in shop-media. */
export function shopMediaPath(userId: string, type: string, id: string): string {
  const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg'
  return `${userId}/${id}.${ext}`
}

export const SHOP_MEDIA_PATH = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/

// --- Errors of the shop_* functions ------------------------------------------------------

/** The word a shop_* function raised (P0001), or null for other failures. */
export function editorErrorWord(error: { code?: string; message?: string } | null | undefined): string | null {
  if (!error || error.code !== 'P0001' || !error.message) return null
  return /^[a-z_]+$/.test(error.message) ? error.message : null
}

export interface ErrorContext {
  /** Current state (to show after a conflict and to explain refused rules). */
  shop?: Shop
  today?: string
  /** The special day that was refused (to name the overlapping entry). */
  entry?: SpecialDraft
  /** Message when the picture or entry is gone. */
  goneMessage?: string
}

/** The result the editor shows for a refusal of the database. */
export function editorErrorResult(word: string | null, ctx: ErrorContext = {}): EditorResult {
  const { shop, today, entry } = ctx
  switch (word) {
    case 'gesperrt':
    case 'no_shop':
    case 'not_authenticated':
      return { ok: false, code: 'gesperrt', message: LOCKED_MESSAGE }
    case 'conflict':
      return { ok: false, code: 'conflict', message: CONFLICT_MESSAGE, shop }
    case 'not_found':
      return { ok: false, code: 'conflict', message: ctx.goneMessage ?? CONFLICT_MESSAGE, shop }
    case 'invalid':
      return { ok: false, code: 'invalid', message: 'Bitte prüfe deine Eingaben.' }
    case 'invalid_file':
      return { ok: false, code: 'regel', message: 'Das Bild ist nicht richtig angekommen. Bitte versuche es erneut.' }
    case 'gallery_full':
      return { ok: false, code: 'regel', message: `Du kannst höchstens ${GALLERY_MAX} Fotos zeigen.` }
    case 'logo_too_big':
      return { ok: false, code: 'regel', message: 'Das Logo ist größer als 5 MB. Bitte wähle ein kleineres.' }
    case 'needs_photo':
      return { ok: false, code: 'regel', message: NEEDS_PHOTO_MESSAGE, shop }
    case 'needs_option':
      return { ok: false, code: 'regel', message: NEEDS_OPTION_MESSAGE, shop }
    case 'missing': {
      const missing = shop ? missingForPublish(shop) : []
      const list = missing.length ? missing.map((m) => m.text).join(', ') : 'Pflichtangaben'
      return { ok: false, code: 'regel', message: `Zum Veröffentlichen fehlt noch: ${list}.`, shop }
    }
    case 'special_invalid':
    case 'special_past':
    case 'special_overlap':
    case 'special_max': {
      const problem = entry && shop && today ? specialDayProblem(entry, shop.specialDays, today) : null
      return { ok: false, code: 'regel', message: problem ?? 'Bitte prüfe Datum, Uhrzeiten und Hinweis.', shop }
    }
    default:
      return { ok: false, code: 'failed', message: FAILED_MESSAGE }
  }
}
