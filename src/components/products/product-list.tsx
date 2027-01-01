'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  CloudOff,
  Copy,
  Eye,
  EyeOff,
  Image as ImageIcon,
  LayoutGrid,
  List,
  MoreHorizontal,
  Package,
  Pencil,
  Plus,
  Search,
  Settings,
  SquareCheck,
  Trash2,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { productCount, type BulkChange, type BulkValues } from '@shared/products/bulk'
import {
  AGE_LABEL,
  basePriceText,
  categoryName,
  needsShippingData,
  productShipping,
  productTotals,
  READY_HINT,
  shownStatus,
  STATUS_LABEL,
  STOCK_MAX,
  productStock,
  soldOutVariants,
  usesVariants,
  type Product,
  type ProductShop,
  type ShownStatus,
} from '@shared/products/product'
import { fromPriceText, orderedVariants, variantLabel, variantsWord } from '@shared/products/variants'
import { LOCKED_MESSAGE } from '@shared/shop-editor/shop'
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
import { Checkbox } from '@/components/ui/checkbox'
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/ui/drawer'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Toaster } from '@/components/ui/sonner'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { bulkEditProducts, deleteProduct, duplicateProduct, setProductHidden, setProductStock, setVariantStock } from '@/lib/products/actions'
import { BulkPanel } from './bulk-panel'
import { useRowSwipe } from './use-row-swipe'
import { useStickyBelowHeader } from '@/hooks/use-sticky-below-header'
import { cn } from '@/lib/utils'
import { editorHref, FLOW_PATH, stepHref } from './paths'

/**
 * PROJ-10: "Produkte" in the seller area, after Airbnb's list of listings (founder, 2026-12-30):
 * tasks on a grey band at the top, "Deine Produkte" with search, list/grid switch and "+",
 * filter chips by status, then a table (list) or photo cards (grid). Stock changes right in the
 * list; the menu offers Bearbeiten · Ausblenden · Duplizieren · Löschen. A locked shop only looks.
 */

type View = 'liste' | 'kacheln'
type Filter = 'alle' | ShownStatus

const VIEW_KEY = 'lokaly-produkte-ansicht'

/**
 * Status marks: a coloured dot before the word, as in the Airbnb listings table (2027-01-01;
 * replaces the frosted pill without dot from 2026-12-31). On photo tiles the dot sits in the pill.
 */
const STATUS_DOT: Record<ShownStatus, string> = {
  online: 'bg-[#008a05]',
  bereit: 'bg-tealy',
  entwurf: 'bg-[#e07912]',
  ausverkauft: 'bg-destructive',
  ausgeblendet: 'bg-[#b0b0b0]',
}
const Dot = ({ status }: { status: ShownStatus }) => <span className={cn('h-2.5 w-2.5 shrink-0 rounded-full', STATUS_DOT[status])} aria-hidden="true" />
const STATUS_PILL = 'inline-flex w-fit items-center rounded-full px-2.5 py-1 text-[13px] font-medium leading-none text-ink backdrop-blur-md backdrop-saturate-150'

const FILTER_ORDER: ShownStatus[] = ['online', 'bereit', 'entwurf', 'ausverkauft', 'ausgeblendet']
const FILTER_LABEL: Record<ShownStatus, string> = {
  online: 'Online',
  bereit: 'Bereit',
  entwurf: 'Entwürfe',
  ausverkauft: 'Ausverkauft',
  ausgeblendet: 'Ausgeblendet',
}

const openHref = (p: Product) => (p.status === 'entwurf' ? `${FLOW_PATH}?id=${p.id}` : editorHref(p.id))

/**
 * Columns of the list, chosen with the gear ("Spalten anpassen", like Airbnb). On computers the
 * chosen ones show (at most COLUMNS_MAX); narrower screens and the open selection panel keep the
 * most useful ones first (PRIORITY). Tablets always show Preis · Bestand · Status, phones the stock.
 */
type Column = 'kategorie' | 'preis' | 'bestand' | 'status' | 'material' | 'tags' | 'versand' | 'geaendert'
const COLUMNS: { id: Column; label: string; width: string }[] = [
  { id: 'kategorie', label: 'Kategorie', width: '150px' },
  { id: 'preis', label: 'Preis', width: '110px' },
  { id: 'bestand', label: 'Bestand', width: '140px' },
  { id: 'status', label: 'Status', width: '140px' },
  { id: 'material', label: 'Material', width: '130px' },
  { id: 'tags', label: 'Tags', width: '160px' },
  { id: 'versand', label: 'Versand', width: '140px' },
  { id: 'geaendert', label: 'Geändert', width: '100px' },
]
const PRIORITY: Column[] = ['status', 'bestand', 'preis', 'kategorie', 'versand', 'tags', 'material', 'geaendert']
const DEFAULT_COLUMNS: Column[] = ['kategorie', 'preis', 'bestand', 'status']
const COLUMNS_MAX = 5
const COLUMNS_KEY = 'lokaly-produkte-spalten'
const TABLET: Column[] = ['preis', 'bestand', 'status']

function useColumns(): [Column[], (next: Column[]) => void] {
  const [columns, setColumns] = React.useState<Column[]>(DEFAULT_COLUMNS)
  React.useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(COLUMNS_KEY) ?? 'null')
      if (Array.isArray(saved)) setColumns(COLUMNS.map((c) => c.id).filter((c) => saved.includes(c)).slice(0, COLUMNS_MAX))
    } catch {
      // keep the default
    }
  }, [])
  const choose = React.useCallback((next: Column[]) => {
    setColumns(next)
    window.localStorage.setItem(COLUMNS_KEY, JSON.stringify(next))
  }, [])
  return [columns, choose]
}

/** The chosen columns that fit, in the table's order. */
const fitting = (chosen: Column[], limit: number) => {
  const keep = PRIORITY.filter((c) => chosen.includes(c)).slice(0, limit)
  return COLUMNS.map((c) => c.id).filter((c) => keep.includes(c))
}
const template = (cols: Column[]) => ['28px', 'minmax(0,1fr)', ...cols.map((c) => COLUMNS.find((x) => x.id === c)!.width), '48px'].join(' ')

/** Which screen widths show a column: classes for the cell and its heading. */
function columnClass(column: Column, lg: Column[], xl: Column[]) {
  return cn(
    column === 'bestand' ? 'block' : 'hidden',
    TABLET.includes(column) && 'md:block',
    lg.includes(column) ? 'lg:block' : 'lg:hidden',
    xl.includes(column) ? 'xl:block' : 'xl:hidden',
  )
}

