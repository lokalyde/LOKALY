import * as React from 'react'
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { nextStep, previousStep, sectionPosition, type Product, type StepSlug } from '@shared/products/product'
import { LOCKED_MESSAGE } from '@shared/shop-editor/shop'
import { ErrorAlert } from '@/components/lokaly/error-alert'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { online, products } from '@/lib/products'
import { cn } from '@/lib/utils'
import { leaveFlow, useFlow } from './flow-context'
import type { StepProps, StepReport } from './step'
import { StepContent } from './steps'

const OPTIONAL: StepSlug[] = ['material', 'fuellmenge', 'tags']

/** Collects what the step on screen reports (values, ready, what its button does). */
export function useStepHost(form = 0) {
  const submit = React.useRef<() => void>(() => undefined)
  const baseline = React.useRef<{ form: number; key: string } | null>(null)
  const [ready, setReady] = React.useState(true)
  const [hasAnswer, setHasAnswer] = React.useState(true)
  const [dirty, setDirty] = React.useState(false)
  const register = React.useCallback((report: StepReport) => {
    submit.current = report.submit
    // The first values of a (re)opened form are its starting point.
    if (baseline.current?.form !== form) baseline.current = { form, key: report.key }
    setReady(report.ready)
    setHasAnswer(report.hasAnswer)
    setDirty(report.key !== baseline.current.key)
  }, [form])
  return { register, ready, hasAnswer, dirty, submit: () => submit.current() }
}

/**
 * PROJ-10 (App): One screen of "Produkt einstellen": "Fotos · Schritt 1 von 4" and
 * "Speichern und beenden" on top, one question, "Zurück" and "Weiter" at the bottom.
 */
export function FlowScreen({ slug, initialProduct }: { slug: StepSlug; initialProduct: Product | null }) {
  const insets = useSafeAreaInsets()
  const { shop, product: known, setProduct, go, locked, setLocked, uploads } = useFlow()
  const product = known && initialProduct && known.id !== initialProduct.id ? initialProduct : (known ?? initialProduct)
  const host = useStepHost()
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const exiting = React.useRef(false)

  React.useEffect(() => {
    if (initialProduct) setProduct(initialProduct)
  }, [initialProduct, setProduct])

  const previous = previousStep(slug, product?.category ?? null, shop, product?.hasVariants ?? null)
  const isStart = slug === 'start'
  const isDone = slug === 'fertig'
  const isReview = slug === 'ueberpruefen'
  const optional = OPTIONAL.includes(slug)
  const position = sectionPosition(slug, shop, product?.hasVariants ?? null)

  async function complete(values: unknown) {
    if (isStart) return go('fotos', slug)
    if (!product) return
    if (slug === 'fotos') return exiting.current ? leaveFlow() : go('galerie', slug, product.id)
    setBusy(true)
    setError(null)
    const result = await online(() => (isReview ? products.publish(product.id) : products.save(product.id, slug, values, product)))
    setBusy(false)
    if (!result.ok) {
      exiting.current = false
      if (result.code === 'gesperrt') setLocked(true)
      if (result.product) setProduct(result.product)
      return setError(result.message)
    }
    setProduct(result.value)
    if (exiting.current) return leaveFlow()
    const next = isReview ? 'fertig' : nextStep(slug, result.value.category, shop, result.value.hasVariants ?? null)
    if (next) go(next, slug, result.value.id)
  }

  /** "Speichern und beenden": saves this page if it is complete, then back to the list. */
  function saveAndExit() {
    if (product && host.ready && !isReview && !isStart && !uploads.busy) {
      exiting.current = true
      host.submit()
      return
    }
    leaveFlow()
  }

  const props: StepProps = { product, complete, busy, register: host.register, setError }
  const nextDisabled = busy || !host.ready || (slug === 'galerie' && uploads.busy && !product?.images.length)

  return (
    <View className="flex-1 bg-snow" style={{ paddingTop: insets.top }}>
      <View className="h-16 flex-row items-center justify-between gap-4 px-5">
        <View className="min-w-0 flex-1" accessible accessibilityLiveRegion="polite">
          {position && (
            <>
              <Text numberOfLines={1} className="text-sm font-semibold text-ink">
                {position.title}
              </Text>
              <Text numberOfLines={1} className="text-sm text-pebble">
                Schritt {position.index} von {position.count}
              </Text>
            </>
          )}
        </View>
        {!isDone && (
          <Pressable onPress={saveAndExit} disabled={busy} accessibilityRole="button" className="h-9 justify-center rounded-full border border-linen px-4 active:border-ink">
            <Text className="text-sm font-semibold text-ink">{product ? 'Speichern und beenden' : 'Abbrechen'}</Text>
          </Pressable>
        )}
      </View>
      {position && (
        <View className="mx-5 h-1 flex-row gap-1" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {Array.from({ length: position.count }, (_, i) => (
            <View key={i} className={cn('h-1 flex-1 rounded-full', i < position.index ? 'bg-ink' : 'bg-linen')} />
          ))}
        </View>
      )}

      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="flex-grow px-5 pb-10 pt-6">
          {locked ? <ErrorAlert>{LOCKED_MESSAGE}</ErrorAlert> : <StepContent slug={slug} {...props} />}
          {error && (
            <View className="mt-6">
              <ErrorAlert>{error}</ErrorAlert>
            </View>
          )}
        </ScrollView>

        {!isDone && !locked && (
          <View className="min-h-[72px] flex-row items-center justify-between gap-4 border-t border-linen bg-snow px-5 py-3" style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
            {previous && !isStart ? (
              <Pressable onPress={() => go(previous, slug)} disabled={busy} accessibilityRole="button" className="rounded-md px-1 py-2 active:bg-paper">
                <Text className="text-base font-semibold text-ink underline">Zurück</Text>
              </Pressable>
            ) : (
              <View />
            )}
            <Button variant="brand" disabled={nextDisabled} onPress={host.submit} className="h-12 min-w-[132px] rounded-lg px-6">
              {busy ? (
                <ActivityIndicator color="#ffffff" accessibilityLabel={isReview ? 'Wird veröffentlicht' : 'Wird gespeichert'} />
              ) : (
                <Text className="text-base font-semibold">{isStart ? 'Loslegen' : isReview ? 'Veröffentlichen' : optional && !host.hasAnswer ? 'Überspringen' : 'Weiter'}</Text>
              )}
            </Button>
          </View>
        )}
      </KeyboardAvoidingView>
    </View>
  )
}
