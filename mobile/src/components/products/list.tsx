import { Image } from 'expo-image'
import { router } from 'expo-router'
import { CloudOff, Copy, Eye, EyeOff, Image as ImageIcon, Minus, MoreHorizontal, Package, Pencil, Plus, Store, Trash2 } from 'lucide-react-native'
import * as React from 'react'
import { AccessibilityInfo, ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  AGE_LABEL,
  basePriceText,
  needsShippingData,
  productTotals,
  READY_HINT,
  resumeStep,
  shownStatus,
  STATUS_LABEL,
  productStock,
  soldOutVariants,
  STOCK_MAX,
  usesVariants,
  type Product,
  type ProductShop,
  type ShownStatus,
} from '@shared/products/product'
import type { ProductResult } from '@shared/products/state'
import { LOCKED_MESSAGE } from '@shared/shop-editor/shop'
import { fromPriceText, orderedVariants, variantLabel, variantsWord } from '@shared/products/variants'
import { ErrorAlert } from '@/components/lokaly/error-alert'
import { Placeholder } from '@/components/lokaly/placeholder'
import { ActionSheet } from '@/components/shop-editor/image-sections'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'
import { online, products, useProductCache, useProductList, useProductShop } from '@/lib/products'
import { cn } from '@/lib/utils'
import { DeleteDialog } from './editor'
import { editorHref, flowHref } from './flow-context'
import { RoundButton } from './steps'

/**
 * PROJ-10 (App): Tab "Produkte" – all own products, newest first, with title photo, name,
 * price, stock (changeable right here), status and the menu Bearbeiten · Ausblenden ·
 * Duplizieren · Löschen. A locked shop sees the list only to look at.
 */

const STATUS_STYLE: Record<ShownStatus, { box: string; text: string }> = {
  entwurf: { box: 'bg-paper', text: 'text-pebble' },
  online: { box: 'bg-ink', text: 'text-snow' },
  bereit: { box: 'bg-paper', text: 'text-ink' },
  ausverkauft: { box: 'bg-destructive/10', text: 'text-destructive' },
  ausgeblendet: { box: 'bg-paper', text: 'text-pebble' },
}

/** Drafts continue in "Produkt einstellen" where something is missing; others open the editor. */
export function openProduct(product: Product, shop: ProductShop | null) {
  if (product.status !== 'entwurf') return router.push(editorHref(product.id))
  router.push(flowHref(shop ? resumeStep(product, shop, product.hasVariants ?? null) : 'name', product.id))
}

