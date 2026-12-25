import type { SectionId } from './shop'

/**
 * PROJ-7 search in "Shop bearbeiten" (founder's request 2026-12-25): for when a setting cannot be
 * found. Every place one can go, with everyday words people might type instead of our titles
 * (e.g. "Urlaub" → Sonderzeiten, "Parkplatz" → Anfahrt).
 */

export interface SearchEntry {
  /** Unique key */
  key: string
  title: string
  /** Where it is, shown under the title */
  where: string
  section: SectionId
  words: string[]
}

export const SEARCH_ENTRIES: SearchEntry[] = [
  { key: 'fotos', title: 'Fotos', where: 'Dein Shop', section: 'fotos', words: ['Bilder', 'Galerie', 'Foto hochladen', 'Kamera', 'Reihenfolge'] },
  { key: 'titelfoto', title: 'Titelfoto', where: 'Dein Shop · Fotos', section: 'fotos', words: ['Titelbild', 'Hauptfoto', 'Vorschaubild'] },
  { key: 'name', title: 'Ladenname', where: 'Dein Shop', section: 'name', words: ['Name', 'Shopname', 'Firmenname', 'umbenennen'] },
  { key: 'geschichte', title: 'Geschichte', where: 'Dein Shop', section: 'geschichte', words: ['Beschreibung', 'Über uns', 'Text', 'Story'] },
  { key: 'ort', title: 'Ort', where: 'Dein Shop', section: 'adresse', words: ['Karte', 'Standort', 'Stecknadel', 'Lage'] },
  {
    key: 'adresse',
    title: 'Adresse',
    where: 'Dein Shop · Ort',
    section: 'adresse',
    words: ['Straße', 'Hausnummer', 'PLZ', 'Postleitzahl', 'Stadt', 'Region', 'umziehen'],
  },
  {
    key: 'anfahrt',
    title: 'Anfahrt',
    where: 'Dein Shop · Ort',
    section: 'adresse',
    words: ['Parken', 'Parkplatz', 'Bus', 'Haltestelle', 'Eingang', 'Wegbeschreibung'],
  },
  {
    key: 'umgebung',
    title: 'Rund um den Laden',
    where: 'Dein Shop · Ort',
    section: 'adresse',
    words: ['Altstadt', 'Fußgängerzone', 'Marktplatz', 'Hinterhof', 'Ladestation', 'Wohnmobil'],
  },
  { key: 'nachbarschaft', title: 'Beschreibung der Nachbarschaft', where: 'Dein Shop · Ort', section: 'adresse', words: ['Nachbarschaft', 'Gegend', 'Umgebung'] },
  {
    key: 'ausflugsziele',
    title: 'Ausflugsziele in der Nähe',
    where: 'Dein Shop · Ort',
    section: 'adresse',
    words: ['Strand', 'Ostsee', 'See', 'Hafen', 'Schloss', 'Museum', 'Sehenswürdigkeiten'],
  },
  { key: 'portraet', title: 'Über dich', where: 'Dein Shop', section: 'portraet', words: ['Porträt', 'Profilfoto', 'Inhaber', 'Inhaberin', 'Vorstellung', 'Interessen'] },
  { key: 'team', title: 'Team', where: 'Dein Shop', section: 'team', words: ['Mitarbeiter', 'Mitarbeiterin', 'Kollegen', 'einladen'] },
  { key: 'logo', title: 'Logo', where: 'Dein Shop', section: 'logo', words: ['Markenzeichen', 'Signet'] },
  { key: 'gewerk', title: 'Gewerk', where: 'Dein Shop', section: 'gewerk', words: ['Handwerk', 'Kategorie', 'Branche'] },
  { key: 'highlights', title: 'Highlights', where: 'Dein Shop', section: 'highlights', words: ['Besonderheiten', 'Merkmale', 'vegan', 'bio', 'regional', 'plastikfrei'] },
  {
    key: 'barrierefreiheit',
    title: 'Angaben zur Barrierefreiheit',
    where: 'Dein Shop',
    section: 'barrierefreiheit',
    words: ['barrierefrei', 'Rollstuhl', 'Stufen', 'Rampe', 'Toilette', 'Kinderwagen'],
  },
  { key: 'oeffnungszeiten', title: 'Öffnungszeiten', where: 'Dein Shop', section: 'oeffnungszeiten', words: ['geöffnet', 'Uhrzeit', 'Ladenzeiten', 'Mittagspause'] },
  {
    key: 'sonderzeiten',
    title: 'Sonderzeiten',
    where: 'Dein Shop',
    section: 'sonderzeiten',
    words: ['Urlaub', 'Feiertage', 'geschlossen', 'Betriebsferien', 'Weihnachten', 'verkaufsoffener Sonntag'],
  },
  {
    key: 'versand',
    title: 'Versand & Abholung',
    where: 'Services',
    section: 'versand',
    words: ['Versandkosten', 'Porto', 'DHL', 'Abholung', 'Click & Collect', 'Lieferzeit', 'versandkostenfrei', 'Warensendung'],
  },
  { key: 'kontakt', title: 'Kontakt', where: 'Rechtliches', section: 'kontakt', words: ['Telefon', 'Telefonnummer', 'E-Mail', 'Erreichbarkeit'] },
  { key: 'sichtbarkeit', title: 'Sichtbarkeit', where: 'Einstellungen', section: 'sichtbarkeit', words: ['veröffentlichen', 'online', 'offline', 'pausieren', 'verbergen'] },
  { key: 'auszahlungen', title: 'Auszahlungen', where: 'Kontoeinstellungen', section: 'auszahlungen', words: ['IBAN', 'Bankkonto', 'Stripe', 'Geld', 'Auszahlungsrhythmus'] },
]

