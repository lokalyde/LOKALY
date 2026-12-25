/**
 * PROJ-7 (redesign, 2026-12-22): Interests / hobbies on "Über dich", like Airbnb's host
 * profile. `icon` is a lucide icon name (web); the app maps its own icons.
 * Draft list – later stored as data so LOKALY can extend it without code.
 */

export interface Interest {
  slug: string
  name: string
  icon: string
}

/** How many interests one person can show */
export const INTERESTS_MAX = 20

/** Shown first as chips; the rest under "Alle anzeigen" */
export const FEATURED_INTERESTS = [
  'kochen',
  'backen',
  'gaertnern',
  'wandern',
  'radfahren',
  'segeln',
  'lesen',
  'musik-hoeren',
  'fotografie',
  'kunst',
  'kunsthandwerk',
  'reisen',
  'kaffee',
  'natur',
  'ostsee',
  'flohmaerkte',
  'hunde',
  'yoga',
] as const

export const INTERESTS: Interest[] = [
  { slug: 'angeln', name: 'Angeln', icon: 'Fish' },
  { slug: 'architektur', name: 'Architektur', icon: 'Building2' },
  { slug: 'backen', name: 'Backen', icon: 'CakeSlice' },
  { slug: 'brettspiele', name: 'Brettspiele', icon: 'Dice5' },
  { slug: 'camping', name: 'Camping', icon: 'Tent' },
  { slug: 'design', name: 'Design', icon: 'PenTool' },
  { slug: 'ehrenamt', name: 'Ehrenamt', icon: 'HeartHandshake' },
  { slug: 'familie', name: 'Familie', icon: 'Users' },
  { slug: 'flohmaerkte', name: 'Flohmärkte', icon: 'ShoppingBasket' },
  { slug: 'fotografie', name: 'Fotografie', icon: 'Camera' },
  { slug: 'fussball', name: 'Fußball', icon: 'Trophy' },
  { slug: 'gaertnern', name: 'Gärtnern', icon: 'Sprout' },
  { slug: 'geschichte', name: 'Geschichte', icon: 'ScrollText' },
  { slug: 'handwerken', name: 'Heimwerken', icon: 'Hammer' },
  { slug: 'hunde', name: 'Hunde', icon: 'Dog' },
  { slug: 'katzen', name: 'Katzen', icon: 'Cat' },
  { slug: 'kaffee', name: 'Kaffee', icon: 'Coffee' },
  { slug: 'kino', name: 'Kino', icon: 'Clapperboard' },
  { slug: 'kochen', name: 'Kochen', icon: 'ChefHat' },
  { slug: 'kunst', name: 'Kunst', icon: 'Palette' },
  { slug: 'kunsthandwerk', name: 'Kunsthandwerk', icon: 'Amphora' },
  { slug: 'laufen', name: 'Laufen', icon: 'Footprints' },
  { slug: 'lesen', name: 'Lesen', icon: 'BookOpen' },
  { slug: 'mode', name: 'Mode', icon: 'Shirt' },
  { slug: 'museen', name: 'Museen', icon: 'Landmark' },
  { slug: 'musik-hoeren', name: 'Musik hören', icon: 'Headphones' },
  { slug: 'musik-machen', name: 'Musik machen', icon: 'Guitar' },
  { slug: 'nachhaltigkeit', name: 'Nachhaltigkeit', icon: 'Recycle' },
  { slug: 'naehen', name: 'Nähen und Stricken', icon: 'Scissors' },
  { slug: 'natur', name: 'Natur', icon: 'Trees' },
  { slug: 'ostsee', name: 'Ostsee und Strand', icon: 'Anchor' },
  { slug: 'radfahren', name: 'Radfahren', icon: 'Bike' },
  { slug: 'reisen', name: 'Reisen', icon: 'Plane' },
  { slug: 'schwimmen', name: 'Schwimmen', icon: 'Waves' },
  { slug: 'segeln', name: 'Segeln', icon: 'Sailboat' },
  { slug: 'singen', name: 'Singen', icon: 'Mic' },
  { slug: 'sport', name: 'Sport', icon: 'Dumbbell' },
  { slug: 'sterne', name: 'Sterne beobachten', icon: 'Telescope' },
  { slug: 'tee', name: 'Tee', icon: 'Leaf' },
  { slug: 'theater', name: 'Theater', icon: 'Drama' },
  { slug: 'videospiele', name: 'Videospiele', icon: 'Gamepad2' },
  { slug: 'voegel', name: 'Vögel beobachten', icon: 'Bird' },
  { slug: 'wandern', name: 'Wandern', icon: 'Mountain' },
  { slug: 'wein', name: 'Wein', icon: 'Wine' },
  { slug: 'wintersport', name: 'Wintersport', icon: 'Snowflake' },
  { slug: 'yoga', name: 'Yoga', icon: 'Flower2' },
]

export const interestBySlug = (slug: string) => INTERESTS.find((i) => i.slug === slug)

/** Chips shown in the window: everything chosen first, then the featured ones. */
export function interestChips(chosen: string[]): Interest[] {
  const slugs = [...chosen, ...FEATURED_INTERESTS.filter((s) => !chosen.includes(s))]
  return slugs.map(interestBySlug).filter((i): i is Interest => Boolean(i))
}

/** Search in the full list: ignores case and German umlauts written as ae/oe/ue. */
export function searchInterests(query: string): Interest[] {
  const plain = (text: string) =>
    text
      .toLowerCase()
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss')
  const q = plain(query.trim())
  if (!q) return INTERESTS
  return INTERESTS.filter((i) => plain(i.name).includes(q))
}

/** Adds or removes one interest; refuses a 21st. */
export function toggleInterest(chosen: string[], slug: string): { chosen: string[]; full: boolean } {
  if (chosen.includes(slug)) return { chosen: chosen.filter((s) => s !== slug), full: false }
  if (chosen.length >= INTERESTS_MAX) return { chosen, full: true }
  return { chosen: [...chosen, slug], full: false }
}