export function ProductListScreen() {
  const insets = useSafeAreaInsets()
  const list = useProductList()
  const { shop, locked, pending: shopPending } = useProductShop()
  const cache = useProductCache()
  const [problem, setProblem] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState<string | null>(null)
  const [menu, setMenu] = React.useState<Product | null>(null)
  const [deleting, setDeleting] = React.useState<Product | null>(null)
  const [refreshing, setRefreshing] = React.useState(false)

  const items = list.data?.kind === 'ok' ? list.data.products : []
  const totals = productTotals(items)
  const published = shop?.published ?? false

  async function run(product: Product, action: () => Promise<ProductResult<Product | null>>, done: string) {
    setBusy(product.id)
    setProblem(null)
    const result = await online(action)
    setBusy(null)
    if (!result.ok) {
      if (result.code === 'gesperrt') cache.lock()
      return setProblem(result.message)
    }
    AccessibilityInfo.announceForAccessibility(done)
    return result.value
  }

  const setStock = (p: Product, stock: number) =>
    run(p, () => products.setStock(p.id, stock), `Bestand auf ${stock} gesetzt.`).then((v) => v && cache.put(v))
  // PROJ-11: the stock of one variant, saved right away
  const setVariantStock = (p: Product, variantId: string, stock: number) =>
    run(p, () => products.setVariantStock(p.id, variantId, stock), `Bestand auf ${stock} gesetzt.`).then((v) => v && cache.put(v))
  const setHidden = (p: Product, hidden: boolean) =>
    run(p, () => products.setHidden(p.id, hidden), hidden ? 'Produkt ausgeblendet.' : 'Produkt eingeblendet.').then((v) => v && cache.put(v))
  const duplicate = (p: Product) =>
    run(p, () => products.duplicate(p), 'Kopie angelegt.').then((copy) => {
      if (!copy) return
      cache.put(copy)
      openProduct(copy, shop)
    })
  const remove = (p: Product) => run(p, () => products.remove(p.id), 'Produkt gelöscht.').then((v) => v === null && cache.drop(p.id))

  async function refresh() {
    setRefreshing(true)
    await list.refetch()
    setRefreshing(false)
  }

  const start = () => router.push(flowHref('start'))
  const canAdd = !locked && !!shop

  let body: React.ReactNode
  if (list.isPending || (shopPending && !locked)) {
    body = (
      <View className="items-center py-24">
        <ActivityIndicator color="#222222" accessibilityLabel="Deine Produkte werden geladen" />
      </View>
    )
  } else if (list.isError) {
    body = (
      <View className="items-center px-4 py-16">
        <View className="h-20 w-20 items-center justify-center rounded-full bg-paper">
          <Icon as={CloudOff} size={36} strokeWidth={1.25} className="text-pebble" />
        </View>
        <Text role="heading" className="mt-6 text-center text-[22px] font-medium text-ink">
          Deine Produkte konnten nicht geladen werden
        </Text>
        <Text className="mt-2 text-center text-base text-pebble">Bitte prüfe deine Internetverbindung und versuche es erneut.</Text>
        <Button variant="outline" onPress={() => void list.refetch()} className="mt-6 h-11 rounded-lg border-ink px-5">
          <Text className="text-base font-semibold text-ink">Erneut versuchen</Text>
        </Button>
      </View>
    )
  } else if (list.data?.kind !== 'ok') {
    body = <Placeholder icon={Store} title="Noch kein Laden" text="Sobald dein Antrag freigegeben ist, stellst du hier deine Produkte ein." />
  } else if (items.length === 0) {
    body = (
      <View className="items-center px-4 py-16">
        <View className="h-24 w-24 items-center justify-center rounded-full bg-paper">
          <Icon as={Package} size={40} strokeWidth={1.25} className="text-tealy" />
        </View>
        <Text role="heading" className="mt-6 text-center text-[22px] font-medium text-ink">
          Noch keine Produkte
        </Text>
        <Text className="mt-2 text-center text-base text-pebble">Stell dein erstes Produkt mit Fotos, Preis und Bestand ein. Mit dem Handy geht das in wenigen Minuten.</Text>
        {canAdd && (
          <Button variant="brand" onPress={start} className="mt-6 h-12 rounded-lg px-6">
            <Text className="text-base font-semibold">Produkt einstellen</Text>
          </Button>
        )}
      </View>
    )
  } else {
    body = (
      <View className="mt-4 border-y border-linen">
        {items.map((product, i) => (
          <ProductRow
            key={product.id}
            product={product}
            first={i === 0}
            status={shownStatus(product, published)}
            needsShipping={!!shop && needsShippingData(product, shop)}
            locked={locked}
            busy={busy === product.id}
            onOpen={() => openProduct(product, shop)}
            onStock={(stock) => void setStock(product, stock)}
            onVariantStock={(variantId, stock) => void setVariantStock(product, variantId, stock)}
            onMenu={() => setMenu(product)}
          />
        ))}
      </View>
    )
  }

  return (
    <View className="flex-1 bg-snow" style={{ paddingTop: insets.top }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="flex-grow px-5 pb-10 pt-4"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} tintColor="#222222" />}
      >
        <View className="flex-row items-end justify-between gap-4">
          <View className="flex-1">
            <Text role="heading" className="text-[28px] font-bold leading-tight tracking-tight text-ink">
              Produkte
            </Text>
            {items.length > 0 && (
              <Text className="mt-1 text-sm text-pebble">
                <Text className="text-sm font-medium text-ink">{totals.online}</Text> online · <Text className="text-sm font-medium text-ink">{totals.stock.toLocaleString('de-DE')}</Text> Stück im Bestand
              </Text>
            )}
          </View>
          {canAdd && items.length > 0 && (
            <Button variant="brand" onPress={start} accessibilityLabel="Produkt einstellen" className="h-11 rounded-lg px-4">
              <Icon as={Plus} size={18} className="text-snow" />
              <Text className="text-base font-semibold">Einstellen</Text>
            </Button>
          )}
        </View>
        {locked && (
          <View className="mt-4">
            <ErrorAlert>{LOCKED_MESSAGE}</ErrorAlert>
          </View>
        )}
        {problem && (
          <View className="mt-4">
            <ErrorAlert>{problem}</ErrorAlert>
          </View>
        )}
        {body}
      </ScrollView>

      <ActionSheet
        title={menu ? menu.name || 'Entwurf' : ''}
        visible={menu !== null}
        onClose={() => setMenu(null)}
        actions={
          menu
            ? [
                { icon: Pencil, label: menu.status === 'entwurf' ? 'Weiter einstellen' : 'Bearbeiten', onPress: () => openProduct(menu, shop) },
                ...(menu.status === 'online' ? [{ icon: EyeOff, label: 'Ausblenden', onPress: () => void setHidden(menu, true) }] : []),
                ...(menu.status === 'ausgeblendet' ? [{ icon: Eye, label: 'Einblenden', onPress: () => void setHidden(menu, false) }] : []),
                { icon: Copy, label: 'Duplizieren', onPress: () => void duplicate(menu) },
                { icon: Trash2, label: 'Löschen', danger: true, onPress: () => setDeleting(menu) },
              ]
            : []
        }
      />
      <DeleteDialog
        name={deleting ? deleting.name : null}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          const product = deleting
          setDeleting(null)
          if (product) void remove(product)
        }}
      />
    </View>
  )
}

