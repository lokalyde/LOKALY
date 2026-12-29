import { Image } from 'expo-image'
import { ArrowLeft, ArrowRight, Camera, ImagePlus, MoreHorizontal, RotateCw, Star, Trash2, X, type LucideIcon } from 'lucide-react-native'
import * as React from 'react'
import { ActivityIndicator, Modal, Pressable, View } from 'react-native'
import Sortable, { type SortableGridRenderItem } from 'react-native-sortables'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { gallery, GALLERY_MAX, logo, portrait, type EditorResult, type ImageKind, type ShopImage } from '@shared/shop-editor/shop'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'
import { editor, useEditor } from '@/lib/shop-editor'
import { FileProblem, pickImages, uploadShopImage, type Picked, type PickSource } from '@/lib/shop-image'
import { cn } from '@/lib/utils'
import { DoneBar, Note, Problem, SectionFrame } from './frame'

/**
 * PROJ-7 (App): Pictures of the shop. Every step (add, remove, sort, cover) is saved right
 * away; the new order when the photo is let go. Sorting: hold a photo and drag it, or use
 * "Nach vorn"/"Nach hinten" in its menu (also for screen readers).
 */

interface Pending {
  key: string
  picked: Picked
  error: string | null
}

const UPLOAD_FAILED = 'Hochladen hat nicht geklappt. Bitte versuche es erneut.'

/** Uploads with "Erneut versuchen"; a half-done upload never shows as a picture. */
function useUploads(kind: ImageKind, onProblem: (message: string | null) => void) {
  const { run } = useEditor()
  const [pending, setPending] = React.useState<Pending[]>([])

  async function upload(item: Pending) {
    setPending((list) => list.map((p) => (p.key === item.key ? { ...p, error: null } : p)))
    let error: string
    try {
      const path = await uploadShopImage(kind, item.picked)
      const result = await run(() => editor.addImage(kind, path))
      if (result.ok) return setPending((list) => list.filter((p) => p.key !== item.key))
      if (result.code === 'gesperrt') return setPending([])
      error = result.message
    } catch (e) {
      error = e instanceof FileProblem ? e.message : UPLOAD_FAILED
    }
    setPending((list) => list.map((p) => (p.key === item.key ? { ...p, error } : p)))
  }

  function start(files: Picked[]) {
    onProblem(null)
    const items = files.map((picked) => ({ key: `${Date.now()}-${Math.random()}`, picked, error: null }))
    setPending((p) => [...p, ...items])
    // One after another keeps the order the photos were chosen in.
    void items.reduce((chain, item) => chain.then(() => upload(item)), Promise.resolve())
  }

  const discard = (key: string) => setPending((list) => list.filter((p) => p.key !== key))
  return { pending, start, retry: upload, discard }
}

function PickButtons({ onPick, disabled }: { onPick: (source: PickSource) => void; disabled?: boolean }) {
  return (
    <View className="flex-row gap-3">
      <BigButton icon={Camera} label="Foto aufnehmen" disabled={disabled} onPress={() => onPick('kamera')} />
      <BigButton icon={ImagePlus} label="Aus Galerie wählen" disabled={disabled} onPress={() => onPick('galerie')} />
    </View>
  )
}

export function BigButton({ icon, label, onPress, disabled }: { icon: LucideIcon; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      className={cn('flex-1 items-center gap-2 rounded-xl border border-dashed border-mist py-6 active:border-ink', disabled && 'opacity-50')}
    >
      <Icon as={icon} size={24} strokeWidth={1.5} className="text-ink" />
      <Text className="text-center text-base font-semibold text-ink">{label}</Text>
    </Pressable>
  )
}

function PendingTile({ item, onRetry, onDiscard, round }: { item: Pending; onRetry: () => void; onDiscard: () => void; round?: boolean }) {
  return (
    <View
      className={cn(
        'aspect-square w-full items-center justify-center overflow-hidden border border-dashed border-mist bg-paper p-3',
        round ? 'rounded-full' : 'rounded-xl',
      )}
    >
      {item.error ? (
        <View className="items-center gap-2">
          <Text accessibilityLiveRegion="polite" className="text-center text-sm font-medium text-destructive">
            {item.error}
          </Text>
          <View className="flex-row gap-2">
            <Button size="sm" variant="outline" onPress={onRetry} className="bg-snow">
              <Icon as={RotateCw} size={14} className="text-ink" />
              <Text>Erneut versuchen</Text>
            </Button>
            <Button size="sm" variant="ghost" onPress={onDiscard} accessibilityLabel="Foto verwerfen">
              <Icon as={X} size={16} className="text-ink" />
            </Button>
          </View>
        </View>
      ) : (
        <View className="items-center gap-2">
          <ActivityIndicator color="#6a6a6a" />
          <Text className="text-sm text-pebble">Wird hochgeladen</Text>
        </View>
      )}
    </View>
  )
}

