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

/**
 * PROJ-7: What the database function shop_editor_state returns, and how web and app
 * turn it into a Shop. Also the error words of the shop_* functions and their messages.
 */

export const SHOP_MEDIA_BUCKET = 'shop-media'
/** Signed picture addresses in the editor stay valid this long (seconds). */
export const SIGNED_URL_SECONDS = 60 * 60

export interface EditorStateRow {
  shop: {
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
  }
  images: { id: string; kind: ImageKind; storage_path: string; position: number; is_cover: boolean }[]
  special_days: { id: string; kind: 'tag' | 'urlaub'; from: string; to: string; closed: boolean; ranges: TimeRange[]; note: string }[]
  /** Application photos still to copy into shop-media (first open), else null. */
  pending_photos: string[] | null
  today: string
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
    highlights: s.highlights,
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
  }
}

/**
 * Values of a form section in the shape the database compares (shop_section_values):
 * sent as "state when opened", so a change on another device in between is noticed.
 */
export function sectionBase(shop: Shop, section: SectionId): Record<string, unknown> | null {
  switch (section) {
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
