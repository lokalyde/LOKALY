'use client'

import * as React from 'react'
import { Heart, Image as ImageIcon, Laptop, Smartphone, Tablet } from 'lucide-react'
import {
  AGE_LABEL,
  alcoholText,
  allergenName,
  availabilityText,
  basePriceText,
  categoryName,
  NO_ALLERGENS_LABEL,
  productShipping,
  quantityText,
  type Product,
  type ProductShop,
  usesVariants,
} from '@shared/products/product'
import { variantBasePriceText, variantQuantity } from '@shared/products/variants'
import { formatEuro } from '@shared/shop-editor/shipping'
import { FadeImage } from '@/components/fade-image'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'

type Device = 'computer' | 'tablet' | 'handy'

const FRAME: Record<Device, string> = {
  computer: 'w-full max-w-[1100px]',
  tablet: 'w-[768px] max-w-full',
  handy: 'w-[390px] max-w-full',
}

/**
 * PROJ-10: Preview of the product page with a switch Computer / Tablet / Handy, as in the
 * prototype. Only a look ahead: buttons in it do nothing (the real page comes with PROJ-12).
 */
export function PreviewDialog({ open, onOpenChange, product, shop }: { open: boolean; onOpenChange: (open: boolean) => void; product: Product; shop: ProductShop }) {
  const [device, setDevice] = React.useState<Device>('computer')
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[94dvh] max-h-[94dvh] w-[96vw] max-w-[1240px] flex-col gap-0 overflow-hidden rounded-2xl p-0">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-linen px-6 py-4 pr-16">
          <DialogTitle className="text-lg font-semibold text-ink">Vorschau deiner Produktseite</DialogTitle>
          <DialogDescription className="sr-only">So sehen Kund:innen dein Produkt. Knöpfe in der Vorschau haben keine Wirkung.</DialogDescription>
          <ToggleGroup
            type="single"
            value={device}
            onValueChange={(v) => v && setDevice(v as Device)}
            aria-label="Gerät"
            className="rounded-full bg-paper p-1"
          >
            {(
              [
                ['computer', 'Computer', Laptop],
                ['tablet', 'Tablet', Tablet],
                ['handy', 'Handy', Smartphone],
              ] as const
            ).map(([value, label, Icon]) => (
              <ToggleGroupItem
                key={value}
                value={value}
                className="h-9 gap-1.5 rounded-full px-4 text-sm font-medium text-pebble data-[state=on]:bg-snow data-[state=on]:text-ink data-[state=on]:shadow-sm"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <div className="min-h-0 flex-1 overflow-auto bg-paper p-4 sm:p-8">
          <div key={device} className={cn('mx-auto overflow-hidden rounded-xl border border-linen bg-snow shadow-sm motion-safe:animate-fade-in', FRAME[device])}>
            <div className="flex items-center gap-1.5 border-b border-linen px-4 py-2.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-linen" />
              <span className="h-2.5 w-2.5 rounded-full bg-linen" />
              <span className="h-2.5 w-2.5 rounded-full bg-linen" />
              <span className="ml-3 truncate text-xs text-pebble">lokaly.de/produkt</span>
            </div>
            <ProductPage product={product} shop={shop} device={device} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function ProductPage({ product, shop, device }: { product: Product; shop: ProductShop; device: Device }) {
  const [photo, setPhoto] = React.useState(0)
  const [more, setMore] = React.useState(false)
  const wide = device === 'computer'
  // PROJ-11: with variants the values can be chosen; price, availability and photo follow the variant.
  const variants = usesVariants(product) ? product.variants.filter((v) => v.active) : []
  const [picked, setPicked] = React.useState<string[]>(() => variants.find((v) => (v.stock ?? 0) > 0)?.valueIds ?? variants[0]?.valueIds ?? [])
  const variant = variants.length ? variants.find((v) => v.valueIds.every((id, i) => id === picked[i])) : undefined
  const price = variants.length ? (variant?.priceCents != null ? formatEuro(variant.priceCents) : '–') : product.priceCents !== null ? formatEuro(product.priceCents) : '–'
  const base = variants.length ? (variant ? variantBasePriceText(product, variant) : null) : basePriceText(product.priceCents, product.quantity)
  const availability = variants.length ? (variant ? availabilityText(variant.stock ?? 0) : { tone: 'aus' as const, text: 'Diese Variante gibt es nicht' }) : availabilityText(product.stock)

  function pick(optionIndex: number, valueId: string) {
    const next = [...picked]
    next[optionIndex] = valueId
    // Keep the choice possible: if this combination is not offered, take the first that has the value.
    const exact = variants.find((v) => v.valueIds.every((id, i) => id === next[i]))
    const chosen = exact?.valueIds ?? variants.find((v) => v.valueIds[optionIndex] === valueId)?.valueIds ?? next
    setPicked(chosen)
    const option = product.options[optionIndex]
    const imageId = option?.photos ? option.values.find((x) => x.id === valueId)?.imageId : null
    const at = imageId ? product.images.findIndex((img) => img.id === imageId) : -1
    if (at >= 0) setPhoto(at)
  }
  const description = product.description.trim() || 'Noch keine Beschreibung hinterlegt.'
  const long = description.length > 280
  const shipping = shop.shipEnabled ? productShipping(product, shop) : null
  const delivery =
    shipping?.kind === 'stufe'
      ? `Versand ${formatEuro(shipping.tier.priceCents)}${shop.pickupEnabled ? ' oder Abholung im Laden' : ''}`
      : shop.pickupEnabled
        ? 'Abholung im Laden'
        : 'Versand'
  const image = product.images[photo] ?? product.images[0]

  const details: [string, string][] = [
    ['Kategorie', categoryName(product.category) || '–'],
    ['Material', product.material.trim() || '–'],
  ]
  const quantity = variant ? variantQuantity(product, variant) : product.quantity
  if (quantity) details.push(['Füllmenge', quantityText(quantity)])
  if (product.ingredients.trim()) details.push(['Zutaten', product.ingredients.trim()])
  if (product.noAllergens) details.push(['Allergene', NO_ALLERGENS_LABEL])
  else if (product.allergens.length) details.push(['Allergene', product.allergens.map(allergenName).join(', ')])
  if (product.alcohol && product.alcoholVolume !== null) details.push(['Alkoholgehalt', alcoholText(product.alcoholVolume)])

  const buy = (
    <div className="space-y-3 rounded-xl border border-linen p-5 shadow-[0_6px_16px_rgba(0,0,0,0.08)]">
      {variants.length > 0 &&
        product.options.map((o, i) => (
          <div key={o.id}>
            <p className="text-sm font-medium text-ink">
              {o.name}: <span className="font-normal text-pebble">{o.values.find((v) => v.id === picked[i])?.name ?? 'wählen'}</span>
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {o.values.map((v) => {
                const offered = variants.filter((x) => x.valueIds[i] === v.id)
                if (!offered.length) return null
                const soldOut = offered.every((x) => (x.stock ?? 0) === 0)
                const on = picked[i] === v.id
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => pick(i, v.id)}
                    aria-pressed={on}
                    className={cn(
                      'h-9 rounded-lg border px-3 text-sm transition-[border-color] [transition-duration:150ms]',
                      on ? 'border-ink font-medium text-ink shadow-[inset_0_0_0_1px_#222222]' : 'border-linen text-ink hover:border-ink',
                      soldOut && 'text-pebble line-through',
                    )}
                  >
                    {v.name}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      <p className="text-[22px] font-semibold text-ink">
        {price} <span className="text-sm font-normal text-pebble">inkl. USt.</span>
      </p>
      {base && <p className="-mt-2 text-sm text-pebble">{base}</p>}
      <p className={cn('text-sm font-medium', availability.tone === 'aus' ? 'text-destructive' : availability.tone === 'knapp' ? 'text-ink' : 'text-pebble')}>{availability.text}</p>
      <button type="button" tabIndex={-1} disabled={availability.tone === 'aus'} className="h-12 w-full rounded-lg bg-tealy text-base font-semibold text-snow disabled:opacity-40">
        In den Warenkorb
      </button>
      <p className="text-center text-xs text-pebble">{delivery}</p>
    </div>
  )

  return (
    <div className={cn('pb-10', wide ? 'px-10 pt-8' : 'px-5 pt-5')}>
      <div className={cn(wide ? 'grid grid-cols-[1.25fr_1fr] gap-10' : 'space-y-6')}>
        <div className="space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-xl bg-paper">
            {image ? (
              <FadeImage src={image.url} alt="" fill unoptimized sizes="600px" className="object-cover" />
            ) : (
              <span className="flex h-full items-center justify-center text-pebble">
                <ImageIcon className="h-10 w-10" strokeWidth={1.25} aria-hidden="true" />
              </span>
            )}
            <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-snow/90 text-ink" aria-hidden="true">
              <Heart className="h-4 w-4" />
            </span>
            {product.images.length > 1 && (
              <span className="absolute bottom-3 right-3 rounded-full bg-ink/70 px-2.5 py-1 text-xs font-medium text-snow">
                {photo + 1} / {product.images.length}
              </span>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {product.images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setPhoto(i)}
                  aria-label={`Foto ${i + 1} zeigen`}
                  className={cn('relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-paper', i === photo && 'ring-2 ring-ink')}
                >
                  <FadeImage src={img.url} alt="" fill unoptimized sizes="64px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0 space-y-5">
          <div className="space-y-2">
            {product.alcohol && <span className="inline-flex rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-snow">{AGE_LABEL}</span>}
            <h2 className={cn('font-medium tracking-[-0.02em] text-ink', wide ? 'text-[30px] leading-tight' : 'text-[24px] leading-tight')}>{product.name || 'Dein Produkt'}</h2>
            <p className="text-sm text-pebble">{categoryName(product.category) || 'Kategorie'} · aus lokaler Herstellung</p>
          </div>
          {buy}
          <div className="space-y-2">
            <p className={cn('whitespace-pre-line text-[15px] leading-relaxed text-ink', long && !more && 'line-clamp-5')}>{description}</p>
            {long && (
              <button type="button" onClick={() => setMore((m) => !m)} className="text-sm font-semibold text-ink underline underline-offset-4">
                {more ? 'Weniger anzeigen' : 'Mehr anzeigen'}
              </button>
            )}
          </div>
          <dl className="divide-y divide-linen border-y border-linen">
            {details.map(([term, value]) => (
              <div key={term} className="grid grid-cols-[120px_1fr] gap-3 py-3 text-sm">
                <dt className="font-medium text-ink">{term}</dt>
                <dd className="text-pebble">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  )
}
