import { Image } from 'expo-image'
import { router, usePreventRemove } from 'expo-router'
import { ChevronLeft, ChevronRight, Eye, EyeOff, Trash2 } from 'lucide-react-native'
import * as React from 'react'
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { areaStep, areaTitle, editorAreas, type EditorArea } from '@shared/products/areas'
import {
  AGE_LABEL,
  alcoholText,
  allergenName,
  basePriceText,
  categoryName,
  missingForPublish,
  NO_ALLERGENS_LABEL,
  productShipping,
  quantityText,
  READY_HINT,
  resumeStep,
  shownStatus,
  STATUS_LABEL,
  tierText,
  type Product,
  type ProductShop,
  type StepSlug,
  usesVariants,
} from '@shared/products/product'
import { fromPriceText, rangeText, variantsWord, variantSummary } from '@shared/products/variants'
import { LOCKED_MESSAGE } from '@shared/shop-editor/shop'
import { formatEuro } from '@shared/shop-editor/shipping'
import { ErrorAlert } from '@/components/lokaly/error-alert'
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
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'
import { online, products, useProductCache } from '@/lib/products'
import { useStepHost } from './flow'
import { editorHref, flowHref, useFlow } from './flow-context'
import { forgetNewVariants, rememberNewVariants } from './new-variants'
import { PreviewModal } from './preview'
import type { StepProps } from './step'
import { StepContent } from './steps'

/**
 * PROJ-10 (App): Editor of a published (or hidden) product, like "Shop bearbeiten": a list of
 * areas with a short summary; each area opens on its own screen with "Speichern". The screens
 * reuse the questions of "Produkt einstellen".
 */

const areaOfStep = (step: StepSlug): EditorArea =>
  step === 'galerie' ? 'fotos' : step === 'merkmale' || step === 'ausfuehrungen' ? 'varianten' : step === 'varianten' ? 'variantentabelle' : (step as EditorArea)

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
    case 'tags':
      return p.tags.length ? p.tags.map((t) => `#${t}`).join(' ') : 'Keine Tags'
    case 'preis': {
      const price = p.priceCents !== null ? formatEuro(p.priceCents) : 'Ohne Preis'
      return usesVariants(p) ? `${price} plus Aufpreise` : `${price} · ${p.stock ?? 0} Stück`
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
    case 'varianten':
    case 'ausfuehrungen':
      return usesVariants(p) ? `${p.options.map((o) => o.name).join(', ') || 'Noch keine Attribute'} · ${variantsWord(p.variants.length)}` : 'Keine Varianten'
    case 'variantentabelle': {
      const sum = variantSummary(p.variants)
      return [rangeText(p) ?? 'Ohne Preis', `${sum.stock} Stück`, `${sum.active} aktiv`, ...(sum.soldOut ? [`${sum.soldOut} ausverkauft`] : [])].join(' · ')
    }
  }
}

const backTo = (fallback: Parameters<typeof router.replace>[0]) => (router.canGoBack() ? router.back() : router.replace(fallback))

/** Back, title photo, name and status. */
function EditorHeader({ product, shop, onBack, backLabel }: { product: Product; shop: ProductShop; onBack: () => void; backLabel: string }) {
  const status = shownStatus(product, shop.published)
  const cover = product.images[0]
  return (
    <View className="h-16 flex-row items-center gap-3 px-3">
      <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel={backLabel} hitSlop={8} className="h-11 w-11 items-center justify-center rounded-full bg-cloud active:bg-linen">
        <Icon as={ChevronLeft} size={22} className="text-ink" />
      </Pressable>
      <View className="h-11 w-11 overflow-hidden rounded-lg bg-paper">
        {cover && <Image source={{ uri: cover.url, cacheKey: cover.id }} style={{ width: '100%', height: '100%' }} contentFit="cover" accessible={false} />}
      </View>
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="text-base font-medium text-ink">
          {product.name || 'Ohne Namen'}
        </Text>
        <Text numberOfLines={1} className="text-sm text-pebble">
          {STATUS_LABEL[status]}
          {status === 'bereit' ? ` · ${READY_HINT}` : ''}
        </Text>
      </View>
    </View>
  )
}

