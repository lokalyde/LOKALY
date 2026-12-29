'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Check, ChevronRight, Eye, EyeOff, Trash2 } from 'lucide-react'
import {
  alcoholText,
  allergenName,
  AGE_LABEL,
  asksAlcohol,
  asksCosmeticQuantity,
  basePriceText,
  categoryName,
  missingForPublish,
  NO_ALLERGENS_LABEL,
  productShipping,
  quantityText,
  READY_HINT,
  shownStatus,
  STATUS_LABEL,
  tierText,
  needsFoodInfo,
  type Product,
  type ProductShop,
  type StepSlug,
} from '@shared/products/product'
import { LOCKED_MESSAGE } from '@shared/shop-editor/shop'
import { formatEuro } from '@shared/shop-editor/shipping'
import { SpotlightButton } from '@/components/auth/spotlight-button'
import { FadeImage } from '@/components/fade-image'
import { LoadingDots } from '@/components/loading-dots'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { deleteProduct, saveProductStep, setProductHidden } from '@/lib/products/actions'
import { cn } from '@/lib/utils'
import { FORM_ID, type StepProps } from '../flow/flow'
import { useFlow } from '../flow/flow-context'
import { FlowStepContent } from '../flow/steps'
import { editorHref, PRODUCTS_PATH } from '../paths'
import { PreviewDialog } from '../product-preview'

/**
 * PROJ-10: Editor of a published (or hidden) product, like "Shop bearbeiten": a list of
 * areas with a short summary; each area opens on its own page with "Speichern". The pages
 * reuse the questions of "Produkt einstellen".
 */

export type EditorArea = 'fotos' | 'name' | 'kategorie' | 'alkohol' | 'lebensmittel' | 'fuellmenge' | 'material' | 'preis' | 'versand' | 'sichtbarkeit'

const AREA_TITLE: Record<EditorArea, string> = {
  fotos: 'Fotos',
  name: 'Name und Beschreibung',
  kategorie: 'Kategorie',
  alkohol: 'Alkohol',
  lebensmittel: 'Lebensmittel-Angaben',
  fuellmenge: 'Füllmenge',
  material: 'Material',
  preis: 'Preis und Bestand',
  versand: 'Versand',
  sichtbarkeit: 'Sichtbarkeit',
}

/** Which step of "Produkt einstellen" an area shows. */
const AREA_STEP: Partial<Record<EditorArea, StepSlug>> = {
  fotos: 'galerie',
  name: 'name',
  kategorie: 'kategorie',
  alkohol: 'alkohol',
  lebensmittel: 'lebensmittel',
  fuellmenge: 'fuellmenge',
  material: 'material',
  preis: 'preis',
  versand: 'versand',
}

/** The areas this product has (food data only for food, shipping only if the shop ships). */
export function editorAreas(product: Pick<Product, 'category'>, shop: Pick<ProductShop, 'shipEnabled'>): EditorArea[] {
  const c = product.category
  return [
    'fotos',
    'name',
    'kategorie',
    ...(asksAlcohol(c) && !needsFoodInfo(c) ? (['alkohol'] as const) : []),
    ...(needsFoodInfo(c) ? (['lebensmittel'] as const) : []),
    ...(asksCosmeticQuantity(c) ? (['fuellmenge'] as const) : []),
    ...(!needsFoodInfo(c) ? (['material'] as const) : []),
    'preis',
    ...(shop.shipEnabled ? (['versand'] as const) : []),
    'sichtbarkeit',
  ]
}

export const isEditorArea = (value: string): value is EditorArea => Object.hasOwn(AREA_TITLE, value)

/** The step a missing point belongs to, as an area of the editor. */
const areaOfStep = (step: StepSlug): EditorArea => (step === 'galerie' ? 'fotos' : (step as EditorArea))

