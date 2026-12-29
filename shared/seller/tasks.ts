import { formatDeadline, payoutStatus, requirementLabels, type PayoutStatus } from '../shop-editor/payouts'
import { missingForPublish, type SectionId, type Shop } from '../shop-editor/shop'

/**
 * PROJ-52: Task cards on "Heute" and the list "Erforderlich zum Veröffentlichen".
 * The same rules for web and app; each platform turns a target into its own address.
 */

/** Where a task leads: a section of "Shop bearbeiten" or the payouts in the account settings. */
export type TaskTarget = { kind: 'shop'; section: SectionId } | { kind: 'auszahlungen' } | { kind: 'kontakt' } | { kind: 'produkte' }

export type TaskKind =
  | 'gesperrt'
  | 'zahlungen-gestoppt'
  | 'auszahlungen-pausiert'
  | 'stripe-braucht'
  | 'fertigstellen'
  | 'veroeffentlichen'
  | 'keine-produkte'
  | 'ausverkauft'
  | 'versandangaben'

export interface TaskCard {
  kind: TaskKind
  title: string
  text: string
  /** Red card (stopped or locked) */
  urgent: boolean
  /** Number of open steps ("Laden fertigstellen") */
  count?: number
  target?: TaskTarget
}

/** What "Heute" knows about the seller's shop. */
export type SellerShopState = { kind: 'gesperrt' } | { kind: 'kein-laden' } | { kind: 'laden'; shop: Shop }

export const LOCKED_TITLE = 'Dein Laden ist gesperrt'
export const LOCKED_TEXT = 'Dein Laden ist gerade nicht sichtbar, und du kannst nichts ändern. Bei Fragen schreib uns.'
export const PREPARING_TITLE = 'Dein Laden wird gerade vorbereitet'
export const PREPARING_TEXT = 'Das dauert normalerweise nur einen Moment. Falls das so bleibt, schreib uns bitte.'
export const REQUIRED_TITLE = 'Erforderlich zum Veröffentlichen'

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** One step of "Erforderlich zum Veröffentlichen". */
export interface PublishStep {
  id: 'name' | 'adresse' | 'geschichte' | 'fotos' | 'gewerk' | 'versand' | 'produkte' | 'auszahlungen'
  title: string
  done: boolean
  /** Short hint when the step is open (e.g. "noch 40 Zeichen") */
  hint?: string
  target: TaskTarget
}

const STEP_TITLES: Record<PublishStep['id'], string> = {
  fotos: 'Fotos',
  name: 'Ladenname',
  geschichte: 'Geschichte',
  adresse: 'Adresse',
  gewerk: 'Gewerk',
  versand: 'Versand und Abholung',
  produkte: 'Erstes Produkt einstellen',
  auszahlungen: 'Auszahlungen einrichten',
}

/** Order of the steps (same as the cards in "Shop bearbeiten", payouts last). */
const STEP_ORDER: PublishStep['id'][] = ['fotos', 'name', 'geschichte', 'adresse', 'gewerk', 'versand', 'produkte', 'auszahlungen']

/** All steps needed for publishing, each with its state. */
export function publishSteps(shop: Shop): PublishStep[] {
  const missing = missingForPublish(shop)
  return STEP_ORDER.map((id) => {
    const open = missing.find((m) => m.section === id)
    const target: TaskTarget = id === 'auszahlungen' ? { kind: 'auszahlungen' } : id === 'produkte' ? { kind: 'produkte' } : { kind: 'shop', section: id }
    const step: PublishStep = { id, title: STEP_TITLES[id], done: !open, target }
    if (open && id === 'geschichte') {
      const rest = /noch (\d+)/.exec(open.text)?.[1]
      if (rest) step.hint = `Noch ${rest} Zeichen`
    }
    return step
  })
}

export const openSteps = (shop: Shop) => publishSteps(shop).filter((s) => !s.done)

