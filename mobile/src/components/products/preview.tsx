import { Image } from 'expo-image'
import { X } from 'lucide-react-native'
import * as React from 'react'
import { Modal, Pressable, ScrollView, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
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
  usesVariants,
  type Product,
  type ProductShop,
} from '@shared/products/product'
import { orderedVariants, variantBasePriceText, variantQuantity } from '@shared/products/variants'
import { formatEuro } from '@shared/shop-editor/shipping'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'

/**
 * PROJ-10 (App): "Vorschau ansehen" – the product page as customers will see it on the phone
 * (photos to swipe, price with base price, availability, description, details).
 */
export function PreviewModal({ open, onClose, product, shop }: { open: boolean; onClose: () => void; product: Product; shop: ProductShop }) {
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const [photo, setPhoto] = React.useState(0)
  const [more, setMore] = React.useState(false)
  const photos = React.useRef<React.ComponentRef<typeof ScrollView>>(null)
  // PROJ-11: the values chosen (one per attribute); price, availability and photo follow the variant
  const variants = usesVariants(product) ? orderedVariants(product).filter((v) => v.active) : []
  const [chosen, setChosen] = React.useState<string[]>(() => variants[0]?.valueIds ?? [])
  const variant = variants.length ? variants.find((v) => v.valueIds.every((id, i) => id === chosen[i])) : undefined
  const priceCents = variants.length ? (variant?.priceCents ?? null) : product.priceCents
  const price = priceCents !== null ? formatEuro(priceCents) : '–'
  const base = variant ? variantBasePriceText(product, variant) : basePriceText(product.priceCents, product.quantity)
  const availability = variants.length && !variant ? { tone: 'aus' as const, text: 'Diese Variante gibt es nicht' } : availabilityText(variant ? variant.stock : product.stock)

  function choose(optionIndex: number, valueId: string) {
    const next = [...chosen]
    next[optionIndex] = valueId
    setChosen(next)
    const imageId = product.options[optionIndex].values.find((v) => v.id === valueId)?.imageId
    const at = imageId ? product.images.findIndex((img) => img.id === imageId) : -1
    if (at >= 0) {
      photos.current?.scrollTo({ x: at * width, animated: true })
      setPhoto(at)
    }
  }
  const description = product.description.trim() || 'Noch keine Beschreibung hinterlegt.'
  const long = description.length > 280
  const parcel = variant?.weightG && variant.sizeCm ? { weightG: variant.weightG, sizeCm: variant.sizeCm } : {}
  const shipping = shop.shipEnabled ? productShipping({ ...product, ...parcel }, shop) : null
  const delivery =
    shipping?.kind === 'stufe'
      ? `Versand ${formatEuro(shipping.tier.priceCents)}${shop.pickupEnabled ? ' oder Abholung im Laden' : ''}`
      : shop.pickupEnabled
        ? 'Abholung im Laden'
        : 'Versand'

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

  return (
    <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View className="flex-1 bg-snow">
        <View className="h-14 flex-row items-center justify-between border-b border-linen px-4">
          <Text role="heading" className="text-base font-semibold text-ink">
            Vorschau
          </Text>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Vorschau schließen" hitSlop={8} className="h-10 w-10 items-center justify-center rounded-full bg-cloud active:bg-linen">
            <Icon as={X} size={20} className="text-ink" />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
          <View>
            <ScrollView
              ref={photos}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(e) => setPhoto(Math.round(e.nativeEvent.contentOffset.x / width))}
              accessibilityLabel="Fotos des Produkts"
            >
              {product.images.map((img, i) => (
                <Image
                  key={img.id}
                  source={{ uri: img.url, cacheKey: img.id }}
                  style={{ width, height: width }}
                  contentFit="cover"
                  accessibilityLabel={`Foto ${i + 1} von ${product.images.length}`}
                />
              ))}
            </ScrollView>
            {product.images.length > 1 && (
              <View className="absolute bottom-3 right-3 rounded-full bg-ink/80 px-2.5 py-1">
                <Text className="text-xs font-semibold text-snow">
                  {photo + 1} / {product.images.length}
                </Text>
              </View>
            )}
          </View>

          <View className="gap-5 px-5 pt-5">
            <View className="gap-2">
              {product.alcohol && (
                <View className="self-start rounded-full bg-ink px-2.5 py-1">
                  <Text className="text-xs font-semibold text-snow">{AGE_LABEL}</Text>
                </View>
              )}
              <Text role="heading" className="text-[24px] font-medium leading-tight tracking-tight text-ink">
                {product.name || 'Dein Produkt'}
              </Text>
              <Text className="text-sm text-pebble">{categoryName(product.category) || 'Kategorie'} · aus lokaler Herstellung</Text>
            </View>

            {variants.length > 0 &&
              product.options.map((o, oi) => (
                <View key={o.id} className="gap-2">
                  <Text className="text-[15px] font-semibold text-ink">
                    {o.name}: <Text className="text-[15px] font-normal text-pebble">{o.values.find((v) => v.id === chosen[oi])?.name ?? ''}</Text>
                  </Text>
                  <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup" accessibilityLabel={o.name}>
                    {o.values
                      .filter((v) => variants.some((x) => x.valueIds[oi] === v.id))
                      .map((v) => {
                        const on = chosen[oi] === v.id
                        return (
                          <Pressable
                            key={v.id}
                            onPress={() => choose(oi, v.id)}
                            accessibilityRole="radio"
                            accessibilityState={{ checked: on }}
                            aria-checked={on}
                            className={cn('min-h-10 justify-center rounded-lg border px-3.5', on ? 'border-2 border-ink' : 'border-linen')}
                          >
                            <Text className={cn('text-sm text-ink', on && 'font-semibold')}>{v.name}</Text>
                          </Pressable>
                        )
                      })}
                  </View>
                </View>
              ))}

            <View className="gap-3 rounded-xl border border-linen p-5">
              <Text className="text-[22px] font-semibold text-ink">
                {price} <Text className="text-sm font-normal text-pebble">inkl. USt.</Text>
              </Text>
              {base && <Text className="-mt-2 text-sm text-pebble">{base}</Text>}
              <Text className={cn('text-sm font-medium', availability.tone === 'aus' ? 'text-destructive' : availability.tone === 'knapp' ? 'text-ink' : 'text-pebble')}>{availability.text}</Text>
              <View className={cn('h-12 items-center justify-center rounded-lg bg-tealy', availability.tone === 'aus' && 'opacity-40')} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <Text className="text-base font-semibold text-snow">In den Warenkorb</Text>
              </View>
              <Text className="text-center text-xs text-pebble">{delivery}</Text>
            </View>

            <View className="gap-2">
              <Text numberOfLines={long && !more ? 5 : undefined} className="text-[15px] leading-relaxed text-ink">
                {description}
              </Text>
              {long && (
                <Pressable onPress={() => setMore((m) => !m)} accessibilityRole="button" className="self-start py-1">
                  <Text className="text-sm font-semibold text-ink underline">{more ? 'Weniger anzeigen' : 'Mehr anzeigen'}</Text>
                </Pressable>
              )}
            </View>

            <View className="border-y border-linen">
              {details.map(([term, value], i) => (
                <View key={term} className={cn('flex-row gap-3 py-3', i > 0 && 'border-t border-linen')}>
                  <Text className="w-[110px] text-sm font-medium text-ink">{term}</Text>
                  <Text className="flex-1 text-sm text-pebble">{value}</Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  )
}
