'use client'

import * as React from 'react'
import { ArrowLeft, ArrowRight, ChevronRight, Eye, EyeOff, Package, Plus, X } from 'lucide-react'
import {
  bulkChanges,
  bulkSkip,
  newPrice,
  newStock,
  priceTextAfter,
  newTags,
  productCount,
  type BulkChange,
  type PriceMode,
  type Rounding,
} from '@shared/products/bulk'
import { parsePrice, STOCK_MAX, TAGS_MAX, tagText, type Product } from '@shared/products/product'
import { formatEuro } from '@shared/shop-editor/shipping'
import { usesVariants } from '@shared/products/product'
import { fromPriceText } from '@shared/products/variants'
import { FadeImage } from '@/components/fade-image'
import { LoadingDots } from '@/components/loading-dots'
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
import { Input } from '@/components/ui/input'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'

/**
 * PROJ-10: "N Produkte bearbeiten" next to the list (Airbnb's selection panel, founder 2026-12-30).
 * A short menu, each entry opens its own page: Preis · Bestand · Sichtbarkeit · Tags, plus
 * Löschen. Every page shows before → after for the chosen products before anything is saved.
 */

type Page = 'menu' | 'preis' | 'bestand' | 'sichtbarkeit' | 'tags'

const TITLES: Record<Exclude<Page, 'menu'>, string> = {
  preis: 'Preis',
  bestand: 'Bestand',
  sichtbarkeit: 'Online oder ausgeblendet',
  tags: 'Tags',
}

export interface BulkPanelProps {
  products: Product[]
  busy: boolean
  onApply: (change: BulkChange) => Promise<boolean>
  onClear: () => void
}

