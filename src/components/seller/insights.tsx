'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Camera, ChevronLeft, ChevronRight, ScrollText, Sparkles, Star, Trophy, UserRound, Users } from 'lucide-react'
import {
  axisLabel,
  exampleDailyViews,
  exampleMonths,
  fullValue,
  INSIGHT_METRICS,
  axisTop,
  type InsightMetric,
  type InsightMonth,
} from '@shared/seller/insights'
import type { TeamMember } from '@shared/shop-editor/team'
import { TeamAvatar } from '@/components/shop-editor/team-section'
import { sectionHref } from '@/components/shop-editor/texts'
import { cn } from '@/lib/utils'
import { ResponsivePanel } from './responsive-panel'

/**
 * PROJ-52 "Einblicke" on "Heute" (founder's request 2026-12-24, after Airbnb's "Performance"):
 * a card that helps to be found, a monthly bar chart in the LOKALY teal gradient, a line of the
 * daily views and small cards for reviews, best sellers and the team. Every number glides on a
 * spring. Until PROJ-55 brings real numbers the charts show marked example numbers.
 */

/** Airbnb-like card: no border, a soft shadow */
export const SOFT_CARD = 'rounded-3xl bg-snow shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.07)]'

// --- Motion ---------------------------------------------------------------------------------

function useReducedMotion() {
  const [reduced, setReduced] = React.useState(false)
  React.useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return reduced
}

/**
 * Numbers that follow their targets like on a spring (a little overshoot, then calm).
 * Runs one animation frame loop for all of them and stops when everything rests.
 */
function useSprings(targets: number[], { stiffness = 170, damping = 24 }: { stiffness?: number; damping?: number } = {}) {
  const reduced = useReducedMotion()
  const [values, setValues] = React.useState(targets)
  const motion = React.useRef({ pos: targets.slice(), vel: targets.map(() => 0) })
  const key = targets.join('|')

  React.useEffect(() => {
    const goal = key.split('|').map(Number)
    const m = motion.current
    m.pos = goal.map((g, i) => m.pos[i] ?? g)
    m.vel = goal.map((_, i) => m.vel[i] ?? 0)
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000)
      last = now
      let moving = false
      for (let i = 0; i < goal.length; i++) {
        if (reduced) {
          m.pos[i] = goal[i]
          m.vel[i] = 0
          continue
        }
        const force = -stiffness * (m.pos[i] - goal[i]) - damping * m.vel[i]
        m.vel[i] += force * dt
        m.pos[i] += m.vel[i] * dt
        const eps = 1e-4 * Math.max(1, Math.abs(goal[i]))
        if (Math.abs(m.vel[i]) > eps * 10 || Math.abs(m.pos[i] - goal[i]) > eps) moving = true
        else {
          m.pos[i] = goal[i]
          m.vel[i] = 0
        }
      }
      setValues(m.pos.slice())
      if (moving) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [key, reduced, stiffness, damping])

  return values
}

/** True once the element has been on screen (charts grow when you scroll to them). */
function useInView<T extends Element>(): [React.RefObject<T | null>, boolean] {
  const ref = React.useRef<T | null>(null)
  const [seen, setSeen] = React.useState(false)
  React.useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true)
          observer.disconnect()
        }
      },
      { threshold: 0.25 },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return [ref, seen]
}

/** Width of an element in pixels (0 until measured). */
function useWidth<T extends Element>(): [React.RefObject<T | null>, number] {
  const ref = React.useRef<T | null>(null)
  const [width, setWidth] = React.useState(0)
  React.useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return [ref, width]
}

// --- Section --------------------------------------------------------------------------------

type InsightPanel = 'chancen' | 'rezensionen' | 'verdienste' | 'aufrufe' | 'top'

const PANEL_TITLES: Record<InsightPanel, string> = {
  chancen: 'Chancen',
  rezensionen: 'Rezensionen',
  verdienste: 'Verdienste',
  aufrufe: 'Aufrufe',
  top: 'Top-Verkäufe',
}