/** Opens camera or library; problems (e.g. no camera access) are shown in the section. */
async function choose(source: PickSource, options: { multiple?: boolean; limit?: number }, onProblem: (message: string) => void) {
  try {
    return await pickImages(source, options)
  } catch (e) {
    onProblem(e instanceof FileProblem ? e.message : 'Die Fotos konnten nicht geöffnet werden. Bitte versuche es erneut.')
    return []
  }
}

// --- Gallery ------------------------------------------------------------------------------

export function PhotosSection() {
  const { shop, run } = useEditor()
  const [problem, setProblem] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState<string | null>(null)
  const [menu, setMenu] = React.useState<string | null>(null)
  const saved = gallery(shop)
  // Order shown while dragging and until the database answered.
  const savedKey = saved.map((p) => p.id).join()
  const [order, setOrder] = React.useState<string[]>(() => saved.map((p) => p.id))
  const [shownKey, setShownKey] = React.useState(savedKey)
  if (shownKey !== savedKey) {
    // New state from the database (e.g. a photo added): show its order.
    setShownKey(savedKey)
    setOrder(savedKey ? savedKey.split(',') : [])
  }
  const photos = order.map((id) => saved.find((p) => p.id === id)).filter((p): p is ShopImage => Boolean(p))
  const uploads = useUploads('galerie', setProblem)
  const room = GALLERY_MAX - saved.length - uploads.pending.filter((p) => !p.error).length

  async function step(key: string, action: () => Promise<EditorResult>) {
    setBusy(key)
    setProblem(null)
    const result = await run(action)
    setBusy(null)
    if (!result.ok && result.code !== 'gesperrt') setProblem(result.message)
  }

  async function saveOrder(ids: string[]) {
    const before = order
    setOrder(ids)
    setProblem(null)
    const result = await run(() => editor.reorderGallery(ids))
    if (!result.ok) {
      setOrder(before)
      if (result.code !== 'gesperrt') setProblem(result.message)
    }
  }

  function move(id: string, by: -1 | 1) {
    const from = order.indexOf(id)
    const to = from + by
    if (to < 0 || to >= order.length) return
    const next = [...order]
    next.splice(from, 1)
    next.splice(to, 0, id)
    void saveOrder(next)
  }

  async function pick(source: PickSource) {
    setProblem(null)
    const files = await choose(source, { multiple: true, limit: Math.max(room, 1) }, setProblem)
    if (files.length > room) setProblem(`Du kannst höchstens ${GALLERY_MAX} Fotos zeigen.`)
    const take = files.slice(0, Math.max(room, 0))
    if (take.length) uploads.start(take)
  }

  const renderItem = React.useCallback<SortableGridRenderItem<ShopImage>>(
    ({ item, index }) => (
      <PhotoTile photo={item} index={index} count={order.length} busy={busy === item.id} onMenu={() => setMenu(item.id)} />
    ),
    [busy, order.length],
  )

  const open = photos.find((p) => p.id === menu) ?? null
  const openIndex = open ? photos.indexOf(open) : -1

  return (
    <SectionFrame section="fotos" footer={<DoneBar note={`${saved.length} von ${GALLERY_MAX} Fotos`} />}>
      <View className="gap-6">
        {photos.length > 0 && (
          <Sortable.Grid
            data={photos}
            renderItem={renderItem}
            keyExtractor={(p) => p.id}
            columns={2}
            rowGap={12}
            columnGap={12}
            onDragEnd={({ data, fromIndex, toIndex }) => {
              if (fromIndex !== toIndex) void saveOrder(data.map((p) => p.id))
            }}
          />
        )}
        {uploads.pending.length > 0 && (
          <View className="flex-row flex-wrap justify-between gap-y-3">
            {uploads.pending.map((item) => (
              <View key={item.key} className="w-[48.5%]">
                <PendingTile item={item} onRetry={() => uploads.retry(item)} onDiscard={() => uploads.discard(item.key)} />
              </View>
            ))}
          </View>
        )}
        {photos.length === 0 && uploads.pending.length === 0 && (
          <Note>Noch keine Fotos. Ein Foto brauchst du mindestens, um deinen Laden zu veröffentlichen.</Note>
        )}
        {photos.length > 1 && <Text className="text-sm text-pebble">Zum Sortieren ein Foto gedrückt halten und an eine andere Stelle ziehen.</Text>}
        {room > 0 && <PickButtons onPick={(source) => void pick(source)} />}
        <Text className="text-sm text-pebble">JPG, PNG, WebP oder HEIC, je bis 10 MB. Große Fotos verkleinern wir vor dem Hochladen.</Text>
        {problem && <Problem>{problem}</Problem>}
      </View>

      <ActionSheet
        title={open ? `Foto ${openIndex + 1} von ${photos.length}${open.isCover ? ', Titelfoto' : ''}` : ''}
        visible={open !== null}
        onClose={() => setMenu(null)}
        actions={
          open
            ? [
                ...(!open.isCover ? [{ icon: Star, label: 'Als Titelfoto', onPress: () => step(open.id, () => editor.setCover(open.id)) }] : []),
                { icon: ArrowLeft, label: 'Nach vorn', disabled: openIndex === 0, onPress: () => move(open.id, -1) },
                { icon: ArrowRight, label: 'Nach hinten', disabled: openIndex === photos.length - 1, onPress: () => move(open.id, 1) },
                { icon: Trash2, label: 'Entfernen', danger: true, onPress: () => step(open.id, () => editor.removeImage(open.id)) },
              ]
            : []
        }
      />
    </SectionFrame>
  )
}

