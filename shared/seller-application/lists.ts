/**
 * PROJ-5: Fixed LOKALY lists for the seller application ("Verkäufer:in werden").
 * DRAFT lists from the spec – the backend stores them as data (tables), so LOKALY
 * can extend them without code. These constants are the seed and the fallback.
 * `icon` is a lucide icon name (web); the app maps its own icons.
 */

export interface Craft {
  slug: string
  name: string
  icon: string
}

export const OTHER_CRAFT = 'sonstiges'

export const CRAFTS: Craft[] = [
  { slug: 'keramik', name: 'Keramik und Töpferei', icon: 'Amphora' },
  { slug: 'holz', name: 'Holz und Möbel', icon: 'Axe' },
  { slug: 'textil', name: 'Textil, Mode und Strick', icon: 'Shirt' },
  { slug: 'schmuck', name: 'Schmuck', icon: 'Gem' },
  { slug: 'leder', name: 'Leder', icon: 'Briefcase' },
  { slug: 'glas', name: 'Glas', icon: 'Wine' },
  { slug: 'papier', name: 'Papier, Druck und Buchbinderei', icon: 'BookOpen' },
  { slug: 'kunst', name: 'Kunst und Malerei', icon: 'Palette' },
  { slug: 'naturkosmetik', name: 'Kerzen, Seifen und Naturkosmetik', icon: 'Flame' },
  { slug: 'wohnen', name: 'Wohnen und Deko', icon: 'Lamp' },
  { slug: 'spielzeug', name: 'Spielzeug', icon: 'Puzzle' },
  { slug: 'lebensmittel', name: 'Lebensmittel und Feinkost', icon: 'Wheat' },
  { slug: 'getraenke', name: 'Getränke (auch alkoholisch)', icon: 'GlassWater' },
  { slug: OTHER_CRAFT, name: 'Sonstiges Handwerk', icon: 'Hammer' },
]

export interface Highlight {
  slug: string
  name: string
  icon: string
}

export interface HighlightGroup {
  title: string
  items: Highlight[]
}

export const HIGHLIGHT_GROUPS: HighlightGroup[] = [
  {
    title: 'Gemeinschaft',
    items: [
      { slug: 'inklusiv', name: 'Inklusiver Betrieb', icon: 'HeartHandshake' },
      { slug: 'multikulturell', name: 'Multikulturell', icon: 'Globe' },
      { slug: 'familienbetrieb', name: 'Familienbetrieb', icon: 'Users' },
      { slug: 'frauengefuehrt', name: 'Frauengeführt', icon: 'Venus' },
      { slug: 'ausbildungsbetrieb', name: 'Ausbildungsbetrieb', icon: 'GraduationCap' },
    ],
  },
  {
    title: 'Zugang',
    items: [
      { slug: 'barrierefrei', name: 'Barrierefrei', icon: 'Accessibility' },
      { slug: 'parkplaetze', name: 'Kostenlose Parkplätze', icon: 'SquareParking' },
      { slug: 'fahrrad', name: 'Fahrradstellplätze', icon: 'Bike' },
      { slug: 'oepnv', name: 'Gut mit Bus und Bahn erreichbar', icon: 'BusFront' },
      { slug: 'hunde', name: 'Hunde willkommen', icon: 'Dog' },
    ],
  },
  {
    title: 'Herstellung',
    items: [
      { slug: 'bio', name: 'Bio-zertifiziert', icon: 'Leaf' },
      { slug: 'vegan', name: 'Vegan', icon: 'Sprout' },
      { slug: 'regionale-rohstoffe', name: 'Regionale Rohstoffe', icon: 'MapPin' },
      { slug: 'plastikfrei', name: 'Plastikfrei verpackt', icon: 'Package' },
      { slug: 'reparatur', name: 'Reparaturservice', icon: 'Wrench' },
    ],
  },
  {
    title: 'Im Laden',
    items: [
      { slug: 'werkstatt-zuschauen', name: 'Werkstatt zum Zuschauen', icon: 'Eye' },
      { slug: 'kartenzahlung', name: 'Kartenzahlung', icon: 'CreditCard' },
      { slug: 'kurse', name: 'Kurse und Workshops', icon: 'Presentation' },
    ],
  },
]

export const ALL_HIGHLIGHTS: Highlight[] = HIGHLIGHT_GROUPS.flatMap((g) => g.items)

export const craftName = (slug: string) => CRAFTS.find((c) => c.slug === slug)?.name ?? slug
export const highlightName = (slug: string) => ALL_HIGHLIGHTS.find((h) => h.slug === slug)?.name ?? slug
