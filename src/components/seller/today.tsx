'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ClipboardList,
  Hammer,
  Headset,
  Landmark,
  LayoutGrid,
  ListChecks,
  Lock,
  MapPin,
  RefreshCw,
  Scale,
  ScrollText,
  Store,
  Tags,
  Truck,
  Package,
  Users,
  type LucideIcon,
} from 'lucide-react'
import {
  DASHBOARD_TEXT,
  greeting,
  NEXT_STEPS_DONE_TEXT,
  NEXT_STEPS_TEXT,
  nextSteps,
  ORDER_TABS,
  orderEmptyText,
  PREPARING_TEXT,
  PREPARING_TITLE,
  SETUP_LINE,
  STEP_CARDS,
  taskCards,
  type OrderTab,
  type PublishStep,
  type SellerShopState,
  type TaskCard,
} from '@shared/seller/tasks'
import type { TeamMember } from '@shared/shop-editor/team'
import { LoadingDots } from '@/components/loading-dots'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { publishShop } from '@/lib/shop-editor/actions'
import { cn } from '@/lib/utils'
import { sectionHref, targetHref } from '@/components/shop-editor/texts'
import { TeamAvatar, teamKey } from '@/components/shop-editor/team-section'
import { useTabStorage } from '@/components/shop-editor/use-tab-storage'
import { cover } from '@shared/shop-editor/shop'
import { Insights, SOFT_CARD } from './insights'
import { ORDER_ICONS } from './order-icons'

/**
 * PROJ-52: "Heute". Built after the founder's Bubble screens (2026-12-24): while the shop is
 * not published the page opens with the band of steps and "Guten Morgen, Kim! Richte jetzt
 * deinen Shop ein."; then orders (3D filters), "Einblicke", "Dein Team", "Wir sind für dich da"
 * and "Starthilfe und Tipps".
 */
export function Today({ state, firstName, hour, today }: { state: SellerShopState | 'fehler'; firstName: string | null; hour: number; today: string }) {
  const [tab, setTab] = React.useState<OrderTab>('neu')
  const shopId = state !== 'fehler' && state.kind === 'laden' ? state.shop.id : null
  // Team lives in this browser tab until PROJ-54 stores it (same key as "Shop bearbeiten · Team").
  const [team] = useTabStorage<TeamMember[]>(shopId ? teamKey(shopId) : 'lokaly:team:-', [])

  if (state === 'fehler') return <Unreachable />

  // "Laden fertigstellen" is gone from here: the band of steps above says the same (2026-12-24).
  const cards = taskCards(state).filter((c) => c.kind !== 'fertigstellen')
  const unpublished = state.kind === 'laden' && state.shop.visibility !== 'veroeffentlicht'
  const steps = state.kind === 'laden' ? nextSteps(state.shop) : []
  // Until the shop is published the page opens with the band of steps.
  const showSteps = unpublished && steps.length > 0
  const hello = greeting(hour, firstName)

  return (
    <main className="w-full pb-20">
      {showSteps ? (
        <NextSteps steps={steps} hello={hello} />
      ) : (
        <div className="mx-auto w-full max-w-[1220px] px-6 pt-8 md:px-10 md:pt-16">
          <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.02em] text-ink md:text-[32px]">{hello}</h1>
          {state.kind === 'laden' && <p className="mt-2 max-w-[600px] text-base leading-relaxed text-pebble">{DASHBOARD_TEXT}</p>}
          {state.kind === 'kein-laden' && (
            <section className="mt-8 rounded-2xl bg-paper p-6 motion-safe:animate-fade-in">
              <h2 className="text-lg font-semibold text-ink">{PREPARING_TITLE}</h2>
              <p className="mt-1 text-base text-pebble">{PREPARING_TEXT}</p>
            </section>
          )}
        </div>
      )}

      <div className="mx-auto w-full max-w-[1220px] px-6 md:px-10">
        {cards.length > 0 && (
          <ul aria-label="Deine Aufgaben" className="-mx-6 mt-10 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-2 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
            {cards.map((card) => (
              <li key={card.kind} className="w-[85%] max-w-[320px] shrink-0 snap-start md:w-[293px]">
                <TaskCardView card={card} />
              </li>
            ))}
          </ul>
        )}

        <Orders state={state} tab={tab} onTab={setTab} />
        <Insights today={today} team={team} coverUrl={state.kind === 'laden' ? cover(state.shop)?.url ?? null : null} />
        {team.length > 0 && <TeamRow team={team} />}
        <HelpCards />
        <Tips />
      </div>

    </main>
  )
}