/** Whether the screen is used with the finger (no hover): then rows swipe and taps tick. */
function useTouchScreen() {
  const [touch, setTouch] = React.useState(false)
  React.useEffect(() => {
    const query = window.matchMedia('(hover: none)')
    const update = () => setTouch(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return touch
}

/** Remembered per device, like Airbnb. */
function useView(): [View, (view: View) => void] {
  const [view, setView] = React.useState<View>('liste')
  React.useEffect(() => {
    const saved = window.localStorage.getItem(VIEW_KEY)
    if (saved === 'liste' || saved === 'kacheln') setView(saved)
  }, [])
  const choose = React.useCallback((next: View) => {
    setView(next)
    window.localStorage.setItem(VIEW_KEY, next)
  }, [])
  return [view, choose]
}

interface Task {
  product: Product
  title: string
  text: string
  href: string
}

/**
 * The reminder on top: always just one, for the unpublished product changed last (founder's
 * decision 2026-12-31). The other drafts are found under the filter "Entwurf".
 */
function taskOf(products: Product[]): Task | null {
  const last = products.filter((p) => p.status === 'entwurf').sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0]
  return last ? { product: last, title: 'Produkt fertig einstellen', text: 'Für die Veröffentlichung erforderlich', href: openHref(last) } : null
}

export function ProductList({ products: initial, shop, locked, loadFailed }: { products: Product[]; shop: ProductShop | null; locked: boolean; loadFailed: boolean }) {
  const router = useRouter()
  const [products, setProducts] = React.useState(initial)
  React.useEffect(() => setProducts(initial), [initial])
  const [problem, setProblem] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState<string | null>(null)
  const [deleting, setDeleting] = React.useState<Product | null>(null)
  const [announce, setAnnounce] = React.useState('')
  const [view, setView] = useView()
  const [filter, setFilter] = React.useState<Filter>('alle')
  const [query, setQuery] = React.useState('')
  const [columns, setColumns] = useColumns()
  const [selected, setSelected] = React.useState<Set<string>>(() => new Set())
  const [bulkBusy, setBulkBusy] = React.useState(false)
  const [sheet, setSheet] = React.useState(false)
  const [pickMode, setPickMode] = React.useState(false)
  const [swiped, setSwiped] = React.useState<string | null>(null)
  const touch = useTouchScreen()
  // A tap anywhere outside the open row closes it (like iOS Mail).
  React.useEffect(() => {
    if (!swiped) return
    const close = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest(`[data-row="${swiped}"]`)) setSwiped(null)
    }
    window.addEventListener('pointerdown', close)
    return () => window.removeEventListener('pointerdown', close)
  }, [swiped])
  const anchor = React.useRef<string | null>(null)
  const totals = productTotals(products)
  const published = shop?.published ?? false
  const statusOf = React.useCallback((p: Product) => shownStatus(p, published), [published])

  const replace = (next: Product) => setProducts((list) => list.map((p) => (p.id === next.id ? next : p)))

  async function run(product: Product, action: () => Promise<{ ok: boolean; message?: string; code?: string }>, done: string) {
    setBusy(product.id)
    setProblem(null)
    const result = await action()
    setBusy(null)
    if (!result.ok) return setProblem(result.message ?? null)
    setAnnounce(done)
  }

  const actions = (product: Product): RowActions => ({
    onStock: (stock) =>
      run(
        product,
        async () => {
          const result = await setProductStock(product.id, stock)
          if (result.ok) replace(result.value)
          return result
        },
        `Bestand auf ${stock} gesetzt.`,
      ),
    onVariantStock: (variantId, stock) =>
      run(
        product,
        async () => {
          const result = await setVariantStock(product.id, variantId, stock)
          if (result.ok) replace(result.value)
          return result
        },
        `Bestand auf ${stock} gesetzt.`,
      ),
    onHidden: (hidden) =>
      run(
        product,
        async () => {
          const result = await setProductHidden(product.id, hidden)
          if (result.ok) replace(result.value)
          return result
        },
        hidden ? 'Produkt ausgeblendet.' : 'Produkt eingeblendet.',
      ),
    onDuplicate: () =>
      run(
        product,
        async () => {
          const result = await duplicateProduct(product)
          if (result.ok) router.push(`${FLOW_PATH}?id=${result.value.id}`)
          return result
        },
        'Kopie angelegt.',
      ),
    onDelete: () => setDeleting(product),
    onPick: () => toggle(product.id, false),
  })

  // --- Selection (Airbnb: tick rows, edit them together on the right) -----------------------------
  const selectedProducts = products.filter((p) => selected.has(p.id))
  const selecting = selectedProducts.length > 0
  const boxes = (selecting || pickMode) && !locked
  function toggle(id: string, range: boolean) {
    setSelected((current) => {
      const next = new Set(current)
      const ids = shown.map((p) => p.id)
      // Shift-click ticks everything between the last ticked row and this one.
      if (range && anchor.current && ids.includes(anchor.current)) {
        const [a, b] = [ids.indexOf(anchor.current), ids.indexOf(id)].sort((x, y) => x - y)
        const on = !current.has(id)
        for (const i of ids.slice(a, b + 1)) {
          if (on) next.add(i)
          else next.delete(i)
        }
      } else if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    anchor.current = id
  }
  function clearSelection() {
    setSelected(new Set())
    setPickMode(false)
    setSheet(false)
    anchor.current = null
  }
  React.useEffect(() => {
    if (!selecting && !pickMode) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || document.querySelector('[role="dialog"],[role="alertdialog"],[role="menu"]')) return
      setSelected(new Set())
      setPickMode(false)
      setSheet(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selecting, pickMode])

  function merge(changed: Product[], deleted: string[]) {
    const byId = new Map(changed.map((p) => [p.id, p]))
    setProducts((list) => list.filter((p) => !deleted.includes(p.id)).map((p) => byId.get(p.id) ?? p))
    if (deleted.length) setSelected((current) => new Set([...current].filter((id) => !deleted.includes(id))))
  }

  async function applyBulk(change: BulkChange): Promise<boolean> {
    setBulkBusy(true)
    const result = await bulkEditProducts([...selected], change)
    setBulkBusy(false)
    if (!result.ok) {
      notify(result.message ?? 'Das hat nicht geklappt. Bitte versuche es erneut.')
      return false
    }
    merge(result.products, result.deleted)
    const done = result.deleted.length || result.products.length
    const parts = [change.kind === 'loeschen' ? `${productCount(done)} gelöscht` : `${productCount(done)} geändert`]
    if (result.skipped.length) parts.push(`${result.skipped.length} übersprungen`)
    if (result.failed.length) parts.push(`${result.failed.length} nicht gespeichert`)
    const undo = result.undo
    notify(parts.join(' · '), undo && undo.length ? { label: 'Rückgängig', onClick: () => void undoBulk(undo) } : undefined)
    setAnnounce(parts.join(', '))
    if (change.kind === 'loeschen') clearSelection()
    return true
  }

  async function undoBulk(items: BulkValues[]) {
    const result = await bulkEditProducts(
      items.map((v) => v.id),
      { kind: 'werte', items },
    )
    if (!result.ok) return notify(result.message ?? 'Das ließ sich nicht rückgängig machen.')
    merge(result.products, [])
    notify(result.failed.length ? `Rückgängig gemacht · ${result.failed.length} nicht gespeichert` : 'Rückgängig gemacht.')
  }

  const counts = React.useMemo(() => {
    const c: Partial<Record<ShownStatus, number>> = {}
    for (const p of products) c[statusOf(p)] = (c[statusOf(p)] ?? 0) + 1
    return c
  }, [products, statusOf])
  const filters = FILTER_ORDER.filter((s) => counts[s])
  React.useEffect(() => {
    if (filter !== 'alle' && !counts[filter]) setFilter('alle')
  }, [counts, filter])

  const needle = query.trim().toLocaleLowerCase('de-DE')
  const shown = products.filter(
    (p) => (filter === 'alle' || statusOf(p) === filter) && (!needle || `${p.name} ${categoryName(p.category)}`.toLocaleLowerCase('de-DE').includes(needle)),
  )
  const task = locked ? null : taskOf(products)
  const band = useStickyBelowHeader()
  // Once the band docks under the header (page scrolled), it gets a soft shadow at its lower edge
  React.useEffect(() => {
    const el = band.current
    if (!el) return
    const update = () => {
      const stuck = window.scrollY > 0 && el.getBoundingClientRect().top <= (parseFloat(el.style.top) || 0) + 0.5
      el.toggleAttribute('data-stuck', stuck)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [band])
  const aside = useStickyBelowHeader<HTMLElement>(selecting)
  const hasProducts = products.length > 0
  const lgColumns = fitting(columns, 4)
  const xlColumns = fitting(columns, selecting ? 3 : COLUMNS_MAX)
  // Column widths reach header and rows through CSS variables (no inline styles).
  const frame = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    frame.current?.style.setProperty('--cols-lg', template(lgColumns))
    frame.current?.style.setProperty('--cols-xl', template(xlColumns))
  })
  const allShown = shown.length > 0 && shown.every((p) => selected.has(p.id))
  const table: TableProps = { lg: lgColumns, xl: xlColumns, selecting: boxes, tapPicks: boxes && touch }

  return (
    <main className="w-full pb-16">
      {task && <TaskBand task={task} />}

      <div ref={frame}>
      {/* With a selection the panel takes the right edge on computers; the list makes room */}
      <div className={cn('min-w-0 transition-[margin] [transition-duration:200ms]', selecting && !locked && 'xl:mr-[380px]')}>
      {/* Title, buttons, filters and column headings always stick below the header, with their own spacing; plain white, no line.
          In the list, once scrolled, a soft shadow marks the lower edge. */}
      <div ref={band} className={cn('sticky z-30 bg-snow transition-shadow [transition-duration:200ms]', view === 'liste' && 'data-[stuck]:shadow-[0_8px_12px_-10px_rgba(0,0,0,0.22)]')}>
      <div className={cn('mx-auto w-full max-w-[1280px] px-6 pt-8 md:px-10 md:pt-12', hasProducts && !loadFailed ? 'pb-3' : '')}>
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="whitespace-nowrap text-[26px] font-medium leading-tight tracking-[-0.02em] text-ink md:text-[32px]">Deine Produkte</h1>
            {hasProducts && (
              <p className="mt-1.5 text-sm text-pebble">
                <span className="font-medium text-ink">{totals.online}</span> {totals.online === 1 ? 'Produkt' : 'Produkte'} online ·{' '}
                <span className="font-medium text-ink">{totals.stock.toLocaleString('de-DE')}</span> Stück im Bestand
              </p>
            )}
          </div>
          {hasProducts && (
            <div className="flex shrink-0 items-center gap-1.5 md:gap-2">
              <SearchField value={query} onChange={setQuery} />
              <ViewSwitch view={view} onChange={setView} />
              {!locked && (
                <button type="button" onClick={() => router.push(stepHref('start'))} aria-label="Produkt einstellen" className={circleButton}>
                  <Plus className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </button>
              )}
            </div>
          )}
          {!hasProducts && loadFailed && !locked && (
            <SpotlightButton onClick={() => router.push(stepHref('start'))} className="h-11 rounded-lg px-5 text-base font-semibold">
              <Plus className="h-4 w-4" aria-hidden="true" /> Produkt einstellen
            </SpotlightButton>
          )}
        </div>

        {hasProducts && !loadFailed && (
          <div role="group" aria-label="Nach Status filtern" className="-mx-6 mt-5 flex gap-2 overflow-x-auto px-6 py-1 [scrollbar-width:none] md:mx-0 md:px-0">
            <Chip on={filter === 'alle'} onClick={() => setFilter('alle')}>
              Alle
            </Chip>
            {filters.map((s) => (
              <Chip key={s} on={filter === s} onClick={() => setFilter(s)}>
                {FILTER_LABEL[s]} <span className={cn('tabular-nums', filter === s ? 'text-snow/70' : 'text-pebble')}>{counts[s]}</span>
              </Chip>
            ))}
            {!locked && view === 'liste' && (
              <button
                type="button"
                onClick={() => (boxes ? clearSelection() : setPickMode(true))}
                className="ml-auto h-9 shrink-0 rounded-full px-3 text-sm font-semibold text-ink underline underline-offset-4 transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring xl:hidden"
              >
                {boxes ? 'Fertig' : 'Auswählen'}
              </button>
            )}
          </div>
        )}

        {hasProducts && !loadFailed && view === 'liste' && shown.length > 0 && (
          <div className={cn('mt-4 items-center gap-4 pb-1 text-sm font-medium text-ink', rowGrid(boxes, !locked), boxes ? 'grid' : 'hidden md:grid')}>
            {/* Without a selection "Produkt" starts flush with the title (it spans the tick column) */}
            {boxes ? (
              <>
                <span className="flex items-center">
                  <Checkbox
                    checked={allShown}
                    onClick={(e) => {
                      e.preventDefault()
                      setSelected(allShown ? new Set() : new Set([...selected, ...shown.map((p) => p.id)]))
                    }}
                    aria-label={allShown ? 'Auswahl aufheben' : 'Alle angezeigten auswählen'}
                    className={checkboxClass}
                  />
                </span>
                <span className="truncate">{selecting ? `${productCount(selectedProducts.length)} ausgewählt` : 'Produkte auswählen'}</span>
              </>
            ) : (
              <span className="truncate md:col-span-2">Produkt</span>
            )}
            {COLUMNS.map((c) => (
              <span key={c.id} className={cn(columnClass(c.id, table.lg, table.xl), c.id === 'bestand' && 'max-md:hidden', 'truncate')}>
                {c.label}
              </span>
            ))}
            <span className="flex justify-end">
              <ColumnMenu columns={columns} onChange={setColumns} />
            </span>
          </div>
        )}
      </div>
      </div>

      <div className="mx-auto w-full max-w-[1280px] px-6 md:px-10">
        {locked && (
          <Alert variant="destructive" role="alert" className="mt-6">
            <AlertDescription>{LOCKED_MESSAGE}</AlertDescription>
          </Alert>
        )}
        {problem && (
          <Alert variant="destructive" role="alert" className="mt-6 motion-safe:animate-fade-in">
            <AlertDescription>{problem}</AlertDescription>
          </Alert>
        )}
        <p className="sr-only" aria-live="polite">
          {announce}
        </p>

        {loadFailed ? (
          <section className="mx-auto mt-16 flex max-w-md flex-col items-center text-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-paper">
              <CloudOff className="h-9 w-9 text-pebble" strokeWidth={1.25} aria-hidden="true" />
            </span>
            <h2 className="mt-6 text-[22px] font-medium tracking-[-0.02em] text-ink">Deine Produkte konnten nicht geladen werden</h2>
            <p className="mt-2 text-base text-pebble">Bitte prüfe deine Internetverbindung und versuche es erneut.</p>
            <Button variant="outline" onClick={() => router.refresh()} className="mt-6 h-11 rounded-lg border-ink px-5 text-base font-semibold">
              Erneut versuchen
            </Button>
          </section>
        ) : !hasProducts ? (
          <section className="mx-auto mt-16 flex max-w-md flex-col items-center text-center motion-safe:animate-fade-in">
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-paper">
              <Package className="h-10 w-10 text-tealy" strokeWidth={1.25} aria-hidden="true" />
            </span>
            <h2 className="mt-6 text-[22px] font-medium tracking-[-0.02em] text-ink">Noch keine Produkte</h2>
            <p className="mt-2 text-base text-pebble">Stell dein erstes Produkt mit Fotos, Preis und Bestand ein. Mit dem Handy geht das in wenigen Minuten.</p>
            {!locked && (
              <SpotlightButton onClick={() => router.push(stepHref('start'))} className="mt-6 h-12 rounded-lg px-6 text-base font-semibold">
                Produkt einstellen
              </SpotlightButton>
            )}
          </section>
        ) : (
          <>
            {shown.length === 0 ? (
              <section className="mx-auto mt-16 flex max-w-md flex-col items-center text-center motion-safe:animate-fade-in">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-paper">
                  <Search className="h-7 w-7 text-pebble" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <h2 className="mt-5 text-[20px] font-medium tracking-[-0.02em] text-ink">Keine passenden Produkte</h2>
                <p className="mt-1.5 text-base text-pebble">Probier einen anderen Suchbegriff oder zeig wieder alle Produkte.</p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setQuery('')
                    setFilter('alle')
                  }}
                  className="mt-5 h-11 rounded-lg border-ink px-5 text-base font-semibold"
                >
                  Alle anzeigen
                </Button>
              </section>
            ) : view === 'liste' ? (
              <div className="mt-2">
                <ul className="flex flex-col gap-1">
                  {shown.map((product, i) => (
                    <ProductRow
                      key={product.id}
                      index={i}
                      product={product}
                      status={statusOf(product)}
                      needsShipping={!!shop && needsShippingData(product, shop)}
                      locked={locked}
                      busy={busy === product.id}
                      shop={shop}
                      table={table}
                      picked={selected.has(product.id)}
                      onToggle={(range) => toggle(product.id, range)}
                      swipeOpen={swiped === product.id}
                      onSwipeOpen={(open) => setSwiped(open ? product.id : null)}
                      {...actions(product)}
                    />
                  ))}
                </ul>
              </div>
            ) : (
              <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:mt-8 lg:grid-cols-4 xl:grid-cols-5">
                {shown.map((product, i) => (
                  <ProductTile
                    key={product.id}
                    index={i}
                    product={product}
                    status={statusOf(product)}
                    needsShipping={!!shop && needsShippingData(product, shop)}
                    locked={locked}
                    busy={busy === product.id}
                    {...actions(product)}
                  />
                ))}
              </ul>
            )}
          </>
        )}
      </div>
      </div>

      {selecting && !locked && (
        <aside
          ref={aside}
          aria-label="Auswahl bearbeiten"
          className="fixed bottom-0 right-0 z-30 hidden w-[380px] border-l border-linen bg-snow motion-safe:animate-fade-in xl:block"
        >
          <BulkPanel products={selectedProducts} busy={bulkBusy} onApply={applyBulk} onClear={clearSelection} />
        </aside>
      )}
      </div>

      {/* Below computer width: a bar above the bottom menu opens the same panel as a sheet */}
      {selecting && !locked && (
        <div className="fixed inset-x-0 bottom-[calc(84px+env(safe-area-inset-bottom))] z-40 flex justify-center px-4 motion-safe:animate-fade-in lg:bottom-6 xl:hidden">
          <div className="flex items-center gap-1 rounded-full bg-ink py-1.5 pl-2 pr-1.5 text-snow shadow-[0_8px_28px_rgba(0,0,0,0.25)]">
            <button type="button" onClick={clearSelection} aria-label="Auswahl aufheben" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-snow/10">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="px-2 text-sm font-medium tabular-nums">{selectedProducts.length} ausgewählt</span>
            <button type="button" onClick={() => setSheet(true)} className="h-9 rounded-full bg-snow px-4 text-sm font-semibold text-ink transition-transform active:scale-95">
              Bearbeiten
            </button>
          </div>
        </div>
      )}
      <Drawer open={sheet && selecting} onOpenChange={setSheet}>
        <DrawerContent className="h-[85dvh] bg-snow xl:hidden">
          <DrawerTitle className="sr-only">Auswahl bearbeiten</DrawerTitle>
          <DrawerDescription className="sr-only">Preis, Bestand, Sichtbarkeit und Tags der ausgewählten Produkte ändern</DrawerDescription>
          <BulkPanel products={selectedProducts} busy={bulkBusy} onApply={applyBulk} onClear={clearSelection} />
        </DrawerContent>
      </Drawer>
      <Toaster
        position="bottom-center"
        toastOptions={{ classNames: { toast: 'group-[.toaster]:rounded-xl group-[.toaster]:border-0 group-[.toaster]:bg-ink group-[.toaster]:text-sm group-[.toaster]:text-snow', actionButton: 'group-[.toast]:!bg-snow group-[.toast]:!text-ink group-[.toast]:!font-semibold' } }}
      />

      <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Produkt löschen?</AlertDialogTitle>
            <AlertDialogDescription>„{deleting?.name || 'Entwurf'}“ verschwindet aus deiner Liste und aus deinem Laden. Das lässt sich nicht rückgängig machen.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-snow hover:bg-destructive/90"
              onClick={() => {
                const product = deleting
                if (!product) return
                void run(
                  product,
                  async () => {
                    const result = await deleteProduct(product.id)
                    if (result.ok) setProducts((list) => list.filter((p) => p.id !== product.id))
                    return result
                  },
                  'Produkt gelöscht.',
                )
              }}
            >
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}

/** Short note at the bottom, optionally with "Rückgängig". */
function notify(text: string, action?: { label: string; onClick: () => void }) {
  toast.dismiss()
  toast(text, { duration: action ? 8000 : 3200, action })
}

interface TableProps {
  lg: Column[]
  xl: Column[]
  /** Tick boxes are shown (something chosen, or "Auswählen" tapped). */
  selecting: boolean
  /** A tap on a row ticks it (touch screen while choosing). */
  tapPicks: boolean
}

/** Grid of header and rows: tick · product · columns · menu (phones: product · stock · menu). */
const rowGrid = (selecting: boolean, canPick: boolean) =>
  cn(
    selecting && canPick ? 'grid-cols-[auto_minmax(0,1fr)_auto_auto]' : 'grid-cols-[minmax(0,1fr)_auto_auto]',
    'md:grid-cols-[28px_minmax(0,1fr)_100px_130px_120px_40px] lg:grid-cols-[var(--cols-lg)] xl:grid-cols-[var(--cols-xl)]',
  )

const checkboxClass =
  'h-5 w-5 rounded-[5px] border-[1.5px] border-mist bg-snow transition-opacity [transition-duration:150ms] data-[state=checked]:border-ink data-[state=checked]:bg-ink data-[state=checked]:text-snow [&_svg]:h-3.5 [&_svg]:w-3.5'

/** The gear: which columns the list shows (remembered on this device). */
function ColumnMenu({ columns, onChange }: { columns: Column[]; onChange: (next: Column[]) => void }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" aria-label="Spalten anpassen" className="hidden h-9 w-9 items-center justify-center rounded-full bg-paper text-ink transition-colors hover:bg-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:flex">
          <Settings className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 rounded-2xl border-0 p-0 shadow-[0_8px_28px_rgba(0,0,0,0.16)]">
        <p className="px-5 pb-1 pt-4 text-base font-semibold text-ink">Spalten anpassen</p>
        <p className="px-5 text-xs text-pebble">Bis zu {COLUMNS_MAX} Spalten</p>
        <ul className="py-2">
          {COLUMNS.map((c) => {
            const on = columns.includes(c.id)
            const full = !on && columns.length >= COLUMNS_MAX
            return (
              <li key={c.id}>
                <label className={cn('flex cursor-pointer items-center justify-between gap-4 px-5 py-2.5 text-[15px] text-ink hover:bg-paper', full && 'cursor-not-allowed text-mist hover:bg-transparent')}>
                  {c.label}
                  <Checkbox
                    checked={on}
                    disabled={full}
                    onCheckedChange={(checked) => onChange(checked ? COLUMNS.map((x) => x.id).filter((x) => x === c.id || columns.includes(x)) : columns.filter((x) => x !== c.id))}
                    className={checkboxClass}
                  />
                </label>
              </li>
            )
          })}
        </ul>
      </PopoverContent>
    </Popover>
  )
}

