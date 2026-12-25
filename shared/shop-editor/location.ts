/**
 * PROJ-7 (founder's request 2026-12-25): "Ort" – everything about where the shop is, after the
 * Airbnb "Ort" screen, adapted to LOKALY: the point on the map, what is around the shop, a few
 * words about the neighbourhood, how to get there and sights nearby. The shop is always shown
 * at its exact place (public shops – no "Standortfreigabe").
 * Shared by web, app, tests; the database checks the same rules (shop_save_section).
 */

export interface GeoPoint {
  latitude: number
  longitude: number
}

export interface ShopLocation {
  /** Where the pin stands (null until the address was found on the map) */
  point: GeoPoint | null
  /** Where the address was found; the pin may move at most PIN_RADIUS_M away from it */
  anchor: GeoPoint | null
  surroundings: string[]
  sights: string[]
  neighbourhood: string
  directions: string
}

export const EMPTY_LOCATION: ShopLocation = { point: null, anchor: null, surroundings: [], sights: [], neighbourhood: '', directions: '' }

/** How far the pin may be moved away from the found address (metres) */
export const PIN_RADIUS_M = 150
export const NEIGHBOURHOOD_MAX = 500
export const DIRECTIONS_MAX = 500

/** "Rund um den Laden": switches with a short explanation (like Airbnb's "Rund um die Unterkunft") */
export const SURROUNDINGS: { slug: string; name: string; text?: string }[] = [
  { slug: 'altstadt', name: 'Mitten in der Altstadt', text: 'Dein Laden liegt im historischen Ortskern.' },
  { slug: 'fussgaengerzone', name: 'In der Fußgängerzone', text: 'Kund:innen bummeln ohne Autoverkehr bis vor deine Tür.' },
  { slug: 'marktplatz', name: 'Am Marktplatz' },
  { slug: 'am-wasser', name: 'Direkt am Wasser', text: 'Hafen, See, Fluss oder Strandpromenade liegen in Sichtweite.' },
  { slug: 'hof', name: 'Auf einem Hof', text: 'Dein Laden liegt auf einem Hof oder im Grünen, etwas außerhalb.' },
  { slug: 'werkstatt-hinterhof', name: 'Im Hinterhof', text: 'Der Eingang liegt nicht direkt an der Straße – ein Hinweis bei „Anfahrt“ hilft.' },
  { slug: 'einkaufsstrasse', name: 'Weitere Läden nebenan', text: 'Gut für einen Einkaufsbummel mit mehreren Stationen.' },
  { slug: 'gastronomie', name: 'Café oder Restaurant nebenan', text: 'Kund:innen können den Besuch mit einer Pause verbinden.' },
  { slug: 'ladestation', name: 'Ladesäule für E-Autos in der Nähe' },
  { slug: 'wohnmobil', name: 'Wohnmobil-Stellplatz in der Nähe', text: 'Praktisch für Urlauber:innen auf der Durchreise.' },
]

/** "Ausflugsziele in der Nähe": checkboxes (like Airbnb's "Malerischer Ausblick") – for tourists */
export const SIGHTS: { slug: string; name: string }[] = [
  { slug: 'ostseestrand', name: 'Ostseestrand' },
  { slug: 'see', name: 'See' },
  { slug: 'hafen', name: 'Hafen' },
  { slug: 'altstadt', name: 'Historische Altstadt' },
  { slug: 'schloss', name: 'Schloss oder Herrenhaus' },
  { slug: 'kirche', name: 'Kirche oder Kloster' },
  { slug: 'museum', name: 'Museum oder Galerie' },
  { slug: 'park', name: 'Park oder Garten' },
  { slug: 'wald', name: 'Wald' },
  { slug: 'wanderweg', name: 'Wanderweg' },
  { slug: 'radweg', name: 'Radweg' },
  { slug: 'wochenmarkt', name: 'Wochenmarkt' },
  { slug: 'freizeitpark', name: 'Freizeitpark oder Tierpark' },
  { slug: 'theater', name: 'Theater oder Freilichtbühne' },
]

export const SURROUNDING_SLUGS = SURROUNDINGS.map((s) => s.slug)
export const SIGHT_SLUGS = SIGHTS.map((s) => s.slug)

/** Distance in metres between two points (haversine) */
export function distanceM(a: GeoPoint, b: GeoPoint): number {
  const rad = (d: number) => (d * Math.PI) / 180
  const dLat = rad(b.latitude - a.latitude)
  const dLon = rad(b.longitude - a.longitude)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2
  return 2 * 6371000 * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** Whether the pin is still inside the circle around the found address */
export const pinInside = (pin: GeoPoint, anchor: GeoPoint) => distanceM(pin, anchor) <= PIN_RADIUS_M

/** Line under a row of the "Ort" page: the chosen names, or the hint to add something */
export function listLine(slugs: string[], list: { slug: string; name: string }[]): string {
  const names = list.filter((x) => slugs.includes(x.slug)).map((x) => x.name)
  return names.length ? names.join(', ') : 'Füge Angaben hinzu'
}

export const textLine = (text: string) => (text.trim() ? text.trim().replace(/\s+/g, ' ') : 'Füge Angaben hinzu')

/** The address as one line, e.g. "Markt 7, 23701 Eutin" */
export const addressLine = (a: { street: string; houseNumber: string; postalCode: string; city: string }) =>
  `${a.street} ${a.houseNumber}, ${a.postalCode} ${a.city}`.trim()