/** The task cards for "Heute" (and the top card of "Shop bearbeiten"), most urgent first. */
export function taskCards(state: SellerShopState): TaskCard[] {
  if (state.kind === 'gesperrt') {
    return [{ kind: 'gesperrt', title: LOCKED_TITLE, text: LOCKED_TEXT, urgent: true, target: { kind: 'kontakt' } }]
  }
  if (state.kind === 'kein-laden') return []

  const { shop } = state
  const cards: TaskCard[] = []
  const status: PayoutStatus = payoutStatus(shop.payouts)
  const published = shop.visibility === 'veroeffentlicht'

  if (status === 'gestoppt' || status === 'abgelehnt') {
    cards.push({
      kind: 'zahlungen-gestoppt',
      title: status === 'abgelehnt' ? 'Stripe kann dein Konto nicht freischalten' : 'Zahlungen gestoppt',
      text:
        status === 'abgelehnt'
          ? 'Dein Laden kann deshalb nicht verkaufen. Schreib uns, dann schauen wir gemeinsam, was zu tun ist.'
          : published
            ? 'Stripe nimmt gerade keine Zahlungen an. Deine Produkte sind nicht bestellbar, bis du die fehlenden Angaben nachreichst.'
            : 'Stripe nimmt für dein Konto noch keine Zahlungen an. Reich bitte die fehlenden Angaben nach.',
      urgent: true,
      target: status === 'abgelehnt' ? { kind: 'kontakt' } : { kind: 'auszahlungen' },
    })
  } else if (status === 'auszahlungen_pausiert') {
    cards.push({
      kind: 'auszahlungen-pausiert',
      title: 'Auszahlungen pausiert',
      text: 'Kund:innen können weiter bestellen, das Geld sammelt sich in deinem Guthaben. Prüf bitte dein Bankkonto.',
      urgent: true,
      target: { kind: 'auszahlungen' },
    })
  } else if (status === 'braucht_etwas') {
    const what = requirementLabels(shop.payouts.requirements).join(', ')
    const until = shop.payouts.deadline ? ` bis zum ${formatDeadline(shop.payouts.deadline)}` : ''
    cards.push({
      kind: 'stripe-braucht',
      title: 'Stripe braucht etwas von dir',
      text: `Bitte reich${until} nach: ${what}. Dein Laden verkauft so lange normal weiter.`,
      urgent: false,
      target: { kind: 'auszahlungen' },
    })
  }

  if (published && shop.products) cards.push(...productCards(shop.products))

  if (!published) {
    const open = openSteps(shop)
    if (open.length > 0) {
      cards.push({
        kind: 'fertigstellen',
        title: 'Laden fertigstellen',
        text: REQUIRED_HINT,
        urgent: false,
        count: open.length,
      })
    } else {
      cards.push({
        kind: 'veroeffentlichen',
        title: 'Laden veröffentlichen',
        text: 'Alles ist bereit. Ein Klick, und Kund:innen sehen deinen Laden.',
        urgent: false,
      })
    }
  }
  return cards
}

export const REQUIRED_HINT = 'Für die Veröffentlichung erforderlich'

/** PROJ-10: Hints about the products of a published shop. */
function productCards(products: NonNullable<Shop['products']>): TaskCard[] {
  const cards: TaskCard[] = []
  const target: TaskTarget = { kind: 'produkte' }
  if (products.online === 0) {
    cards.push({ kind: 'keine-produkte', title: 'Keine sichtbaren Produkte', text: 'Dein Laden hat gerade keine sichtbaren Produkte.', urgent: true, target })
  } else if (products.soldOut > 0) {
    const text = products.soldOut === 1 ? '1 Produkt ist ausverkauft. Füll den Bestand auf, damit Kund:innen es wieder bestellen können.' : `${products.soldOut} Produkte sind ausverkauft. Füll den Bestand auf, damit Kund:innen sie wieder bestellen können.`
    cards.push({ kind: 'ausverkauft', title: 'Ausverkauft', text, urgent: false, target })
  }
  if (products.needShipping > 0) {
    const text = products.needShipping === 1 ? '1 Produkt braucht noch Gewicht und Maße für den Versand.' : `${products.needShipping} Produkte brauchen noch Gewicht und Maße für den Versand.`
    cards.push({ kind: 'versandangaben', title: 'Versandangaben fehlen', text, urgent: false, target })
  }
  return cards
}

/** "2 Schritte offen" */
export const openStepsLabel = (n: number) => `${plural(n, 'Schritt', 'Schritte')} offen`

// --- Orders on "Heute" (2026-12-24) ---------------------------------------------------------

/** The four filters above the orders, in the founder's order */
export type OrderTab = 'neu' | 'vergangen' | 'zustellung' | 'storniert'
export const ORDER_TABS: { id: OrderTab; label: string }[] = [
  { id: 'neu', label: 'Neu' },
  { id: 'vergangen', label: 'Vergangen' },
  { id: 'zustellung', label: 'In Zustellung' },
  { id: 'storniert', label: 'Storniert' },
]

