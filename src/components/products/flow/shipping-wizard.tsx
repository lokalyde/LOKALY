'use client'

import * as React from 'react'
import { ChevronDown, Volume2, VolumeX } from 'lucide-react'
import type { Product, ProductShop } from '@shared/products/product'
import { formatEuro, shopTiers, tierFor, type ShippingTier } from '@shared/shop-editor/shipping'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import { useFlow } from './flow-context'

/**
 * PROJ-10: "Maße und DHL-Größe wählen", after the founder's prototype (2026-12-30): a short
 * intro with a turning parcel and three tips, then one page each for length, width, height
 * and weight with a wheel (as on the iPhone: drag, scroll, click, keys or type the number,
 * with a soft click), a parcel that grows with the numbers, and at the end the DHL size
 * that fits. LOKALY always takes the cheapest size that fits; the others are shown for
 * orientation, the ones that do not fit with the reason.
 */

export interface Parcel {
  weightG: number
  sizeCm: [number, number, number]
}

type Page = 'intro' | 'l' | 'b' | 'h' | 'w' | 'ergebnis'
const PAGES: Page[] = ['intro', 'l', 'b', 'h', 'w', 'ergebnis']
const SIDES = { min: 1, max: 120, step: 1 }
const WEIGHT = { min: 0.1, max: 31.5, step: 0.1 }
const PADDING_CM = 4
const SOUND_KEY = 'lokaly-klickton'

const QUESTIONS: Record<'l' | 'b' | 'h' | 'w', { chip: string; title: string; text: string; label: string }> = {
  l: { chip: 'Länge', title: 'Wie lang ist dein Paket?', text: 'Die längste Seite, außen gemessen. Dreh am Rad oder tippe die Zahl ein.', label: 'Länge' },
  b: { chip: 'Breite', title: 'Wie breit ist dein Paket?', text: 'Die zweitlängste Seite, außen gemessen, mit Polster.', label: 'Breite' },
  h: { chip: 'Höhe', title: 'Wie hoch ist dein Paket?', text: 'Die kürzeste Seite, außen gemessen, mit Polster.', label: 'Höhe' },
  w: { chip: 'Gewicht', title: 'Wie schwer ist dein Paket?', text: 'Fertig verpackt, am besten mit einer Küchen- oder Paketwaage.', label: 'Gewicht' },
}

const kg = (g: number) => Math.min(WEIGHT.max, Math.max(WEIGHT.min, Math.ceil(g / 100) / 10))
const kgText = (v: number) => `${v.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg`
export const parcelText = (p: Parcel) => `${p.sizeCm.join(' × ')} cm · ${kgText(p.weightG / 1000)}`

