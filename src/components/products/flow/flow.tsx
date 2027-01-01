'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Check, ClipboardCheck, Images, Layers, Package, PanelLeftClose, PanelLeftOpen, Truck, type LucideIcon } from 'lucide-react'
import {
  categoryName,
  flowSections,
  flowSteps,
  nextStep,
  previousStep,
  sectionPosition,
  CATEGORIES,
  type FlowSection,
  type Product,
  type StepSlug,
} from '@shared/products/product'
import { LOCKED_MESSAGE } from '@shared/shop-editor/shop'
import { listIcon } from '@/components/seller-application/icons'
import { LoadingDots } from '@/components/loading-dots'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { publishProduct, saveProductStep } from '@/lib/products/actions'
import { cn } from '@/lib/utils'
import { editorHref, PRODUCTS_PATH } from '../paths'
import { useFlow } from './flow-context'
import { FlowStepContent } from './steps'
import { variantsWord } from '@shared/products/variants'

export const FORM_ID = 'produkt-schritt'

export interface StepProps {
  /** null only on "start" and "fotos" before the first photo is up */
  product: Product | null
  /** Saves the values of this page (null = nothing to save) and moves on */
  complete: (values: unknown) => Promise<void>
  /** True while saving */
  busy: boolean
  /** Whether "Weiter" may be pressed (all required answers given) */
  setReady: (ready: boolean) => void
  /** Optional pages: with an answer "Weiter", without "Überspringen" */
  setHasAnswer: (value: boolean) => void
  setError: (message: string | null) => void
}

const SECTION_ICONS: Record<FlowSection, LucideIcon> = {
  fotos: Images,
  produktdaten: Package,
  varianten: Layers,
  versand: Truck,
  ueberpruefen: ClipboardCheck,
}

const OPTIONAL: StepSlug[] = ['material', 'fuellmenge', 'tags']
const RAIL_KEY = 'lokaly-ablauf-leiste'
const TIP = 'Tipp: Fotos bei Tageslicht und vor ruhigem Hintergrund wirken am besten.'
const ease = 'ease-[cubic-bezier(0.2,0.8,0.2,1)]'

/**
 * PROJ-10: Frame of "Produkt einstellen", after the founder's prototype (2026-12-30): on
 * computers a dark rail on the left with the sections (folds open to show names and
 * summaries), the page as a rounded white sheet beside it; on top the round "Zurück", the
 * section with "Schritt X von Y" and "Speichern und beenden"; at the bottom the progress in
 * segments, one per section, and "Weiter".
 */
