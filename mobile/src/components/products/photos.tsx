import { Image } from 'expo-image'
import { ArrowLeft, ArrowRight, Camera, ImagePlus, MoreHorizontal, RefreshCw, RotateCw, Star, Trash2, X } from 'lucide-react-native'
import * as React from 'react'
import { ActivityIndicator, Modal, Pressable, View } from 'react-native'
import Sortable, { type SortableGridRenderItem } from 'react-native-sortables'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { PHOTOS_MAX, type ProductImage } from '@shared/products/product'
import { ActionSheet, BigButton } from '@/components/shop-editor/image-sections'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'
import { FileProblem, pickImages, type Picked } from '@/lib/shop-image'
import { cn } from '@/lib/utils'
import type { PendingPhoto, PhotoUploads } from './flow-context'

/**
 * PROJ-10 (App): Photos of a product. "Foto aufnehmen" opens the own camera screen (several
 * photos in a row, each uploaded right away, with a strip to discard), "Aus Galerie wählen"
 * the photo library. Sorting: hold a photo and drag it, or use its menu.
 */

type CameraModule = typeof import('expo-camera')

export function usePhotoPicker({
  uploads,
  photoCount,
  onDiscardImage,
  onProblem,
}: {
  uploads: PhotoUploads
  photoCount: number
  onDiscardImage: (imageId: string) => Promise<void>
  onProblem: (message: string) => void
}) {
  const [cameraOpen, setCameraOpen] = React.useState(false)

  async function fromLibrary() {
    try {
      const files = await pickImages('galerie', { multiple: true, limit: Math.max(uploads.room, 1) })
      if (files.length) uploads.start(files, 'galerie')
    } catch (e) {
      onProblem(e instanceof FileProblem ? e.message : 'Die Fotos konnten nicht geöffnet werden. Bitte versuche es erneut.')
    }
  }

  /** Without the camera module (older app version) the phone's own camera opens instead. */
  async function systemCamera() {
    try {
      const files = await pickImages('kamera')
      if (files.length) uploads.start(files, 'galerie')
    } catch (e) {
      onProblem(e instanceof FileProblem ? e.message : 'Die Kamera ließ sich nicht öffnen. Bitte versuche es erneut.')
    }
  }

  const element = (
    <CameraScreen
      open={cameraOpen}
      onClose={() => {
        setCameraOpen(false)
        uploads.clearFinished()
      }}
      uploads={uploads}
      photoCount={photoCount}
      onDiscardImage={onDiscardImage}
      onUnavailable={(message) => {
        setCameraOpen(false)
        if (message) onProblem(message)
        else void systemCamera()
      }}
    />
  )

  return { cameraOpen, openCamera: () => setCameraOpen(true), fromLibrary: () => void fromLibrary(), element }
}

export function PickButtons({ picker, disabled }: { picker: ReturnType<typeof usePhotoPicker>; disabled?: boolean }) {
  return (
    <View className="flex-row gap-3">
      <BigButton icon={Camera} label="Foto aufnehmen" disabled={disabled} onPress={picker.openCamera} />
      <BigButton icon={ImagePlus} label="Aus Galerie wählen" disabled={disabled} onPress={picker.fromLibrary} />
    </View>
  )
}

// --- Camera -------------------------------------------------------------------------------