const circleButton =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper text-ink transition-[background-color,transform] [transition-duration:200ms] hover:bg-linen active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

/** The grey band of open tasks; on phones the cards scroll sideways. */
function TaskBand({ task }: { task: Task }) {
  // Slim band like Airbnb's "Weiter erkunden" (founder's reference 2026-12-30): a small tilted
  // photo, the task in bold, the product and the reason in grey, an arrow. Background #f7f7f7.
  return (
    <section aria-label="Offene Aufgaben" className="bg-[#f7f7f7]">
      <div className="mx-auto flex max-w-[1280px] items-center px-6 py-3 md:justify-center md:px-10">
        <Link
          href={task.href}
          className="group flex min-w-0 items-center gap-3.5 rounded-lg py-1 pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:animate-fade-in"
        >
          <span className="relative h-11 w-11 shrink-0">
            <span className="absolute inset-0 -rotate-[6deg] overflow-hidden rounded-lg border-2 border-snow bg-paper shadow-[0_2px_8px_rgba(0,0,0,0.18)] transition-transform [transition-duration:300ms] group-hover:-rotate-[10deg] group-hover:scale-105">
              {task.product.images[0] ? (
                <FadeImage src={task.product.images[0].url} alt="" fill unoptimized sizes="48px" className="object-cover" />
              ) : (
                <span className="flex h-full items-center justify-center text-pebble">
                  <Package className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                </span>
              )}
            </span>
          </span>
          {/* One line on computers; on phones the grey part goes below and is shortened */}
          <span className="min-w-0 text-[15px] leading-snug md:whitespace-nowrap">
            <span className="font-semibold text-ink group-hover:underline group-hover:underline-offset-4">{task.title}</span>
            <ArrowRight className="ml-1 inline h-4 w-4 align-[-3px] text-ink transition-transform [transition-duration:200ms] group-hover:translate-x-0.5 md:hidden" aria-hidden="true" />
            <span className="max-md:block max-md:truncate max-md:text-sm text-pebble">
              <span className="hidden md:inline"> </span>
              {task.product.name || 'Entwurf ohne Namen'} · {task.text}
            </span>
            <ArrowRight className="ml-1 hidden h-4 w-4 align-[-3px] text-ink transition-transform [transition-duration:200ms] group-hover:translate-x-0.5 md:inline" aria-hidden="true" />
          </span>
        </Link>
      </div>
    </section>
  )
}

