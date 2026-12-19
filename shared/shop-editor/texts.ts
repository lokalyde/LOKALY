import type { SectionId } from './shop'

/** PROJ-7: Heading and short line per section, the same on web and app (drafts, see spec "Open Questions"). */
export const SECTION_TEXTS: Record<SectionId, { heading: string; intro: string }> = {
  name: { heading: 'Wie heißt dein Laden?', intro: 'So steht er auf deiner Ladenseite und in der Suche.' },
  adresse: {
    heading: 'Wo ist dein Laden?',
    intro: 'Kund:innen sehen die Adresse auf deiner Ladenseite. Aus der Postleitzahl ergibt sich deine Region.',
  },
  geschichte: {
    heading: 'Erzähl deine Geschichte',
    intro: 'Wie und wo entstehen deine Produkte? Wer steht dahinter? Der Text erscheint so, wie du ihn schreibst, ohne Links.',
  },
  fotos: {
    heading: 'Fotos von Laden und Werkstatt',
    intro: 'Bis zu 10 Fotos. Das Titelbild steht ganz oben auf deiner Ladenseite. Zum Sortieren ziehst du ein Foto an eine andere Stelle.',
  },
  portraet: { heading: 'Porträt', intro: 'Zeig dich gern bei der Arbeit, so lernen Kund:innen dich kennen.' },
  logo: { heading: 'Logo', intro: 'Dein Logo erscheint klein neben dem Ladennamen, rund oder quadratisch.' },
  gewerk: { heading: 'Was stellst du her?', intro: 'Wähle dein Haupt-Gewerk zuerst, dann bis zu 2 weitere.' },
  highlights: { heading: 'Was macht deinen Laden besonders?', intro: 'Wähle alles, was zutrifft.' },
  oeffnungszeiten: { heading: 'Öffnungszeiten', intro: 'Deine regulären Zeiten je Wochentag.' },
  sonderzeiten: {
    heading: 'Sonderzeiten',
    intro: 'Feiertage, verkaufsoffene Sonntage oder Urlaub. Vergangene Einträge verschwinden von selbst.',
  },
  kontakt: {
    heading: 'Kontakt für Kund:innen',
    intro: 'Du entscheidest für jede Angabe selbst, ob sie auf deiner Ladenseite steht.',
  },
  versand: {
    heading: 'Versand und Abholung',
    intro: 'Wie kommen deine Produkte zu Kund:innen? Du brauchst mindestens eine Möglichkeit, um deinen Laden zu veröffentlichen.',
  },
  auszahlungen: {
    heading: 'Auszahlungen',
    intro: 'Damit du Geld aus Bestellungen bekommst, richtest du hier deine Auszahlungen über unseren Zahlungspartner Stripe ein. Du brauchst sie, um deinen Laden zu veröffentlichen.',
  },
  sichtbarkeit: {
    heading: 'Sichtbarkeit',
    intro: 'Veröffentlichte Läden sehen alle auf LOKALY. Offline nehmen kannst du ihn jederzeit, deine Angaben bleiben erhalten.',
  },
}