function CameraScreen({
  open,
  onClose,
  uploads,
  photoCount,
  onDiscardImage,
  onUnavailable,
}: {
  open: boolean
  onClose: () => void
  uploads: PhotoUploads
  photoCount: number
  onDiscardImage: (imageId: string) => Promise<void>
  /** No camera: a message, or null to open the phone's own camera instead */
  onUnavailable: (message: string | null) => void
}) {
  const insets = useSafeAreaInsets()
  const [mod, setMod] = React.useState<CameraModule | null>(null)
  const [allowed, setAllowed] = React.useState(false)
  const [facing, setFacing] = React.useState<'back' | 'front'>('back')
  const [ready, setReady] = React.useState(false)
  const [shooting, setShooting] = React.useState(false)
  const [removing, setRemoving] = React.useState<string | null>(null)
  const camera = React.useRef<InstanceType<CameraModule['CameraView']>>(null)
  const strip = uploads.all.filter((p) => p.source === 'kamera')
  const full = uploads.room <= 0
  const total = photoCount + uploads.open.filter((p) => p.state === 'laeuft').length

  React.useEffect(() => {
    if (!open) return
    let cancelled = false
    void (async () => {
      let loaded: CameraModule
      try {
        // Loaded only here: an app version without the camera module still works.
        loaded = await import('expo-camera')
      } catch {
        if (!cancelled) onUnavailable(null)
        return
      }
      const permission = await loaded.Camera.requestCameraPermissionsAsync().catch(() => null)
      if (cancelled) return
      if (!permission?.granted) return onUnavailable('Bitte erlaube LOKALY den Zugriff auf die Kamera (in den Einstellungen deines Handys).')
      setMod(loaded)
      setAllowed(true)
    })()
    return () => {
      cancelled = true
      setReady(false)
    }
    // onUnavailable is a callback of the parent; the camera starts only when opened
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  async function shoot() {
    if (!camera.current || !ready || full || shooting) return
    setShooting(true)
    try {
      const photo = await camera.current.takePictureAsync({ quality: 0.9 })
      if (photo?.uri) {
        const picked: Picked = { uri: photo.uri, type: 'image/jpeg', size: 0, name: 'kamera.jpg', width: photo.width, height: photo.height }
        uploads.start([picked], 'kamera')
      }
    } catch {
      uploads.setNote('Das Foto konnte nicht aufgenommen werden. Bitte versuche es erneut.')
    } finally {
      setShooting(false)
    }
  }

  async function discard(item: PendingPhoto) {
    if (item.state === 'fertig' && item.imageId) {
      setRemoving(item.key)
      await onDiscardImage(item.imageId)
      setRemoving(null)
    }
    uploads.discard(item.key)
  }

  const View_ = mod?.CameraView

  return (
    <Modal visible={open} animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose} statusBarTranslucent>
      <View className="flex-1 bg-black" style={{ paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 12) }}>
        <View className="h-14 flex-row items-center justify-between px-4">
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Kamera schließen" hitSlop={8} className="h-11 w-11 items-center justify-center rounded-full bg-white/15">
            <Icon as={X} size={22} className="text-snow" />
          </Pressable>
          <Text accessibilityLiveRegion="polite" className="text-base font-medium text-snow">
            {Math.min(total, PHOTOS_MAX)} von {PHOTOS_MAX} Fotos
          </Text>
          <Pressable
            onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))}
            accessibilityRole="button"
            accessibilityLabel="Kamera wechseln"
            hitSlop={8}
            className="h-11 w-11 items-center justify-center rounded-full bg-white/15"
          >
            <Icon as={RefreshCw} size={20} className="text-snow" />
          </Pressable>
        </View>

        <View className="flex-1 overflow-hidden">
          {View_ && allowed ? (
            <View_ ref={camera} style={{ flex: 1 }} facing={facing} mode="picture" onCameraReady={() => setReady(true)} onMountError={() => onUnavailable(null)} />
          ) : (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator color="#ffffff" accessibilityLabel="Kamera wird geöffnet" />
            </View>
          )}
        </View>

        {uploads.note && (
          <Text accessibilityLiveRegion="polite" className="px-5 pt-3 text-center text-sm font-medium text-snow">
            {uploads.note}
          </Text>
        )}

        {strip.length > 0 && (
          <View className="flex-row flex-wrap gap-2 px-4 pt-3">
            {strip.map((item, i) => (
              <View key={item.key} className="h-14 w-14 overflow-hidden rounded-lg bg-white/10" accessibilityLabel={`Aufgenommenes Foto ${i + 1}`}>
                <Image source={{ uri: item.picked.uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" accessible={false} />
                {item.state === 'laeuft' && (
                  <View className="absolute inset-0 items-center justify-center bg-black/40">
                    <ActivityIndicator size="small" color="#ffffff" accessibilityLabel="Wird hochgeladen" />
                  </View>
                )}
                {item.state === 'fehler' && (
                  <Pressable onPress={() => uploads.retry(item)} accessibilityRole="button" accessibilityLabel="Erneut hochladen" className="absolute inset-0 items-center justify-center bg-destructive/70">
                    <Icon as={RotateCw} size={18} className="text-snow" />
                  </Pressable>
                )}
                {item.state !== 'laeuft' && (
                  <Pressable
                    onPress={() => void discard(item)}
                    disabled={removing === item.key}
                    accessibilityRole="button"
                    accessibilityLabel={`Foto ${i + 1} verwerfen`}
                    hitSlop={6}
                    className="absolute right-0.5 top-0.5 h-5 w-5 items-center justify-center rounded-full bg-black/70"
                  >
                    {removing === item.key ? <ActivityIndicator size="small" color="#ffffff" /> : <Icon as={X} size={12} className="text-snow" />}
                  </Pressable>
                )}
              </View>
            ))}
          </View>
        )}

        <View className="h-28 flex-row items-center justify-between px-6">
          <View className="w-24" />
          <Pressable
            onPress={() => void shoot()}
            disabled={!ready || full || shooting}
            accessibilityRole="button"
            accessibilityLabel={full ? 'Maximum erreicht' : 'Foto aufnehmen'}
            accessibilityState={{ disabled: !ready || full || shooting }}
            className={cn('h-[76px] w-[76px] items-center justify-center rounded-full border-4 border-snow active:scale-95', (!ready || full) && 'opacity-40')}
          >
            <View className="h-[60px] w-[60px] rounded-full bg-snow" />
          </Pressable>
          <Button onPress={onClose} disabled={uploads.busy} className="h-12 w-24 rounded-lg bg-snow active:bg-snow/90">
            <Text className="text-base font-semibold text-ink">Fertig</Text>
          </Button>
        </View>
      </View>
    </Modal>
  )
}