export function Flow({ slug, initialProduct }: { slug: StepSlug; initialProduct: Product | null }) {
  const router = useRouter()
  const { shop, product: known, setProduct, go, direction, locked, uploads, notify } = useFlow()
  const product = known && initialProduct && known.id !== initialProduct.id ? initialProduct : (known ?? initialProduct)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [ready, setReady] = React.useState(true)
  const [hasAnswer, setHasAnswer] = React.useState(true)
  const [open, setOpen] = useRail()
  const heading = React.useRef<HTMLDivElement>(null)
  const scroller = React.useRef<HTMLElement>(null)
  const exiting = React.useRef(false)

  React.useEffect(() => {
    if (initialProduct) setProduct(initialProduct)
  }, [initialProduct, setProduct])

  // A new page starts "ready" with no error – reset while rendering, so the page's own report
  // (its effects run before ours) is not overwritten afterwards (QA BUG-1).
  const [shownSlug, setShownSlug] = React.useState(slug)
  if (shownSlug !== slug) {
    setShownSlug(slug)
    setError(null)
    setReady(true)
    setHasAnswer(true)
  }

  React.useEffect(() => {
    // Screen readers and keyboard users start at the new question.
    heading.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
    scroller.current?.scrollTo({ top: 0 })
  }, [slug])

  const category = product?.category ?? null
  // PROJ-11: the website knows variants, so the section is always there (null = not answered yet)
  const variants = product?.hasVariants ?? null
  const previous = previousStep(slug, category, shop, variants)
  const isStart = slug === 'start'
  const isDone = slug === 'fertig'
  const isReview = slug === 'ueberpruefen'
  const inSteps = !isStart && !isDone
  const optional = OPTIONAL.includes(slug)

  function leave() {
    router.push(PRODUCTS_PATH)
  }

  async function complete(values: unknown) {
    if (isStart) return go('fotos', slug)
    if (!product) return
    setBusy(true)
    setError(null)
    const result = isReview ? await publishProduct(product.id) : await saveProductStep(product.id, slug, values, product)
    setBusy(false)
    if (!result.ok) {
      if (result.product) setProduct(result.product)
      return setError(result.message)
    }
    setProduct(result.value)
    if (exiting.current) return leave()
    const next = isReview ? 'fertig' : nextStep(slug, result.value.category, shop, result.value.hasVariants ?? null)
    if (next) go(next, slug, result.value.id)
  }

  /** "Speichern und beenden": saves this page if it is complete, then back to the list. */
  function saveAndExit() {
    const form = document.getElementById(FORM_ID) as HTMLFormElement | null
    if (product && ready && form && !isReview && !uploads.busy) {
      exiting.current = true
      form.requestSubmit()
      return
    }
    leave()
  }

  const props: StepProps = { product, complete, busy, setReady, setHasAnswer, setError }
  const position = sectionPosition(slug, shop, variants)

  return (
    <div className={cn('relative min-h-0 flex-1 overflow-hidden bg-snow', inSteps && 'lg:bg-[#0d0d0d]')}>
      {inSteps && <SectionRail slug={slug} product={product} open={open} onToggle={() => setOpen(!open)} onSaveAndExit={saveAndExit} busy={busy} />}

      <div
        className={cn(
          'absolute inset-0 flex flex-col overflow-hidden bg-snow transition-[left,top,right,bottom,border-radius] [transition-duration:600ms] motion-reduce:transition-none',
          ease,
          inSteps && 'lg:bottom-2 lg:right-2 lg:top-2 lg:rounded-3xl',
          inSteps && (open ? 'lg:left-[304px]' : 'lg:left-[88px]'),
        )}
      >
        <header className="flex h-16 shrink-0 items-center gap-3.5 px-5 md:h-[76px] md:px-6 lg:pl-8">
          <Link
            href={PRODUCTS_PATH}
            className={cn('shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', inSteps && 'lg:hidden', inSteps && previous && 'hidden')}
          >
            <Image src="/brand/lokaly-teal.svg" alt="LOKALY – zu meinen Produkten" width={96} height={21} priority />
          </Link>
          {inSteps && previous && (
            <button
              type="button"
              onClick={() => go(previous, slug)}
              disabled={busy}
              aria-label="Zurück"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-paper text-ink transition-[background-color,transform] [transition-duration:200ms] hover:bg-linen active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:animate-fade-in"
            >
              <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
            </button>
          )}
          {position && inSteps && (
            <p className="min-w-0 truncate leading-tight" aria-live="polite">
              <span className="block text-[15px] font-semibold text-ink">{position.title}</span>
              <span className="block text-[13px] text-pebble">
                <span className="sr-only">{position.title} · </span>Schritt {position.index} von {position.count}
              </span>
            </p>
          )}
          {!isDone && (
            <button
              type="button"
              onClick={saveAndExit}
              disabled={busy}
              className="ml-auto h-10 shrink-0 rounded-full bg-paper px-4 text-sm font-medium text-ink transition-[filter,background-color] [transition-duration:200ms] hover:bg-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
            >
              {product ? 'Speichern und beenden' : isStart ? 'Zurück' : 'Abbrechen'}
            </button>
          )}
        </header>

        <main ref={scroller} className="flex min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 lg:px-[clamp(24px,5vw,72px)]">
          <div
            key={slug}
            ref={heading}
            className={cn(
              'm-auto w-full max-w-[1040px] py-6 md:py-10',
              direction === 'back' ? 'motion-safe:animate-step-back' : 'motion-safe:animate-step-forward',
            )}
          >
            {locked ? (
              <Alert variant="destructive" role="alert">
                <AlertDescription>{LOCKED_MESSAGE}</AlertDescription>
              </Alert>
            ) : (
              <FlowStepContent slug={slug} {...props} />
            )}
            {error && (
              <Alert variant="destructive" role="alert" className="mx-auto mt-6 max-w-[640px] motion-safe:animate-fade-in">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </div>
        </main>

        {!isDone && !locked && (
          <footer className={cn('relative flex h-[76px] shrink-0 items-center justify-between gap-4 px-6', !inSteps && 'border-t border-linen')}>
            {inSteps && <Progress slug={slug} product={product} />}
            {slug === 'fotos' ? (
              <button type="button" onClick={() => notify(TIP)} className="rounded-md px-1 py-2 text-[15px] font-semibold text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Tipps erhalten
              </button>
            ) : (
              <span />
            )}
            <button
              type="submit"
              form={FORM_ID}
              disabled={busy || !ready || (slug === 'galerie' && uploads.busy && !product?.images.length)}
              aria-busy={busy}
              className="inline-flex h-12 min-w-[120px] items-center justify-center rounded-lg bg-ink px-6 text-base font-semibold text-snow transition-[background-color,transform,opacity] [transition-duration:200ms] hover:bg-[#000] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:bg-paper disabled:text-mist aria-busy:pointer-events-none aria-busy:bg-ink aria-busy:text-snow aria-busy:opacity-90"
            >
              {busy ? (
                <LoadingDots label={isReview ? 'Wird veröffentlicht' : 'Wird gespeichert'} />
              ) : isStart ? (
                'Loslegen'
              ) : isReview ? (
                'Veröffentlichen'
              ) : optional && !hasAnswer ? (
                'Überspringen'
              ) : (
                'Weiter'
              )}
            </button>
          </footer>
        )}
      </div>

    </div>
  )
}

/** The rail open or folded, remembered on this device (prototype: 88 px ↔ 304 px). */
function useRail(): [boolean, (open: boolean) => void] {
  const [open, setOpen] = React.useState(false)
  React.useEffect(() => setOpen(window.localStorage.getItem(RAIL_KEY) === 'offen'), [])
  const set = React.useCallback((next: boolean) => {
    setOpen(next)
    window.localStorage.setItem(RAIL_KEY, next ? 'offen' : 'zu')
  }, [])
  return [open, set]
}

/** One segment per section; the current one fills step by step (prototype "prg"). */
function Progress({ slug, product }: { slug: StepSlug; product: Product | null }) {
  const { shop } = useFlow()
  const sections = flowSections(shop, product?.hasVariants ?? null)
  const steps = flowSteps(product?.category ?? null, shop, product?.hasVariants ?? null)
  const current = steps.find((s) => s.slug === slug)?.section
  const currentIndex = sections.findIndex((s) => s.id === current)
  return (
    <div aria-hidden="true" className={cn('absolute inset-x-0 top-0 grid h-1.5 gap-1.5 px-6', sections.length === 5 ? 'grid-cols-5' : sections.length === 4 ? 'grid-cols-4' : 'grid-cols-3')}>
      {sections.map((section, k) => {
        const own = steps.filter((s) => s.section === section.id)
        const j = own.findIndex((s) => s.slug === slug)
        const share = k < currentIndex ? 1 : k === currentIndex ? (j + 0.5) / own.length : 0
        return (
          <i key={section.id} className="block overflow-hidden rounded-[3px] bg-[#f2f2f2]">
            <Segment id={section.id} value={share} wait={k > 0 && k === currentIndex} />
          </i>
        )
      })}
    </div>
  )
}

/** Fill each segment had on the last page, so the next page continues from there (each page is new). */
const shownShares = new Map<string, number>()

/**
 * One segment of the progress. The dark bar slides in from the left (it is moved, not squeezed,
 * so its round end stays round). The page arrives with empty bars; on the very first page they
 * fill gently, afterwards they continue from where the last page left them. A segment that
 * starts filling waits until the one before has filled up.
 */
function Segment({ id, value, wait }: { id: string; value: number; wait: boolean }) {
  const ref = React.useRef<HTMLElement>(null)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const from = shownShares.get(id)
    const place = (share: number) => {
      // Empty: a little further out, so no sliver of the round end shows at the left edge.
      el.style.transform = `translateX(${share <= 0 ? -102 : ((share - 1) * 100).toFixed(2)}%)`
    }
    el.style.transition = 'none'
    place(from ?? 0)
    void el.getBoundingClientRect()
    el.style.transition = ''
    el.style.transitionDelay = from === undefined ? '200ms' : wait && (from ?? 0) === 0 && value > 0 ? '350ms' : '0ms'
    place(value)
    shownShares.set(id, value)
  }, [id, value, wait])
  return (
    <b
      ref={ref}
      className={cn('block h-full w-full -translate-x-full rounded-[3px] bg-ink transition-transform [transition-duration:700ms] motion-reduce:transition-none', ease)}
    />
  )
}