/** Shown before anything is typed */
export const SUGGESTED: string[] = ['oeffnungszeiten', 'sonderzeiten', 'versand', 'titelfoto', 'sichtbarkeit', 'auszahlungen']

export const suggestedEntries = () => SUGGESTED.map((key) => SEARCH_ENTRIES.find((e) => e.key === key)!)

export interface SearchHit {
  entry: SearchEntry
  /** The everyday word that matched, when the title itself did not */
  word: string | null
}

const lower = (s: string) => s.toLocaleLowerCase('de-DE')

/** Where `query` matches `text`: 0 at the start, 1 at the start of a word, 2 inside a word, -1 not at all. */
function matchRank(text: string, query: string): number {
  const t = lower(text)
  const at = t.indexOf(query)
  if (at < 0) return -1
  if (at === 0) return 0
  return new RegExp(`(^|[\\s\\-&·/])${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(t) ? 1 : 2
}

/**
 * Best matches first, at most `limit`: a title starting with the search, then a word in the title,
 * then an everyday word starting with it; matches inside a word come last ("ur" → Urlaub before "zur").
 */
export function searchEditor(query: string, limit = 8): SearchHit[] {
  const q = lower(query.trim())
  if (!q) return []
  const scored: { hit: SearchHit; score: number; order: number }[] = []
  SEARCH_ENTRIES.forEach((entry, order) => {
    const title = matchRank(entry.title, q)
    if (title >= 0) return scored.push({ hit: { entry, word: null }, score: title === 2 ? 3 : title, order })
    let best: { word: string; rank: number } | null = null
    for (const word of entry.words) {
      const rank = matchRank(word, q)
      if (rank >= 0 && (!best || rank < best.rank)) best = { word, rank }
    }
    if (best) scored.push({ hit: { entry, word: best.word }, score: best.rank === 2 ? 4 : 2, order })
  })
  return scored
    .sort((a, b) => a.score - b.score || a.order - b.order)
    .slice(0, limit)
    .map((s) => s.hit)
}

/** The text split into parts, `hit` = exactly matches the search (shown bold). */
export function markMatches(text: string, query: string): { text: string; hit: boolean }[] {
  const q = lower(query.trim())
  if (!q) return [{ text, hit: false }]
  const t = lower(text)
  const parts: { text: string; hit: boolean }[] = []
  let from = 0
  for (let at = t.indexOf(q); at >= 0; at = t.indexOf(q, at + q.length)) {
    if (at > from) parts.push({ text: text.slice(from, at), hit: false })
    parts.push({ text: text.slice(at, at + q.length), hit: true })
    from = at + q.length
  }
  if (from < text.length) parts.push({ text: text.slice(from), hit: false })
  return parts
}