// --- Grid ---------------------------------------------------------------------------------

export function PendingTile({ item, onRetry, onDiscard }: { item: PendingPhoto; onRetry: () => void; onDiscard: () => void }) {
  return (
    <View className="aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-mist bg-paper p-3">
      <Image source={{ uri: item.picked.uri }} style={{ position: 'absolute', width: '100%', height: '100%', opacity: 0.35 }} contentFit="cover" accessible={false} />
      {item.error ? (
        <View className="items-center gap-2">
          <Text accessibilityLiveRegion="polite" className="text-center text-sm font-medium text-destructive">
            {item.error}
          </Text>
          <View className="flex-row gap-2">
            <Button size="sm" variant="outline" onPress={onRetry} className="bg-snow">
              <Icon as={RotateCw} size={14} className="text-ink" />
              <Text>Erneut</Text>
            </Button>
            <Button size="sm" variant="ghost" onPress={onDiscard} accessibilityLabel="Foto verwerfen" className="bg-snow">
              <Icon as={X} size={16} className="text-ink" />
            </Button>
          </View>
        </View>
      ) : (
        <View className="items-center gap-2">
          <ActivityIndicator color="#222222" />
          <Text className="text-sm text-ink">Wird hochgeladen</Text>
        </View>
      )}
    </View>
  )
}