function summary(area: EditorArea, p: Product, shop: ProductShop): string {
  switch (area) {
    case 'fotos':
      return p.images.length === 1 ? '1 Foto' : `${p.images.length} Fotos`
    case 'name':
      return p.name || 'Noch kein Name'
    case 'kategorie':
      return categoryName(p.category) || 'Keine Kategorie'
    case 'alkohol':
      return p.alcohol === null ? 'Noch keine Angabe' : p.alcohol ? `Enthält Alkohol · ${AGE_LABEL}` : 'Ohne Alkohol'
    case 'lebensmittel': {
      const parts = [p.quantity ? quantityText(p.quantity) : 'Füllmenge fehlt']
      parts.push(p.noAllergens ? NO_ALLERGENS_LABEL : p.allergens.length ? p.allergens.map(allergenName).join(', ') : 'Allergene fehlen')
      if (p.alcohol && p.alcoholVolume !== null) parts.push(alcoholText(p.alcoholVolume))
      return parts.join(' · ')
    }
    case 'fuellmenge':
      return p.quantity ? quantityText(p.quantity) : 'Keine Angabe'
    case 'material':
      return p.material || 'Keine Angabe'
    case 'preis': {
      const price = p.priceCents !== null ? formatEuro(p.priceCents) : 'Ohne Preis'
      return `${price} · ${p.stock ?? 0} Stück`
    }
    case 'versand': {
      const s = productShipping(p, shop)
      if (s.kind === 'keine-angaben') return 'Gewicht und Maße fehlen'
      if (s.kind === 'zu-gross') return 'Zu groß für DHL'
      if (s.kind === 'ohne-preis') return 'Versandstufe ohne Preis'
      return tierText(s.tier)
    }
    case 'sichtbarkeit':
      return STATUS_LABEL[shownStatus(p, shop.published)]
  }
}

/** Header of the editor pages: back, title photo, name, status. */
function EditorHeader({ product, shop, back, backLabel }: { product: Product; shop: ProductShop; back: string; backLabel: string }) {
  const status = shownStatus(product, shop.published)
  const cover = product.images[0]
  return (
    <div className="mb-8 flex items-center gap-4">
      <Link
        href={back}
        aria-label={backLabel}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper text-ink transition-colors hover:bg-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      </Link>
      <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-paper">
        {cover && <FadeImage src={cover.url} alt="" fill unoptimized sizes="48px" className="object-cover" />}
      </span>
      <div className="min-w-0">
        <p className="truncate text-base font-medium text-ink">{product.name || 'Ohne Namen'}</p>
        <p className="text-sm text-pebble">
          {STATUS_LABEL[status]}
          {status === 'bereit' && ` · ${READY_HINT}`}
        </p>
      </div>
    </div>
  )
}

export function ProductOverview({ product: initial, locked }: { product: Product; locked: boolean }) {
  const { shop, product: known, setProduct } = useFlow()
  React.useEffect(() => setProduct(initial), [initial, setProduct])
  const product = known && known.id === initial.id ? known : initial
  const [preview, setPreview] = React.useState(false)
  const missing = missingForPublish(product, shop)
  const missingAreas = new Set(missing.map((m) => areaOfStep(m.step)))
  const base = basePriceText(product.priceCents, product.quantity)

  return (
    <main className="mx-auto w-full max-w-[720px] px-6 pb-16 pt-8 md:px-10 md:pt-12">
      <EditorHeader product={product} shop={shop} back={PRODUCTS_PATH} backLabel="Zurück zu Produkte" />
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-medium leading-tight tracking-[-0.02em] text-ink md:text-[32px]">Produkt bearbeiten</h1>
          {product.priceCents !== null && (
            <p className="mt-2 text-base text-pebble">
              {formatEuro(product.priceCents)} inkl. USt.{base && ` · ${base}`}
            </p>
          )}
        </div>
        <Button variant="outline" onClick={() => setPreview(true)} className="h-10 rounded-full border-linen px-4 text-sm font-semibold hover:border-ink hover:bg-snow">
          <Eye className="mr-2 h-4 w-4" aria-hidden="true" /> Vorschau ansehen
        </Button>
      </div>
      {locked && (
        <Alert variant="destructive" role="alert" className="mb-6">
          <AlertDescription>{LOCKED_MESSAGE}</AlertDescription>
        </Alert>
      )}
      {missing.length > 0 && (
        <p className="mb-6 flex items-center gap-3 rounded-xl bg-paper px-4 py-3.5 text-base font-medium text-ink">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-destructive" aria-hidden="true" />
          Es fehlt noch: {missing.map((m) => m.text).join(', ')}
        </p>
      )}
      <ul className="space-y-3">
        {editorAreas(product, shop).map((area) => {
          const content = (
            <>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-base font-medium text-ink">
                  {AREA_TITLE[area]}
                  {missingAreas.has(area) && <span className="h-2 w-2 rounded-full bg-destructive" aria-label="Angabe fehlt" />}
                </span>
                <span className="mt-0.5 block truncate text-sm text-pebble">{summary(area, product, shop)}</span>
              </span>
              {!locked && <ChevronRight className="h-5 w-5 shrink-0 text-pebble" aria-hidden="true" />}
            </>
          )
          const box = 'flex w-full items-center gap-4 rounded-xl border border-linen px-5 py-4'
          return (
            <li key={area}>
              {locked ? (
                <div className={box}>{content}</div>
              ) : (
                <Link
                  href={editorHref(product.id, area)}
                  className={cn(box, 'transition-[border-color,transform] [transition-duration:150ms] hover:border-ink active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:active:scale-100')}
                >
                  {content}
                </Link>
              )}
            </li>
          )
        })}
      </ul>
      <PreviewDialog open={preview} onOpenChange={setPreview} product={product} shop={shop} />
    </main>
  )
}

