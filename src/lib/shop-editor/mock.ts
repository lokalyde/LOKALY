import type { Region, Shop } from '@shared/shop-editor/shop'

/**
 * PROJ-7 FRONTEND STAGE ONLY: the shop editor keeps its changes in the server's memory,
 * so the pages can be built and tried before the new database parts exist. The first
 * open starts from the real shop draft (PROJ-6). /backend replaces this file with the
 * database functions (same shapes, see data.ts and actions.ts). Never used in live.
 */

export interface MockShop {
  shop: Shop
  /** Entries for the seller's history in the admin panel (shown from /backend on). */
  history: { kind: string; at: string; detail: string }[]
}

interface MockState {
  shops: Record<string, MockShop>
  /** Addresses already given to shops (to try the city and "-2" rules). */
  slugs: Set<string>
}

const globalKey = Symbol.for('lokaly.shop-editor.mock')
type GlobalWithMock = typeof globalThis & { [globalKey]?: MockState }

export function mockState(): MockState {
  if (process.env.NEXT_PUBLIC_APP_ENV === 'live') throw new Error('Beispieldaten sind im Live-Betrieb nicht verfügbar.')
  const g = globalThis as GlobalWithMock
  // "toepferei-holm" is taken by a made-up shop, so the city rule can be tried.
  g[globalKey] ??= { shops: {}, slugs: new Set(['toepferei-holm']) }
  return g[globalKey]
}

const LUEBECK = ['23552', '23554', '23556', '23558', '23560', '23562', '23564', '23566', '23568', '23569', '23570']
const OSTHOLSTEIN = [
  '23611', '23617', '23623', '23626', '23669', '23683', '23684', '23689', '23701', '23714', '23715', '23717',
  '23730', '23738', '23743', '23744', '23746', '23747', '23749', '23758', '23769', '23774', '23775', '23777', '23779',
]

/** Same postcode lists as the database (PROJ-5); unknown = outside the start region. */
export function regionFor(postalCode: string): Region | null {
  if (LUEBECK.includes(postalCode)) return 'luebeck'
  if (OSTHOLSTEIN.includes(postalCode)) return 'ostholstein'
  return null
}

const COLORS = ['#7a5c45', '#3f6b5a', '#8b6f47', '#5b6f82', '#9a5b4f', '#4f5d75']

/** Grey-brown sample picture standing in for an application photo. */
export function samplePhoto(label: string, index: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900"><rect width="100%" height="100%" fill="${COLORS[index % COLORS.length]}"/><text x="50%" y="50%" fill="#fff" font-family="sans-serif" font-size="64" text-anchor="middle" dominant-baseline="middle">${label}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export interface DraftRow {
  id: string
  name: string
  street: string
  house_number: string
  postal_code: string
  city: string
  phone: string
  opening_hours: Shop['openingHours']
  opening_hours_note: string
  highlights: string[]
  main_craft: string
  extra_crafts: string[]
  other_craft: string
  story: string
  photo_paths: string[]
  visibility: 'entwurf' | 'veroeffentlicht'
}

/** First open: everything from the application, photos as gallery (first = cover), phone as suggestion. */
export function shopFromDraft(row: DraftRow): Shop {
  const photos = row.photo_paths.length ? row.photo_paths : []
  return {
    id: row.id,
    name: row.name,
    street: row.street,
    houseNumber: row.house_number,
    postalCode: row.postal_code,
    city: row.city,
    region: regionFor(row.postal_code),
    story: row.story,
    mainCraft: row.main_craft,
    extraCrafts: row.extra_crafts,
    otherCraft: row.other_craft,
    highlights: row.highlights,
    openingHours: row.opening_hours ?? null,
    openingHoursNote: row.opening_hours_note,
    publicPhone: row.phone,
    showPhone: false,
    publicEmail: '',
    showEmail: false,
    images: photos.map((_, i) => ({
      id: crypto.randomUUID(),
      kind: 'galerie' as const,
      url: samplePhoto(`Antragsfoto ${i + 1}`, i),
      position: i,
      isCover: i === 0,
    })),
    specialDays: [],
    visibility: 'entwurf',
    publishedSince: null,
    slug: null,
  }
}
