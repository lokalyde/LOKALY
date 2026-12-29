'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { CloudOff, Copy, Eye, EyeOff, Image as ImageIcon, MoreHorizontal, Package, Pencil, Plus, Trash2 } from 'lucide-react'
import {
  AGE_LABEL,
  basePriceText,
  needsShippingData,
  productTotals,
  READY_HINT,
  shownStatus,
  STATUS_LABEL,
  STOCK_MAX,
  type Product,
  type ProductShop,
  type ShownStatus,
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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { deleteProduct, duplicateProduct, setProductHidden, setProductStock } from '@/lib/products/actions'
import { cn } from '@/lib/utils'
import { editorHref, FLOW_PATH, stepHref } from './paths'

/**
 * PROJ-10: "Produkte" in the seller area – all own products, newest first, with title photo,
 * name, price, stock (changeable right here), status and the menu Bearbeiten · Ausblenden ·
 * Duplizieren · Löschen. A locked shop sees the list only to look at.
 */

const STATUS_STYLE: Record<ShownStatus, string> = {
  entwurf: 'bg-paper text-pebble',
  online: 'bg-ink text-snow',
  bereit: 'bg-paper text-ink',
  ausverkauft: 'bg-destructive/10 text-destructive',
  ausgeblendet: 'bg-paper text-pebble',
}

const openHref = (p: Product) => (p.status === 'entwurf' ? `${FLOW_PATH}?id=${p.id}` : editorHref(p.id))

export function ProductList({ products: initial, shop, locked, loadFailed }: { products: Product[]; shop: ProductShop | null; locked: boolean; loadFailed: boolean }) {
  const router = useRouter()
  const [products, setProducts] = React.useState(initial)
  React.useEffect(() => setProducts(initial), [initial])
  const [problem, setProblem] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState<string | null>(null)
  const [deleting, setDeleting] = React.useState<Product | null>(null)
  const [announce, setAnnounce] = React.useState('')
  const totals = productTotals(products)
  const published = shop?.published ?? false

  const replace = (next: Product) => setProducts((list) => list.map((p) => (p.id === next.id ? next : p)))

  async function run(product: Product, action: () => Promise<{ ok: boolean; message?: string; code?: string }>, done: string) {
    setBusy(product.id)
    setProblem(null)
    const result = await action()
    setBusy(null)
    if (!result.ok) return setProblem(result.message ?? null)
    setAnnounce(done)
  }

  const header = (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[28px] font-medium leading-tight tracking-[-0.02em] text-ink md:text-[32px]">Produkte</h1>
        {products.length > 0 && (
          <p className="mt-2 text-base text-pebble">
            <span className="font-medium text-ink">{totals.online}</span> {totals.online === 1 ? 'Produkt' : 'Produkte'} online ·{' '}
            <span className="font-medium text-ink">{totals.stock.toLocaleString('de-DE')}</span> Stück im Bestand
          </p>
        )}
      </div>
      {!locked && (products.length > 0 || loadFailed) && (
        <SpotlightButton onClick={() => router.push(stepHref('start'))} className="h-11 rounded-lg px-5 text-base font-semibold">
          <Plus className="h-4 w-4" aria-hidden="true" /> Produkt einstellen
        </SpotlightButton>
      )}
    </div>
  )

  return (
    <main className="mx-auto w-full max-w-[1120px] px-6 pb-16 pt-8 md:px-10 md:pt-12">
      {header}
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
      ) : products.length === 0 ? (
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
        <ul className="mt-8 divide-y divide-linen border-y border-linen">
          {products.map((product) => (
            <ProductRow
              key={product.id}
              product={product}
              status={shownStatus(product, published)}
              needsShipping={!!shop && needsShippingData(product, shop)}
              locked={locked}
              busy={busy === product.id}
              onStock={(stock) =>
                run(
                  product,
                  async () => {
                    const result = await setProductStock(product.id, stock)
                    if (result.ok) replace(result.value)
                    return result
                  },
                  `Bestand auf ${stock} gesetzt.`,
                )
              }
              onHidden={(hidden) =>
                run(
                  product,
                  async () => {
                    const result = await setProductHidden(product.id, hidden)
                    if (result.ok) replace(result.value)
                    return result
                  },
                  hidden ? 'Produkt ausgeblendet.' : 'Produkt eingeblendet.',
                )
              }
              onDuplicate={() =>
                run(
                  product,
                  async () => {
                    const result = await duplicateProduct(product)
                    if (result.ok) router.push(`${FLOW_PATH}?id=${result.value.id}`)
                    return result
                  },
                  'Kopie angelegt.',
                )
              }
              onDelete={() => setDeleting(product)}
            />
          ))}
        </ul>
      )}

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

function ProductRow({
  product,
  status,
  needsShipping,
  locked,
  busy,
  onStock,
  onHidden,
  onDuplicate,
  onDelete,
}: {
  product: Product
  status: ShownStatus
  needsShipping: boolean
  locked: boolean
  busy: boolean
  onStock: (stock: number) => void
  onHidden: (hidden: boolean) => void
  onDuplicate: () => void
  onDelete: () => void
}) {
  const cover = product.images[0]
  const base = basePriceText(product.priceCents, product.quantity)
  const draft = product.status === 'entwurf'
  return (
    <li className="flex items-center gap-4 py-4">
      <RowLink href={locked ? null : openHref(product)}>
        <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-paper md:h-20 md:w-20">
          {cover ? (
            <FadeImage src={cover.url} alt="" fill unoptimized sizes="80px" className="object-cover" />
          ) : (
            <span className="flex h-full items-center justify-center text-pebble">
              <ImageIcon className="h-6 w-6" strokeWidth={1.25} aria-hidden="true" />
            </span>
          )}
        </span>
        <span className="min-w-0 flex-1 space-y-1">
          <span className="block truncate text-base font-medium text-ink">{product.name || 'Ohne Namen'}</span>
          <span className="block text-sm text-pebble">
            {product.priceCents !== null ? formatEuro(product.priceCents) : 'Ohne Preis'}
            {base && ` · ${base}`}
          </span>
          <span className="flex flex-wrap items-center gap-1.5">
            <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', STATUS_STYLE[status])} title={status === 'bereit' ? READY_HINT : undefined}>
              {STATUS_LABEL[status]}
            </span>
            {product.alcohol && <span className="rounded-full bg-paper px-2.5 py-0.5 text-xs font-semibold text-ink">{AGE_LABEL}</span>}
            {needsShipping && <span className="text-xs font-medium text-destructive">Versandangaben fehlen</span>}
            {status === 'bereit' && <span className="text-xs text-pebble">{READY_HINT}</span>}
          </span>
        </span>
      </RowLink>
      {!draft && <StockField value={product.stock ?? 0} disabled={locked || busy} onSave={onStock} name={product.name} />}
      {!locked && (
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button type="button" size="icon" variant="ghost" disabled={busy} aria-label={`Aktionen für ${product.name || 'Entwurf'}`} className="h-10 w-10 shrink-0 rounded-full">
            {busy ? <LoadingDots label="Wird gespeichert" /> : <MoreHorizontal className="h-5 w-5" />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 rounded-xl">
          <DropdownMenuItem asChild>
            <Link href={openHref(product)}>
              <Pencil className="mr-2 h-4 w-4" /> {draft ? 'Weiter einstellen' : 'Bearbeiten'}
            </Link>
          </DropdownMenuItem>
          {!locked && (
            <>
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
              <DropdownMenuItem onSelect={onDuplicate}>
                <Copy className="mr-2 h-4 w-4" /> Duplizieren
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={onDelete} className="text-destructive focus:text-destructive">
                <Trash2 className="mr-2 h-4 w-4" /> Löschen
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      )}
    </li>
  )
}

function RowLink({ href, children }: { href: string | null; children: React.ReactNode }) {
  const box = 'flex min-w-0 flex-1 items-center gap-4 rounded-xl'
  if (!href) return <div className={box}>{children}</div>
  return (
    <Link href={href} className={cn(box, 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring')}>
      {children}
    </Link>
  )
}

/** Stock right in the list: − / number / +, saved when leaving the field or pressing a button. */
function StockField({ value, disabled, onSave, name }: { value: number; disabled: boolean; onSave: (stock: number) => void; name: string }) {
  const [text, setText] = React.useState(String(value))
  React.useEffect(() => setText(String(value)), [value])
  const commit = (next: number) => {
    const clamped = Math.min(STOCK_MAX, Math.max(0, next))
    setText(String(clamped))
    if (clamped !== value) onSave(clamped)
  }
  return (
    <div className="flex shrink-0 items-center gap-1" role="group" aria-label={`Bestand von ${name}`}>
      <Button type="button" variant="outline" size="icon" disabled={disabled || value <= 0} onClick={() => commit(value - 1)} aria-label="Einen weniger" className="h-8 w-8 rounded-full border-mist">
        −
      </Button>
      <Input
        value={text}
        disabled={disabled}
        inputMode="numeric"
        aria-label="Bestand"
        onChange={(e) => setText(e.target.value.replace(/\D/g, '').slice(0, 4))}
        onBlur={() => (text === '' ? setText(String(value)) : commit(Number(text)))}
        onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget as HTMLInputElement).blur()}
        className="h-9 w-12 rounded-lg border-mist px-1 text-center tabular-nums sm:w-16"
      />
      <Button type="button" variant="outline" size="icon" disabled={disabled || value >= STOCK_MAX} onClick={() => commit(value + 1)} aria-label="Einen mehr" className="h-8 w-8 rounded-full border-mist">
        +
      </Button>
    </div>
  )
}
