'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Check, ClipboardCheck, Images, Package, Truck, type LucideIcon } from 'lucide-react'
import {
  categoryName,
  flowSections,
  flowSteps,
  nextStep,
  previousStep,
  sectionPosition,
  type FlowSection,
  type Product,
  type StepSlug,
} from '@shared/products/product'
import { LOCKED_MESSAGE } from '@shared/shop-editor/shop'
import { SpotlightButton } from '@/components/auth/spotlight-button'
import { LoadingDots } from '@/components/loading-dots'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { publishProduct, saveProductStep } from '@/lib/products/actions'
import { cn } from '@/lib/utils'
import { editorHref, PRODUCTS_PATH } from '../paths'
import { useFlow } from './flow-context'
import { FlowStepContent } from './steps'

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
  versand: Truck,
  ueberpruefen: ClipboardCheck,
}

const OPTIONAL: StepSlug[] = ['material', 'fuellmenge']

/**
 * PROJ-10: Frame of "Produkt einstellen", after the founder's prototype: on computers a
 * list of the sections on the left (Fotos · Produktdaten · Versand · Überprüfen), one
 * question per page, "Zurück" and "Weiter" at the bottom, "Speichern und beenden" on top.
 */
export function Flow({ slug, initialProduct }: { slug: StepSlug; initialProduct: Product | null }) {
  const router = useRouter()
  const { shop, product: known, setProduct, go, direction, locked, uploads } = useFlow()
  const product = known && initialProduct && known.id !== initialProduct.id ? initialProduct : (known ?? initialProduct)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [ready, setReady] = React.useState(true)
  const [hasAnswer, setHasAnswer] = React.useState(true)
  const heading = React.useRef<HTMLDivElement>(null)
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
    window.scrollTo({ top: 0 })
  }, [slug])

  const category = product?.category ?? null
  const previous = previousStep(slug, category, shop)
  const isStart = slug === 'start'
  const isDone = slug === 'fertig'
  const isReview = slug === 'ueberpruefen'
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
    const next = isReview ? 'fertig' : nextStep(slug, result.value.category, shop)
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
  const position = sectionPosition(slug, shop)

  return (
    <div className="flex min-h-dvh bg-snow">
      {!isStart && !isDone && <SectionList slug={slug} product={product} />}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 bg-snow/95 px-6 backdrop-blur md:h-20 md:px-12">
          <div className="flex min-w-0 items-center gap-4">
            <Link href={PRODUCTS_PATH} className={cn('shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', !isStart && !isDone && 'lg:hidden')}>
              <Image src="/brand/lokaly-teal.svg" alt="LOKALY – zu meinen Produkten" width={96} height={21} priority />
            </Link>
            {position && (
              <p className="min-w-0 truncate text-sm text-pebble" aria-live="polite">
                <span className="font-semibold text-ink">{position.title}</span> · Schritt {position.index} von {position.count}
              </p>
            )}
          </div>
          {!isDone && (
            <Button
              variant="outline"
              onClick={saveAndExit}
              disabled={busy}
              className="h-9 shrink-0 rounded-full border-linen px-4 text-sm font-semibold hover:border-ink hover:bg-snow"
            >
              {product ? 'Speichern und beenden' : 'Abbrechen'}
            </Button>
          )}
        </header>

        <main className="flex flex-1 flex-col">
          <div
            key={slug}
            ref={heading}
            className={cn(
              'mx-auto w-full flex-1 px-6 pb-40 pt-6 md:pt-12',
              isStart || slug === 'galerie' || slug === 'fotos' || isReview ? 'max-w-[880px]' : 'max-w-[640px]',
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
              <Alert variant="destructive" role="alert" className="mt-6 motion-safe:animate-fade-in">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </div>
        </main>

        {!isDone && !locked && (
          <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-linen bg-snow lg:left-[280px]">
            <div className="mx-auto flex h-20 max-w-[1160px] items-center justify-between px-6 md:px-12">
              {previous && !isStart ? (
                <button
                  type="button"
                  onClick={() => go(previous, slug)}
                  disabled={busy}
                  className="rounded-md px-2 py-2 text-base font-semibold text-ink underline underline-offset-4 transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Zurück
                </button>
              ) : (
                <span />
              )}
              <SpotlightButton
                type="submit"
                form={FORM_ID}
                disabled={busy || !ready || (slug === 'galerie' && uploads.busy && !product?.images.length)}
                size="lg"
                className="h-12 min-w-[132px] rounded-lg px-7 text-base"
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
              </SpotlightButton>
            </div>
          </footer>
        )}
      </div>
    </div>
  )
}

/**
 * The sections on the left (computers): icon, title and – once done – a short summary
 * ("3 Fotos", the product's name). Sections already reached can be opened.
 */
function SectionList({ slug, product }: { slug: StepSlug; product: Product | null }) {
  const { shop, go } = useFlow()
  const steps = flowSteps(product?.category ?? null, shop)
  const index = (s: string | null | undefined) => steps.findIndex((x) => x.slug === s)
  const reached = Math.max(index(slug), index(product?.lastStep))
  const currentSection = steps[index(slug)]?.section

  const summary: Partial<Record<FlowSection, string>> = {
    fotos: product?.images.length ? `${product.images.length} ${product.images.length === 1 ? 'Foto' : 'Fotos'}` : undefined,
    produktdaten: product?.name ? `${product.name}${product.category ? ` · ${categoryName(product.category)}` : ''}` : undefined,
    versand: product?.weightG ? 'Gewicht und Maße' : undefined,
  }

  return (
    <aside className="sticky top-0 hidden h-dvh w-[280px] shrink-0 flex-col border-r border-linen bg-snow px-5 py-6 lg:flex">
      <Link href={PRODUCTS_PATH} className="mb-10 self-start rounded-sm px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Image src="/brand/lokaly-teal.svg" alt="LOKALY – zu meinen Produkten" width={104} height={23} priority />
      </Link>
      <nav aria-label="Abschnitte">
        <ol className="space-y-1">
          {flowSections(shop).map((section) => {
            const first = steps.find((s) => s.section === section.id)
            const firstIndex = first ? index(first.slug) : -1
            const open = firstIndex >= 0 && firstIndex <= reached
            const current = section.id === currentSection
            const done = !current && open && steps.some((s, i) => s.section === section.id && i < index(slug))
            const target: StepSlug | undefined = section.id === 'fotos' && product?.images.length ? 'galerie' : first?.slug
            const Icon = SECTION_ICONS[section.id]
            const body = (
              <>
                <span
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors',
                    current ? 'bg-ink text-snow' : done ? 'bg-paper text-ink' : 'bg-paper text-pebble',
                  )}
                >
                  {done ? <Check className="h-[18px] w-[18px]" aria-hidden="true" /> : <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn('block text-[15px] font-medium', open ? 'text-ink' : 'text-pebble')}>{section.title}</span>
                  {done && summary[section.id] && <span className="block truncate text-xs text-pebble">{summary[section.id]}</span>}
                </span>
              </>
            )
            return (
              <li key={section.id}>
                {open && target && !current ? (
                  <button
                    type="button"
                    onClick={() => go(target, slug)}
                    className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {body}
                  </button>
                ) : (
                  <div aria-current={current ? 'step' : undefined} className={cn('flex items-center gap-3 rounded-xl px-2 py-2', current && 'bg-paper')}>
                    {body}
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </nav>
    </aside>
  )
}

/** Where an opened product belongs: drafts in the flow, all others in the editor. */
export const productHome = (product: Product) => (product.status === 'entwurf' ? null : editorHref(product.id))