const PANEL_TEXTS: Record<InsightPanel, string> = {
  chancen: 'Kleine Schritte, damit Kund:innen deinen Laden entdecken.',
  rezensionen: 'Was Kund:innen über deinen Laden sagen.',
  verdienste: 'Beispielzahlen: So sieht es aus, sobald Kund:innen bei dir kaufen.',
  aufrufe: 'Beispielzahlen: So sieht es aus, sobald Kund:innen deinen Laden besuchen.',
  top: 'Deine meistverkauften Produkte.',
}

/**
 * Six calm tiles like the cards in Airbnb's host menu ("Earnings", "Insights"), each with a
 * small preview. A tile opens its chart in a floating window (founder's request 2026-12-24:
 * "Heute" should not feel overloaded). "Team" leads to the team in "Shop bearbeiten".
 */
export function Insights({ today, team, coverUrl }: { today: string; team: TeamMember[]; coverUrl: string | null }) {
  const months = React.useMemo(() => exampleMonths(today), [today])
  const days = React.useMemo(() => exampleDailyViews(today), [today])
  const [open, setOpen] = React.useState<InsightPanel | null>(null)
  const [last, setLast] = React.useState<InsightPanel>('verdienste')
  const show = (panel: InsightPanel) => {
    setLast(panel)
    setOpen(panel)
  }
  const current = months[months.length - 1]
  const views = days.reduce((sum, d) => sum + d.value, 0)

  return (
    <section aria-labelledby="einblicke" className="mt-12 md:mt-16">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 id="einblicke" className="text-[22px] font-semibold tracking-[-0.02em] text-ink">
          Einblicke
        </h2>
        <span className="rounded-full bg-tealy/10 px-2.5 py-1 text-xs font-semibold text-tealy">Beispielzahlen</span>
      </div>

      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-6">
        <Tile title="Chancen" text="1 Tipp für dich" onClick={() => show('chancen')}>
          <span className="relative block h-12 w-12">
            <span className="block h-12 w-12 overflow-hidden rounded-xl bg-tealy/10">
              {coverUrl && <Image src={coverUrl} alt="" width={96} height={96} unoptimized className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110 motion-reduce:group-hover:scale-100" />}
            </span>
            <span className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-snow text-ink shadow-[0_1px_4px_rgba(0,0,0,0.18)]">
              <Sparkles className="h-3.5 w-3.5 motion-safe:group-hover:animate-icon-twinkle" strokeWidth={2} />
            </span>
          </span>
        </Tile>
        <Tile title="Rezensionen" text="Noch keine" onClick={() => show('rezensionen')}>
          <span className="flex items-center gap-1.5 text-[28px] font-semibold leading-none text-ink">
            <Star className="h-5 w-5 fill-ink motion-safe:group-hover:animate-icon-pop" strokeWidth={1.5} />–
          </span>
        </Tile>
        <Tile title="Verdienste" text={`${fullValue(current.values.verdienste.done, 'verdienste')} bisher`} onClick={() => show('verdienste')}>
          <MiniBars values={months.slice(-6).map((m) => m.values.verdienste.done)} />
        </Tile>
        <Tile title="Aufrufe" text={`${views.toLocaleString('de-DE')} in 30 Tagen`} onClick={() => show('aufrufe')}>
          <MiniLine values={days.map((d) => d.value)} />
        </Tile>
        <Tile title="Top-Verkäufe" text="Noch keine Verkäufe" onClick={() => show('top')}>
          <Trophy className="h-7 w-7 origin-bottom text-ink motion-safe:group-hover:animate-icon-wiggle" strokeWidth={1.5} />
        </Tile>
        <li>
          <Link href={sectionHref('team')} className={cn(TILE, 'group flex')}>
            <span className="block text-[15px] font-semibold text-ink">Team</span>
            <span className="block text-[13px] text-pebble">{team.length === 1 ? '1 Person' : `${team.length} Personen`}</span>
            <span aria-hidden="true" className="mt-auto flex pt-5">
              {team.length ? (
                <span className="flex -space-x-2.5 transition-[margin] duration-300 group-hover:-space-x-1">
                  {team.slice(0, 3).map((m) => (
                    <span key={m.id} className="flex rounded-full bg-snow p-0.5 transition-[margin] duration-300">
                      <TeamAvatar photo={m.photo} name={m.firstName} className="h-9 w-9 text-sm" />
                    </span>
                  ))}
                </span>
              ) : (
                <Users className="h-7 w-7 text-ink motion-safe:group-hover:animate-icon-hop" strokeWidth={1.5} />
              )}
            </span>
          </Link>
        </li>
      </ul>

      <ResponsivePanel
        desktop="dialog"
        open={open !== null}
        onOpenChange={(next) => !next && setOpen(null)}
        title={PANEL_TITLES[open ?? last]}
        description={PANEL_TEXTS[open ?? last]}
      >
        {(open ?? last) === 'verdienste' && <PerformanceCard months={months} />}
        {(open ?? last) === 'aufrufe' && <ViewsCard days={days} />}
        {(open ?? last) === 'chancen' && <Boost coverUrl={coverUrl} onNavigate={() => setOpen(null)} />}
        {(open ?? last) === 'rezensionen' && <PanelEmpty icon={Star} title="Noch keine Bewertungen" text="Sobald Kund:innen deinen Laden bewerten, siehst du hier den Schnitt und die neuesten Bewertungen." />}
        {(open ?? last) === 'top' && <PanelEmpty icon={Trophy} title="Noch keine Verkäufe" text="Hier erscheinen deine meistverkauften Produkte, sobald die ersten Bestellungen da sind." />}
      </ResponsivePanel>
    </section>
  )
}

/** Counts how often the pointer entered the tile, so the previews can play again */
const TileHover = React.createContext(0)

/** After each new hover: true for a moment (the preview drops back, then grows again) */
function useReplay() {
  const hovers = React.useContext(TileHover)
  const [dropped, setDropped] = React.useState(false)
  React.useEffect(() => {
    if (!hovers) return
    setDropped(true)
    const timer = window.setTimeout(() => setDropped(false), 160)
    return () => window.clearTimeout(timer)
  }, [hovers])
  return dropped
}

const TILE =
  'h-full min-h-[164px] w-full flex-col items-start rounded-[24px] bg-snow p-4 text-left shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_6px_18px_rgba(0,0,0,0.07)] transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_12px_28px_rgba(0,0,0,0.11)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 md:p-5'

function Tile({ title, text, onClick, children }: { title: string; text: string; onClick: () => void; children: React.ReactNode }) {
  const [hovers, setHovers] = React.useState(0)
  return (
    <li>
      <button type="button" onClick={onClick} onPointerEnter={(event) => event.pointerType === 'mouse' && setHovers((n) => n + 1)} aria-haspopup="dialog" className={cn(TILE, 'group flex')}>
        <span className="block text-[15px] font-semibold text-ink">{title}</span>
        <span className="block text-[13px] text-pebble">{text}</span>
        <span aria-hidden="true" className="mt-auto flex w-full pt-5">
          <TileHover.Provider value={hovers}>{children}</TileHover.Provider>
        </span>
      </button>
    </li>
  )
}

/** Six little bars for the tile "Verdienste", the last one in full teal */
function MiniBars({ values }: { values: number[] }) {
  const id = React.useId().replace(/:/g, '')
  const max = Math.max(1, ...values)
  const [view, seen] = useInView<SVGSVGElement>()
  const dropped = useReplay()
  const heights = useSprings(values.map((v) => (seen ? (v / max) * 44 * (dropped ? 0.15 : 1) : 0)), { stiffness: 120, damping: 16 })
  return (
    <svg ref={view} width={84} height={48} className="block">
      <defs>
        <linearGradient id={`${id}-mini`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3fb5c1" />
          <stop offset="100%" stopColor="#00525b" />
        </linearGradient>
      </defs>
      {heights.map((h, i) => (
        <path key={i} d={barPath(i * 14, 48, 11, h, 4)} fill={i === values.length - 1 ? `url(#${id}-mini)` : '#e6e6e6'} />
      ))}
    </svg>
  )
}

/** A small line for the tile "Aufrufe" that draws itself */
function MiniLine({ values }: { values: number[] }) {
  const [view, seen] = useInView<SVGSVGElement>()
  const dropped = useReplay()
  // On hover the line is wiped away quickly and draws itself again
  const [draw] = useSprings([seen && !dropped ? 1 : 0], { stiffness: dropped ? 400 : 50, damping: dropped ? 40 : 14 })
  const min = Math.min(...values)
  const max = Math.max(...values)
  const points: [number, number][] = values.map((v, i) => [(i / (values.length - 1)) * 96, 44 - ((v - min) / Math.max(1, max - min)) * 38])
  return (
    <svg ref={view} width={100} height={48} className="block overflow-visible">
      <path d={smoothPath(points)} fill="none" stroke="#0d7c88" strokeWidth={2.5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.max(0, Math.min(1, draw))} />
    </svg>
  )
}

function PanelEmpty({ icon: Icon, title, text }: { icon: typeof Star; title: string; text: string }) {
  return (
    <div className="flex flex-col items-center px-2 py-10 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-paper">
        <Icon className="h-7 w-7 text-ink" strokeWidth={1.5} aria-hidden="true" />
      </span>
      <p className="mt-5 text-[22px] font-semibold tracking-[-0.02em] text-ink">{title}</p>
      <p className="mt-2 max-w-[340px] text-[15px] leading-relaxed text-pebble">{text}</p>
    </div>
  )
}

/** "Chancen": like Airbnb's "Help your listing stand out" – picture, big line, a list of tips. */
function Boost({ coverUrl, onNavigate }: { coverUrl: string | null; onNavigate: () => void }) {
  const tips = [
    { icon: Camera, title: 'Zeig mehr Fotos', text: 'Laden, Werkstatt und Produkte: Fotos machen neugierig.', href: sectionHref('fotos') },
    { icon: ScrollText, title: 'Erzähl deine Geschichte', text: 'Wer steckt hinter deinem Laden? Das schafft Vertrauen.', href: sectionHref('geschichte') },
    { icon: UserRound, title: 'Stell dich vor', text: 'Ein Porträt und ein paar Sätze über dich.', href: sectionHref('portraet') },
  ]
  return (
    <div className="pb-2">
      <div className="flex flex-col items-center rounded-3xl bg-paper px-4 pb-4 pt-8 text-center">
        <span className="relative">
          <span className="block h-28 w-28 overflow-hidden rounded-2xl bg-tealy/10 shadow-[0_6px_16px_rgba(0,0,0,0.12)]">
            {coverUrl && <Image src={coverUrl} alt="" width={224} height={224} unoptimized className="h-full w-full object-cover" />}
          </span>
          <span aria-hidden="true" className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-full bg-snow text-ink shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
            <Sparkles className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </span>
        </span>
        <p className="mt-6 max-w-[320px] text-[22px] font-semibold leading-tight tracking-[-0.02em] text-ink">Werde öfter gefunden</p>
        <ul className="mt-6 w-full space-y-2.5 text-left">
          {tips.map(({ icon: Icon, title, text, href }) => (
            <li key={title}>
              <Link
                href={href}
                onClick={onNavigate}
                className="flex items-center gap-4 rounded-2xl bg-snow p-4 shadow-[0_1px_3px_rgba(0,0,0,0.08)] transition-shadow hover:shadow-[0_4px_14px_rgba(0,0,0,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Icon className="h-6 w-6 shrink-0 text-ink" strokeWidth={1.5} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold text-ink">{title}</span>
                  <span className="block text-sm text-pebble">{text}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-pebble" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

// --- Monthly bars ---------------------------------------------------------------------------

const PLOT_H = 220
const AXIS_W = 64
const LABEL_H = 48

/** Path of a bar with round top corners */
function barPath(x: number, bottom: number, width: number, height: number, radius: number) {
  if (height <= 0.5) return ''
  const r = Math.min(radius, height, width / 2)
  const top = bottom - height
  return `M${x},${bottom}V${top + r}A${r},${r} 0 0 1 ${x + r},${top}H${x + width - r}A${r},${r} 0 0 1 ${x + width},${top + r}V${bottom}Z`
}

function PerformanceCard({ months }: { months: InsightMonth[] }) {
  const id = React.useId().replace(/:/g, '')
  const [metric, setMetric] = React.useState<InsightMetric>('verdienste')
  const [frame, width] = useWidth<HTMLDivElement>()
  const [view, seen] = useInView<HTMLDivElement>()
  const count = width && width < 440 ? 5 : 6
  // null: the latest months, so the running month is always in view (5 or 6 shown)
  const [start, setStart] = React.useState<number | null>(null)
  const [selected, setSelected] = React.useState(months.length - 1)
  const first = start === null ? months.length - count : Math.max(0, Math.min(start, months.length - count))

  // Bars grow one after another the first time the chart comes into view.
  const [revealed, setRevealed] = React.useState(0)
  React.useEffect(() => {
    if (!seen) return
    let step = 0
    const timer = window.setInterval(() => {
      step += 1
      setRevealed(step)
      if (step > months.length) window.clearInterval(timer)
    }, 70)
    return () => window.clearInterval(timer)
  }, [seen, months.length])
  const shown = (i: number) => i < first || i - first < revealed

  const done = months.map((m, i) => (shown(i) ? m.values[metric].done : 0))
  const expected = months.map((m, i) => (shown(i) ? m.values[metric].expected : 0))
  const top = axisTop(Math.max(1, ...months.slice(first, first + count).map((m) => m.values[metric].expected)))
  const springs = useSprings([...done, ...expected, top, first, selected], { stiffness: 140, damping: 20 })
  const n = months.length
  const doneNow = springs.slice(0, n)
  const expectedNow = springs.slice(n, 2 * n)
  const [topNow, firstNow, selectedNow] = springs.slice(2 * n)

  const plotW = Math.max(0, width - AXIS_W)
  const slot = plotW / count
  const barW = slot * 0.84
  const scale = (v: number) => (v / Math.max(1, topNow)) * (PLOT_H - 10)
  const xOf = (i: number) => (i - firstNow) * slot + (slot - barW) / 2
  const centerOf = (i: number) => (i - firstNow) * slot + slot / 2
  // The month pill fits its column even on narrow phones
  const pill = Math.min(60, slot - 6)

  const choose = (i: number) => {
    setSelected(i)
    if (i < first) setStart(i)
    if (i >= first + count) setStart(i - count + 1)
  }
  const move = (by: number) => {
    const next = Math.max(0, Math.min(months.length - count, first + by))
    setStart(next)
    if (selected < next) setSelected(next)
    if (selected >= next + count) setSelected(next + count - 1)
  }

  const month = months[selected]
  return (
    <div className="flex min-w-0 flex-col pb-2" ref={view}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-base font-semibold text-ink">Übersicht</p>
          <p className="text-sm text-pebble">Monatsansicht</p>
        </div>
        <div className="flex gap-2">
          <RoundButton label="Frühere Monate" onClick={() => move(-1)} disabled={first === 0}>
            <ChevronLeft className="h-[18px] w-[18px]" strokeWidth={2} />
          </RoundButton>
          <RoundButton label="Spätere Monate" onClick={() => move(1)} disabled={first + count >= months.length}>
            <ChevronRight className="h-[18px] w-[18px]" strokeWidth={2} />
          </RoundButton>
        </div>
      </div>

      <div role="radiogroup" aria-label="Kennzahl" className="mt-4 flex flex-wrap gap-2">
        {INSIGHT_METRICS.map((m) => (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={metric === m.id}
            onClick={() => setMetric(m.id)}
            className={cn(
              'h-9 rounded-full border px-4 text-sm font-medium transition-[border-color,box-shadow,background-color,color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              metric === m.id ? 'border-ink bg-ink text-snow' : 'border-linen bg-snow text-ink hover:border-ink',
            )}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div ref={frame} className="mt-6 w-full">
        {width > 0 && (
          <svg width={width} height={PLOT_H + LABEL_H + 8} role="img" aria-label={`${INSIGHT_METRICS.find((m) => m.id === metric)?.label} der letzten Monate`} className="block select-none overflow-visible">
            <defs>
              <linearGradient id={`${id}-bar`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3fb5c1" />
                <stop offset="55%" stopColor="#0d7c88" />
                <stop offset="100%" stopColor="#00525b" />
              </linearGradient>
              <clipPath id={`${id}-plot`}>
                <rect x={0} y={-4} width={plotW} height={PLOT_H + LABEL_H + 16} />
              </clipPath>
            </defs>

            {/* Grid lines with the axis on the right */}
            {[0, 1, 2, 3].map((k) => {
              const y = PLOT_H - (k / 3) * (PLOT_H - 10)
              return (
                <g key={k}>
                  <line x1={0} x2={plotW} y1={y} y2={y} stroke="#ebebeb" strokeWidth={1} />
                  <text x={plotW + 12} y={y + 4} className="fill-pebble text-xs tabular-nums">
                    {axisLabel((top * k) / 3, metric)}
                  </text>
                </g>
              )
            })}

            <g clipPath={`url(#${id}-plot)`}>
              {months.map((m, i) => {
                const x = xOf(i)
                if (x + barW < -slot || x > plotW + slot) return null
                const dim = i !== selected ? 'opacity-90' : ''
                return (
                  <g key={m.key} onClick={() => choose(i)} className={cn('cursor-pointer transition-opacity duration-300', dim)}>
                    {m.current && (
                      <path d={barPath(x + 0.75, PLOT_H, barW - 1.5, scale(expectedNow[i]), 14)} fill="rgba(13,124,136,0.10)" stroke="rgba(13,124,136,0.55)" strokeWidth={1.5} />
                    )}
                    <path d={barPath(x, PLOT_H, barW, scale(doneNow[i]), 14)} fill={`url(#${id}-bar)`} />
                  </g>
                )
              })}

              {/* Month labels; the black pill glides to the chosen month */}
              <rect x={centerOf(selectedNow) - pill / 2} y={PLOT_H + 10} width={pill} height={36} rx={18} className="fill-ink" />
              {months.map((m, i) => {
                const cx = centerOf(i)
                if (cx < -slot || cx > plotW + slot) return null
                const on = i === selected
                return (
                  <g
                    key={m.key}
                    role="radio"
                    aria-checked={on}
                    aria-label={m.long}
                    tabIndex={i >= first && i < first + count ? 0 : -1}
                    onClick={() => choose(i)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        choose(i)
                      }
                      if (event.key === 'ArrowLeft' && i > 0) choose(i - 1)
                      if (event.key === 'ArrowRight' && i < months.length - 1) choose(i + 1)
                    }}
                    className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-ring"
                  >
                    <rect x={cx - pill / 2} y={PLOT_H + 10} width={pill} height={36} rx={18} fill="transparent" strokeWidth={2} />
                    <text x={cx} y={PLOT_H + 33} textAnchor="middle" className={cn('text-[15px] transition-[fill] duration-300', on ? 'fill-snow font-semibold' : 'fill-pebble')}>
                      {m.short}
                    </text>
                  </g>
                )
              })}
            </g>
          </svg>
        )}
      </div>

      <MonthDetail month={month} />
    </div>
  )
}

function RoundButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink transition-[background-color,transform,opacity] duration-150 hover:bg-linen active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-35 motion-reduce:active:scale-100"
    >
      {children}
    </button>
  )
}

/** "Dezember 2026": the chosen month's three numbers, counting smoothly to the new value. */
function MonthDetail({ month }: { month: InsightMonth }) {
  const values = useSprings(INSIGHT_METRICS.map((m) => month.values[m.id].done), { stiffness: 120, damping: 22 })
  return (
    <div className="mt-4 rounded-2xl border border-linen p-4 md:p-5">
      <p className="text-base font-semibold text-ink">
        {month.long}
        {month.current && <span className="ml-2 text-sm font-normal text-pebble">bisher</span>}
      </p>
      <dl className="mt-3 grid grid-cols-3 gap-3">
        {INSIGHT_METRICS.map((m, i) => (
          <div key={m.id}>
            <dt className="text-sm text-pebble">{m.label}</dt>
            <dd className="mt-0.5 text-lg font-semibold tabular-nums tracking-[-0.01em] text-ink md:text-xl">{fullValue(values[i], m.id)}</dd>
          </div>
        ))}
      </dl>
      {month.current && month.values.verdienste.expected > month.values.verdienste.done && (
        <p className="mt-3 flex items-center gap-2 text-sm text-pebble">
          <span aria-hidden="true" className="h-3 w-3 rounded-[4px] border-[1.5px] border-tealy/60 bg-tealy/10" />
          Erwartet bis Monatsende: {fullValue(month.values.verdienste.expected, 'verdienste')}
        </p>
      )}
    </div>
  )
}

// --- Daily views ----------------------------------------------------------------------------

const LINE_H = 150

/** Smooth line through the points (Catmull-Rom turned into cubic curves). */
function smoothPath(points: [number, number][]) {
  if (!points.length) return ''
  let d = `M${points[0][0]},${points[0][1]}`
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i - 1] ?? points[i]
    const [x1, y1] = points[i]
    const [x2, y2] = points[i + 1]
    const [x3, y3] = points[i + 2] ?? points[i + 1]
    d += `C${x1 + (x2 - x0) / 6},${y1 + (y2 - y0) / 6} ${x2 - (x3 - x1) / 6},${y2 - (y3 - y1) / 6} ${x2},${y2}`
  }
  return d
}

/** "Aufrufe": the line draws itself in; moving over it shows the day. */
function ViewsCard({ days }: { days: { label: string; value: number }[] }) {
  const id = React.useId().replace(/:/g, '')
  const [frame, width] = useWidth<HTMLDivElement>()
  const [view, seen] = useInView<HTMLDivElement>()
  const [hover, setHover] = React.useState<number | null>(null)

  const total = days.reduce((sum, d) => sum + d.value, 0)
  const values = days.map((d) => d.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const points: [number, number][] = days.map((d, i) => [
    (i / (days.length - 1)) * width,
    LINE_H - 12 - ((d.value - min) / Math.max(1, max - min)) * (LINE_H - 36),
  ])
  const active = hover ?? days.length - 1
  const [draw, dotX, dotY, count] = useSprings([seen ? 1 : 0, points[active]?.[0] ?? 0, points[active]?.[1] ?? 0, seen ? total : 0], {
    stiffness: 60,
    damping: 15,
  })
  const line = smoothPath(points)

  return (
    <div ref={view} className="min-w-0 pb-2">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-base font-semibold text-ink">Alle Aufrufe deines Ladens</p>
          <p className="text-sm text-pebble">Letzte 30 Tage</p>
        </div>
        <span className="rounded-full bg-tealy/10 px-3 py-1 text-sm font-medium text-tealy">+18 %</span>
      </div>
      <p className="mt-3 text-[30px] font-semibold tabular-nums tracking-[-0.02em] text-ink">{Math.round(count).toLocaleString('de-DE')}</p>

      <div ref={frame} className="relative mt-2 w-full">
        {width > 0 && (
          <svg
            width={width}
            height={LINE_H}
            role="img"
            aria-label={`Aufrufe der letzten 30 Tage, zusammen ${total}`}
            className="block touch-pan-y overflow-visible"
            onPointerMove={(event) => {
              const box = event.currentTarget.getBoundingClientRect()
              const index = Math.round(((event.clientX - box.left) / box.width) * (days.length - 1))
              setHover(Math.max(0, Math.min(days.length - 1, index)))
            }}
            onPointerLeave={() => setHover(null)}
          >
            <defs>
              <linearGradient id={`${id}-area`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0d7c88" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#0d7c88" stopOpacity={0} />
              </linearGradient>
              <linearGradient id={`${id}-line`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#00626d" />
                <stop offset="100%" stopColor="#2a9eab" />
              </linearGradient>
            </defs>
            <path d={`${line}L${width},${LINE_H}L0,${LINE_H}Z`} fill={`url(#${id}-area)`} opacity={Math.max(0, Math.min(1, draw))} />
            <path d={line} fill="none" stroke={`url(#${id}-line)`} strokeWidth={3.5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.max(0, Math.min(1, draw))} />
            {draw > 0.95 && (
              <g>
                <line x1={dotX} x2={dotX} y1={0} y2={LINE_H} stroke="#dddddd" strokeDasharray="3 4" opacity={hover === null ? 0 : 1} />
                <circle cx={dotX} cy={dotY} r={11} className="fill-tealy/15" />
                <circle cx={dotX} cy={dotY} r={5.5} fill="#ffffff" stroke="#0d7c88" strokeWidth={3} />
              </g>
            )}
          </svg>
        )}
        <p aria-live="polite" className="mt-2 flex justify-between text-sm text-pebble">
          <span>{days[active].label}</span>
          <span className="font-medium tabular-nums text-ink">{days[active].value} Aufrufe</span>
        </p>
      </div>
    </div>
  )
}