/** The product's photos (sortable) and the photos still on their way up. */
export function PhotoGrid({
  images,
  pending,
  busyId,
  onReorder,
  onRemove,
  onRetry,
  onDiscard,
}: {
  images: ProductImage[]
  pending: PendingPhoto[]
  busyId?: string | null
  onReorder: (ids: string[], announce: string) => void
  onRemove: (image: ProductImage) => void
  onRetry: (item: PendingPhoto) => void
  onDiscard: (key: string) => void
}) {
  const [menu, setMenu] = React.useState<string | null>(null)
  const ids = images.map((i) => i.id)

  function move(id: string, to: number) {
    const from = ids.indexOf(id)
    if (to < 0 || to >= ids.length || to === from) return
    const next = [...ids]
    next.splice(from, 1)
    next.splice(to, 0, id)
    onReorder(next, to === 0 ? 'Titelfoto geändert.' : `Foto an Stelle ${to + 1} verschoben.`)
  }

  const renderItem = React.useCallback<SortableGridRenderItem<ProductImage>>(
    ({ item, index }) => <PhotoTile image={item} index={index} count={images.length} busy={busyId === item.id} onMenu={() => setMenu(item.id)} />,
    [busyId, images.length],
  )

  const open = images.find((i) => i.id === menu) ?? null
  const openIndex = open ? images.indexOf(open) : -1

  return (
    <View className="gap-3">
      {images.length > 0 && (
        <Sortable.Grid
          data={images}
          renderItem={renderItem}
          keyExtractor={(i) => i.id}
          columns={2}
          rowGap={12}
          columnGap={12}
          onDragEnd={({ data, fromIndex, toIndex }) => {
            if (fromIndex !== toIndex) onReorder(data.map((i) => i.id), toIndex === 0 ? 'Titelfoto geändert.' : `Foto an Stelle ${toIndex + 1} verschoben.`)
          }}
        />
      )}
      {pending.length > 0 && (
        <View className="flex-row flex-wrap justify-between gap-y-3">
          {pending.map((item) => (
            <View key={item.key} className="w-[48.5%]">
              <PendingTile item={item} onRetry={() => onRetry(item)} onDiscard={() => onDiscard(item.key)} />
            </View>
          ))}
        </View>
      )}
      {images.length > 1 && <Text className="text-sm text-pebble">Zum Sortieren ein Foto gedrückt halten und an eine andere Stelle ziehen.</Text>}

      <ActionSheet
        title={open ? `Foto ${openIndex + 1} von ${images.length}${openIndex === 0 ? ', Titelfoto' : ''}` : ''}
        visible={open !== null}
        onClose={() => setMenu(null)}
        actions={
          open
            ? [
                ...(openIndex > 0 ? [{ icon: Star, label: 'Als Titelfoto', onPress: () => move(open.id, 0) }] : []),
                { icon: ArrowLeft, label: 'Nach vorn', disabled: openIndex === 0, onPress: () => move(open.id, openIndex - 1) },
                { icon: ArrowRight, label: 'Nach hinten', disabled: openIndex === images.length - 1, onPress: () => move(open.id, openIndex + 1) },
                { icon: Trash2, label: 'Entfernen', danger: true, onPress: () => onRemove(open) },
              ]
            : []
        }
      />
    </View>
  )
}

function PhotoTile({ image, index, count, busy, onMenu }: { image: ProductImage; index: number; count: number; busy: boolean; onMenu: () => void }) {
  const label = `Foto ${index + 1} von ${count}${index === 0 ? ', Titelfoto' : ''}`
  return (
    <View className="aspect-square overflow-hidden rounded-xl bg-paper" accessibilityLabel={label}>
      <Image source={{ uri: image.url, cacheKey: image.id }} style={{ width: '100%', height: '100%' }} contentFit="cover" accessible={false} />
      {index === 0 && (
        <View className="absolute left-2 top-2 flex-row items-center gap-1 rounded-full bg-snow px-3 py-1">
          <Icon as={Star} size={12} className="text-ink" fill="#222222" />
          <Text className="text-xs font-semibold text-ink">Titelfoto</Text>
        </View>
      )}
      <Sortable.Touchable onTap={onMenu} style={{ position: 'absolute', right: 8, top: 8 }}>
        <View accessible accessibilityRole="button" accessibilityLabel={`Aktionen für ${label}`} className="h-9 w-9 items-center justify-center rounded-full bg-snow/95">
          {busy ? <ActivityIndicator size="small" color="#222222" /> : <Icon as={MoreHorizontal} size={18} className="text-ink" />}
        </View>
      </Sortable.Touchable>
    </View>
  )
}