export function ProductOverview({ product }: { product: Product }) {
  const insets = useSafeAreaInsets()
  const { shop, locked } = useFlow()
  const [preview, setPreview] = React.useState(false)
  const missing = missingForPublish(product, shop)
  const missingAreas = new Set(missing.map((m) => areaOfStep(m.step)))
  const base = basePriceText(product.priceCents, product.quantity)

  return (
    <View className="flex-1 bg-snow" style={{ paddingTop: insets.top }}>
      <EditorHeader product={product} shop={shop} onBack={() => backTo('/produkte')} backLabel="Zurück zu Produkte" />
      <ScrollView contentContainerClassName="px-5 pb-12 pt-4">
        <Text role="heading" className="text-[28px] font-medium leading-tight tracking-tight text-ink">
          Produkt bearbeiten
        </Text>
        {fromPriceText(product) !== null && (
          <Text className="mt-2 text-base text-pebble">
            {fromPriceText(product)} inkl. USt.{base && !usesVariants(product) ? ` · ${base}` : ''}
            {usesVariants(product) ? ` · ${variantsWord(product.variants.length)}` : ''}
          </Text>
        )}
        <Button variant="outline" onPress={() => setPreview(true)} className="mt-4 h-10 self-start rounded-full border-linen px-4">
          <Icon as={Eye} size={16} className="text-ink" />
          <Text className="text-sm font-semibold text-ink">Vorschau ansehen</Text>
        </Button>

        {locked && (
          <View className="mt-6">
            <ErrorAlert>{LOCKED_MESSAGE}</ErrorAlert>
          </View>
        )}
        {missing.length > 0 && (
          <View className="mt-6 flex-row items-center gap-3 rounded-xl bg-paper px-4 py-3.5">
            <View className="h-2.5 w-2.5 rounded-full bg-destructive" />
            <Text className="flex-1 text-base font-medium text-ink">Es fehlt noch: {missing.map((m) => m.text).join(', ')}</Text>
          </View>
        )}

        <View className="mt-6 gap-3">
          {editorAreas(product, shop, true).map((area) => (
            <Pressable
              key={area}
              disabled={locked}
              onPress={() => router.push(editorHref(product.id, area))}
              accessibilityRole="button"
              accessibilityLabel={`${areaTitle(area, product)}: ${summary(area, product, shop)}${missingAreas.has(area) ? ', Angabe fehlt' : ''}`}
              className="flex-row items-center gap-4 rounded-xl border border-linen px-5 py-4 active:scale-[0.99] active:border-ink"
            >
              <View className="min-w-0 flex-1">
                <View className="flex-row items-center gap-2">
                  <Text className="text-base font-medium text-ink">{areaTitle(area, product)}</Text>
                  {missingAreas.has(area) && <View className="h-2 w-2 rounded-full bg-destructive" />}
                </View>
                <Text numberOfLines={1} className="mt-0.5 text-sm text-pebble">
                  {summary(area, product, shop)}
                </Text>
              </View>
              {!locked && <Icon as={ChevronRight} size={20} className="text-pebble" />}
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <PreviewModal open={preview} onClose={() => setPreview(false)} product={product} shop={shop} />
    </View>
  )
}

/**
 * One area. Questions are saved with "Speichern"; photos and visibility right away.
 * Leaving with unsaved changes asks first.
 */
export function ProductArea({ product, area }: { product: Product; area: EditorArea }) {
  const insets = useSafeAreaInsets()
  const { shop, setProduct, setLocked, uploads } = useFlow()
  // The form shows `base`; a newer state replaces it while nothing was typed yet, and after
  // "inzwischen geändert". Saving compares with `base`, so an old form never overwrites.
  const [form, setForm] = React.useState({ key: 0, base: product })
  const host = useStepHost(form.key)
  const [busy, setBusy] = React.useState(false)
  if (product.updatedAt > form.base.updatedAt && !host.dirty && !busy) setForm({ key: form.key + 1, base: product })
  const [error, setError] = React.useState<string | null>(null)
  const [leave, setLeave] = React.useState<(() => void) | null>(null)
  const step = areaStep(area, form.base)
  const instant = area === 'fotos' || area === 'sichtbarkeit'
  const dirty = !instant && host.dirty && !busy
  const disable = usePreventRemove(dirty, ({ repeat }) => setLeave(() => repeat))
  const overview = editorHref(product.id)

  async function complete(values: unknown) {
    if (!step || instant) return backTo(overview)
    setBusy(true)
    setError(null)
    const result = await online(() => products.save(product.id, step, values, form.base))
    if (!result.ok) {
      setBusy(false)
      if (result.code === 'gesperrt') setLocked(true)
      if (result.product) {
        setProduct(result.product)
        // Show the newer state in the form; the seller checks it and saves again.
        if (result.code === 'conflict') setForm((f) => ({ key: f.key + 1, base: result.product! }))
      }
      return setError(result.message)
    }
    disable()
    // PROJ-11: new variants of a published product are marked „neu“ in the table until it is saved
    if (step === 'merkmale' && form.base.status !== 'entwurf') rememberNewVariants(product.id, form.base.variants, result.value.variants)
    if (step === 'varianten') forgetNewVariants(product.id)
    setProduct(result.value)
    // A new category or "Enthält Alkohol" can ask for more: the product waits as a draft
    // until it is complete, and "Produkt einstellen" opens at the missing page.
    if (result.value.status === 'entwurf') {
      const next = flowHref(resumeStep(result.value, shop, result.value.hasVariants ?? null), result.value.id)
      router.dismissTo('/produkte')
      // On the web, dismissTo goes back in the browser history asynchronously: push afterwards
      setTimeout(() => router.push(next), 0)
      return
    }
    backTo(overview)
  }

  // Photos and visibility always show the newest state; questions the form's state.
  const props: StepProps = { product: instant ? product : form.base, complete, busy, register: host.register, setError }

  return (
    <View className="flex-1 bg-snow" style={{ paddingTop: insets.top }}>
      <EditorHeader product={product} shop={shop} onBack={() => backTo(overview)} backLabel="Zurück zur Übersicht des Produkts" />
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="flex-grow px-5 pb-10 pt-4">
          {area === 'sichtbarkeit' ? <VisibilityArea product={product} /> : step && <StepContent key={instant ? 'fotos' : form.key} slug={step} {...props} />}
          {area === 'varianten' && usesVariants(product) && !host.dirty && (
            <View className="mt-10 gap-2 border-t border-linen pt-6">
              <Text className="text-[15px] text-pebble">Gibt es dein Produkt doch nur in einer Ausführung?</Text>
              <Pressable onPress={() => router.push(editorHref(product.id, 'ausfuehrungen'))} accessibilityRole="link" className="self-start rounded-md py-2 active:bg-paper">
                <Text className="text-[15px] font-semibold text-ink underline">Auf eine Ausführung umstellen</Text>
              </Pressable>
            </View>
          )}
          {error && (
            <View className="mt-6">
              <ErrorAlert>{error}</ErrorAlert>
            </View>
          )}
        </ScrollView>
        <View className="min-h-[72px] flex-row items-center justify-between gap-4 border-t border-linen bg-snow px-5 py-3" style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
          {instant ? (
            <>
              <Text className="flex-1 text-sm text-pebble">Änderungen werden sofort gespeichert.</Text>
              <Button onPress={() => backTo(overview)} disabled={uploads.busy} className="h-12 min-w-[110px] rounded-lg bg-ink px-6 active:bg-ink/90">
                <Text className="text-base font-semibold text-snow">Fertig</Text>
              </Button>
            </>
          ) : (
            <>
              <Pressable onPress={() => backTo(overview)} accessibilityRole="button" className="rounded-md px-1 py-2 active:bg-paper">
                <Text className="text-base font-semibold text-ink underline">{host.dirty ? 'Abbrechen' : 'Zur Übersicht'}</Text>
              </Pressable>
              <Button variant="brand" disabled={busy || !host.ready || !host.dirty} onPress={host.submit} className="h-12 min-w-[112px] rounded-lg px-5">
                {busy ? <ActivityIndicator color="#ffffff" accessibilityLabel="Wird gespeichert" /> : <Text className="text-base font-semibold">Speichern</Text>}
              </Button>
            </>
          )}
        </View>
      </KeyboardAvoidingView>

      <AlertDialog open={leave !== null} onOpenChange={(open) => !open && setLeave(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Änderungen verwerfen?</AlertDialogTitle>
            <AlertDialogDescription>Du hast Änderungen, die noch nicht gespeichert sind.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>Weiter bearbeiten</Text>
            </AlertDialogCancel>
            <AlertDialogAction
              onPress={() => {
                const go = leave
                setLeave(null)
                disable()
                go?.()
              }}
            >
              <Text>Verwerfen</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  )
}

/** Visibility: hide / show again, and delete. Saved right away. */
function VisibilityArea({ product }: { product: Product }) {
  const { shop, setProduct, setLocked } = useFlow()
  const cache = useProductCache()
  const [busy, setBusy] = React.useState(false)
  const [problem, setProblem] = React.useState<string | null>(null)
  const [deleting, setDeleting] = React.useState(false)
  const hidden = product.status === 'ausgeblendet'
  const status = shownStatus(product, shop.published)

  async function toggle() {
    setBusy(true)
    setProblem(null)
    const result = await online(() => products.setHidden(product.id, !hidden))
    setBusy(false)
    if (result.ok) setProduct(result.value)
    else {
      if (result.code === 'gesperrt') setLocked(true)
      setProblem(result.message)
    }
  }

  async function remove() {
    setBusy(true)
    setProblem(null)
    const result = await online(() => products.remove(product.id))
    setBusy(false)
    if (result.ok) {
      router.dismissTo('/produkte')
      cache.drop(product.id)
    } else setProblem(result.message)
  }

  return (
    <View className="gap-6">
      <View>
        <Text role="heading" className="text-[26px] font-medium leading-tight tracking-tight text-ink">
          Sichtbarkeit
        </Text>
        <Text className="mt-3 text-base text-pebble">
          Gerade: <Text className="font-medium text-ink">{STATUS_LABEL[status]}</Text>
          {status === 'bereit' ? ` · ${READY_HINT}` : ''}
        </Text>
      </View>
      <View className="rounded-xl border border-linen p-5">
        <Text className="text-base font-medium text-ink">{hidden ? 'Produkt wieder einblenden' : 'Produkt ausblenden'}</Text>
        <Text className="mt-1 text-sm text-pebble">
          {hidden ? 'Kund:innen sehen dein Produkt wieder in deinem Laden.' : 'Kund:innen sehen dein Produkt nicht mehr. Alle Angaben bleiben erhalten.'}
        </Text>
        <Button variant="outline" onPress={() => void toggle()} disabled={busy} className="mt-4 h-11 self-start rounded-lg border-ink px-5">
          {busy ? (
            <ActivityIndicator color="#222222" accessibilityLabel="Wird gespeichert" />
          ) : (
            <>
              <Icon as={hidden ? Eye : EyeOff} size={16} className="text-ink" />
              <Text className="text-base font-semibold text-ink">{hidden ? 'Einblenden' : 'Ausblenden'}</Text>
            </>
          )}
        </Button>
      </View>
      <View className="rounded-xl border border-linen p-5">
        <Text className="text-base font-medium text-ink">Produkt löschen</Text>
        <Text className="mt-1 text-sm text-pebble">Das Produkt verschwindet aus deiner Liste und aus deinem Laden.</Text>
        <Button variant="outline" onPress={() => setDeleting(true)} disabled={busy} className="mt-4 h-11 self-start rounded-lg border-destructive px-5">
          <Icon as={Trash2} size={16} className="text-destructive" />
          <Text className="text-base font-semibold text-destructive">Löschen</Text>
        </Button>
      </View>
      {problem && <ErrorAlert>{problem}</ErrorAlert>}
      <DeleteDialog name={deleting ? product.name : null} onCancel={() => setDeleting(false)} onConfirm={() => void remove()} />
    </View>
  )
}

/** "Produkt löschen?" (list and editor). `name` null = closed. */
export function DeleteDialog({ name, onCancel, onConfirm }: { name: string | null; onCancel: () => void; onConfirm: () => void }) {
  return (
    <AlertDialog open={name !== null} onOpenChange={(open) => !open && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Produkt löschen?</AlertDialogTitle>
          <AlertDialogDescription>„{name || 'Entwurf'}“ verschwindet aus deiner Liste und aus deinem Laden. Das lässt sich nicht rückgängig machen.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>
            <Text>Abbrechen</Text>
          </AlertDialogCancel>
          <AlertDialogAction className="bg-destructive" onPress={onConfirm}>
            <Text className="text-snow">Löschen</Text>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