/**
 * One area of the editor. Question pages are saved with "Speichern"; photos and visibility
 * are saved right away. Leaving with unsaved changes asks first.
 */
export function ProductEditorArea({ product: initial, area }: { product: Product; area: EditorArea }) {
  const router = useRouter()
  const { shop, product: known, setProduct, uploads } = useFlow()
  React.useEffect(() => setProduct(initial), [initial, setProduct])
  const product = known && known.id === initial.id ? known : initial
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [ready, setReady] = React.useState(true)
  const [dirty, setDirty] = React.useState(false)
  const [saved, setSaved] = React.useState(false)
  const [leaving, setLeaving] = React.useState(false)
  const overview = editorHref(product.id)
  const step = AREA_STEP[area]
  const instant = area === 'fotos' || area === 'sichtbarkeit'

  // Warn when the tab is closed with unsaved changes.
  React.useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  async function complete(values: unknown) {
    if (!step || instant) return router.push(overview)
    setBusy(true)
    setError(null)
    const result = await saveProductStep(product.id, step, values, product)
    setBusy(false)
    if (!result.ok) {
      if (result.product) setProduct(result.product)
      return setError(result.message)
    }
    setProduct(result.value)
    setDirty(false)
    setSaved(true)
    router.push(overview)
    router.refresh()
  }

  const props: StepProps = { product, complete, busy, setReady, setHasAnswer: () => {}, setError }

  function back(e: React.MouseEvent) {
    if (!dirty) return
    e.preventDefault()
    setLeaving(true)
  }

  return (
    <div className="flex min-h-full flex-col">
      <main className="mx-auto w-full max-w-[720px] flex-1 px-6 pb-32 pt-8 motion-safe:animate-fade-in md:px-10 md:pt-12">
        <div onClickCapture={(e) => (e.target as HTMLElement).closest('a') && back(e)}>
          <EditorHeader product={product} shop={shop} back={overview} backLabel="Zurück zur Übersicht des Produkts" />
        </div>
        <div onInput={() => !instant && setDirty(true)} onChange={() => !instant && setDirty(true)} onClick={(e) => !instant && (e.target as HTMLElement).closest('[role=radio],[role=checkbox],[data-state],button[aria-pressed]') && setDirty(true)}>
          {area === 'sichtbarkeit' ? <VisibilityArea product={product} /> : step && <FlowStepContent slug={step} {...props} />}
        </div>
        {error && (
          <Alert variant="destructive" role="alert" className="mt-6 motion-safe:animate-fade-in">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </main>
      <footer className="sticky bottom-0 z-20 border-t border-linen bg-snow">
        <div className="mx-auto flex h-20 w-full max-w-[720px] items-center justify-end gap-4 px-6 md:px-10">
          {instant ? (
            <>
              <span className="mr-auto text-sm text-pebble">Änderungen werden sofort gespeichert.</span>
              <Button asChild className="h-12 min-w-[120px] rounded-lg px-7 text-base font-semibold" aria-disabled={uploads.busy}>
                <Link href={overview}>Fertig</Link>
              </Button>
            </>
          ) : (
            <>
              <span aria-live="polite" className={cn('flex items-center gap-1.5 text-sm text-pebble transition-opacity [transition-duration:200ms]', saved ? 'opacity-100' : 'opacity-0')}>
                {saved && (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" /> Gespeichert
                  </>
                )}
              </span>
              <SpotlightButton type="submit" form={FORM_ID} disabled={busy || !ready || !dirty} size="lg" className="h-12 min-w-[132px] rounded-lg px-7 text-base">
                {busy ? <LoadingDots label="Wird gespeichert" /> : 'Speichern'}
              </SpotlightButton>
            </>
          )}
        </div>
      </footer>
      <AlertDialog open={leaving} onOpenChange={setLeaving}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Änderungen verwerfen?</AlertDialogTitle>
            <AlertDialogDescription>Du hast Änderungen, die noch nicht gespeichert sind.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Weiter bearbeiten</AlertDialogCancel>
            <AlertDialogAction onClick={() => router.push(overview)}>Verwerfen</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

/** Visibility: hide / show again, and delete. Saved right away. */
function VisibilityArea({ product }: { product: Product }) {
  const router = useRouter()
  const { shop, setProduct } = useFlow()
  const [busy, setBusy] = React.useState(false)
  const [problem, setProblem] = React.useState<string | null>(null)
  const [deleting, setDeleting] = React.useState(false)
  const hidden = product.status === 'ausgeblendet'
  const status = shownStatus(product, shop.published)

  async function toggle() {
    setBusy(true)
    setProblem(null)
    const result = await setProductHidden(product.id, !hidden)
    setBusy(false)
    if (result.ok) setProduct(result.value)
    else setProblem(result.message)
  }

  async function remove() {
    setBusy(true)
    setProblem(null)
    const result = await deleteProduct(product.id)
    setBusy(false)
    if (result.ok) router.push(PRODUCTS_PATH)
    else setProblem(result.message)
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 tabIndex={-1} className="text-[26px] font-medium leading-tight tracking-[-0.02em] text-ink outline-none md:text-[32px]">
          Sichtbarkeit
        </h1>
        <p className="mt-3 text-base text-pebble">
          Gerade: <span className="font-medium text-ink">{STATUS_LABEL[status]}</span>
          {status === 'bereit' && ` · ${READY_HINT}`}
        </p>
      </div>
      <div className="rounded-xl border border-linen p-5">
        <p className="text-base font-medium text-ink">{hidden ? 'Produkt wieder einblenden' : 'Produkt ausblenden'}</p>
        <p className="mt-1 text-sm text-pebble">
          {hidden ? 'Kund:innen sehen dein Produkt wieder in deinem Laden.' : 'Kund:innen sehen dein Produkt nicht mehr. Alle Angaben bleiben erhalten.'}
        </p>
        <Button variant="outline" onClick={toggle} disabled={busy} className="mt-4 h-11 rounded-lg border-ink px-5 text-base font-semibold">
          {busy ? <LoadingDots label="Wird gespeichert" /> : hidden ? <><Eye className="mr-2 h-4 w-4" aria-hidden="true" /> Einblenden</> : <><EyeOff className="mr-2 h-4 w-4" aria-hidden="true" /> Ausblenden</>}
        </Button>
      </div>
      <div className="rounded-xl border border-linen p-5">
        <p className="text-base font-medium text-ink">Produkt löschen</p>
        <p className="mt-1 text-sm text-pebble">Das Produkt verschwindet aus deiner Liste und aus deinem Laden.</p>
        <Button variant="outline" onClick={() => setDeleting(true)} disabled={busy} className="mt-4 h-11 rounded-lg border-destructive px-5 text-base font-semibold text-destructive hover:bg-destructive/5 hover:text-destructive">
          <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" /> Löschen
        </Button>
      </div>
      {problem && (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{problem}</AlertDescription>
        </Alert>
      )}
      <AlertDialog open={deleting} onOpenChange={setDeleting}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Produkt löschen?</AlertDialogTitle>
            <AlertDialogDescription>„{product.name}“ verschwindet aus deiner Liste und aus deinem Laden. Das lässt sich nicht rückgängig machen.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-snow hover:bg-destructive/90" onClick={() => void remove()}>
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
