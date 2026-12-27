'use client'

import * as React from 'react'
import Image from 'next/image'
import { usePathname, useSelectedLayoutSegments } from 'next/navigation'
import {
  Accessibility,
  ArrowLeft,
  CalendarDays,
  Camera,
  ChevronLeft,
  ChevronRight,
  Clock,
  Contact,
  Hammer,
  Image as ImageIcon,
  MapPin,
  ScrollText,
  Settings,
  Sparkles,
  Store,
  Truck,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react'
import {
  cardsOfTab,
  DEFAULT_SECTION,
  EDITOR_TABS,
  isEditorTab,
  tabOf,
  type EditorTab,
  cardSummary,
  editorTitle,
  SETTINGS_SECTIONS,
  sinceLabel,
  type CardSection,
  type EditorSection,
} from '@shared/seller/editor-cards'
import { openSteps, openStepsLabel, publishSteps, REQUIRED_HINT, REQUIRED_TITLE } from '@shared/seller/tasks'
import { gallery, logo, portrait, type Shop, type ShopImage } from '@shared/shop-editor/shop'
import { ALL_HIGHLIGHTS, CRAFTS, OTHER_CRAFT } from '@shared/seller-application/lists'
import { FadeImage } from '@/components/fade-image'
import { listIcon } from '@/components/seller-application/icons'
import { PaneLoading } from '@/components/seller/pane-loading'
import { RequiredSteps } from '@/components/seller/required-steps'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { accessibilitySummary, type AccessibilityAnswers } from '@shared/shop-editor/accessibility'
import { accessibilityKey } from './accessibility-section'
import { TeamCardContent } from './team-section'
import { useTabStorage } from './use-tab-storage'
import { GLASS_LABEL, PHOTO_EDGES_INNER, PHOTO_EDGES_OUTER, RAISED_EDGES, RAISED_FILL, RECESSED } from '@/components/three-d'
import { EditorLink, useEditor } from './editor-provider'
import { EditorSearchRow } from './editor-search'
import { PreviewButton } from './shop-preview'
import { CardMap } from './location-section'
import { SidePanel, SidePanelHost, useSidePanelHost } from './side-panel'
import { EDITOR_PATH, sectionHref, SETTINGS_PATH } from './texts'

const circle =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper text-ink transition-colors hover:bg-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

/** Which part of "Shop bearbeiten" is open, read from the address. */
function useOpenPart() {
  // Next.js may add internal segments such as "__PAGE__"; only real addresses count.
  const segments = useSelectedLayoutSegments().filter((s) => !s.startsWith('__'))
  const settings = segments[0] === 'einstellungen'
  const section = (settings ? segments[1] : segments[0]) as EditorSection | undefined
  return { settings, section }
}

/**
 * PROJ-7 (redesign): Frame of "Shop bearbeiten" like the Airbnb listing editor. Computer:
 * left a column with the cards (or the settings list behind the gear), right the open
 * section. Phone: first only the list; a section opens as its own page from the right.
 */
export function EditorShell({ children }: { children: React.ReactNode }) {
  return (
    <SidePanelHost>
      <ShellFrame>{children}</ShellFrame>
    </SidePanelHost>
  )
}

function ShellFrame({ children }: { children: React.ReactNode }) {
  const { settings, section } = useOpenPart()
  const listOnly = !section
  const panelOpen = useSidePanelHost()?.open ?? false
  const { switching, onClickCapture } = useSwitching()
  // Computer only: the card column can be folded to a narrow strip of pictures and icons (2026-12-26).
  // The settings list always stays wide.
  const [folded, setFolded] = useFolded()
  const mini = folded && !settings

  return (
    <div onClickCapture={onClickCapture} className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1440px] flex-1 md:min-h-[calc(100dvh-80px)]">
      {/* The wrapper carries the sticky position, so the fold button can sit on the column's edge without being cut off. */}
      <div
        className={cn(
          'relative w-full shrink-0 lg:sticky lg:top-[80px] lg:z-20 lg:block lg:h-[calc(100dvh-80px)] lg:w-auto lg:[body:has([data-env-banner])_&]:top-[108px] lg:[body:has([data-env-banner])_&]:h-[calc(100dvh-108px)]',
          listOnly ? 'block' : 'hidden',
        )}
      >
        <aside
          aria-label={settings ? 'Einstellungen' : 'Bereiche deines Ladens'}
          aria-hidden={panelOpen || undefined}
          inert={panelOpen || undefined}
          className={cn(
            'w-full border-linen px-6 pb-44 lg:block lg:h-full lg:overflow-y-auto lg:overflow-x-hidden lg:border-r lg:pb-5 lg:pt-0',
            'lg:transition-[width,padding,opacity,border-color] lg:[transition-duration:500ms] lg:[transition-timing-function:cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none',
            panelOpen
              ? 'lg:w-0 lg:border-transparent lg:px-0 lg:opacity-0'
              : mini
                ? 'lg:w-[104px] lg:px-0 lg:opacity-100 lg:[scrollbar-width:none]'
                : 'lg:w-[440px] lg:px-14 lg:opacity-100 xl:w-[500px] xl:pl-[72px] xl:pr-12',
            // Phone: the card list's sticky head brings 16 px of its own top space
            settings ? 'pt-8' : 'pt-4',
          )}
        >
          {mini ? (
            <MiniList active={(section as CardSection | undefined) ?? DEFAULT_SECTION} />
          ) : (
            /* The card list's top space sits inside its sticky head, so the head docks flush at the column's top edge. */
            <div className={cn('lg:w-[328px] xl:w-[380px]', settings ? 'lg:pt-12' : 'lg:flex lg:min-h-full lg:flex-col')}>
              {settings ? <SettingsList active={section ?? 'sichtbarkeit'} /> : <CardList active={(section as CardSection | undefined) ?? DEFAULT_SECTION} />}
            </div>
          )}
        </aside>
        {!settings && !panelOpen && (
          <button
            type="button"
            onClick={() => setFolded(!folded)}
            aria-label={folded ? 'Bereiche ausklappen' : 'Bereiche einklappen'}
            aria-expanded={!folded}
            title={folded ? 'Ausklappen' : 'Einklappen'}
            className="absolute -right-4 top-[54px] z-40 hidden h-8 w-8 items-center justify-center rounded-full bg-snow text-ink shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_2px_8px_rgba(0,0,0,0.12)] transition-[transform,box-shadow] [transition-duration:200ms] hover:shadow-[0_0_0_1px_rgba(0,0,0,0.1),0_4px_12px_rgba(0,0,0,0.16)] active:scale-[0.92] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:active:scale-100 lg:flex"
          >
            <ChevronLeft
              className={cn('h-4 w-4 transition-transform [transition-duration:500ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none', folded && 'rotate-180')}
              aria-hidden="true"
            />
          </button>
        )}
      </div>
      {/* The open section is the page's main content (landmark for screen readers, 2026-12-27). */}
      <main className={cn('relative min-w-0 flex-1', listOnly ? 'hidden lg:flex' : 'flex')}>
        {switching ? <PaneLoading immediate /> : children}
      </main>
    </div>
  )
}