/**
 * The sections in the dark rail (computers). Folded only the tiles show; open also the
 * names and – once done – a summary ("3 Fotos", the name). Done tiles show the title photo
 * or the category's icon. Sections already reached can be opened.
 */
function SectionRail({
  slug,
  product,
  open,
  onToggle,
  onSaveAndExit,
  busy,
}: {
  slug: StepSlug
  product: Product | null
  open: boolean
  onToggle: () => void
  onSaveAndExit: () => void
  busy: boolean
}) {
  const { shop, go } = useFlow()
  const steps = flowSteps(product?.category ?? null, shop, product?.hasVariants ?? null)
  const index = (s: string | null | undefined) => steps.findIndex((x) => x.slug === s)
  const reached = Math.max(index(slug), index(product?.lastStep))
  const currentSection = steps[index(slug)]?.section
  const cover = product?.images[0]
  const CategoryIcon = product?.category ? listIcon(CATEGORIES.find((c) => c.slug === product.category)?.icon ?? '') : null

  const summary: Partial<Record<FlowSection, string>> = {
    fotos: product?.images.length ? `${product.images.length} ${product.images.length === 1 ? 'Foto' : 'Fotos'}` : undefined,
    produktdaten: product?.name ? `${product.name}${product.category ? ` · ${categoryName(product.category)}` : ''}` : undefined,
    varianten: product?.hasVariants ? variantsWord(product.variants.length) : product?.hasVariants === false ? 'Keine Varianten' : undefined,
    versand: product?.weightG ? 'Gewicht und Maße' : undefined,
  }

  return (
    <aside
      className={cn(
        'absolute inset-y-0 left-0 hidden flex-col overflow-hidden py-[22px] text-snow transition-[width,padding] [transition-duration:550ms] motion-reduce:transition-none lg:flex',
        ease,
        open ? 'w-[304px] items-stretch px-[22px]' : 'w-[88px] items-center px-0',
      )}
    >
      <Link
        href={PRODUCTS_PATH}
        aria-label="LOKALY – zu meinen Produkten"
        className={cn('block rounded-sm text-snow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-snow', open ? 'ml-2.5 self-start' : 'self-center')}
      >
        <Image src="/brand/lokaly-white.svg" alt="" width={201} height={45} className={cn('h-auto transition-[width] [transition-duration:550ms]', open ? 'w-24' : 'w-14')} />
      </Link>

      <nav aria-label="Abschnitte" className="my-auto">
        <ol className="flex flex-col gap-2">
          {flowSections(shop, product?.hasVariants ?? null).map((section) => {
            const first = steps.find((s) => s.section === section.id)
            const firstIndex = first ? index(first.slug) : -1
            const reachable = firstIndex >= 0 && firstIndex <= reached
            const current = section.id === currentSection
            const done = !current && reachable && steps.some((s, i) => s.section === section.id && i < index(slug))
            const target: StepSlug | undefined = section.id === 'fotos' && product?.images.length ? 'galerie' : first?.slug
            const Icon = SECTION_ICONS[section.id]
            const tile =
              done && section.id === 'fotos' && cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cover.url} alt="" className="h-full w-full object-cover" />
              ) : done && section.id === 'produktdaten' && CategoryIcon ? (
                <CategoryIcon className="h-[22px] w-[22px]" strokeWidth={1.6} aria-hidden="true" />
              ) : done ? (
                <Check className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
              )
            const body = (
              <>
                <span
                  className={cn(
                    'grid h-[42px] w-[42px] shrink-0 place-items-center overflow-hidden rounded-[10px] transition-colors [transition-duration:250ms]',
                    done ? 'bg-transparent text-snow' : 'bg-[#1d1d1d]',
                    current ? 'text-snow' : !done && 'text-[#5a5a5a]',
                  )}
                >
                  {tile}
                </span>
                <span className={cn('min-w-0 text-left leading-[1.3]', open ? 'block' : 'sr-only')}>
                  <span className={cn('block truncate text-[13px] font-medium', current || done ? 'text-snow' : 'text-[#8a8a8a]')}>{section.title}</span>
                  {done && summary[section.id] && <small className="block truncate text-xs text-[#777]">{summary[section.id]}</small>}
                </span>
              </>
            )
            const row = cn(
              'flex items-center gap-3 rounded-xl border p-[7px] transition-[border-color,background-color] [transition-duration:250ms]',
              current ? 'border-[#b8b8b8]' : 'border-transparent',
            )
            return (
              <li key={section.id}>
                {reachable && target && !current ? (
                  <button
                    type="button"
                    onClick={() => go(target, slug)}
                    title={open ? undefined : section.title}
                    className={cn(row, 'w-full hover:bg-[#1a1a1a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-snow')}
                  >
                    {body}
                  </button>
                ) : (
                  <div aria-current={current ? 'step' : undefined} title={open ? undefined : section.title} className={cn(row, !reachable && 'opacity-90')}>
                    {body}
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </nav>

      {open && (
        <button
          type="button"
          onClick={onSaveAndExit}
          disabled={busy}
          className="mb-3.5 h-10 rounded-[10px] bg-ink text-[13px] font-semibold text-snow transition-colors hover:bg-[#333] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-snow motion-safe:animate-fade-in"
        >
          Speichern und beenden
        </button>
      )}
      <button
        type="button"
        onClick={onToggle}
        aria-label={open ? 'Seitenleiste einklappen' : 'Seitenleiste ausklappen'}
        aria-expanded={open}
        className={cn(
          'grid h-10 w-10 place-items-center rounded-full bg-ink text-snow transition-colors hover:bg-[#333] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-snow',
          open ? 'ml-2 self-start' : 'self-center',
        )}
      >
        {open ? <PanelLeftClose className="h-[18px] w-[18px]" aria-hidden="true" /> : <PanelLeftOpen className="h-[18px] w-[18px]" aria-hidden="true" />}
      </button>
    </aside>
  )
}

/** Where an opened product belongs: drafts in the flow, all others in the editor. */
export const productHome = (product: Product) => (product.status === 'entwurf' ? null : editorHref(product.id))