/** Round search button that opens into a field (Esc or × closes and clears). */
function SearchField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = React.useState(false)
  const input = React.useRef<HTMLInputElement>(null)
  React.useEffect(() => {
    if (open) input.current?.focus()
  }, [open])
  const close = () => {
    onChange('')
    setOpen(false)
  }
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} aria-label="Produkte durchsuchen" className={circleButton}>
        <Search className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
      </button>
    )
  return (
    <div className="flex h-10 w-[min(48vw,320px)] items-center gap-2 rounded-full border border-mist bg-snow pl-4 pr-1.5 ring-ink focus-within:ring-2 motion-safe:animate-fade-in">
      <Search className="h-4 w-4 shrink-0 text-pebble" aria-hidden="true" />
      <input
        ref={input}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && close()}
        onBlur={() => !value && setOpen(false)}
        placeholder="Name oder Kategorie"
        aria-label="Produkte durchsuchen"
        className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-mist"
      />
      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={close} aria-label="Suche schließen" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-linen">
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}

/** One round button that flips between list and grid (Airbnb shows the other view's icon). */
function ViewSwitch({ view, onChange }: { view: View; onChange: (view: View) => void }) {
  const next: View = view === 'liste' ? 'kacheln' : 'liste'
  const Icon = next === 'kacheln' ? LayoutGrid : List
  return (
    <button type="button" onClick={() => onChange(next)} aria-label={next === 'kacheln' ? 'Als Kacheln anzeigen' : 'Als Liste anzeigen'} className={circleButton}>
      <Icon key={next} className="h-5 w-5 motion-safe:animate-fade-in" strokeWidth={1.75} aria-hidden="true" />
    </button>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        // Flat (no 3D edges, 2026-12-31), slightly see-through and frosted over the sticky band
        'flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium backdrop-blur-md backdrop-saturate-150 transition-[background-color,color,transform] [transition-duration:200ms] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        on ? 'bg-ink text-snow' : 'bg-paper/80 text-ink hover:bg-linen/80',
      )}
    >
      {children}
    </button>
  )
}

