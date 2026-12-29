import { Image } from 'expo-image'
import { router } from 'expo-router'
import { ChevronRight, CircleAlert, Lock, Store } from 'lucide-react-native'
import * as React from 'react'
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  cover,
  LOCKED_MESSAGE,
  logo,
  missingForPublish,
  portrait,
  SECTION_GROUPS,
  SECTIONS,
  sectionSummary,
  SHOP_PATH,
  type EditorResult,
  type MissingTarget,
  type SectionId,
  type Shop,
} from '@shared/shop-editor/shop'
import { canSell } from '@shared/shop-editor/payouts'
import { ErrorAlert } from '@/components/lokaly/error-alert'
import { PageTitle } from '@/components/lokaly/page-title'
import { Placeholder } from '@/components/lokaly/placeholder'
import {
  AlertDialog,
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
import { editor, useEditor, useShopQuery } from '@/lib/shop-editor'
import { cn } from '@/lib/utils'
import { DoneBar, SectionFrame } from './frame'

/**
 * PROJ-7 (App): "Meine Ladenseite" in the tab "Laden": all sections with a short summary
 * (like the Airbnb listing editor), status and publishing.
 */

export const openSection = (id: SectionId) => router.push({ pathname: '/laden/[bereich]', params: { bereich: id } })

/** A missing point: a section of the editor, or the products (PROJ-10). */
const openMissing = (id: MissingTarget) => (id === 'produkte' ? router.push('/produkte') : openSection(id))

/** Loading, errors, locked access; the editor itself only below a loaded shop. */
export function EditorGate({ children }: { children: React.ReactNode }) {
  const query = useShopQuery()
  const insets = useSafeAreaInsets()
  const frame = (content: React.ReactNode) => (
    <View className="flex-1 bg-snow" style={{ paddingTop: insets.top }}>
      {content}
    </View>
  )

  if (query.isPending) {
    return frame(
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color="#222222" accessibilityLabel="Deine Ladenseite wird geladen" />
      </View>,
    )
  }
  if (query.isError) {
    return frame(
      <View className="gap-4 px-5 pt-6">
        <PageTitle>Meine Ladenseite</PageTitle>
        <ErrorAlert>Deine Ladenseite konnte nicht geladen werden. Bitte prüfe deine Verbindung.</ErrorAlert>
        <Button variant="outline" className="self-start rounded-lg border-ink" onPress={() => void query.refetch()}>
          <Text>Erneut versuchen</Text>
        </Button>
      </View>,
    )
  }
  const data = query.data
  if (data.kind === 'gesperrt') return frame(<LockedView />)
  if (data.kind !== 'ok') {
    return frame(<Placeholder icon={Store} title="Noch kein Laden" text="Sobald dein Antrag freigegeben ist, richtest du hier deine Ladenseite ein." />)
  }
  return <>{children}</>
}

/** Access withdrawn (PROJ-6): nothing can be changed. */
function LockedView() {
  return (
    <View className="flex-1 items-center px-6 py-20">
      <View className="h-24 w-24 items-center justify-center rounded-full bg-paper">
        <Icon as={Lock} size={36} strokeWidth={1.25} className="text-ink" />
      </View>
      <Text role="heading" className="mt-6 text-center text-[28px] font-medium leading-tight text-ink">
        Meine Ladenseite
      </Text>
      <Text className="mt-3 text-center text-lg text-pebble">{LOCKED_MESSAGE}</Text>
      <Button variant="secondary" className="mt-8 h-12 rounded-lg bg-cloud px-6" onPress={() => router.push('/konto/einstellungen')}>
        <Text className="text-base font-semibold text-ink">Zu den Kontoeinstellungen</Text>
      </Button>
    </View>
  )
}

const dateTime = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Berlin' })

export function StatusBadge({ shop }: { shop: Shop }) {
  const published = shop.visibility === 'veroeffentlicht'
  return (
    <View className={cn('flex-row items-center gap-1.5 self-start rounded-full px-3 py-1', published ? 'bg-ink' : 'bg-cloud')}>
      <View className={cn('h-1.5 w-1.5 rounded-full', published ? 'bg-snow' : 'bg-pebble')} />
      <Text className={cn('text-[13px] font-semibold', published ? 'text-snow' : 'text-ink')}>
        {published && shop.publishedSince ? `Veröffentlicht seit ${dateTime.format(new Date(shop.publishedSince))}` : 'Nicht veröffentlicht'}
      </Text>
    </View>
  )
}

/** Fixed address of the public page, once the shop was published for the first time. */
function ShopAddress({ shop }: { shop: Shop }) {
  if (!shop.slug) return null
  return (
    <Text className="text-sm text-pebble">
      Adresse deiner Ladenseite: <Text className="text-sm font-medium text-ink">{SHOP_PATH + shop.slug}</Text>
    </Text>
  )
}

function MissingList({ shop, title, className }: { shop: Shop; title: string; className?: string }) {
  const missing = missingForPublish(shop)
  if (shop.visibility === 'veroeffentlicht' || missing.length === 0) return null
  return (
    <View className={cn('gap-2 rounded-xl bg-paper p-5', className)}>
      <View className="flex-row items-center gap-2">
        <Icon as={CircleAlert} size={20} strokeWidth={1.75} className="text-ink" />
        <Text role="heading" className="flex-1 text-base font-semibold text-ink">
          {title}
        </Text>
      </View>
      {missing.map((m) => (
        <Pressable key={m.section} onPress={() => openMissing(m.section)} accessibilityRole="link" className="flex-row items-center gap-0.5 py-1">
          <Text className="text-base text-ink underline">{m.text}</Text>
          <Icon as={ChevronRight} size={16} className="text-ink" />
        </Pressable>
      ))}
    </View>
  )
}

/** PROJ-9: A published shop whose payouts are missing or stopped cannot sell. */
function NotSellingNotice({ shop, className }: { shop: Shop; className?: string }) {
  if (shop.visibility !== 'veroeffentlicht' || canSell(shop.payouts)) return null
  return (
    <View className={cn('gap-2 rounded-xl bg-paper p-5', className)}>
      <View className="flex-row items-center gap-2">
        <Icon as={CircleAlert} size={20} strokeWidth={1.75} className="text-ink" />
        <Text role="heading" className="flex-1 text-base font-semibold text-ink">
          Dein Laden ist noch nicht bestellbar
        </Text>
      </View>
      <Text className="text-base text-ink">Kund:innen sehen deinen Laden, können aber erst kaufen, wenn deine Auszahlungen eingerichtet sind.</Text>
      <Pressable onPress={() => openSection('auszahlungen')} accessibilityRole="link" className="flex-row items-center gap-0.5 py-1">
        <Text className="text-base font-semibold text-ink underline">Zu den Auszahlungen</Text>
        <Icon as={ChevronRight} size={16} className="text-ink" />
      </Pressable>
    </View>
  )
}

/** "Laden veröffentlichen" or "Laden offline nehmen" (asks first). */
function VisibilityControls() {
  const { shop, run } = useEditor()
  const [busy, setBusy] = React.useState(false)
  const [asking, setAsking] = React.useState(false)
  const [message, setMessage] = React.useState<{ ok: boolean; text: string } | null>(null)
  const published = shop.visibility === 'veroeffentlicht'
  const ready = missingForPublish(shop).length === 0

  async function go(action: () => Promise<EditorResult>) {
    setBusy(true)
    setMessage(null)
    const result = await run(action)
    setBusy(false)
    setAsking(false)
    setMessage({ ok: result.ok, text: result.ok ? (result.message ?? 'Gespeichert.') : result.message })
  }

  const note = message?.text ?? (!published && !ready ? 'Ergänze zuerst die fehlenden Angaben.' : '')
  return (
    <View className="gap-2">
      {published ? (
        <Button variant="outline" disabled={busy} onPress={() => setAsking(true)} className="h-12 self-start rounded-lg border-ink px-6">
          <Text className="text-base font-semibold text-ink">Laden offline nehmen</Text>
        </Button>
      ) : (
        <Button variant="brand" disabled={!ready || busy} onPress={() => void go(() => editor.publishShop())} className="h-12 min-w-[220px] self-start rounded-lg px-6">
          {busy ? <ActivityIndicator color="#ffffff" accessibilityLabel="Wird veröffentlicht" /> : <Text className="text-base font-semibold">Laden veröffentlichen</Text>}
        </Button>
      )}
      {note ? (
        <Text accessibilityLiveRegion="polite" className={cn('text-sm', message?.ok === false ? 'font-medium text-destructive' : 'text-pebble')}>
          {note}
        </Text>
      ) : null}

      <AlertDialog open={asking} onOpenChange={(open) => !open && !busy && setAsking(false)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Laden offline nehmen?</AlertDialogTitle>
            <AlertDialogDescription>
              Deine Ladenseite ist dann sofort nicht mehr öffentlich, auch die Bilder nicht. Alle Angaben bleiben erhalten, und du kannst den Laden
              jederzeit wieder veröffentlichen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>
              <Text>Abbrechen</Text>
            </AlertDialogCancel>
            <Button className="bg-ink" disabled={busy} onPress={() => void go(() => editor.unpublishShop())}>
              <Text className="text-snow">{busy ? 'Wird offline genommen …' : 'Offline nehmen'}</Text>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  )
}

// --- Overview -------------------------------------------------------------------------------

export function ShopOverview() {
  const { shop, today } = useEditor()
  const query = useShopQuery()
  const insets = useSafeAreaInsets()
  const [refreshing, setRefreshing] = React.useState(false)

  async function refresh() {
    setRefreshing(true)
    await query.refetch()
    setRefreshing(false)
  }

  return (
    <View className="flex-1 bg-snow" style={{ paddingTop: insets.top }}>
      <ScrollView
        contentContainerClassName="px-5 pb-12 pt-4"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} tintColor="#222222" />}
      >
        <View className="gap-3">
          <PageTitle>Meine Ladenseite</PageTitle>
          <Text numberOfLines={1} className="-mt-2 text-lg font-medium text-ink">
            {shop.name || 'Dein Laden'}
          </Text>
          <StatusBadge shop={shop} />
          <ShopAddress shop={shop} />
          <View className="mt-2">
            <VisibilityControls />
          </View>
        </View>

        <MissingList shop={shop} title="Das fehlt noch zum Veröffentlichen" className="mt-6" />
        <NotSellingNotice shop={shop} className="mt-6" />

        <View className="mt-8 gap-10">
          {SECTION_GROUPS.map((group) => (
            <View key={group.id} className="gap-3">
              <Text role="heading" className="text-[22px] font-medium tracking-tight text-ink">
                {group.title}
              </Text>
              {/* "Angaben zur Barrierefreiheit" and "Team" are web-only for now (2026-12-23) */}
              {SECTIONS.filter((s) => s.group === group.id && s.id !== 'barrierefreiheit' && s.id !== 'team').map((s) => (
                <SectionCard key={s.id} shop={shop} id={s.id} title={s.title} today={today} />
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  )
}

function thumbnail(shop: Shop, id: SectionId) {
  if (id === 'fotos') return cover(shop)
  if (id === 'portraet') return portrait(shop)
  if (id === 'logo') return logo(shop)
  return null
}

function SectionCard({ shop, id, title, today }: { shop: Shop; id: SectionId; title: string; today: string }) {
  const summary = sectionSummary(shop, id, today)
  const image = thumbnail(shop, id)
  return (
    <Pressable
      onPress={() => openSection(id)}
      accessibilityRole="button"
      accessibilityLabel={`${title}: ${summary.state === 'fehlt' ? 'fehlt noch, ' : ''}${summary.text}`}
      className="flex-row items-start gap-4 rounded-xl border border-linen bg-snow p-5 active:border-ink"
    >
      <View className="min-w-0 flex-1 gap-1">
        <Text className="text-base font-semibold text-ink">{title}</Text>
        <View className="flex-row items-start gap-1">
          {summary.state === 'fehlt' && <Icon as={CircleAlert} size={14} className="mt-0.5 text-destructive" />}
          <Text numberOfLines={2} className={cn('flex-1 text-sm leading-snug', summary.state === 'fehlt' ? 'font-medium text-destructive' : 'text-pebble')}>
            {summary.text}
          </Text>
        </View>
      </View>
      {image && (
        <Image
          source={{ uri: image.url, cacheKey: image.id }}
          accessible={false}
          contentFit="cover"
          style={{ width: 56, height: 56, borderRadius: id === 'logo' ? 28 : 8, borderWidth: id === 'logo' ? 1 : 0, borderColor: '#ebebeb' }}
        />
      )}
    </Pressable>
  )
}

// --- Section "Sichtbarkeit" ---------------------------------------------------------------------

export function VisibilitySection() {
  const { shop } = useEditor()
  return (
    <SectionFrame section="sichtbarkeit" footer={<DoneBar />}>
      <View className="gap-6">
        <View className="gap-2">
          <StatusBadge shop={shop} />
          <ShopAddress shop={shop} />
          {!shop.slug && (
            <Text className="text-sm text-pebble">Beim ersten Veröffentlichen bekommt deine Ladenseite eine feste Adresse aus dem Ladennamen.</Text>
          )}
        </View>
        <MissingList shop={shop} title="Das fehlt noch:" />
        <NotSellingNotice shop={shop} />
        <VisibilityControls />
      </View>
    </SectionFrame>
  )
}