function ProductRow({
  product,
  first,
  status,
  needsShipping,
  locked,
  busy,
  onOpen,
  onStock,
  onVariantStock,
  onMenu,
}: {
  product: Product
  first: boolean
  status: ShownStatus
  needsShipping: boolean
  locked: boolean
  busy: boolean
  onOpen: () => void
  onStock: (stock: number) => void
  onVariantStock: (variantId: string, stock: number) => void
  onMenu: () => void
}) {
  const [open, setOpen] = React.useState(false)
  const variants = usesVariants(product)
  const soldOut = soldOutVariants(product)
  const cover = product.images[0]
  const base = basePriceText(product.priceCents, product.quantity)
  const draft = product.status === 'entwurf'
  const style = STATUS_STYLE[status]
  return (
    <View className={cn('gap-3 py-4', !first && 'border-t border-linen')}>
      <View className="flex-row items-center gap-3">
        <Pressable
          onPress={onOpen}
          disabled={locked}
          accessibilityRole="button"
          accessibilityLabel={`${product.name || 'Ohne Namen'}, ${STATUS_LABEL[status]}${draft ? ', weiter einstellen' : ', bearbeiten'}`}
          className="min-w-0 flex-1 flex-row items-center gap-3 rounded-xl active:opacity-70"
        >
          <View className="h-16 w-16 items-center justify-center overflow-hidden rounded-xl bg-paper">
            {cover ? (
              <Image source={{ uri: cover.url, cacheKey: cover.id }} style={{ width: '100%', height: '100%' }} contentFit="cover" accessible={false} />
            ) : (
              <Icon as={ImageIcon} size={24} strokeWidth={1.25} className="text-pebble" />
            )}
          </View>
          <View className="min-w-0 flex-1 gap-1">
            <Text numberOfLines={1} className="text-base font-medium text-ink">
              {product.name || 'Ohne Namen'}
            </Text>
            <Text numberOfLines={1} className="text-sm text-pebble">
              {fromPriceText(product) ?? 'Ohne Preis'}
              {variants ? ` · ${variantsWord(product.variants.length)}` : base ? ` · ${base}` : ''}
            </Text>
            <View className="flex-row flex-wrap items-center gap-1.5">
              <View className={cn('rounded-full px-2.5 py-0.5', style.box)}>
                <Text className={cn('text-xs font-semibold', style.text)}>{STATUS_LABEL[status]}</Text>
              </View>
              {product.alcohol && (
                <View className="rounded-full bg-paper px-2.5 py-0.5">
                  <Text className="text-xs font-semibold text-ink">{AGE_LABEL}</Text>
                </View>
              )}
            </View>
          </View>
        </Pressable>
        {!locked && (
          <Pressable
            onPress={onMenu}
            disabled={busy}
            accessibilityRole="button"
            accessibilityLabel={`Aktionen für ${product.name || 'Entwurf'}`}
            hitSlop={6}
            className="h-10 w-10 items-center justify-center rounded-full active:bg-paper"
          >
            {busy ? <ActivityIndicator size="small" color="#222222" accessibilityLabel="Wird gespeichert" /> : <Icon as={MoreHorizontal} size={20} className="text-ink" />}
          </Pressable>
        )}
      </View>
      {(needsShipping || status === 'bereit') && (
        <View className="gap-0.5 pl-[76px]">
          {needsShipping && <Text className="text-xs font-medium text-destructive">Versandangaben fehlen</Text>}
          {status === 'bereit' && <Text className="text-xs text-pebble">{READY_HINT}</Text>}
        </View>
      )}
      {!draft && !variants && (
        <View className="pl-[76px]">
          <StockField value={product.stock ?? 0} disabled={locked || busy} onSave={onStock} name={product.name} />
        </View>
      )}
      {!draft && variants && (
        <View className="gap-2 pl-[76px]">
          <Pressable
            onPress={() => setOpen(!open)}
            accessibilityRole="button"
            accessibilityState={{ expanded: open }}
            accessibilityLabel={`Bestand je Variante von ${product.name || 'Entwurf'}: ${productStock(product) ?? 0} insgesamt`}
            className="min-h-10 flex-row items-center gap-2 self-start rounded-md py-1 active:bg-paper"
          >
            <Text className="text-sm text-pebble">Bestand</Text>
            <Text className="text-sm font-semibold text-ink underline">{(productStock(product) ?? 0).toLocaleString('de-DE')} insgesamt</Text>
            {soldOut > 0 && <Text className="text-xs font-medium text-destructive">{soldOut === 1 ? '1 Variante ausverkauft' : `${soldOut} Varianten ausverkauft`}</Text>}
          </Pressable>
          {open &&
            orderedVariants(product)
              .filter((v) => v.active)
              .map((v) => (
                <View key={v.id} className="gap-1">
                  <Text numberOfLines={1} className="text-sm font-medium text-ink">
                    {variantLabel(product.options, v.valueIds)}
                  </Text>
                  <StockField value={v.stock ?? 0} disabled={locked || busy} onSave={(stock) => onVariantStock(v.id, stock)} name={`${product.name} ${variantLabel(product.options, v.valueIds)}`} />
                </View>
              ))}
        </View>
      )}
    </View>
  )
}