export function BulkPanel({ products, busy, onApply, onClear }: BulkPanelProps) {
  const [page, setPage] = React.useState<Page>('menu')
  const [deleting, setDeleting] = React.useState(false)
  const count = products.length
  // A new selection that no longer fits the page starts at the menu again.
  React.useEffect(() => {
    if (count === 0) setPage('menu')
  }, [count])

  const apply = async (change: BulkChange) => {
    if (await onApply(change)) setPage('menu')
  }

  if (page !== 'menu')
    return (
      <div className="flex h-full flex-col motion-safe:animate-fade-in">
        <div className="flex items-center gap-3 px-6 pb-2 pt-6 md:px-8">
          <button type="button" onClick={() => setPage('menu')} aria-label="Zurück" className="-ml-2 flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">{TITLES[page]}</h2>
        </div>
        <p className="px-6 text-sm text-pebble md:px-8">Für {productCount(count)}</p>
        {page === 'preis' && <PricePage products={products} busy={busy} onApply={apply} onCancel={() => setPage('menu')} />}
        {page === 'bestand' && <StockPage products={products} busy={busy} onApply={apply} onCancel={() => setPage('menu')} />}
        {page === 'sichtbarkeit' && <VisibilityPage products={products} busy={busy} onApply={apply} onCancel={() => setPage('menu')} />}
        {page === 'tags' && <TagsPage products={products} busy={busy} onApply={apply} onCancel={() => setPage('menu')} />}
      </div>
    )

  const entries: { page: Exclude<Page, 'menu'>; hint: string }[] = [
    { page: 'preis', hint: summary(products, (p) => fromPriceText(p), 'Ohne Preis') },
    { page: 'bestand', hint: summary(products, (p) => (p.status === 'entwurf' ? null : `${p.stock ?? 0} Stück`), 'Entwürfe') },
    { page: 'sichtbarkeit', hint: summary(products, (p) => (p.status === 'entwurf' ? 'Entwurf' : p.status === 'ausgeblendet' ? 'Ausgeblendet' : 'Online'), '') },
    { page: 'tags', hint: summary(products, (p) => (p.tags.length ? p.tags.map((t) => `#${t}`).join(' ') : 'Keine Tags'), '') },
  ]

  return (
    <div className="flex h-full flex-col motion-safe:animate-fade-in">
      <div className="flex items-start justify-between gap-4 px-6 pt-6 md:px-8 md:pt-8">
        <div className="min-w-0">
          <h2 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-ink md:text-[26px]">{productCount(count)} bearbeiten</h2>
          <button type="button" onClick={onClear} className="mt-1.5 text-sm font-medium text-ink underline underline-offset-4 hover:text-pebble focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            Auswahl aufheben
          </button>
        </div>
        <Stack products={products} />
      </div>
      <ul className="mt-6 flex-1 overflow-y-auto px-3 md:px-5">
        {entries.map((e) => (
          <li key={e.page}>
            <button
              type="button"
              onClick={() => setPage(e.page)}
              className="group flex w-full items-center gap-4 rounded-xl px-3 py-4 text-left transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-base text-ink">{TITLES[e.page]}</span>
                {e.hint && <span className="mt-0.5 block truncate text-sm text-pebble">{e.hint}</span>}
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-ink transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
          </li>
        ))}
        <li className="mt-2 border-t border-linen pt-2">
          <button
            type="button"
            onClick={() => setDeleting(true)}
            className="flex w-full items-center rounded-xl px-3 py-4 text-left text-base font-medium text-destructive transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {count === 1 ? 'Produkt löschen' : `${productCount(count)} löschen`}
          </button>
        </li>
      </ul>

      <AlertDialog open={deleting} onOpenChange={setDeleting}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{count === 1 ? 'Produkt löschen?' : `${productCount(count)} löschen?`}</AlertDialogTitle>
            <AlertDialogDescription>
              {names(products)} {count === 1 ? 'verschwindet' : 'verschwinden'} aus deiner Liste und aus deinem Laden. Das lässt sich nicht rückgängig machen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-snow hover:bg-destructive/90" onClick={() => void apply({ kind: 'loeschen' })}>
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

/** "24,90 €" when all are alike, "Verschieden" otherwise. */
function summary(products: Product[], value: (p: Product) => string | null, none: string) {
  const values = new Set(products.map((p) => value(p) ?? none))
  return values.size === 1 ? [...values][0] : 'Verschieden'
}

function names(products: Product[]) {
  const list = products.slice(0, 3).map((p) => `„${p.name || 'Entwurf'}“`)
  const more = products.length - list.length
  return more > 0 ? `${list.join(', ')} und ${more} weitere` : list.join(products.length === 2 ? ' und ' : ', ')
}

/** Up to three photos fanned out (Airbnb shows the chosen listings this way). */
function Stack({ products }: { products: Product[] }) {
  const shown = products.slice(0, 3)
  const tilt = ['rotate-0', 'rotate-[6deg]', '-rotate-[6deg]']
  return (
    <span aria-hidden="true" className="relative mt-1 h-14 w-16 shrink-0">
      {shown
        .map((p, i) => (
          <span
            key={p.id}
            className={cn('absolute right-0 top-0 h-12 w-12 overflow-hidden rounded-lg border-2 border-snow bg-paper shadow-[0_2px_8px_rgba(0,0,0,0.16)]', tilt[i], i === 1 && 'right-2', i === 2 && 'right-4')}
          >
            {p.images[0] ? (
              <FadeImage src={p.images[0].url} alt="" fill unoptimized sizes="48px" className="object-cover" />
            ) : (
              <span className="flex h-full items-center justify-center text-pebble">
                <Package className="h-5 w-5" strokeWidth={1.5} />
              </span>
            )}
          </span>
        ))
        .reverse()}
      {products.length > 3 && (
        <span className="absolute -bottom-1 right-0 z-10 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[11px] font-semibold text-snow">{products.length}</span>
      )}
    </span>
  )
}

interface PageProps {
  products: Product[]
  busy: boolean
  onApply: (change: BulkChange) => void
  onCancel: () => void
}

const toggleItem =
  'h-9 flex-1 rounded-full px-3 text-sm font-medium text-ink hover:bg-linen hover:text-ink data-[state=on]:bg-ink data-[state=on]:text-snow'

/** Before → after for every chosen product; skipped ones say why. */
function Preview({ products, change, show }: { products: Product[]; change: BulkChange | null; show: (p: Product) => [string, string] }) {
  if (!change) return null
  const rows = products.map((p) => ({ p, skip: bulkSkip(p, change), changes: bulkChanges(p, change) }))
  const changing = rows.filter((r) => r.changes).length
  return (
    <section aria-label="Vorschau" className="mt-6">
      <h3 className="text-sm font-medium text-ink">
        Vorschau <span className="font-normal text-pebble">· {changing === 0 ? 'nichts ändert sich' : `${productCount(changing)} ${changing === 1 ? 'ändert' : 'ändern'} sich`}</span>
      </h3>
      <ul className="mt-2 divide-y divide-linen rounded-xl border border-linen">
        {rows.slice(0, 8).map(({ p, skip, changes }) => {
          const [before, after] = show(p)
          return (
            <li key={p.id} className="flex items-center gap-3 px-3 py-2.5 text-sm">
              <span className="min-w-0 flex-1 truncate text-ink">{p.name || 'Entwurf'}</span>
              {skip ? (
                <span className="shrink-0 text-pebble">{skip}</span>
              ) : changes ? (
                <span className="flex shrink-0 items-center gap-1.5 tabular-nums">
                  <span className="text-pebble line-through">{before}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-pebble" aria-hidden="true" />
                  <span className="font-medium text-ink">{after}</span>
                </span>
              ) : (
                <span className="shrink-0 text-pebble">bleibt {before}</span>
              )}
            </li>
          )
        })}
      </ul>
      {rows.length > 8 && <p className="mt-2 text-xs text-pebble">und {rows.length - 8} weitere</p>}
    </section>
  )
}

function Footer({ busy, disabled, label, onCancel, onSave }: { busy: boolean; disabled: boolean; label: string; onCancel: () => void; onSave: () => void }) {
  return (
    <div className="sticky bottom-0 mt-auto flex items-center justify-between gap-3 border-t border-linen bg-snow px-6 py-4 md:px-8">
      <Button type="button" variant="ghost" onClick={onCancel} className="h-11 rounded-lg px-3 text-base font-semibold underline underline-offset-4 hover:bg-paper">
        Abbrechen
      </Button>
      <Button type="button" disabled={disabled || busy} onClick={onSave} className="h-11 min-w-32 rounded-lg bg-ink px-5 text-base font-semibold text-snow hover:bg-ink/90">
        {busy ? <LoadingDots label="Wird gespeichert" /> : label}
      </Button>
    </div>
  )
}

const euro = (cents: number | null) => (cents === null ? 'ohne Preis' : formatEuro(cents))

function PricePage({ products, busy, onApply, onCancel }: PageProps) {
  const [mode, setMode] = React.useState<PriceMode>(products.length === 1 ? 'setzen' : 'prozent')
  const [direction, setDirection] = React.useState<1 | -1>(1)
  const [round, setRound] = React.useState<Rounding>('keine')
  const first = products[0]?.priceCents
  const [text, setText] = React.useState(products.length === 1 && first ? (first / 100).toLocaleString('de-DE', { minimumFractionDigits: 2 }) : '')
  const value = mode === 'prozent' ? (/^\d{1,3}$/.test(text.trim()) ? Number(text) : null) : parsePrice(text)
  const valid = value !== null && value > 0 && (mode !== 'prozent' || value <= (direction === -1 ? 90 : 500)) && (mode !== 'setzen' || (value >= 50 && value <= 1_000_000))
  const change: BulkChange | null = valid ? { kind: 'preis', rule: { mode, value: value!, direction, round } } : null
  const changing = change ? products.filter((p) => bulkChanges(p, change)).length : 0

  return (
    <>
      <div className="flex-1 overflow-y-auto px-6 pb-6 pt-5 md:px-8">
        <ToggleGroup type="single" value={mode} onValueChange={(v) => v && (setMode(v as PriceMode), setText(''))} aria-label="Art der Änderung" className="rounded-full bg-paper p-1">
          <ToggleGroupItem value="setzen" className={toggleItem}>Neuer Preis</ToggleGroupItem>
          <ToggleGroupItem value="prozent" className={toggleItem}>Prozent</ToggleGroupItem>
          <ToggleGroupItem value="betrag" className={toggleItem}>Betrag</ToggleGroupItem>
        </ToggleGroup>

        {mode !== 'setzen' && (
          <ToggleGroup type="single" value={String(direction)} onValueChange={(v) => v && setDirection(v === '1' ? 1 : -1)} aria-label="Richtung" className="mt-3 justify-start gap-2">
            <ToggleGroupItem value="1" className={cn(toggleItem, 'flex-none border border-linen px-4')}>Erhöhen</ToggleGroupItem>
            <ToggleGroupItem value="-1" className={cn(toggleItem, 'flex-none border border-linen px-4')}>Senken</ToggleGroupItem>
          </ToggleGroup>
        )}

        <label className="mt-5 block text-sm font-medium text-ink" htmlFor="bulk-price">
          {mode === 'setzen' ? 'Neuer Preis' : mode === 'prozent' ? 'Um wie viel Prozent?' : 'Um welchen Betrag?'}
        </label>
        <div className="mt-2 flex items-center gap-2 rounded-xl border border-mist px-4 focus-within:border-ink focus-within:ring-1 focus-within:ring-ink">
          <Input
            id="bulk-price"
            inputMode="decimal"
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && change && changing > 0 && onApply(change)}
            placeholder={mode === 'prozent' ? '10' : '24,90'}
            className="h-12 border-0 px-0 text-[20px] font-semibold tabular-nums shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
          />
          <span className="text-base font-medium text-pebble">{mode === 'prozent' ? '%' : '€'}</span>
        </div>
        {mode === 'prozent' && (
          <div className="mt-2 flex flex-wrap gap-2">
            {[5, 10, 15, 20].map((n) => (
              <button key={n} type="button" onClick={() => setText(String(n))} className="h-8 rounded-full border border-linen px-3 text-sm text-ink transition-colors hover:bg-paper">
                {n} %
              </button>
            ))}
          </div>
        )}

        {mode !== 'setzen' && (
          <>
            <p className="mt-5 text-sm font-medium text-ink">Runden</p>
            <ToggleGroup type="single" value={round} onValueChange={(v) => v && setRound(v as Rounding)} aria-label="Runden" className="mt-2 rounded-full bg-paper p-1">
              <ToggleGroupItem value="keine" className={toggleItem}>Genau</ToggleGroupItem>
              <ToggleGroupItem value="90" className={toggleItem}>Auf ,90</ToggleGroupItem>
              <ToggleGroupItem value="ganz" className={toggleItem}>Volle Euro</ToggleGroupItem>
            </ToggleGroup>
          </>
        )}

        <Preview products={products} change={change} show={(p) => (change && change.kind === 'preis' && usesVariants(p) ? priceTextAfter(p, change.rule) : [euro(p.priceCents), euro(change && change.kind === 'preis' ? newPrice(p.priceCents, change.rule) : null)])} />
      </div>
      <Footer busy={busy} disabled={!change || changing === 0} label={changing > 1 ? `${changing} Preise ändern` : 'Preis ändern'} onCancel={onCancel} onSave={() => change && onApply(change)} />
    </>
  )
}

function StockPage({ products, busy, onApply, onCancel }: PageProps) {
  const [mode, setMode] = React.useState<'setzen' | 'aendern'>('setzen')
  const [direction, setDirection] = React.useState<1 | -1>(1)
  const [text, setText] = React.useState('')
  const n = /^\d{1,4}$/.test(text.trim()) ? Number(text) : null
  const valid = n !== null && n <= STOCK_MAX && (mode === 'setzen' || n > 0)
  const change: BulkChange | null = valid ? { kind: 'bestand', rule: { mode, value: mode === 'setzen' ? n! : direction * n! } } : null
  const changing = change ? products.filter((p) => bulkChanges(p, change)).length : 0
  return (
    <>
      <div className="flex-1 overflow-y-auto px-6 pb-6 pt-5 md:px-8">
        <ToggleGroup type="single" value={mode} onValueChange={(v) => v && setMode(v as 'setzen' | 'aendern')} aria-label="Art der Änderung" className="rounded-full bg-paper p-1">
          <ToggleGroupItem value="setzen" className={toggleItem}>Auf Anzahl setzen</ToggleGroupItem>
          <ToggleGroupItem value="aendern" className={toggleItem}>Dazu oder weg</ToggleGroupItem>
        </ToggleGroup>
        {mode === 'aendern' && (
          <ToggleGroup type="single" value={String(direction)} onValueChange={(v) => v && setDirection(v === '1' ? 1 : -1)} aria-label="Richtung" className="mt-3 justify-start gap-2">
            <ToggleGroupItem value="1" className={cn(toggleItem, 'flex-none border border-linen px-4')}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Dazu
            </ToggleGroupItem>
            <ToggleGroupItem value="-1" className={cn(toggleItem, 'flex-none border border-linen px-4')}>
              − Weg
            </ToggleGroupItem>
          </ToggleGroup>
        )}
        <label className="mt-5 block text-sm font-medium text-ink" htmlFor="bulk-stock">
          {mode === 'setzen' ? 'Neuer Bestand (Stück)' : 'Wie viele Stück?'}
        </label>
        <Input
          id="bulk-stock"
          inputMode="numeric"
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value.replace(/\D/g, '').slice(0, 4))}
          onKeyDown={(e) => e.key === 'Enter' && change && changing > 0 && onApply(change)}
          placeholder={mode === 'setzen' ? '10' : '5'}
          className="mt-2 h-12 rounded-xl border-mist text-[20px] font-semibold tabular-nums"
        />
        {mode === 'setzen' && (
          <button type="button" onClick={() => setText('0')} className="mt-2 h-8 rounded-full border border-linen px-3 text-sm text-ink transition-colors hover:bg-paper">
            Als ausverkauft markieren (0)
          </button>
        )}
        <Preview products={products} change={change} show={(p) => [`${p.stock ?? 0}`, `${change && change.kind === 'bestand' ? newStock(p.stock, change.rule) : ''}`]} />
      </div>
      <Footer busy={busy} disabled={!change || changing === 0} label="Bestand ändern" onCancel={onCancel} onSave={() => change && onApply(change)} />
    </>
  )
}