export function ShippingWizard({
  open,
  onOpenChange,
  product,
  shop,
  initial,
  onDone,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: Pick<Product, 'alcohol'>
  shop: ProductShop
  initial: Parcel | null
  onDone: (parcel: Parcel) => void
}) {
  const { notify } = useFlow()
  const [page, setPage] = React.useState<Page>(initial ? 'l' : 'intro')
  const [l, setL] = React.useState(initial?.sizeCm[0] ?? 30)
  const [b, setB] = React.useState(initial?.sizeCm[1] ?? 20)
  const [h, setH] = React.useState(initial?.sizeCm[2] ?? 10)
  const [w, setW] = React.useState(initial ? kg(initial.weightG) : 0.5)
  const [fragile, setFragile] = React.useState(false)
  const [sound, setSound] = useSound()

  // Each opening starts from what is saved.
  React.useEffect(() => {
    if (!open) return
    setPage(initial ? 'l' : 'intro')
    setL(initial?.sizeCm[0] ?? 30)
    setB(initial?.sizeCm[1] ?? 20)
    setH(initial?.sizeCm[2] ?? 10)
    setW(initial ? kg(initial.weightG) : 0.5)
    setFragile(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on opening
  }, [open])

  const pad = fragile ? PADDING_CM : 0
  const parcel: Parcel = { weightG: Math.round(w * 1000), sizeCm: [Math.min(300, l + pad), Math.min(300, b + pad), Math.min(300, h + pad)] }
  const index = PAGES.indexOf(page)
  const question = page !== 'intro' && page !== 'ergebnis' ? QUESTIONS[page] : null

  function next() {
    if (page === 'ergebnis') {
      onDone(parcel)
      onOpenChange(false)
      return
    }
    setPage(PAGES[index + 1])
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92dvh] w-full max-w-[520px] flex-col gap-0 overflow-hidden rounded-3xl p-0 max-sm:bottom-0 max-sm:top-auto max-sm:translate-y-0 max-sm:rounded-b-none">
        <DialogTitle className="sr-only">Maße und DHL-Größe</DialogTitle>
        <DialogDescription className="sr-only">Gib Länge, Breite, Höhe und Gewicht deines Pakets an. Daraus ergibt sich die DHL-Versandgröße.</DialogDescription>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-4 pt-7">
          {page === 'intro' && <Intro />}

          {question && (
            <div key={page} className="motion-safe:animate-step-forward">
              <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Maße">
                {(['l', 'b', 'h', 'w'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    aria-current={p === page ? 'step' : undefined}
                    className={cn(
                      'h-8 rounded-full border px-3 text-[13px] font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      p === page ? 'border-ink bg-ink text-snow' : 'border-linen text-ink hover:border-ink',
                    )}
                  >
                    {QUESTIONS[p].chip} {p === 'w' ? kgText(w) : `${p === 'l' ? l : p === 'b' ? b : h} cm`}
                  </button>
                ))}
              </div>
              <h2 className="text-[22px] font-semibold leading-tight tracking-[-0.02em] text-ink">{question.title}</h2>
              <p className="mt-2 text-[15px] text-pebble">{question.text}</p>
              <div className="mt-4 grid items-center gap-2 sm:grid-cols-[1fr_200px]">
                <ParcelCube cm={[l, b, h]} size={110} className="h-[150px] sm:h-[200px]" />
                {page === 'w' ? (
                  <Wheel key="w" label={question.label} unit="kg" {...WEIGHT} decimals={1} value={w} onChange={setW} sound={sound} />
                ) : (
                  <Wheel
                    key={page}
                    label={question.label}
                    unit="cm"
                    {...SIDES}
                    decimals={0}
                    value={page === 'l' ? l : page === 'b' ? b : h}
                    onChange={page === 'l' ? setL : page === 'b' ? setB : setH}
                    sound={sound}
                  />
                )}
              </div>
              <p className="mt-3 text-center text-sm font-medium tabular-nums text-ink" aria-hidden="true">
                {l} × {b} × {h} cm · {kgText(w)}
              </p>
            </div>
          )}

          {page === 'ergebnis' && <Result parcel={parcel} product={product} shop={shop} fragile={fragile} onFragile={setFragile} onTryOther={notify} />}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-linen px-6 py-3">
          <div className="flex items-center gap-1">
            <Button type="button" variant="ghost" onClick={() => (index <= (initial ? 1 : 0) ? onOpenChange(false) : setPage(PAGES[index - 1]))} className="h-11 px-3 text-[15px] font-semibold underline-offset-4 hover:underline">
              {index <= (initial ? 1 : 0) ? 'Abbrechen' : 'Zurück'}
            </Button>
            {question && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setSound(!sound)}
                aria-pressed={sound}
                aria-label={sound ? 'Klickton: an' : 'Klickton: aus'}
                title={sound ? 'Klickton: an' : 'Klickton: aus'}
                className="h-10 w-10 rounded-full text-pebble"
              >
                {sound ? <Volume2 className="h-[18px] w-[18px]" /> : <VolumeX className="h-[18px] w-[18px]" />}
              </Button>
            )}
          </div>
          <Button type="button" onClick={next} className="h-11 min-w-[110px] rounded-lg px-5 text-[15px] font-semibold">
            {page === 'intro' ? 'Los geht’s' : page === 'ergebnis' ? 'Fertig' : 'Weiter'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function Intro() {
  const tips = [
    'Miss außen, mit Karton und Polster.',
    'Die Länge ist immer die längste Seite.',
    'Wiege das fertige Paket, z. B. mit der Küchenwaage.',
  ]
  return (
    <div className="motion-safe:animate-fade-in">
      <div className="relative mx-auto h-[160px] max-w-[300px]">
        <ParcelCube cm={[40, 30, 20]} size={110} turning className="h-full" />
        {['Länge', 'Breite', 'Höhe', 'Gewicht'].map((label, i) => (
          <span
            key={label}
            aria-hidden="true"
            className={cn(
              'absolute rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-snow motion-safe:animate-rise-in',
              ['left-0 top-6 [animation-delay:200ms]', 'right-0 top-10 [animation-delay:450ms]', 'bottom-8 left-2 [animation-delay:700ms]', 'bottom-4 right-4 [animation-delay:950ms]'][i],
            )}
          >
            {label}
          </span>
        ))}
      </div>
      <h2 className="mt-4 text-[22px] font-semibold leading-tight tracking-[-0.02em] text-ink">So misst du dein Paket</h2>
      <ol className="mt-4 space-y-3">
        {tips.map((tip, i) => (
          <li key={tip} className="flex items-start gap-3 text-[15px] text-ink">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-paper text-[13px] font-semibold">{i + 1}</span>
            <span className="pt-0.5">{tip}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Result({
  parcel,
  product,
  shop,
  fragile,
  onFragile,
  onTryOther,
}: {
  parcel: Parcel
  product: Pick<Product, 'alcohol'>
  shop: ProductShop
  fragile: boolean
  onFragile: (v: boolean) => void
  onTryOther: (text: string) => void
}) {
  const alcohol = product.alcohol === true
  const tiers = shopTiers(shop.rates, shop.warensendung && !alcohol)
  const best = tiers.length ? tierFor({ weightG: parcel.weightG, cm: parcel.sizeCm, alcohol }, shop.rates, { warensendung: shop.warensendung }) : null
  const sorted = (cm: readonly number[]) => [...cm].sort((x, y) => y - x)
  const reason = (t: ShippingTier) => {
    if (parcel.weightG > t.maxWeightG) return `zu schwer, höchstens ${kgText(t.maxWeightG / 1000)}`
    const max = sorted(t.maxCm)
    return sorted(parcel.sizeCm).every((s, i) => s <= max[i]) ? null : `zu groß, höchstens ${t.maxCm.join(' × ')} cm`
  }
  const others = tiers.filter((t) => t !== best && !reason(t))
  const unfit = tiers.filter((t) => reason(t))
  const [showUnfit, setShowUnfit] = React.useState(false)
  const [shaking, setShaking] = React.useState<string | null>(null)
  const id = React.useId()

  return (
    <div className="motion-safe:animate-fade-in">
      <h2 className="text-[22px] font-semibold leading-tight tracking-[-0.02em] text-ink">{best ? 'Diese DHL-Größe passt' : 'Dein Paket ist zu groß für DHL'}</h2>
      <p className="mt-2 text-[15px] tabular-nums text-pebble">{parcelText(parcel)}</p>
      <ParcelCube cm={parcel.sizeCm} size={90} className="my-1 h-[130px]" />

      <label htmlFor={`${id}-polster`} className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-linen px-4 py-3">
        <span>
          <span className="block text-[15px] font-medium text-ink">Zerbrechlich</span>
          <span className="block text-[13px] text-pebble">Rechnet {PADDING_CM} cm Polster je Maß dazu</span>
        </span>
        <Switch id={`${id}-polster`} checked={fragile} onCheckedChange={onFragile} />
      </label>

      <div className="mt-5" aria-live="polite">
        {best ? (
          <div className="flex items-center justify-between gap-4 rounded-xl border-2 border-ink px-4 py-3">
            <span>
              <span className="block text-[13px] font-medium text-pebble">Empfohlen</span>
              <span className="block text-base font-semibold text-ink">{best.name}</span>
              <span className="block text-[13px] text-pebble">bis {kgText(best.maxWeightG / 1000)} · {best.maxCm.join(' × ')} cm</span>
            </span>
            <span className="text-base font-semibold tabular-nums text-ink">{formatEuro(best.priceCents)}</span>
          </div>
        ) : tiers.length === 0 ? (
          <p className="rounded-xl bg-paper px-4 py-3.5 text-sm text-pebble">Die DHL-Preise sind gerade nicht verfügbar. Deine Maße werden trotzdem gespeichert.</p>
        ) : (
          <p className="rounded-xl bg-paper px-4 py-3.5 text-[15px] font-medium text-ink">
            {shop.pickupEnabled ? 'Kund:innen können es dann nur abholen.' : 'Biete in „Versand und Abholung“ auch Abholung an, um es zu verkaufen.'}
          </p>
        )}
      </div>

      {others.length > 0 && (
        <div className="mt-5">
          <h3 className="text-sm font-semibold text-ink">Weitere passende Größen</h3>
          <ul className="mt-2 divide-y divide-linen rounded-xl border border-linen">
            {others.map((t) => (
              <li key={t.code}>
                <button
                  type="button"
                  onClick={() => onTryOther('LOKALY nimmt immer die günstigste passende Größe. So zahlen Kund:innen am wenigsten.')}
                  className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left text-[15px] text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>{t.name}</span>
                  <span className="tabular-nums text-pebble">{formatEuro(t.priceCents)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {unfit.length > 0 && (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setShowUnfit(!showUnfit)}
            aria-expanded={showUnfit}
            className="flex items-center gap-1 rounded-md py-1 text-sm font-semibold text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Passt nicht ({unfit.length})
            <ChevronDown className={cn('h-4 w-4 transition-transform', showUnfit && 'rotate-180')} aria-hidden="true" />
          </button>
          {showUnfit && (
            <ul className="mt-2 divide-y divide-linen rounded-xl border border-linen motion-safe:animate-fade-in">
              {unfit.map((t) => (
                <li key={t.code}>
                  <button
                    type="button"
                    onClick={() => {
                      setShaking(t.code)
                      onTryOther(`${t.name} passt nicht: ${reason(t)}.`)
                    }}
                    onAnimationEnd={() => setShaking(null)}
                    className={cn(
                      'flex w-full items-center justify-between gap-4 px-4 py-3 text-left text-[15px] text-pebble hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      shaking === t.code && 'motion-safe:animate-nope',
                    )}
                  >
                    <span>
                      <span className="block text-ink line-through decoration-mist">{t.name}</span>
                      <span className="block text-[13px]">{reason(t)}</span>
                    </span>
                    <span className="tabular-nums">{formatEuro(t.priceCents)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * A parcel drawn in 3D whose sides follow the numbers (prototype cube). The sizes go to CSS
 * as variables on the element; it bumps briefly when a number changes.
 */
export function ParcelCube({ cm, turning, className, size = 150 }: { cm: readonly [number, number, number]; turning?: boolean; className?: string; /** Longest side in px */ size?: number }) {
  const box = React.useRef<HTMLDivElement>(null)
  const first = React.useRef(true)
  const [l, b, h] = cm
  React.useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    // Small parcels stay small (up to 40 cm in proportion), larger ones fit the space.
    const k = size / Math.max(l, b, h, 40)
    el.style.setProperty('--l', `${Math.max(8, l * k)}px`)
    el.style.setProperty('--b', `${Math.max(8, b * k)}px`)
    el.style.setProperty('--h', `${Math.max(8, h * k)}px`)
    if (first.current) {
      first.current = false
      return
    }
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.parentElement?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.05)' }, { transform: 'scale(1)' }], { duration: 350, easing: 'cubic-bezier(0.34,1.4,0.5,1)' })
    }
  }, [l, b, h, size])
  const face = 'absolute left-1/2 top-1/2 border border-mist transition-[width,height,transform] [transition-duration:300ms] [transition-timing-function:cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none'
  return (
    <div aria-hidden="true" className={cn('relative w-full [perspective:900px]', className)}>
      <div className="absolute inset-0">
        <div
          ref={box}
          className={cn(
            'absolute left-1/2 top-1/2 [transform-style:preserve-3d]',
            turning ? 'motion-safe:animate-box-turn motion-reduce:[transform:rotateX(-24deg)_rotateY(-36deg)]' : '[transform:rotateX(-24deg)_rotateY(-36deg)]',
          )}
        >
          <i className={cn(face, 'h-[var(--h)] w-[var(--l)] bg-paper [transform:translate(-50%,-50%)_translateZ(calc(var(--b)/2))]')} />
          <i className={cn(face, 'h-[var(--h)] w-[var(--l)] bg-paper [transform:translate(-50%,-50%)_rotateY(180deg)_translateZ(calc(var(--b)/2))]')} />
          <i className={cn(face, 'h-[var(--h)] w-[var(--b)] bg-linen [transform:translate(-50%,-50%)_rotateY(90deg)_translateZ(calc(var(--l)/2))]')} />
          <i className={cn(face, 'h-[var(--h)] w-[var(--b)] bg-linen [transform:translate(-50%,-50%)_rotateY(-90deg)_translateZ(calc(var(--l)/2))]')} />
          <i className={cn(face, 'h-[var(--b)] w-[var(--l)] bg-snow [transform:translate(-50%,-50%)_rotateX(90deg)_translateZ(calc(var(--h)/2))]')}>
            <b className="absolute inset-y-0 left-1/2 w-[18%] -translate-x-1/2 bg-linen" />
          </i>
          <i className={cn(face, 'h-[var(--b)] w-[var(--l)] bg-linen [transform:translate(-50%,-50%)_rotateX(-90deg)_translateZ(calc(var(--h)/2))]')} />
        </div>
      </div>
    </div>
  )
}

// --- The wheel -----------------------------------------------------------------------------------

const ITEM = 44
const VIEW = 220

/**
 * A number wheel like the iPhone's. A spin button for screen readers and keys (arrows,
 * Bild auf/ab, Pos1/Ende, typing the number). The items lean back in 3D with the distance
 * from the middle; the angles are written on the elements, not as inline styles in JSX.
 */
function Wheel({
  label,
  unit,
  min,
  max,
  step,
  decimals,
  value,
  onChange,
  sound,
}: {
  label: string
  unit: string
  min: number
  max: number
  step: number
  decimals: number
  value: number
  onChange: (value: number) => void
  sound: boolean
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const count = Math.round((max - min) / step) + 1
  const clampIndex = React.useCallback((i: number) => Math.max(0, Math.min(count - 1, i)), [count])
  const valueAt = React.useCallback((i: number) => Number((min + clampIndex(i) * step).toFixed(decimals)), [min, step, decimals, clampIndex])
  const index = clampIndex(Math.round((value - min) / step))
  const fromScroll = React.useRef(false)
  // While the wheel glides to a value set by keys or chips, the positions it passes are not choices.
  const target = React.useRef<number | null>(null)
  const targetTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(targetTimer.current), [])
  const shown = React.useRef(index)
  const mounted = React.useRef(false)
  const drag = React.useRef<{ y: number; top: number; moved: boolean } | null>(null)
  const typed = React.useRef({ text: '', at: 0 })
  const [dragging, setDragging] = React.useState(false)
  const tick = useTick(sound)
  const format = (v: number) => v.toLocaleString('de-DE', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })

  const paint = React.useCallback(() => {
    const el = ref.current
    if (!el) return
    const center = el.scrollTop / ITEM
    const from = Math.max(0, Math.floor(center) - 6)
    const to = Math.min(count - 1, Math.ceil(center) + 6)
    for (let i = from; i <= to; i++) {
      const item = el.children[i + 1] as HTMLElement | undefined
      if (!item) continue
      const d = i - center
      item.style.transform = `rotateX(${(-d * 20).toFixed(1)}deg)`
      item.style.opacity = String(Math.max(0.12, 1 - Math.abs(d) * 0.3))
    }
  }, [count])

  // Follow a value set from outside (keys, chips); not the one the scrolling just set.
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (fromScroll.current) {
      fromScroll.current = false
      return
    }
    el.scrollTo({ top: index * ITEM, behavior: mounted.current ? 'smooth' : 'auto' })
    if (mounted.current) {
      target.current = index
      clearTimeout(targetTimer.current)
      targetTimer.current = setTimeout(() => (target.current = null), 800)
    }
    shown.current = index
    mounted.current = true
    paint()
  }, [index, paint])

  function onScroll() {
    const el = ref.current
    if (!el) return
    paint()
    const i = clampIndex(Math.round(el.scrollTop / ITEM))
    if (target.current !== null) {
      if (i === target.current) target.current = null
      return
    }
    if (i !== shown.current) {
      shown.current = i
      tick()
      fromScroll.current = true
      onChange(valueAt(i))
    }
  }

  function set(i: number) {
    onChange(valueAt(i))
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const keys: Record<string, number> = { ArrowUp: index + 1, ArrowRight: index + 1, ArrowDown: index - 1, ArrowLeft: index - 1, PageUp: index + 10, PageDown: index - 10, Home: 0, End: count - 1 }
    if (e.key in keys) {
      e.preventDefault()
      set(keys[e.key])
      return
    }
    if (/^[\d,.]$/.test(e.key)) {
      e.preventDefault()
      const now = Date.now()
      const text = (now - typed.current.at < 900 ? typed.current.text : '') + (e.key === '.' ? ',' : e.key)
      typed.current = { text, at: now }
      const n = Number(text.replace(',', '.'))
      if (Number.isFinite(n) && n >= min) set(Math.round((Math.min(max, n) - min) / step))
    }
  }

  return (
    <div className="relative mx-auto h-[220px] w-full max-w-[200px] select-none">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 h-11 -translate-y-1/2 rounded-lg bg-paper" />
      <div
        ref={ref}
        role="spinbutton"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={valueAt(index)}
        aria-valuetext={`${format(valueAt(index))} ${unit}`}
        onScroll={onScroll}
        onWheel={() => (target.current = null)}
        onKeyDown={onKeyDown}
        onPointerDown={(e) => {
          target.current = null
          if (e.pointerType !== 'mouse') return
          drag.current = { y: e.clientY, top: ref.current?.scrollTop ?? 0, moved: false }
          e.currentTarget.setPointerCapture(e.pointerId)
          setDragging(true)
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d || !ref.current) return
          if (Math.abs(e.clientY - d.y) > 4) d.moved = true
          ref.current.scrollTop = d.top - (e.clientY - d.y)
        }}
        onPointerUp={(e) => {
          const d = drag.current
          drag.current = null
          setDragging(false)
          const el = ref.current
          if (!el) return
          if (d && !d.moved) {
            // A click above or below the middle moves there.
            const r = el.getBoundingClientRect()
            const offset = Math.round((e.clientY - (r.top + VIEW / 2)) / ITEM)
            if (offset) set(index + offset)
            return
          }
          el.scrollTo({ top: Math.round(el.scrollTop / ITEM) * ITEM, behavior: 'smooth' })
        }}
        className={cn(
          'relative h-full overflow-y-scroll overscroll-contain rounded-xl [perspective:600px] [scrollbar-width:none] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-scrollbar]:hidden',
          dragging ? 'cursor-grabbing snap-none' : 'cursor-grab snap-y snap-mandatory',
          '[mask-image:linear-gradient(to_bottom,transparent,black_30%,black_70%,transparent)]',
        )}
      >
        <div aria-hidden="true" className="h-[88px]" />
        {Array.from({ length: count }, (_, i) => (
          <div key={i} aria-hidden="true" className="flex h-11 snap-center items-center justify-center text-[22px] font-semibold tabular-nums text-ink [backface-visibility:hidden]">
            {format(valueAt(i))}
          </div>
        ))}
        <div aria-hidden="true" className="h-[88px]" />
      </div>
      <span aria-hidden="true" className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-base font-medium text-pebble">
        {unit}
      </span>
    </div>
  )
}

/** Whether the wheel clicks, remembered on this device (prototype "Klickton: an/aus"). */
function useSound(): [boolean, (on: boolean) => void] {
  const [on, setOn] = React.useState(true)
  React.useEffect(() => setOn(window.localStorage.getItem(SOUND_KEY) !== 'aus'), [])
  return [
    on,
    (next: boolean) => {
      setOn(next)
      window.localStorage.setItem(SOUND_KEY, next ? 'an' : 'aus')
    },
  ]
}

/** A very short, quiet click (Web Audio) and a tiny vibration where the device has one. */
function useTick(on: boolean) {
  const audio = React.useRef<AudioContext | null>(null)
  const last = React.useRef(0)
  return React.useCallback(() => {
    if (!on) return
    const now = performance.now()
    if (now - last.current < 30) return
    last.current = now
    try {
      audio.current ??= new AudioContext()
      const ctx = audio.current
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.value = 1700
      gain.gain.setValueAtTime(0.03, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.015)
      osc.connect(gain).connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.02)
    } catch {
      // No sound here: fine.
    }
    navigator.vibrate?.(4)
  }, [on])
}