const sectionTitle = 'text-[22px] font-semibold tracking-[-0.02em] text-ink'

/** "Bestellungen": four 3D filters and a grey box while there are none (orders come with PROJ-16). */
function Orders({ state, tab, onTab }: { state: SellerShopState; tab: OrderTab; onTab: (tab: OrderTab) => void }) {
  return (
    <section aria-labelledby="bestellungen" className="mt-10 md:mt-14">
      <h2 id="bestellungen" className={sectionTitle}>
        Bestellungen
      </h2>
      <Tabs value={tab} onValueChange={(value) => onTab(value as OrderTab)} className="mt-5">
        <div className="-mx-6 overflow-x-auto px-6 py-2 md:mx-0 md:px-0">
          <TabsList aria-label="Bestellungen filtern" className="flex h-auto w-max justify-start gap-3 bg-transparent p-0">
            {/* Separate 3D buttons (founder's reference 2026-12-23): the chosen one is pressed in. */}
            {ORDER_TABS.map(({ id, label }) => {
              const Icon = ORDER_ICONS[id]
              return (
                <TabsTrigger key={id} value={id} className={cn(SWITCH_3D, 'group inline-flex items-center gap-2 pl-4')}>
                  <Icon className="h-[17px] w-[17px]" />
                  {label} (0)
                </TabsTrigger>
              )
            })}
          </TabsList>
        </div>
        {ORDER_TABS.map(({ id }) => (
          <TabsContent key={id} value={id} className="mt-6 focus-visible:ring-offset-0">
            <div aria-live="polite" className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl bg-paper px-6 py-10 text-center motion-safe:animate-tab-in md:min-h-[240px]">
              <ClipboardList className="h-8 w-8 text-ink" strokeWidth={1.5} aria-hidden="true" />
              <p className="mt-4 max-w-[420px] text-[20px] font-semibold leading-tight tracking-[-0.02em] text-ink">{orderEmptyText(state, id).title}</p>
              <p className="mt-2 max-w-[360px] text-[15px] leading-relaxed text-pebble">{orderEmptyText(state, id).text}</p>
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  )
}

/** "Dein Team": a card per person with photo, first name, task and "Bearbeiten". */
function TeamRow({ team }: { team: TeamMember[] }) {
  return (
    <section aria-labelledby="dein-team" className="mt-12 md:mt-16">
      <h2 id="dein-team" className={sectionTitle}>
        Dein Team
      </h2>
      <ul className="-mx-6 mt-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-4 pt-1 md:mx-0 md:mt-6 md:grid md:grid-cols-3 md:overflow-visible md:px-0 lg:grid-cols-6">
        {team.map((member) => (
          <li key={member.id} className="w-[44%] max-w-[200px] shrink-0 snap-start motion-safe:animate-rise-in md:w-auto md:max-w-none">
            <div className={cn(SOFT_CARD, 'h-full p-5')}>
              <TeamAvatar photo={member.photo} name={member.firstName} className="h-16 w-16 text-xl" />
              <p className="mt-4 truncate text-base font-semibold text-ink">{member.firstName}</p>
              <p className="truncate text-sm text-pebble">{member.jobTitle || 'Im Team'}</p>
              <Link href={sectionHref('team')} className="mt-3 inline-block text-sm font-semibold text-ink underline underline-offset-4 hover:text-pebble">
                Bearbeiten
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Small grey mark on cards whose page does not exist yet */
function Soon() {
  return <span className="ml-auto shrink-0 self-start rounded-full bg-snow px-2.5 py-1 text-xs font-medium text-pebble shadow-[0_0_0_1px_rgba(0,0,0,0.06)]">Bald</span>
}

/** "Wir sind für dich da": club (PROJ-42) and support (PROJ-24) – shown already, linked once those exist. */
function HelpCards() {
  const cards = [
    { icon: Users, title: 'Deinem lokalen Verkäufer:innen-Club beitreten', text: 'Vernetze dich mit anderen Verkäufer:innen und der LOKALY-Community.' },
    { icon: Headset, title: 'Kontaktiere unseren Support', text: 'Als neue:r Verkäufer:in bekommst du mit einem Klick Unterstützung von unserem Team.' },
  ]
  return (
    <section aria-labelledby="fuer-dich-da" className="mt-12 md:mt-16">
      <h2 id="fuer-dich-da" className={sectionTitle}>
        Wir sind für dich da
      </h2>
      <ul className="mt-5 grid gap-4 md:grid-cols-2">
        {cards.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-4 rounded-[24px] bg-snow p-5 shadow-[0_0_0_1px_rgba(0,0,0,0.03),0_6px_18px_rgba(0,0,0,0.08)] md:p-6">
            <Icon className="mt-0.5 h-6 w-6 shrink-0 text-ink" strokeWidth={1.5} aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-base font-semibold leading-snug text-ink">{title}</span>
              <span className="mt-1 block text-sm leading-relaxed text-pebble">{text}</span>
            </span>
            <Soon />
          </li>
        ))}
      </ul>
    </section>
  )
}

/** "Starthilfe und Tipps": four article cards (articles come with the Hilfe-Center, PROJ-24). Tealy pictures stand in for photos. */
function Tips() {
  const tips: { title: string; icon: LucideIcon; tone: string }[] = [
    { title: 'Deine Checkliste, um auf LOKALY loszulegen', icon: ListChecks, tone: 'bg-[linear-gradient(135deg,#00626d_0%,#0d7c88_100%)] text-white' },
    { title: 'So funktionieren Kategorien auf LOKALY', icon: LayoutGrid, tone: 'bg-[linear-gradient(135deg,#e6f2f3_0%,#cfe6e8_100%)] text-tealy' },
    { title: 'So kannst du Produktpreise vergleichen', icon: Scale, tone: 'bg-[linear-gradient(135deg,#0d7c88_0%,#2a9eab_100%)] text-white' },
    { title: 'Lege Preise für Produkte mit Varianten fest', icon: Tags, tone: 'bg-[linear-gradient(135deg,#f3efe8_0%,#e8e1d6_100%)] text-tealy' },
  ]
  return (
    <section aria-labelledby="tipps" className="mt-12 md:mt-16">
      <h2 id="tipps" className={sectionTitle}>
        Starthilfe und Tipps
      </h2>
      <ul className="-mx-6 mt-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-6 pt-1 md:mx-0 md:mt-6 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-4">
        {tips.map(({ title, icon: Icon, tone }) => (
          <li key={title} className={cn(SOFT_CARD, 'w-[78%] max-w-[300px] shrink-0 snap-start overflow-hidden md:w-auto md:max-w-none')}>
            <div className={cn('relative flex aspect-[4/3] items-center justify-center', tone)}>
              <Icon className="h-12 w-12" strokeWidth={1.25} aria-hidden="true" />
              <span className="absolute left-4 top-4">
                <Soon />
              </span>
            </div>
            <p className="p-4 text-base font-semibold leading-snug text-ink md:p-5">{title}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

/**
 * 3D switch buttons, measured from the founder's reference picture (2026-12-23), no icons.
 *
 * Standing out: inside light grey at the top turning white towards the bottom; a white light
 * edge on top; a thin outline; at the bottom a darker edge with a short soft shadow and a faint
 * halo at the sides.
 * Pressed in (chosen): grey that gets a little darker towards the bottom; a sharp dark edge at
 * the top that fades softly inwards, slight inner shade at the sides, and a white light edge
 * below the button.
 * Edges slightly blurred so the buttons blend into the surface (2026-12-23).
 * The change is soft with a tiny spring (350 ms), not slow.
 */
const RAISED =
  'bg-[linear-gradient(180deg,#efefef_0%,#f6f6f6_25%,#fdfdfd_60%,#ffffff_100%)] shadow-[inset_0_1px_1px_rgba(255,255,255,1),inset_0_-3px_4px_-1px_rgba(0,0,0,0.09),0_0_1.5px_rgba(0,0,0,0.22),0_1px_1.5px_rgba(0,0,0,0.12),0_3px_7px_rgba(0,0,0,0.09),0_0_4px_rgba(0,0,0,0.04)]'
const RAISED_HOVER =
  'hover:shadow-[inset_0_1px_1px_rgba(255,255,255,1),inset_0_-3px_4px_-1px_rgba(0,0,0,0.09),0_0_1.5px_rgba(0,0,0,0.22),0_1px_1.5px_rgba(0,0,0,0.12),0_4px_10px_rgba(0,0,0,0.11),0_0_4px_rgba(0,0,0,0.04)]'
const PRESSED =
  'data-[state=active]:bg-[linear-gradient(180deg,#f3f3f3_0%,#f1f1f1_55%,#eaeaea_100%)] data-[state=active]:shadow-[inset_0_2px_3px_rgba(0,0,0,0.15),inset_0_7px_12px_-3px_rgba(0,0,0,0.14),inset_5px_3px_9px_-5px_rgba(0,0,0,0.11),inset_-5px_3px_9px_-5px_rgba(0,0,0,0.08),inset_0_0_1.5px_rgba(0,0,0,0.12),0_0_1.5px_rgba(0,0,0,0.10),0_-1px_3px_rgba(0,0,0,0.05),0_1px_1px_rgba(255,255,255,1),0_2px_3px_rgba(255,255,255,0.8)]'

const SWITCH_3D = cn(
  // Flatter than before (44 px high): the text fills the button as in the reference
  'rounded-full px-5 py-2 text-[15px] font-normal text-ink',
  'transition-[box-shadow,background-color,transform] [transition-duration:350ms] [transition-timing-function:cubic-bezier(0.34,1.25,0.5,1)] motion-reduce:transition-none',
  'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
  RAISED,
  RAISED_HOVER,
  'active:scale-[0.97]',
  PRESSED,
  'data-[state=active]:scale-[0.99] data-[state=active]:text-ink',
)

/** The step cards come in one after another on every load (2026-12-24); written out for Tailwind */
const CARD_DELAY = [
  'motion-safe:[animation-delay:120ms]',
  'motion-safe:[animation-delay:220ms]',
  'motion-safe:[animation-delay:320ms]',
  'motion-safe:[animation-delay:420ms]',
  'motion-safe:[animation-delay:520ms]',
  'motion-safe:[animation-delay:620ms]',
  'motion-safe:[animation-delay:720ms]',
]

const STEP_ICON: Record<PublishStep['id'], LucideIcon> = {
  fotos: Camera,
  name: Store,
  geschichte: ScrollText,
  adresse: MapPin,
  gewerk: Hammer,
  versand: Truck,
  produkte: Package,
  auszahlungen: Landmark,
}

/**
 * Band "Deine nächsten Schritte" like Airbnb's "Your next steps": a row of cards on a Tealy
 * gradient (placeholder for a picture). Finished steps come first; a click leads to the step.
 */
function NextSteps({ steps, hello }: { steps: PublishStep[]; hello: string }) {
  return (
    <section aria-labelledby="naechste-schritte" className="bg-[linear-gradient(120deg,#00626d_0%,#0d7c88_45%,#2a9eab_100%)] py-10 md:py-16">
      <div className="mx-auto w-full max-w-[1220px] px-6 md:px-10">
        {/* The page's heading: "Guten Morgen, Kim! Richte jetzt deinen Shop ein." */}
        <h1 id="naechste-schritte" className="text-[26px] font-semibold leading-tight tracking-[-0.02em] text-white md:text-[32px]">
          {hello} <span className="block">{SETUP_LINE}</span>
        </h1>
        <p className="mt-2 text-base text-white/85">{steps.some((s) => !s.done) ? NEXT_STEPS_TEXT : NEXT_STEPS_DONE_TEXT}</p>
        <ul className="-mx-6 mt-8 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-2 md:-mx-10 md:scroll-px-10 md:px-10 lg:mx-0 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-0">
          {steps.map((step, index) => {
            const Icon = step.done ? CheckCircle2 : STEP_ICON[step.id]
            const href = targetHref(step.target) ?? '#'
            const card = STEP_CARDS[step.id]
            return (
              <li key={step.id} className={cn('w-[160px] shrink-0 snap-start motion-safe:animate-card-in lg:w-auto', CARD_DELAY[index])}>
                <Link
                  href={href}
                  className={cn(
                    // Flat white card with a soft shadow, no 3D edges (founder's request 2026-12-24)
                    'bg-snow shadow-[0_6px_18px_rgba(0,0,0,0.14)]',
                    // Portrait cards, 3 wide : 4 high (founder's request 2026-12-23)
                    'flex aspect-[3/4] flex-col rounded-2xl p-4 text-left transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-tealy motion-reduce:hover:translate-y-0',
                  )}
                >
                  <Icon className={cn('h-7 w-7', step.done ? 'text-tealy' : 'text-ink')} strokeWidth={1.5} aria-hidden="true" />
                  <span className="mt-4 text-base font-semibold leading-snug text-ink">{card.title}</span>
                  <span className={cn('mt-1.5 text-sm leading-snug', step.done ? 'font-medium text-tealy' : 'text-pebble')}>
                    {step.done ? 'Erledigt' : step.hint ?? card.text}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

const cardBase =
  'flex h-full w-full flex-col items-start rounded-xl border p-4 text-left transition-[box-shadow,transform] duration-200 motion-safe:animate-rise-in'
const clickable = 'hover:shadow-[0_6px_16px_rgba(0,0,0,0.10)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

/** Small card like Airbnb's "Verify your identity · Required to publish · Get started". */
function TaskCardView({ card }: { card: TaskCard }) {
  const Icon = card.kind === 'gesperrt' ? Lock : AlertCircle
  const red = card.urgent
  const tone = card.urgent ? 'border-destructive/30 bg-destructive/5' : 'border-linen bg-snow'
  const action = card.kind === 'veroeffentlichen' ? null : card.target?.kind === 'kontakt' ? null : 'Ansehen'
  const body = (
    <span className="flex w-full items-center justify-between gap-4">
      <span className="min-w-0">
        <span className="block text-[15px] font-medium text-ink">{card.title}</span>
        <span className={cn('mt-0.5 block text-sm', red ? 'text-destructive' : 'text-pebble')}>
          {card.text}
        </span>
      </span>
      <Icon className={cn('h-6 w-6 shrink-0', red ? 'text-destructive' : 'text-tealy')} strokeWidth={1.5} aria-hidden="true" />
    </span>
  )
  const link = action && <span className="mt-3 text-[15px] font-medium text-ink underline underline-offset-4">{action}</span>

  if (card.kind === 'veroeffentlichen') return <PublishCard card={card} />
  const href = targetHref(card.target)
  if (!href) return <div className={cn(cardBase, tone)}>{body}</div>
  return (
    <Link href={href} className={cn(cardBase, tone, clickable)}>
      {body}
      {link}
    </Link>
  )
}

/**
 * "Laden veröffentlichen": the whole card is the button (no extra button, 2026-12-23). Red
 * exclamation mark in a circle in the top left corner.
 */
function PublishCard({ card }: { card: TaskCard }) {
  const router = useRouter()
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  return (
    <div className="h-full">
      <button
        type="button"
        disabled={busy}
        aria-busy={busy}
        onClick={async () => {
          setBusy(true)
          setError(null)
          try {
            const result = await publishShop()
            if (!result.ok) setError(result.message)
          } catch {
            setError('Das hat nicht geklappt. Bitte versuch es noch einmal.')
          } finally {
            setBusy(false)
            router.refresh()
          }
        }}
        className={cn(cardBase, 'border-linen bg-snow py-3.5', clickable, 'disabled:cursor-wait')}
      >
        <AlertCircle className="h-5 w-5 text-destructive" strokeWidth={1.75} aria-hidden="true" />
        <span className="mt-2 block text-[15px] font-medium text-ink">{busy ? <LoadingDots label="Wird veröffentlicht" /> : card.title}</span>
        <span className="mt-0.5 block text-sm text-pebble">{card.text}</span>
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

function Unreachable() {
  const router = useRouter()
  return (
    <main className="mx-auto flex w-full max-w-md flex-col items-center px-6 py-20 text-center">
      <h1 className="text-[22px] font-medium text-ink">Gerade nicht erreichbar</h1>
      <p className="mt-2 text-base text-pebble">Wir konnten deinen Stand nicht laden. Prüf bitte deine Verbindung.</p>
      <Button variant="outline" onClick={() => router.refresh()} className="mt-6 h-11 rounded-lg px-5">
        <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" /> Erneut versuchen
      </Button>
    </main>
  )
}