/** Big line and text in the grey box while a filter has no orders */
export function orderEmptyText(state: SellerShopState, tab: OrderTab): { title: string; text: string } {
  const published = state.kind === 'laden' && state.shop.visibility === 'veroeffentlicht'
  if (tab === 'neu') {
    return published
      ? { title: 'Du hast keine neuen Bestellungen', text: 'Lade zunächst einige Produkte hoch, dann können Kund:innen bei dir bestellen.' }
      : { title: 'Du hast noch keine Bestellungen', text: 'Richte zunächst deinen Shop ein und veröffentliche ihn.' }
  }
  if (tab === 'vergangen') return { title: 'Noch nichts abgeschlossen', text: 'Hier erscheinen Bestellungen, die abgeholt oder angekommen sind.' }
  if (tab === 'zustellung') return { title: 'Gerade ist nichts unterwegs', text: 'Versendete Bestellungen siehst du hier, bis sie ankommen.' }
  return { title: 'Nichts storniert', text: 'Stornierte Bestellungen erscheinen hier.' }
}

// --- Greeting and "Deine nächsten Schritte" (2026-12-23) ------------------------------------

/**
 * Greeting by the hour in Germany: morning 5–10, day 11–17, evening 18–22, at night "Hallo".
 */
export function greeting(hour: number, firstName: string | null): string {
  const word = hour >= 5 && hour < 11 ? 'Guten Morgen' : hour >= 11 && hour < 18 ? 'Guten Tag' : hour >= 18 && hour < 23 ? 'Guten Abend' : 'Hallo'
  return firstName ? `${word}, ${firstName}!` : `${word}!`
}

/** Hour (0–23) in Germany for a moment in time. */
export function berlinHour(at: Date): number {
  const hour = new Intl.DateTimeFormat('de-DE', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Europe/Berlin' }).format(at)
  return Number.parseInt(hour, 10) % 24
}

export const NEXT_STEPS_TITLE = 'Deine nächsten Schritte'
export const NEXT_STEPS_TEXT = 'Noch ein paar Angaben, dann kannst du deinen Laden veröffentlichen.'
export const NEXT_STEPS_DONE_TEXT = 'Alles erledigt. Du kannst deinen Laden jetzt veröffentlichen.'
export const WELCOME_TEXT = 'Kund:innen können bei dir bestellen, sobald du deinen Laden veröffentlichst. So bereitest du alles vor.'
/** Second line of the heading while the shop is not published: "Guten Morgen, Kim! Richte jetzt deinen Shop ein." */
export const SETUP_LINE = 'Richte jetzt deinen Shop ein.'
/** Under the greeting once the shop is published */
export const DASHBOARD_TEXT = 'Hier organisierst du deinen Shop, behältst dein Team im Blick und vernetzt dich mit der LOKALY-Community.'

/** Card texts of the steps in the band "Deine nächsten Schritte". */
export const STEP_CARDS: Record<PublishStep['id'], { title: string; text: string }> = {
  fotos: { title: 'Fotos hinzufügen', text: 'Zeig deinen Laden und deine Werkstatt' },
  name: { title: 'Ladennamen festlegen', text: 'So finden dich Kund:innen' },
  geschichte: { title: 'Deine Geschichte erzählen', text: 'Was deinen Laden besonders macht' },
  adresse: { title: 'Adresse angeben', text: 'Damit man dich vor Ort findet' },
  gewerk: { title: 'Gewerk wählen', text: 'Woran du in deiner Werkstatt arbeitest' },
  versand: { title: 'Versand und Abholung festlegen', text: 'Wie deine Produkte ankommen' },
  produkte: { title: 'Erstes Produkt einstellen', text: 'Zeig, was du in deiner Werkstatt herstellst' },
  auszahlungen: { title: 'Auszahlungen einrichten', text: 'Damit dein Geld bei dir ankommt' },
}

/** At most this many cards in the band, so the computer needs no sideways scrolling (2026-12-23). */
export const NEXT_STEPS_MAX = 6

/**
 * The steps for the band: finished ones move to the front, otherwise the usual order. At most
 * six; open steps always win the places, finished ones fill the rest (the latest ones).
 */
export function nextSteps(shop: Shop, max = NEXT_STEPS_MAX): PublishStep[] {
  const steps = publishSteps(shop)
  const open = steps.filter((s) => !s.done).slice(0, max)
  const room = max - open.length
  const done = room > 0 ? steps.filter((s) => s.done).slice(-room) : []
  return [...done, ...open]
}