function PhotoTile({ photo, index, count, busy, onMenu }: { photo: ShopImage; index: number; count: number; busy: boolean; onMenu: () => void }) {
  const label = `Foto ${index + 1} von ${count}${photo.isCover ? ', Titelfoto' : ''}`
  return (
    <View className="aspect-square overflow-hidden rounded-xl bg-paper" accessibilityLabel={label}>
      <Image source={{ uri: photo.url, cacheKey: photo.id }} style={{ width: '100%', height: '100%' }} contentFit="cover" accessible={false} />
      {photo.isCover && (
        <View className="absolute left-2 top-2 flex-row items-center gap-1 rounded-full bg-snow px-3 py-1">
          <Icon as={Star} size={12} className="text-ink" fill="#222222" />
          <Text className="text-xs font-semibold text-ink">Titelfoto</Text>
        </View>
      )}
      <Sortable.Touchable onTap={onMenu} style={{ position: 'absolute', right: 8, top: 8 }}>
        <View
          accessible
          accessibilityRole="button"
          accessibilityLabel={`Aktionen für ${label}`}
          className="h-9 w-9 items-center justify-center rounded-full bg-snow/95"
        >
          {busy ? <ActivityIndicator size="small" color="#222222" /> : <Icon as={MoreHorizontal} size={18} className="text-ink" />}
        </View>
      </Sortable.Touchable>
    </View>
  )
}

export interface SheetAction {
  icon: LucideIcon
  label: string
  onPress: () => void
  disabled?: boolean
  danger?: boolean
}

/** Menu from the bottom of the screen (actions of one photo). */
export function ActionSheet({ title, visible, onClose, actions }: { title: string; visible: boolean; onClose: () => void; actions: SheetAction[] }) {
  const insets = useSafeAreaInsets()
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable className="flex-1 bg-black/40" onPress={onClose} accessibilityRole="button" accessibilityLabel="Menü schließen" />
      <View className="rounded-t-2xl bg-snow px-3 pt-3" style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
        <Text role="heading" className="px-3 pb-2 pt-1 text-sm font-semibold text-pebble">
          {title}
        </Text>
        {actions.map((a) => (
          <Pressable
            key={a.label}
            disabled={a.disabled}
            accessibilityRole="button"
            accessibilityState={{ disabled: a.disabled }}
            onPress={() => {
              onClose()
              a.onPress()
            }}
            className={cn('h-14 flex-row items-center gap-3 rounded-lg px-3 active:bg-paper', a.disabled && 'opacity-40')}
          >
            <Icon as={a.icon} size={20} className={a.danger ? 'text-destructive' : 'text-ink'} />
            <Text className={cn('text-base font-medium', a.danger ? 'text-destructive' : 'text-ink')}>{a.label}</Text>
          </Pressable>
        ))}
        <Pressable onPress={onClose} accessibilityRole="button" className="mt-1 h-14 items-center justify-center rounded-lg active:bg-paper">
          <Text className="text-base font-semibold text-ink">Abbrechen</Text>
        </Pressable>
      </View>
    </Modal>
  )
}