interface RowActions {
  onStock: (stock: number) => void
  /** PROJ-11: stock of one variant */
  onVariantStock: (variantId: string, stock: number) => void
  onHidden: (hidden: boolean) => void
  onDuplicate: () => void
  onDelete: () => void
  onPick: () => void
}

interface ItemProps extends RowActions {
  index: number
  product: Product
  status: ShownStatus
  needsShipping: boolean
  locked: boolean
  busy: boolean
}

function StatusMark({ status, needsShipping }: { status: ShownStatus; needsShipping: boolean }) {
  return (
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="inline-flex w-fit items-center gap-2 text-sm text-ink" title={status === 'bereit' ? READY_HINT : undefined}>
        <Dot status={status} />
        {STATUS_LABEL[status]}
      </span>
      {needsShipping && <span className="text-xs font-medium text-destructive">Versandangaben fehlen</span>}
      {status === 'bereit' && <span className="text-xs text-pebble md:hidden">{READY_HINT}</span>}
    </span>
  )
}

function Cover({ product, sizes, className }: { product: Product; sizes: string; className?: string }) {
  const cover = product.images[0]
  return (
    <span className={cn('relative block shrink-0 overflow-hidden bg-paper', className)}>
      {cover ? (
        <FadeImage src={cover.url} alt="" fill unoptimized sizes={sizes} className="object-cover transition-transform [transition-duration:400ms] group-hover:scale-[1.03]" />
      ) : (
        <span className="flex h-full items-center justify-center text-pebble">
          <ImageIcon className="h-6 w-6" strokeWidth={1.25} aria-hidden="true" />
        </span>
      )}
    </span>
  )
}