// --- Folding the card column (computer) ------------------------------------------------------

const FOLD_KEY = 'lokaly:editor-eingeklappt'
const foldListeners = new Set<() => void>()

/** Folded or not, kept in this browser so the editor opens the way it was left. */
function useFolded(): [boolean, (next: boolean) => void] {
  const folded = React.useSyncExternalStore(
    (listener) => {
      foldListeners.add(listener)
      return () => foldListeners.delete(listener)
    },
    () => window.localStorage.getItem(FOLD_KEY) === '1',
    () => false,
  )
  const set = React.useCallback((next: boolean) => {
    try {
      window.localStorage.setItem(FOLD_KEY, next ? '1' : '0')
    } catch {
      // Private mode without storage: folding still works until the page is reloaded
    }
    foldListeners.forEach((listener) => listener())
  }, [])
  return [folded, set]
}

/** Shortest time the three dots stay, so switching always feels the same (like Airbnb). */
const MIN_DOTS_MS = 450

/**
 * Shows the three pulsing dots in the right part as soon as another section is clicked,
 * until the new section is there (and at least a short moment, so they never flicker).
 */
function useSwitching() {
  const pathname = usePathname()
  const { dirty } = useEditor()
  const [target, setTarget] = React.useState<{ href: string; since: number } | null>(null)

  React.useEffect(() => {
    if (!target || pathname !== target.href) return
    const rest = Math.max(0, MIN_DOTS_MS - (Date.now() - target.since))
    const timer = setTimeout(() => setTarget(null), rest)
    return () => clearTimeout(timer)
  }, [pathname, target])

  // Safety net: never keep the dots longer than 8 seconds (e.g. navigation failed).
  React.useEffect(() => {
    if (!target) return
    const timer = setTimeout(() => setTarget(null), 8000)
    return () => clearTimeout(timer)
  }, [target])

  function onClickCapture(event: React.MouseEvent) {
    if (dirty || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = (event.target as HTMLElement).closest('a')
    const href = link?.getAttribute('href')
    if (!href || !href.startsWith(EDITOR_PATH) || href === pathname) return
    // A section that is already shown on the right (default section on /mein-laden/shop) needs no dots.
    if (pathname === EDITOR_PATH && href === sectionHref(DEFAULT_SECTION)) return
    setTarget({ href, since: Date.now() })
  }

  return { switching: target !== null, onClickCapture }
}

// --- Cards ----------------------------------------------------------------------------------

function CardList({ active }: { active?: CardSection }) {
  const { shop, today } = useEditor()
  const published = shop.visibility === 'veroeffentlicht'
  // Tabs "Dein Shop · Services · Rechtliches" (founder's prototype, 2026-12-22). The tab follows
  // the open section, so a link to e.g. "Kontakt" shows the tab "Rechtliches".
  const [tab, setTab] = React.useState<EditorTab>(() => tabOf(active ?? DEFAULT_SECTION))
  // Cards slide in only after a tab change, not when the page opens.
  const [switched, setSwitched] = React.useState(false)
  // Tab pill: which way it last moved (its outer edge leads, the inner side gives a little on arrival)
  const [move, setMove] = React.useState<{ n: number; right: boolean } | null>(null)
  React.useEffect(() => {
    if (active) setTab(tabOf(active))
  }, [active])
  const tabBar = useStickyBelowHeader()
  return (
    <>
      <Tabs
        value={tab}
        onValueChange={(value) => {
          if (!isEditorTab(value)) return
          const index = (id: EditorTab) => EDITOR_TABS.findIndex((t) => t.id === id)
          setMove((m) => ({ n: (m?.n ?? 0) + 1, right: index(value) > index(tab) }))
          setSwitched(true)
          setTab(value)
        }}
      >
        {/* Sticky (2026-12-23): title, status, gear and tabs stay under the page header (phone)
            or at the top of the scrolling column (computer). */}
        <div ref={tabBar} className="sticky top-0 z-30 -mx-4 bg-snow px-4 pb-2 pt-4 lg:!top-0 lg:pt-12">
          {/* No back arrow to "Heute": the area tabs on top (computer) and the bar at the bottom (phone) lead there (2026-12-23).
              The magnifier next to the gear opens the search (2026-12-25). */}
          <EditorSearchRow
            title={
              <>
                <h1 className="whitespace-nowrap text-[26px] font-medium leading-tight tracking-[-0.02em] text-ink">Shop bearbeiten</h1>
                <EditorLink
                  href={sectionHref('sichtbarkeit')}
                  className="mt-1 inline-flex items-center gap-2 rounded-md text-sm text-pebble underline-offset-4 hover:text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className={cn('h-2 w-2 rounded-full', published ? 'bg-emerald-600' : 'bg-mist')} aria-hidden="true" />
                  {published ? 'Veröffentlicht' : 'Nicht veröffentlicht'}
                </EditorLink>
              </>
            }
            trailing={
              <EditorLink href={SETTINGS_PATH} aria-label="Einstellungen" title="Einstellungen" className={circle}>
                <Settings className="h-[18px] w-[18px]" aria-hidden="true" />
              </EditorLink>
            }
          />
          <TabsList aria-label="Bereiche von Shop bearbeiten" className={cn(
              'relative mt-8 grid h-auto w-full grid-cols-3 rounded-[30px] p-[5px] text-pebble',
              RECESSED,
              // A touch lighter than the shared pressed-in track (founder's request 2026-12-25)
              'bg-[linear-gradient(180deg,#f6f6f6_0%,#f4f4f4_55%,#eeeeee_100%)]',
            )}>
            {/* White pill like the prototype. Founder's request 2026-12-25: never wobble past the track's edge –
                it slides without overshoot, and on arrival its trailing inner side gives a little (squeezes
                towards the leading edge, which stays put). */}
            <span
              aria-hidden="true"
              className={cn(
                'absolute inset-y-[5px] left-[5px] w-[calc((100%-10px)/3)] transition-transform [transition-duration:450ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                tab === 'services' && 'translate-x-full',
                tab === 'rechtliches' && 'translate-x-[200%]',
              )}
            >
              <span
                key={move?.n ?? 0}
                className={cn(
                  'absolute inset-0 rounded-[26px]',
                  // 3D edges like the switch on "Heute" (2026-12-23): the track is pressed in, the pill stands out.
                  RAISED_FILL,
                  RAISED_EDGES,
                  move && 'motion-safe:animate-pill-give',
                  move?.right ? 'origin-right' : 'origin-left',
                )}
              />
            </span>
            {EDITOR_TABS.map((t) => (
              <TabsTrigger
                key={t.id}
                value={t.id}
                className="relative z-10 rounded-[26px] px-1.5 py-[11px] text-sm font-medium text-pebble transition-colors [transition-duration:250ms] hover:text-ink focus-visible:ring-offset-0 data-[state=active]:bg-transparent data-[state=active]:text-ink data-[state=active]:shadow-none"
              >
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <ul className="mt-6 space-y-4">
          <PublishCard shop={shop} />
        </ul>
        {EDITOR_TABS.map((t) => (
          <TabsContent key={t.id} value={t.id} className={cn('mt-4 focus-visible:ring-offset-0', switched && 'motion-safe:animate-tab-in')}>
            <ul className="space-y-4">
              {cardsOfTab(t.id).map((c) => (
                <li key={c.id}>
                  <EditorCard shop={shop} id={c.id} title={c.title} today={today} active={c.id === active} />
                </li>
              ))}
            </ul>
          </TabsContent>
        ))}
      </Tabs>
      {/* "Vorschau" floats at the bottom (like Airbnb's "Anzeigen") and stays there however short the tab is
          (2026-12-25): computer – the column is always full height, the button sits at its bottom; phone – fixed above the bottom bar. */}
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+84px)] z-30 flex justify-center lg:sticky lg:inset-x-auto lg:bottom-5 lg:mt-auto lg:pt-8">
        <PreviewButton />
      </div>
    </>
  )
}


// --- Folded column: pictures and icons --------------------------------------------------------

const MINI_ICON: Record<CardSection, LucideIcon> = {
  fotos: Camera,
  name: Store,
  geschichte: ScrollText,
  adresse: MapPin,
  portraet: UserRound,
  team: Users,
  logo: ImageIcon,
  gewerk: Hammer,
  highlights: Sparkles,
  barrierefreiheit: Accessibility,
  oeffnungszeiten: Clock,
  sonderzeiten: CalendarDays,
  versand: Truck,
  kontakt: Contact,
}

const miniTile = (active: boolean) =>
  cn(
    'relative flex h-14 w-14 items-center justify-center rounded-2xl bg-snow text-ink shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_14px_rgba(0,0,0,0.07)] transition-[box-shadow,transform] duration-200 hover:shadow-[0_2px_4px_rgba(0,0,0,0.05),0_8px_22px_rgba(0,0,0,0.1)] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100',
    active && 'ring-2 ring-ink ring-offset-2',
  )

/**
 * Folded column (2026-12-26): one tile per area, grouped by tab. A tile shows what is already
 * there – the title photo, a tiny map of the shop, the portrait, the logo, the main craft – or
 * else the area's icon. A red dot marks what is still missing; the name appears on hover.
 */
function MiniList({ active }: { active: CardSection }) {
  const { shop, today } = useEditor()
  return (
    <TooltipProvider delayDuration={150}>
      <nav aria-label="Bereiche von Shop bearbeiten" className="flex min-h-full flex-col items-center pb-2 pt-12 motion-safe:animate-fade-in">
        <Tooltip>
          <TooltipTrigger asChild>
            <EditorLink href={SETTINGS_PATH} aria-label="Einstellungen" className={circle}>
              <Settings className="h-[18px] w-[18px]" aria-hidden="true" />
            </EditorLink>
          </TooltipTrigger>
          <TooltipContent side="right">Einstellungen</TooltipContent>
        </Tooltip>
        <MiniPublish shop={shop} />
        {EDITOR_TABS.map((t) => (
          <ul key={t.id} aria-label={t.label} className="mt-5 flex flex-col items-center gap-3 border-t border-linen pt-5 first-of-type:mt-6">
            {cardsOfTab(t.id).map((c) => {
              const missing = cardSummary(shop, c.id, today).state === 'fehlt'
              return (
                <li key={c.id}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <EditorLink
                        href={sectionHref(c.id)}
                        aria-label={missing ? `${c.title}, fehlt noch` : c.title}
                        aria-current={c.id === active ? 'page' : undefined}
                        className={miniTile(c.id === active)}
                      >
                        <MiniPicture shop={shop} id={c.id} />
                        {missing && <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-snow bg-destructive" />}
                      </EditorLink>
                    </TooltipTrigger>
                    <TooltipContent side="right">{c.title}</TooltipContent>
                  </Tooltip>
                </li>
              )
            })}
          </ul>
        ))}
        <div className="sticky bottom-5 mt-auto pt-8">
          <PreviewButton compact />
        </div>
      </nav>
    </TooltipProvider>
  )
}

/** What a folded tile shows: a picture once there is one, otherwise the area's icon. */
function MiniPicture({ shop, id }: { shop: Shop; id: CardSection }) {
  const Icon = MINI_ICON[id]
  const icon = <Icon className="h-[22px] w-[22px]" strokeWidth={1.5} aria-hidden="true" />
  const picture = (url: string, round = false) => (
    <span className={cn('absolute inset-0 overflow-hidden', round ? 'm-1.5 rounded-full' : 'rounded-2xl')}>
      <FadeImage src={url} alt="" width={112} height={112} unoptimized className="h-full w-full object-cover" />
    </span>
  )
  if (id === 'fotos') {
    const first = gallery(shop)[0]
    return first ? picture(first.url) : icon
  }
  if (id === 'portraet') {
    const photo = portrait(shop)
    return photo ? picture(photo.url, true) : icon
  }
  if (id === 'logo') {
    const image = logo(shop)
    return image ? picture(image.url, true) : icon
  }
  if (id === 'adresse') return <CardMap tiny className="absolute inset-0 rounded-2xl" fallback={icon} />
  if (id === 'gewerk' || id === 'highlights') {
    const item = id === 'gewerk' ? CRAFTS.find((c) => c.slug === shop.mainCraft) : ALL_HIGHLIGHTS.find((h) => h.slug === shop.highlights[0])
    if (!item) return icon
    return React.createElement(listIcon(item.icon), { className: 'h-[22px] w-[22px]', strokeWidth: 1.5, 'aria-hidden': true })
  }
  return icon
}

/** Folded "Laden fertigstellen / veröffentlichen": the number of open steps, or a tick. */
function MiniPublish({ shop }: { shop: Shop }) {
  const [open, setOpen] = React.useState(false)
  if (shop.visibility === 'veroeffentlicht') return null
  const steps = openSteps(shop)
  const ready = steps.length === 0
  const label = ready ? 'Laden veröffentlichen' : `Laden fertigstellen, ${openStepsLabel(steps.length)}`
  const face = <span className={cn('text-base font-semibold', ready ? 'text-ink' : 'text-destructive')}>{ready ? '✓' : steps.length}</span>
  return (
    <div className="mt-6">
      <Tooltip>
        <TooltipTrigger asChild>
          {ready ? (
            <EditorLink href={sectionHref('sichtbarkeit')} aria-label={label} className={miniTile(false)}>
              {face}
            </EditorLink>
          ) : (
            <button type="button" onClick={() => setOpen(true)} aria-label={label} className={miniTile(false)}>
              {face}
            </button>
          )}
        </TooltipTrigger>
        <TooltipContent side="right">{ready ? 'Laden veröffentlichen' : 'Laden fertigstellen'}</TooltipContent>
      </Tooltip>
      {!ready && (
        <SidePanel open={open} onClose={() => setOpen(false)} title={REQUIRED_TITLE} description="Wenn alles erledigt ist, kannst du deinen Laden veröffentlichen.">
          <RequiredSteps steps={publishSteps(shop)} onNavigate={() => setOpen(false)} />
        </SidePanel>
      )}
    </div>
  )
}

/**
 * Phone: the page itself scrolls under the sticky header (test banner + bar), whose height varies,
 * so the tab bar docks right below it. Computer: the left column scrolls, there `lg:!top-0` wins.
 */
function useStickyBelowHeader() {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const header = document.querySelector<HTMLElement>('[data-sticky-header]')
    const el = ref.current
    if (!header || !el) return
    const update = () => {
      el.style.top = `${header.getBoundingClientRect().height}px`
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(header)
    return () => observer.disconnect()
  }, [])
  return ref
}

const cardClass = (active: boolean) =>
  cn(
    'block w-full rounded-2xl border-2 bg-snow px-6 py-5 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_14px_rgba(0,0,0,0.07)] transition-[border-color,box-shadow,transform] duration-200 hover:shadow-[0_2px_4px_rgba(0,0,0,0.05),0_8px_22px_rgba(0,0,0,0.1)] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100',
    active ? 'border-transparent lg:border-ink' : 'border-transparent',
  )

/** Top card: "Laden fertigstellen" (opens the list of steps) or "Laden veröffentlichen". */
function PublishCard({ shop }: { shop: Shop }) {
  const [open, setOpen] = React.useState(false)
  if (shop.visibility === 'veroeffentlicht') return null
  const steps = openSteps(shop)
  const ready = steps.length === 0
  const content = (
    <span className="flex items-center gap-4">
      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-paper text-base font-semibold text-ink">
        {ready ? '✓' : steps.length}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium text-ink">{ready ? 'Laden veröffentlichen' : 'Laden fertigstellen'}</span>
        <span className={cn('block text-[13px]', ready ? 'text-pebble' : 'font-medium text-destructive')}>
          {ready ? 'Alles ist bereit' : REQUIRED_HINT}
        </span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
    </span>
  )
  return (
    <li>
      {ready ? (
        <EditorLink href={sectionHref('sichtbarkeit')} className={cardClass(false)}>
          {content}
        </EditorLink>
      ) : (
        <>
          <button type="button" onClick={() => setOpen(true)} className={cardClass(false)} aria-label={`Laden fertigstellen, ${openStepsLabel(steps.length)}`}>
            {content}
          </button>
          <SidePanel open={open} onClose={() => setOpen(false)} title={REQUIRED_TITLE} description="Wenn alles erledigt ist, kannst du deinen Laden veröffentlichen.">
            <RequiredSteps steps={publishSteps(shop)} onNavigate={() => setOpen(false)} />
          </SidePanel>
        </>
      )}
    </li>
  )
}

function EditorCard({ shop, id, title, today, active }: { shop: Shop; id: CardSection; title: string; today: string; active: boolean }) {
  const { ownerFirstName } = useEditor()
  const summary = cardSummary(shop, id, today)
  return (
    <EditorLink href={sectionHref(id)} aria-current={active ? 'page' : undefined} className={cardClass(active)}>
      <span className="block text-[15px] font-medium text-ink">{title}</span>
      {(id === 'highlights' || id === 'gewerk') && summary.state === 'ok' ? (
        <IconList shop={shop} id={id} />
      ) : id === 'fotos' && summary.state !== 'fehlt' ? (
        <PhotoStack shop={shop} />
      ) : id === 'portraet' ? (
        <AboutPreview shop={shop} firstName={ownerFirstName} />
      ) : id === 'logo' && logo(shop) ? (
        <Image src={logo(shop)!.url} alt="" width={64} height={64} unoptimized className="mt-3 h-16 w-16 rounded-full border border-linen object-cover" />
      ) : null}
      {id === 'adresse' && <CardMap />}
      {id === 'barrierefreiheit' && <AccessibilityCardLine shopId={shop.id} />}
      {id === 'team' && <TeamCardContent shopId={shop.id} />}
      {!(id === 'fotos' && summary.state !== 'fehlt') &&
        id !== 'portraet' &&
        id !== 'barrierefreiheit' &&
        id !== 'team' &&
        !(id === 'logo' && logo(shop)) &&
        !((id === 'highlights' || id === 'gewerk') && summary.state === 'ok') && <CardLine summary={summary} />}
    </EditorLink>
  )
}

/** "Angaben zur Barrierefreiheit": the answers are kept in this browser tab until /backend. */
function AccessibilityCardLine({ shopId }: { shopId: string }) {
  const [answers] = useTabStorage<AccessibilityAnswers>(accessibilityKey(shopId), {})
  const text = accessibilitySummary(answers)
  return <CardLine summary={text ? { state: 'ok', text } : { state: 'leer', text: 'Hinzufügen' }} />
}

function CardLine({ summary }: { summary: ReturnType<typeof cardSummary> }) {
  if (summary.state === 'fehlt') {
    return (
      <span className="mt-2 flex items-center gap-2 text-sm font-medium text-ink">
        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-destructive" aria-hidden="true" />
        {summary.text}
      </span>
    )
  }
  return <span className={cn('mt-1 line-clamp-3 block text-sm leading-relaxed', summary.state === 'leer' ? 'text-mist' : 'text-pebble')}>{summary.text}</span>
}

/** Highlights / crafts on their card: up to three with their icon, then "+ 2 weitere" (like Airbnb's amenities card). */
function IconList({ shop, id }: { shop: Shop; id: 'highlights' | 'gewerk' }) {
  const items =
    id === 'highlights'
      ? shop.highlights.map((slug) => ALL_HIGHLIGHTS.find((h) => h.slug === slug)).filter((h): h is (typeof ALL_HIGHLIGHTS)[number] => Boolean(h))
      : [shop.mainCraft, ...shop.extraCrafts]
          .map((slug) => CRAFTS.find((c) => c.slug === slug))
          .filter((c): c is (typeof CRAFTS)[number] => Boolean(c))
          .map((c) => (c.slug === OTHER_CRAFT && shop.otherCraft ? { ...c, name: shop.otherCraft } : c))
  const shown = items.slice(0, 3)
  return (
    <span className="mt-2 block space-y-1.5">
      {shown.map((item) => {
        const Icon = listIcon(item.icon)
        return (
          <span key={item.slug} className="flex items-center gap-2.5 text-sm text-ink">
            <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span className="truncate">{item.name}</span>
          </span>
        )
      })}
      {items.length > shown.length && <span className="block pl-[26px] text-sm text-pebble">+ {items.length - shown.length} weitere</span>}
    </span>
  )
}

type StackSlot = 'mitte' | 'links' | 'rechts'

const SLOT_CLASS: Record<StackSlot, string> = {
  mitte: 'z-10',
  links: 'z-0 -translate-x-12 -rotate-3 scale-90',
  rechts: 'z-0 translate-x-12 rotate-3 scale-90',
}

/**
 * Up to three photos fanned out (each 100 wide : 94 high), with "6 Fotos" as a glass label on
 * the front photo (founder's request 2026-12-23). When the order changes
 * (drag and drop in the gallery), the photos change places like cards being shuffled: the new
 * title photo lifts over the others into the middle, the old one slips underneath (2026-12-23).
 */
function PhotoStack({ shop }: { shop: Shop }) {
  const photos = gallery(shop)
  const slots: [ShopImage, StackSlot][] = (
    [
      [photos[0], 'mitte'],
      [photos[1], 'links'],
      [photos[2], 'rechts'],
    ] as [ShopImage | undefined, StackSlot][]
  ).filter((entry): entry is [ShopImage, StackSlot] => Boolean(entry[0]))
  // Stable order in the page (by id), so React moves nothing and every card can glide.
  const cards = [...slots].sort((a, b) => a[0].id.localeCompare(b[0].id))
  const refs = React.useRef(new Map<string, HTMLSpanElement>())
  const before = React.useRef<Map<string, StackSlot> | null>(null)

  React.useEffect(() => {
    const now = new Map(slots.map(([p, slot]) => [p.id, slot]))
    const last = before.current
    before.current = now
    if (!last || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    for (const [id, slot] of now) {
      const was = last.get(id)
      const el = refs.current.get(id)
      if (!el || !was || was === slot) continue
      // Over: lifts and grows a little on its way into the middle. Under: dips a little.
      const keyframes =
        slot === 'mitte'
          ? [{ translate: '0 0', scale: '1' }, { translate: '0 -14px', scale: '1.07', offset: 0.45 }, { translate: '0 0', scale: '1' }]
          : [{ translate: '0 0', scale: '1' }, { translate: '0 6px', scale: '0.94', offset: 0.45 }, { translate: '0 0', scale: '1' }]
      el.animate(keyframes, { duration: 600, easing: 'cubic-bezier(0.3, 0.7, 0.3, 1)' })
    }
  })

  return (
    // `isolate`: the stack's own layers stay inside the card, so it scrolls under the sticky tabs.
    <span className="relative isolate mt-3 flex h-[166px] items-center justify-center">
      {cards.map(([p, slot]) => (
        <span
          key={p.id}
          ref={(el) => {
            if (el) refs.current.set(p.id, el)
            else refs.current.delete(p.id)
          }}
          className={cn(
            'absolute aspect-[100/94] w-40 transition-transform [transition-duration:600ms] [transition-timing-function:cubic-bezier(0.34,1.2,0.5,1)] motion-reduce:transition-none',
            SLOT_CLASS[slot],
          )}
        >
          {/* Larger corners and light 3D edges (2026-12-23) */}
          <span className={cn('relative block h-full w-full overflow-hidden rounded-[20px] border-2 border-snow bg-paper', PHOTO_EDGES_OUTER)}>
            <FadeImage src={p.url} alt="" width={200} height={150} unoptimized className="h-full w-full object-cover" />
            <span aria-hidden="true" className={cn('pointer-events-none absolute inset-0 rounded-[18px]', PHOTO_EDGES_INNER)} />
          </span>
        </span>
      ))}
      <span className={cn('absolute top-4 z-20', GLASS_LABEL)}>
        {photos.length} {photos.length === 1 ? 'Foto' : 'Fotos'}
      </span>
    </span>
  )
}

/** "Über dich": round portrait (or the initial), first name, "Auf LOKALY seit …". */
function AboutPreview({ shop, firstName }: { shop: Shop; firstName: string | null }) {
  const image = portrait(shop)
  const year = shop.memberSince ? new Date(shop.memberSince).getFullYear() : null
  return (
    <span className="mt-4 flex flex-col items-center pb-1 text-center">
      {image ? (
        <FadeImage src={image.url} alt="" width={80} height={80} unoptimized className="h-20 w-20 rounded-full bg-paper object-cover" />
      ) : (
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-tealy/10 text-3xl font-semibold text-tealy" aria-hidden="true">
          {(firstName ?? '?').charAt(0).toUpperCase()}
        </span>
      )}
      <span className="mt-3 text-base font-semibold text-ink">{firstName ?? 'Dein Vorname'}</span>
      <span className="text-xs text-pebble">{sinceLabel(year)}</span>
      {!image && <span className="mt-2 text-sm text-mist">Porträt hinzufügen</span>}
    </span>
  )
}

// --- Settings (gear) -------------------------------------------------------------------------

function SettingsList({ active }: { active?: EditorSection }) {
  const { shop, today } = useEditor()
  return (
    <>
      <div className="flex items-center gap-4">
        <EditorLink href={EDITOR_PATH} aria-label="Zurück zu Shop bearbeiten" className={circle}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </EditorLink>
        <h1 className="text-[26px] font-medium leading-tight tracking-[-0.02em] text-ink lg:text-[28px]">Einstellungen</h1>
      </div>
      <ul className="mt-8 space-y-1">
        {SETTINGS_SECTIONS.map((s) => {
          const summary = cardSummary(shop, s.id, today)
          return (
            <li key={s.id}>
              <EditorLink
                href={sectionHref(s.id)}
                aria-current={s.id === active ? 'page' : undefined}
                className={cn(
                  '-mx-3 flex items-center gap-4 rounded-xl px-3 py-4 transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  s.id === active && 'bg-paper',
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-base text-ink">{editorTitle(s.id)}</span>
                  {summary.state === 'fehlt' ? (
                    <span className="mt-0.5 flex items-center gap-2 text-sm font-medium text-ink">
                      <span className="h-2 w-2 rounded-full bg-destructive" aria-hidden="true" />
                      {summary.text}
                    </span>
                  ) : (
                    <span className="mt-0.5 block truncate text-sm text-pebble">{s.id === 'sichtbarkeit' ? summaryVisibility(shop) : summary.text}</span>
                  )}
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
              </EditorLink>
            </li>
          )
        })}
      </ul>
    </>
  )
}

const summaryVisibility = (shop: Shop) => (shop.visibility === 'veroeffentlicht' ? 'Veröffentlicht' : 'Nicht veröffentlicht')