function VisibilityPage({ products, busy, onApply, onCancel }: PageProps) {
  const [hidden, setHidden] = React.useState<boolean | null>(null)
  const change: BulkChange | null = hidden === null ? null : { kind: 'sichtbarkeit', hidden }
  const changing = change ? products.filter((p) => bulkChanges(p, change)).length : 0
  const option = (value: boolean, title: string, text: string, Icon: typeof Eye) => (
    <button
      type="button"
      aria-pressed={hidden === value}
      onClick={() => setHidden(value)}
      className={cn(
        'flex w-full items-start gap-4 rounded-2xl border-2 p-4 text-left transition-[border-color,transform] [transition-duration:200ms] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        hidden === value ? 'border-ink' : 'border-linen hover:border-mist',
      )}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
      <span>
        <span className="block text-base font-medium text-ink">{title}</span>
        <span className="mt-0.5 block text-sm text-pebble">{text}</span>
      </span>
    </button>
  )
  return (
    <>
      <div className="flex-1 space-y-3 overflow-y-auto px-6 pb-6 pt-5 md:px-8">
        {option(false, 'Online zeigen', 'Kund:innen sehen und kaufen das Produkt in deinem Laden.', Eye)}
        {option(true, 'Ausblenden', 'Das Produkt bleibt gespeichert, ist aber im Laden nicht zu sehen.', EyeOff)}
        <Preview products={products} change={change} show={(p) => [p.status === 'ausgeblendet' ? 'Ausgeblendet' : 'Online', hidden ? 'Ausgeblendet' : 'Online']} />
      </div>
      <Footer busy={busy} disabled={!change || changing === 0} label={hidden ? 'Ausblenden' : 'Online zeigen'} onCancel={onCancel} onSave={() => change && onApply(change)} />
    </>
  )
}

