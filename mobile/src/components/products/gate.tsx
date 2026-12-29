import { router } from 'expo-router'
import { Lock, Store } from 'lucide-react-native'
import * as React from 'react'
import { ActivityIndicator, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { Product } from '@shared/products/product'
import { LOCKED_MESSAGE } from '@shared/shop-editor/shop'
import { ErrorAlert } from '@/components/lokaly/error-alert'
import { Placeholder } from '@/components/lokaly/placeholder'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { useProductQuery, useProductShop } from '@/lib/products'
import { FlowProvider, useFlow } from './flow-context'

/**
 * PROJ-10 (App): Loading, errors and locked access around the flow and the editor; their
 * screens only run below a loaded shop.
 */

function Frame({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets()
  return (
    <View className="flex-1 bg-snow px-5" style={{ paddingTop: insets.top + 16 }}>
      {children}
    </View>
  )
}

export function Loading({ label }: { label: string }) {
  return (
    <View className="flex-1 items-center justify-center bg-snow">
      <ActivityIndicator color="#222222" accessibilityLabel={label} />
    </View>
  )
}

function Failed({ text, onRetry }: { text: string; onRetry: () => void }) {
  return (
    <Frame>
      <View className="gap-4">
        <ErrorAlert>{text}</ErrorAlert>
        <View className="flex-row gap-3">
          <Button variant="outline" className="rounded-lg border-ink" onPress={onRetry}>
            <Text>Erneut versuchen</Text>
          </Button>
          <Button variant="ghost" className="rounded-lg" onPress={() => router.dismissTo('/produkte')}>
            <Text>Zu meinen Produkten</Text>
          </Button>
        </View>
      </View>
    </Frame>
  )
}

export function ProductsGate({ editing = false, children }: { editing?: boolean; children: React.ReactNode }) {
  const { shop, locked, pending, failed, retry } = useProductShop()
  if (pending) return <Loading label="Wird geladen" />
  if (failed) return <Failed text="Dein Laden konnte nicht geladen werden. Bitte prüfe deine Verbindung." onRetry={retry} />
  if (locked) {
    return (
      <Frame>
        <Placeholder icon={Lock} title="Produkte" text={LOCKED_MESSAGE}>
          <Button variant="secondary" className="mt-4 rounded-lg bg-cloud" onPress={() => router.dismissTo('/produkte')}>
            <Text className="text-ink">Zu meinen Produkten</Text>
          </Button>
        </Placeholder>
      </Frame>
    )
  }
  if (!shop) {
    return (
      <Frame>
        <Placeholder icon={Store} title="Noch kein Laden" text="Sobald dein Antrag freigegeben ist, stellst du hier deine Produkte ein." />
      </Frame>
    )
  }
  return (
    <FlowProvider shop={shop} editing={editing}>
      {children}
    </FlowProvider>
  )
}

/**
 * The product a screen shows: the newest state of the flow, else loaded by id.
 * `render` gets it once there; loading and "weg" are handled here.
 */
export function WithProduct({ id, render }: { id: string | undefined; render: (product: Product | null) => React.ReactNode }) {
  const { product: known, setProduct } = useFlow()
  const needsLoad = Boolean(id) && known?.id !== id
  // Always read (cache first): a newer state, e.g. the stock changed in the list a moment ago,
  // replaces an older one, so saving never starts from an old state.
  const query = useProductQuery(id)
  const loaded = query.data?.kind === 'ok' ? query.data.product : null
  React.useEffect(() => {
    if (loaded) setProduct(loaded)
  }, [loaded, setProduct])
  if (!id) return <>{render(null)}</>
  if (!needsLoad && known) return <>{render(known)}</>
  if (query.isPending) return <Loading label="Dein Produkt wird geladen" />
  if (query.isError) return <Failed text="Dein Produkt konnte nicht geladen werden. Bitte prüfe deine Verbindung." onRetry={() => void query.refetch()} />
  const data = query.data
  if (data.kind !== 'ok') {
    return (
      <Frame>
        <Placeholder icon={Store} title="Dieses Produkt gibt es nicht" text="Vielleicht wurde es gelöscht.">
          <Button variant="secondary" className="mt-4 rounded-lg bg-cloud" onPress={() => router.dismissTo('/produkte')}>
            <Text className="text-ink">Zu meinen Produkten</Text>
          </Button>
        </Placeholder>
      </Frame>
    )
  }
  return <>{render(data.product)}</>
}