const priceText = (p: Product) => fromPriceText(p) ?? 'Ohne Preis'
/** €/kg only without variants (each variant has its own, see the editor) */
const basePriceOf = (p: Product) => (usesVariants(p) ? null : basePriceText(p.priceCents, p.quantity))

interface RowProps extends ItemProps {
  shop: ProductShop | null
  table: TableProps
  picked: boolean
  onToggle: (range: boolean) => void
  swipeOpen: boolean
  onSwipeOpen: (open: boolean) => void
}

/** "heute", "gestern" or "28.12." */
function changedText(iso: string) {
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const diff = Math.round((day(new Date()) - day(new Date(iso))) / 86_400_000)
  if (diff === 0) return 'heute'
  if (diff === 1) return 'gestern'
  return new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: diff > 300 ? '2-digit' : undefined })
}

function shippingCell(product: Product, shop: ProductShop | null) {
  if (!shop?.shipEnabled) return <span className="text-pebble">Nur Abholung</span>
  const s = productShipping(product, shop)
  if (s.kind === 'stufe') return <span className="text-pebble">{s.tier.name}</span>
  if (s.kind === 'keine-angaben') return <span className="font-medium text-destructive">Angaben fehlen</span>
  if (s.kind === 'zu-gross') return <span className="text-pebble">Zu groß für DHL</span>
  return <span className="text-pebble">–</span>
}

const SWIPE_BUTTON = 76