// --- Portrait and logo -------------------------------------------------------------------

export function SingleImageSection({ kind }: { kind: 'portraet' | 'logo' }) {
  const { shop, run } = useEditor()
  const [problem, setProblem] = React.useState<string | null>(null)
  const [removing, setRemoving] = React.useState(false)
  const image = kind === 'logo' ? logo(shop) : portrait(shop)
  const uploads = useUploads(kind, setProblem)
  const item = uploads.pending[uploads.pending.length - 1]
  const what = kind === 'logo' ? 'Logo' : 'Porträt'

  async function remove() {
    if (!image) return
    setRemoving(true)
    setProblem(null)
    const result = await run(() => editor.removeImage(image.id))
    setRemoving(false)
    if (!result.ok && result.code !== 'gesperrt') setProblem(result.message)
  }

  async function pick(source: PickSource) {
    setProblem(null)
    const files = await choose(source, {}, setProblem)
    if (files.length) uploads.start(files.slice(0, 1))
  }

  return (
    <SectionFrame section={kind} footer={<DoneBar />}>
      <View className="gap-6">
        {item ? (
          <View className={kind === 'logo' ? 'w-40' : 'w-64'}>
            <PendingTile item={item} round={kind === 'logo'} onRetry={() => uploads.retry(item)} onDiscard={() => uploads.discard(item.key)} />
          </View>
        ) : image ? (
          kind === 'logo' ? (
            <View className="flex-row flex-wrap items-end gap-6">
              <View className="items-center gap-2">
                <Image
                  source={{ uri: image.url, cacheKey: image.id }}
                  accessibilityLabel="Dein Logo, rund"
                  contentFit="cover"
                  style={{ width: 160, height: 160, borderRadius: 80, borderWidth: 1, borderColor: '#ebebeb' }}
                />
                <Text className="text-sm text-pebble">Rund</Text>
              </View>
              <View className="items-center gap-2">
                <Image
                  source={{ uri: image.url, cacheKey: image.id }}
                  accessibilityLabel="Dein Logo, quadratisch"
                  contentFit="cover"
                  style={{ width: 112, height: 112, borderRadius: 12, borderWidth: 1, borderColor: '#ebebeb' }}
                />
                <Text className="text-sm text-pebble">Quadratisch</Text>
              </View>
            </View>
          ) : (
            <Image
              source={{ uri: image.url, cacheKey: image.id }}
              accessibilityLabel="Dein Porträt"
              contentFit="cover"
              style={{ width: 256, aspectRatio: 4 / 5, borderRadius: 12 }}
            />
          )
        ) : (
          <Note>Noch kein {what}. Das ist freiwillig.</Note>
        )}

        <PickButtons onPick={(source) => void pick(source)} disabled={Boolean(item && !item.error)} />
        {image && (
          <Pressable onPress={() => void remove()} disabled={removing} accessibilityRole="button" className="self-start rounded-md px-1 py-2 active:bg-paper">
            {removing ? <ActivityIndicator color="#222222" accessibilityLabel="Wird entfernt" /> : <Text className="text-base font-semibold text-ink underline">{what} entfernen</Text>}
          </Pressable>
        )}
        <Text className="text-sm text-pebble">
          {kind === 'logo'
            ? 'JPG, PNG oder WebP, bis 5 MB. Ein neues Logo ersetzt das alte.'
            : 'JPG, PNG, WebP oder HEIC, bis 10 MB. Ein neues Bild ersetzt das alte.'}
        </Text>
        {problem && <Problem>{problem}</Problem>}
      </View>
    </SectionFrame>
  )
}