function TagsPage({ products, busy, onApply, onCancel }: PageProps) {
  const [add, setAdd] = React.useState<string[]>([])
  const [remove, setRemove] = React.useState<string[]>([])
  const [draft, setDraft] = React.useState('')
  // Tags the chosen products already carry, most used first.
  const present = React.useMemo(() => {
    const counts = new Map<string, number>()
    for (const p of products) for (const t of p.tags) counts.set(t, (counts.get(t) ?? 0) + 1)
    return [...counts.entries()].sort((a, b) => b[1] - a[1])
  }, [products])
  const change: BulkChange | null = add.length || remove.length ? { kind: 'tags', rule: { add, remove } } : null
  const changing = change ? products.filter((p) => bulkChanges(p, change)).length : 0
  const push = () => {
    const tag = tagText(draft)
    if (tag && !add.some((t) => t.toLowerCase() === tag.toLowerCase()) && add.length < TAGS_MAX) setAdd([...add, tag])
    setDraft('')
  }
  const tags = (list: string[]) => (list.length ? list.map((t) => `#${t}`).join(' ') : 'keine')
  return (
    <>
      <div className="flex-1 overflow-y-auto px-6 pb-6 pt-5 md:px-8">
        <label className="block text-sm font-medium text-ink" htmlFor="bulk-tag">
          Tags hinzufügen
        </label>
        <div className="mt-2 flex min-h-12 flex-wrap items-center gap-2 rounded-xl border border-mist px-3 py-2 focus-within:border-ink focus-within:ring-1 focus-within:ring-ink">
          {add.map((t) => (
            <span key={t} className="flex h-8 items-center gap-1 rounded-full bg-paper pl-3 pr-1 text-sm font-medium text-ink">
              #{t}
              <button type="button" onClick={() => setAdd(add.filter((x) => x !== t))} aria-label={`${t} nicht hinzufügen`} className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-linen">
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </span>
          ))}
          <input
            id="bulk-tag"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault()
                push()
              }
            }}
            onBlur={push}
            placeholder={add.length ? '' : 'z. B. Ostsee'}
            className="h-8 min-w-24 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-mist"
          />
        </div>

        {present.length > 0 && (
          <>
            <p className="mt-6 text-sm font-medium text-ink">Tags entfernen</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {present.map(([t, n]) => {
                const on = remove.includes(t)
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setRemove(on ? remove.filter((x) => x !== t) : [...remove, t])}
                    className={cn('flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm transition-colors', on ? 'border-ink bg-ink text-snow line-through' : 'border-linen text-ink hover:bg-paper')}
                  >
                    #{t} <span className={on ? 'text-snow/70' : 'text-pebble'}>{n}</span>
                  </button>
                )
              })}
            </div>
          </>
        )}
        <Preview products={products} change={change} show={(p) => [tags(p.tags), tags(change && change.kind === 'tags' ? (newTags(p.tags, change.rule) ?? p.tags) : p.tags)]} />
      </div>
      <Footer busy={busy} disabled={!change || changing === 0} label="Tags speichern" onCancel={onCancel} onSave={() => change && onApply(change)} />
    </>
  )
}