function ProductRow({ index, product, status, needsShipping, locked, busy, shop, table, picked, onToggle, swipeOpen, onSwipeOpen, ...actions }: RowProps) {
  const base = basePriceOf(product)
  const draft = product.status === 'entwurf'
  const href = locked ? null : openHref(product)
  const cell = (column: Column) => columnClass(column, table.lg, table.xl)
  const [menuOpen, setMenuOpen] = React.useState(false)
  // Behind the row (phones and tablets): what "…" offers, as buttons revealed by swiping left.
  const swipeActions = [
    !draft && (product.status === 'ausgeblendet'
      ? { key: 'zeigen', label: 'Einblenden', Icon: Eye, tone: 'bg-pebble', run: () => actions.onHidden(false) }
      : { key: 'aus', label: 'Ausblenden', Icon: EyeOff, tone: 'bg-pebble', run: () => actions.onHidden(true) }),
    { key: 'kopie', label: 'Duplizieren', Icon: Copy, tone: 'bg-tealy', run: actions.onDuplicate },
    { key: 'weg', label: 'Löschen', Icon: Trash2, tone: 'bg-destructive', run: actions.onDelete },
  ].filter((a) => !!a)
  const { ref: swipeRef, handlers: swipeHandlers } = useRowSwipe({
    enabled: !locked && !busy,
    open: swipeOpen,
    actionsWidth: swipeActions.length * SWIPE_BUTTON,
    onOpen: onSwipeOpen,
    onPick: () => onToggle(false),
  })
  return (
    <li data-row={product.id} className={cn(stagger(index), 'group relative -mx-2 overflow-hidden rounded-2xl motion-safe:animate-fade-in md:-mx-4')}>
      <div
        ref={swipeRef}
        onPointerDown={swipeHandlers.onPointerDown}
        onPointerMove={swipeHandlers.onPointerMove}
        onPointerUp={swipeHandlers.onPointerUp}
        onPointerCancel={swipeHandlers.onPointerCancel}
        onClickCapture={swipeHandlers.onClickCapture}
        onClick={(e) => {
          // In "Auswählen" on a touch screen a tap ticks the row instead of opening it.
          if (!table.tapPicks || (e.target as HTMLElement).closest('button,input,[role="checkbox"],[role="menuitem"]')) return
          e.preventDefault()
          onToggle(false)
        }}
        onContextMenu={(e) => {
          // Right-click on a computer opens the row's menu ("…").
          if (locked || (e.target as HTMLElement).closest('input')) return
          e.preventDefault()
          setMenuOpen(true)
        }}
        className={cn(
          rowGrid(table.selecting, !locked),
          // The row's grey reaches past the text, so text lines up with the title and buttons above.
          'peer relative z-10 grid items-center gap-3 rounded-2xl px-2 py-2.5 [touch-action:pan-y] [transform:translateX(var(--swipe,0px))] transition-[transform,background-color] [transition-duration:250ms] data-[dragging]:transition-none md:gap-4 md:px-4 md:py-3',
          'data-[dir=links]:rounded-r-none data-[dir=rechts]:rounded-l-none',
          picked ? 'bg-paper' : 'bg-snow [@media(hover:hover)]:hover:bg-paper',
        )}
      >
      <span className={cn('flex items-center', !table.selecting && 'max-md:hidden')}>
        {!locked && (
          <Checkbox
            checked={picked}
            onClick={(e) => {
              e.preventDefault()
              onToggle(e.shiftKey)
            }}
            aria-label={`${product.name || 'Entwurf'} auswählen`}
            className={cn(checkboxClass, !picked && !table.selecting && 'opacity-0 focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-0')}
          />
        )}
      </span>
      <RowLink href={href}>
        <Cover product={product} sizes="96px" className="h-14 w-14 rounded-lg md:h-16 md:w-16" />
        <span className="min-w-0 flex-1 space-y-1">
          <span className="block truncate text-[15px] font-medium text-ink">{product.name || 'Ohne Namen'}</span>
          <span className="block truncate text-sm text-pebble md:hidden">
            {priceText(product)}
            {base && ` · ${base}`}
          </span>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="md:hidden">
              <StatusMark status={status} needsShipping={needsShipping} />
            </span>
            {product.alcohol && <span className="rounded-full bg-paper px-2.5 py-0.5 text-xs font-semibold text-ink group-hover:bg-snow">{AGE_LABEL}</span>}
            <VariantNote product={product} />
          </span>
        </span>
      </RowLink>
      <span className={cn(cell('kategorie'), 'truncate text-sm text-pebble')}>{categoryName(product.category) || '–'}</span>
      <span className={cn(cell('preis'), 'text-sm text-pebble')}>
        <span className="block text-ink">{priceText(product)}</span>
        {base && <span className="block text-xs">{base}</span>}
      </span>
      <span className={cell('bestand')}>
        {draft ? (
          <span className="hidden text-[15px] text-pebble md:inline">–</span>
        ) : usesVariants(product) ? (
          <VariantStock product={product} disabled={locked || busy} onSave={actions.onVariantStock} />
        ) : (
          <StockField value={product.stock ?? 0} disabled={locked || busy} onSave={actions.onStock} name={product.name} />
        )}
      </span>
      <span className={cell('status')}>
        <StatusMark status={status} needsShipping={needsShipping} />
      </span>
      <span className={cn(cell('material'), 'truncate text-sm text-pebble')}>{product.material || '–'}</span>
      <span className={cn(cell('tags'), 'truncate text-sm text-pebble')} title={product.tags.map((t) => `#${t}`).join(' ')}>
        {product.tags.length ? product.tags.map((t) => `#${t}`).join(' ') : '–'}
      </span>
      <span className={cn(cell('versand'), 'truncate text-sm')}>{draft ? <span className="text-pebble">–</span> : shippingCell(product, shop)}</span>
      <span className={cn(cell('geaendert'), 'text-sm text-pebble')}>{changedText(product.updatedAt)}</span>
      <span className="flex justify-end">
        {!locked ? (
          <ItemMenu product={product} busy={busy} open={menuOpen} onOpenChange={setMenuOpen} {...actions} />
        ) : (
          <ChevronRight className="hidden h-5 w-5 text-ink opacity-0 transition-opacity group-hover:opacity-100 md:block" aria-hidden="true" />
        )}
      </span>
      </div>
      {!locked && (
        <div aria-hidden={!swipeOpen} inert={!swipeOpen} className="invisible absolute inset-0 z-0 flex peer-data-[dir=links]:visible peer-data-[dir=rechts]:visible [@media(hover:hover)]:hidden">
          <span className="flex flex-1 items-center gap-2 bg-ink pl-5 text-sm font-semibold text-snow">
            <SquareCheck className="h-5 w-5" aria-hidden="true" /> {picked ? 'Abwählen' : 'Auswählen'}
          </span>
          {swipeActions.map(({ key, label, Icon, tone, run }) => (
            <button
              key={key}
              type="button"
              data-swipe-action
              onClick={() => {
                onSwipeOpen(false)
                run()
              }}
              className={cn('flex w-[76px] shrink-0 flex-col items-center justify-center gap-1 text-xs font-medium text-snow', tone)}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      )}
    </li>
  )
}

function ProductTile({ index, product, status, needsShipping, locked, busy, ...actions }: ItemProps) {
  const base = basePriceOf(product)
  const href = locked ? null : openHref(product)
  const body = (
    <>
      <span className="relative block">
        <Cover product={product} sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, 50vw" className="aspect-square w-full rounded-[24px]" />
        <span className={cn(STATUS_PILL, 'absolute left-3 top-3 gap-1.5 bg-white/65 px-3 py-1.5')}>
          <Dot status={status} />
          {STATUS_LABEL[status]}
        </span>
      </span>
      <span className="mt-2.5 block truncate text-[15px] font-medium text-ink">{product.name || 'Ohne Namen'}</span>
      <span className="block truncate text-sm text-pebble">{categoryName(product.category) || 'Ohne Kategorie'}</span>
      <span className="mt-0.5 block truncate text-sm text-ink">
        {priceText(product)}
        {base && <span className="text-pebble"> · {base}</span>}
      </span>
      <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        {product.status !== 'entwurf' && <span className="text-pebble">{(productStock(product) ?? 0).toLocaleString('de-DE')} Stück</span>}
        <VariantNote product={product} />
        {product.alcohol && <span className="rounded-full bg-paper px-2 py-0.5 font-semibold text-ink">{AGE_LABEL}</span>}
        {needsShipping && <span className="font-medium text-destructive">Versandangaben fehlen</span>}
      </span>
    </>
  )
  return (
    <li className={cn(stagger(index), 'group relative min-w-0 motion-safe:animate-fade-in')}>
      {href ? (
        <Link href={href} className="block rounded-[24px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4">
          {body}
        </Link>
      ) : (
        <div>{body}</div>
      )}
      {!locked && (
        <span className="absolute right-3 top-3">
          <ItemMenu product={product} busy={busy} {...actions} onTile />
        </span>
      )}
    </li>
  )
}

function ItemMenu({
  product,
  busy,
  onHidden,
  onDuplicate,
  onDelete,
  onPick,
  onTile,
  open,
  onOpenChange,
}: Pick<ItemProps, 'product' | 'busy' | 'onHidden' | 'onDuplicate' | 'onDelete' | 'onPick'> & { onTile?: boolean; open?: boolean; onOpenChange?: (open: boolean) => void }) {
  const draft = product.status === 'entwurf'
  return (
    <DropdownMenu modal={false} open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          disabled={busy}
          aria-label={`Aktionen für ${product.name || 'Entwurf'}`}
          className={cn('h-10 w-10 shrink-0 rounded-full', onTile ? 'h-9 w-9 bg-snow/95 shadow-[0_1px_4px_rgba(0,0,0,0.12)] hover:bg-snow' : 'hover:bg-linen')}
        >
          {busy ? <LoadingDots label="Wird gespeichert" /> : <MoreHorizontal className="h-5 w-5" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52 rounded-xl">
        <DropdownMenuItem asChild>
          <Link href={openHref(product)}>
            <Pencil className="mr-2 h-4 w-4" /> {draft ? 'Weiter einstellen' : 'Bearbeiten'}
          </Link>
        </DropdownMenuItem>
        {product.status === 'online' && (
          <DropdownMenuItem onSelect={() => onHidden(true)}>
            <EyeOff className="mr-2 h-4 w-4" /> Ausblenden
          </DropdownMenuItem>
        )}
        {product.status === 'ausgeblendet' && (
          <DropdownMenuItem onSelect={() => onHidden(false)}>
            <Eye className="mr-2 h-4 w-4" /> Einblenden
          </DropdownMenuItem>
        )}
        {!onTile && (
          <DropdownMenuItem onSelect={onPick}>
            <SquareCheck className="mr-2 h-4 w-4" /> Auswählen
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={onDuplicate}>
          <Copy className="mr-2 h-4 w-4" /> Duplizieren
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={onDelete} className="text-destructive focus:text-destructive">
          <Trash2 className="mr-2 h-4 w-4" /> Löschen
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function RowLink({ href, children }: { href: string | null; children: React.ReactNode }) {
  const box = 'flex min-w-0 flex-1 items-center gap-4 rounded-xl md:gap-5'
  if (!href) return <div className={box}>{children}</div>
  return (
    <Link href={href} className={cn(box, 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring')}>
      {children}
    </Link>
  )
}

/**
 * Stock right in the list: − / number / +, saved when leaving the field or pressing a button.
 * As in the prototype, the mouse wheel over the number counts up and down (Shift: steps of 10).
 */
function StockField({ value, disabled, onSave, name }: { value: number; disabled: boolean; onSave: (stock: number) => void; name: string }) {
  const [text, setText] = React.useState(String(value))
  React.useEffect(() => setText(String(value)), [value])
  const field = React.useRef<HTMLInputElement>(null)
  const commit = React.useCallback(
    (next: number) => {
      const clamped = Math.min(STOCK_MAX, Math.max(0, next))
      setText(String(clamped))
      if (clamped !== value) onSave(clamped)
    },
    [onSave, value],
  )
  // The wheel counts on screen and saves once it rests (not one request per notch).
  const pending = React.useRef<number | null>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  useWheelCount(field, disabled, (step) => {
    const next = Math.min(STOCK_MAX, Math.max(0, (pending.current ?? value) + step))
    pending.current = next
    setText(String(next))
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      pending.current = null
      commit(next)
    }, 600)
  })
  return (
    <div className="flex shrink-0 items-center" role="group" aria-label={`Bestand von ${name}`}>
      <Input
        ref={field}
        value={text}
        disabled={disabled}
        inputMode="numeric"
        aria-label="Bestand"
        title="Zum Ändern auch scrollen"
        onChange={(e) => setText(e.target.value.replace(/\D/g, '').slice(0, 4))}
        onBlur={() => (text === '' ? setText(String(value)) : commit(Number(text)))}
        onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget as HTMLInputElement).blur()}
        className="h-9 w-12 cursor-ns-resize rounded-lg border-mist bg-transparent px-1 text-center tabular-nums sm:w-14"
      />
    </div>
  )
}

/** PROJ-11: "12 Varianten" and, when some are sold out, "2 Varianten ausverkauft". */
function VariantNote({ product }: { product: Product }) {
  if (!usesVariants(product) || !product.variants.length) return null
  const soldOut = product.status === 'entwurf' ? 0 : soldOutVariants(product)
  return (
    <span className="text-xs text-pebble">
      {variantsWord(product.variants.length)}
      {soldOut > 0 && <span className="font-medium text-ink"> · {variantsWord(soldOut)} ausverkauft</span>}
    </span>
  )
}

/**
 * PROJ-11: With variants the list shows the total; a click opens the stock of each active
 * variant (typing and the mouse wheel, saved right away as in the list).
 */
function VariantStock({ product, disabled, onSave }: { product: Product; disabled: boolean; onSave: (variantId: string, stock: number) => void }) {
  const total = productStock(product) ?? 0
  const list = orderedVariants(product).filter((v) => v.active)
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          aria-label={`Bestand je Variante von ${product.name}: ${total} insgesamt`}
          className="inline-flex h-9 min-w-12 items-center justify-center gap-1 rounded-lg border border-mist px-2 text-[15px] tabular-nums text-ink transition-colors hover:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 data-[state=open]:border-ink sm:min-w-14"
        >
          {total.toLocaleString('de-DE')}
          <ChevronDown className="h-3.5 w-3.5 text-pebble" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="max-h-[360px] w-[300px] overflow-y-auto rounded-xl p-2">
        <p className="px-2 pb-1 pt-1 text-xs font-semibold text-pebble">Bestand je Variante</p>
        <ul>
          {list.map((v) => (
            <li key={v.id} className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-paper">
              <span className={cn('min-w-0 flex-1 truncate text-sm', v.stock === 0 ? 'font-medium text-ink' : 'text-ink')} title={variantLabel(product.options, v.valueIds)}>
                {variantLabel(product.options, v.valueIds)}
                {v.stock === 0 && <span className="block text-xs font-normal text-pebble">Ausverkauft</span>}
              </span>
              <StockField value={v.stock ?? 0} disabled={disabled} onSave={(stock) => onSave(v.id, stock)} name={variantLabel(product.options, v.valueIds)} />
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}

/** Wheel over a number field: up = more, down = less; Shift = steps of 10 (prototype). */
/** Rows and tiles arrive one after another (30 ms apart, at most 15 steps); Tailwind classes, no inline styles. */
const STAGGER = [
  '[animation-delay:0ms]', '[animation-delay:30ms]', '[animation-delay:60ms]', '[animation-delay:90ms]',
  '[animation-delay:120ms]', '[animation-delay:150ms]', '[animation-delay:180ms]', '[animation-delay:210ms]',
  '[animation-delay:240ms]', '[animation-delay:270ms]', '[animation-delay:300ms]', '[animation-delay:330ms]',
  '[animation-delay:360ms]', '[animation-delay:390ms]', '[animation-delay:420ms]', '[animation-delay:450ms]',
]
const stagger = (i: number) => STAGGER[Math.min(i, STAGGER.length - 1)]

export function useWheelCount(ref: React.RefObject<HTMLElement | null>, disabled: boolean, onStep: (step: number) => void) {
  const latest = React.useRef(onStep)
  React.useLayoutEffect(() => {
    latest.current = onStep
  })
  React.useEffect(() => {
    const el = ref.current
    if (!el || disabled) return
    let sum = 0
    let last = 0
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      sum += e.deltaY || e.deltaX
      const now = Date.now()
      if (Math.abs(sum) < 20 || now - last < 45) return
      last = now
      const step = (sum < 0 ? 1 : -1) * (e.shiftKey ? 10 : 1)
      sum = 0
      latest.current(step)
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [ref, disabled])
}