/** Stock right in the list: − / number / +, saved when leaving the field or pressing a button. */
function StockField({ value, disabled, onSave, name }: { value: number; disabled: boolean; onSave: (stock: number) => void; name: string }) {
  const [text, setText] = React.useState(String(value))
  const [shown, setShown] = React.useState(value)
  if (shown !== value) {
    setShown(value)
    setText(String(value))
  }
  const commit = (next: number) => {
    const clamped = Math.min(STOCK_MAX, Math.max(0, next))
    setText(String(clamped))
    if (clamped !== value) onSave(clamped)
  }
  return (
    <View className="flex-row items-center gap-2" accessibilityLabel={`Bestand von ${name || 'Entwurf'}`}>
      <Text className="mr-1 text-sm text-pebble">Bestand</Text>
      <RoundButton icon={Minus} label="Einen weniger" disabled={disabled || value <= 0} onPress={() => commit(value - 1)} />
      <Input
        value={text}
        editable={!disabled}
        keyboardType="number-pad"
        returnKeyType="done"
        accessibilityLabel="Bestand"
        onChangeText={(t) => setText(t.replace(/\D/g, '').slice(0, 4))}
        onEndEditing={() => (text === '' ? setText(String(value)) : commit(Number(text)))}
        className="h-9 w-16 rounded-md border-mist px-1 text-center text-base text-ink"
      />
      <RoundButton icon={Plus} label="Einen mehr" disabled={disabled || value >= STOCK_MAX} onPress={() => commit(value + 1)} />
    </View>
  )
}
