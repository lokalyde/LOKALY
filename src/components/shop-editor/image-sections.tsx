'use client'

import * as React from 'react'
import Image from 'next/image'
import { DragDropProvider } from '@dnd-kit/react'
import { isSortable, useSortable } from '@dnd-kit/react/sortable'
import { ArrowLeft, ArrowRight, Camera, GripVertical, ImagePlus, MoreHorizontal, RotateCw, Star, Trash2, X } from 'lucide-react'
import { gallery, GALLERY_MAX, logo, portrait, type ImageKind, type ShopImage } from '@shared/shop-editor/shop'
import { LoadingDots } from '@/components/loading-dots'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { addImage, removeImage, reorderGallery, setCover } from '@/lib/shop-editor/actions'
import { FileProblem, prepareShopImage, uploadShopImage } from '@/lib/shop-editor/image'
import { cn } from '@/lib/utils'
import { useEditor } from './editor-provider'
import { DoneBar, SectionFrame } from './section-frame'

/**
 * PROJ-7: Pictures of the shop. Every step (add, remove, sort, cover) is saved right away,
 * the new order when the photo is dropped.
 */

const PHOTO_ACCEPT = 'image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif'
const LOGO_ACCEPT = 'image/jpeg,image/png,image/webp'

interface Pending {
  key: string
  file: File
  error: string | null
}

/** Uploads with "Erneut versuchen"; a half-done upload never shows as a picture. */
function useUploads(kind: ImageKind, onProblem: (message: string | null) => void) {
  const { apply } = useEditor()
  const [pending, setPending] = React.useState<Pending[]>([])

  async function upload(item: Pending) {
    setPending((list) => list.map((p) => (p.key === item.key ? { ...p, error: null } : p)))
    let error: string
    try {
      const blob = await prepareShopImage(kind, item.file)
      const path = await uploadShopImage(blob)
      const result = apply(await addImage(kind, path))
      if (result.ok) return setPending((list) => list.filter((p) => p.key !== item.key))
      if (result.code === 'gesperrt') return setPending([])
      error = result.message
    } catch (e) {
      error = e instanceof FileProblem ? e.message : 'Hochladen hat nicht geklappt. Bitte versuche es erneut.'
    }
    setPending((list) => list.map((p) => (p.key === item.key ? { ...p, error } : p)))
  }

  function start(files: File[]) {
    onProblem(null)
    const items = files.map((file) => ({
      key: `${Date.now()}-${Math.random()}`,
      file,
      error: null,
    }))
    setPending((p) => [...p, ...items])
    // One after another keeps the order the photos were chosen in.
    void items.reduce((chain, item) => chain.then(() => upload(item)), Promise.resolve())
  }

  const discard = (key: string) => setPending((list) => list.filter((p) => p.key !== key))
  return { pending, start, retry: upload, discard }
}

function PickButtons({ onFiles, accept, multiple, disabled }: { onFiles: (files: File[]) => void; accept: string; multiple?: boolean; disabled?: boolean }) {
  const camera = React.useRef<HTMLInputElement>(null)
  const picker = React.useRef<HTMLInputElement>(null)
  const take = (input: HTMLInputElement) => {
    if (input.files?.length) onFiles(Array.from(input.files))
    input.value = ''
  }
  const big = 'h-auto flex-col gap-2 rounded-xl border-dashed border-mist py-6 text-base font-semibold hover:border-ink hover:bg-snow'
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Button type="button" variant="outline" disabled={disabled} onClick={() => camera.current?.click()} className={big}>
        <Camera className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
        Foto aufnehmen
      </Button>
      <Button type="button" variant="outline" disabled={disabled} onClick={() => picker.current?.click()} className={big}>
        <ImagePlus className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
        Aus Galerie wählen
      </Button>
      <input
        ref={camera}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => take(e.target)}
      />
      <input
        ref={picker}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => take(e.target)}
      />
    </div>
  )
}

function PendingTile({ item, onRetry, onDiscard, round }: { item: Pending; onRetry: () => void; onDiscard: () => void; round?: boolean }) {
  return (
    <div
      className={cn(
        'relative flex aspect-square items-center justify-center overflow-hidden border border-dashed border-mist bg-paper p-3 text-center',
        round ? 'rounded-full' : 'rounded-xl',
      )}
    >
      {item.error ? (
        <div className="flex flex-col items-center gap-2">
          <p className="text-sm font-medium text-destructive" role="alert">
            {item.error}
          </p>
          <div className="flex gap-2">
            <Button type="button" size="sm" variant="outline" onClick={onRetry} className="bg-snow">
              <RotateCw className="mr-1.5 h-3.5 w-3.5" /> Erneut versuchen
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={onDiscard} aria-label={`${item.file.name} verwerfen`}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <LoadingDots label="Wird hochgeladen" className="text-pebble" />
      )}
    </div>
  )
}

// --- Gallery ------------------------------------------------------------------------------

export function PhotosSection() {
  const { shop, apply, locked } = useEditor()
  const [problem, setProblem] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState<string | null>(null)
  const saved = gallery(shop)
  // Order shown while dragging and until the server answered.
  const [order, setOrder] = React.useState<string[]>(() => saved.map((p) => p.id))
  const savedKey = saved.map((p) => p.id).join()
  React.useEffect(() => setOrder(savedKey ? savedKey.split(',') : []), [savedKey])
  const photos = order.map((id) => saved.find((p) => p.id === id)).filter((p): p is ShopImage => Boolean(p))
  const uploads = useUploads('galerie', setProblem)
  const room = GALLERY_MAX - saved.length - uploads.pending.filter((p) => !p.error).length
  const [announce, setAnnounce] = React.useState('')

  async function step(key: string, action: () => ReturnType<typeof setCover>, done?: string) {
    setBusy(key)
    setProblem(null)
    const result = apply(await action())
    setBusy(null)
    if (!result.ok && result.code !== 'gesperrt') setProblem(result.message)
    if (result.ok && done) setAnnounce(done)
  }

  async function saveOrder(ids: string[], what: string) {
    const before = order
    setOrder(ids)
    setProblem(null)
    const result = apply(await reorderGallery(ids))
    if (!result.ok) {
      setOrder(before)
      if (result.code !== 'gesperrt') setProblem(result.message)
    } else setAnnounce(what)
  }

  function move(id: string, by: -1 | 1) {
    const from = order.indexOf(id)
    const to = from + by
    if (to < 0 || to >= order.length) return
    const next = [...order]
    next.splice(from, 1)
    next.splice(to, 0, id)
    void saveOrder(next, `Foto ${from + 1} steht jetzt an Stelle ${to + 1}.`)
  }

  function choose(files: File[]) {
    if (files.length > room) setProblem(`Du kannst höchstens ${GALLERY_MAX} Fotos zeigen.`)
    const take = files.slice(0, Math.max(room, 0))
    if (take.length) uploads.start(take)
  }

  return (
    <SectionFrame section="fotos" footer={<DoneBar note={`${saved.length} von ${GALLERY_MAX} Fotos`} />}>
      <div className="space-y-6">
        {(photos.length > 0 || uploads.pending.length > 0) && (
          <DragDropProvider
            onDragEnd={(event) => {
              if (event.canceled) return
              const { source } = event.operation
              if (!isSortable(source) || source.initialIndex === source.index) return
              const next = [...order]
              const [moved] = next.splice(source.initialIndex, 1)
              next.splice(source.index, 0, moved)
              void saveOrder(next, `Foto ${source.initialIndex + 1} steht jetzt an Stelle ${source.index + 1}.`)
            }}
          >
            {/* New key per order: the list is drawn fresh after each move, so the DOM moved by the
                drag library and React never disagree (no doubled photos). */}
            <ul
              key={order.join()}
              className="grid grid-cols-2 gap-3 sm:grid-cols-3"
              aria-label="Deine Fotos. Zum Sortieren ein Foto ziehen oder mit Leertaste aufnehmen und mit den Pfeiltasten verschieben."
            >
              {photos.map((photo, index) => (
                <SortablePhoto
                  key={photo.id}
                  photo={photo}
                  index={index}
                  count={photos.length}
                  disabled={locked}
                  busy={busy === photo.id}
                  onCover={() => step(photo.id, () => setCover(photo.id), 'Titelbild festgelegt.')}
                  onMove={(by) => move(photo.id, by)}
                  onRemove={() => step(photo.id, () => removeImage(photo.id), 'Foto entfernt.')}
                />
              ))}
              {uploads.pending.map((item) => (
                <li key={item.key}>
                  <PendingTile item={item} onRetry={() => uploads.retry(item)} onDiscard={() => uploads.discard(item.key)} />
                </li>
              ))}
            </ul>
          </DragDropProvider>
        )}
        {photos.length === 0 && uploads.pending.length === 0 && (
          <p className="rounded-xl bg-paper p-5 text-base text-pebble">
            Noch keine Fotos. Ein Foto brauchst du mindestens, um deinen Laden zu veröffentlichen.
          </p>
        )}
        {room > 0 && <PickButtons onFiles={choose} accept={PHOTO_ACCEPT} multiple disabled={locked} />}
        <p className="text-sm text-pebble">JPG, PNG, WebP oder HEIC, je bis 10 MB. Große Fotos verkleinern wir vor dem Hochladen.</p>
        <p className="sr-only" aria-live="polite">
          {announce}
        </p>
        {problem && (
          <Alert variant="destructive" role="alert" className="motion-safe:animate-fade-in">
            <AlertDescription>{problem}</AlertDescription>
          </Alert>
        )}
      </div>
    </SectionFrame>
  )
}

function SortablePhoto({
  photo,
  index,
  count,
  disabled,
  busy,
  onCover,
  onMove,
  onRemove,
}: {
  photo: ShopImage
  index: number
  count: number
  disabled: boolean
  busy: boolean
  onCover: () => void
  onMove: (by: -1 | 1) => void
  onRemove: () => void
}) {
  const { ref, isDragSource } = useSortable({ id: photo.id, index, disabled })
  const label = `Foto ${index + 1} von ${count}${photo.isCover ? ', Titelbild' : ''}`
  return (
    <li
      ref={ref}
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      className={cn(
        'group relative aspect-square cursor-grab touch-manipulation select-none overflow-hidden rounded-xl bg-paper outline-none transition-shadow duration-150 focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 active:cursor-grabbing',
        isDragSource && 'opacity-60 shadow-[0_8px_28px_rgba(0,0,0,0.28)]',
      )}
    >
      <Image src={photo.url} alt="" fill unoptimized draggable={false} sizes="(min-width: 640px) 33vw, 50vw" className="pointer-events-none object-cover" />
      {photo.isCover && (
        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-snow px-3 py-1 text-xs font-semibold text-ink shadow-sm">
          <Star className="h-3 w-3 fill-ink" aria-hidden="true" /> Titelbild
        </span>
      )}
      <span
        aria-hidden="true"
        className="absolute bottom-2 left-2 hidden h-8 w-8 items-center justify-center rounded-full bg-snow/90 text-ink shadow-sm group-hover:flex"
      >
        <GripVertical className="h-4 w-4" />
      </span>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            size="icon"
            variant="secondary"
            disabled={disabled || busy}
            onPointerDown={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            className="absolute right-2 top-2 h-8 w-8 rounded-full bg-snow/95 shadow-sm hover:bg-snow"
            aria-label={`Aktionen für ${label}`}
          >
            {busy ? <LoadingDots label="Wird gespeichert" /> : <MoreHorizontal className="h-4 w-4" />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 rounded-xl">
          {!photo.isCover && (
            <DropdownMenuItem onSelect={onCover}>
              <Star className="mr-2 h-4 w-4" /> Als Titelbild
            </DropdownMenuItem>
          )}
          <DropdownMenuItem disabled={index === 0} onSelect={() => onMove(-1)}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Nach vorn
          </DropdownMenuItem>
          <DropdownMenuItem disabled={index === count - 1} onSelect={() => onMove(1)}>
            <ArrowRight className="mr-2 h-4 w-4" /> Nach hinten
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={onRemove} className="text-destructive focus:text-destructive">
            <Trash2 className="mr-2 h-4 w-4" /> Entfernen
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  )
}

// --- Portrait and logo -------------------------------------------------------------------

export function SingleImageSection({ kind }: { kind: 'portraet' | 'logo' }) {
  const { shop, apply, locked } = useEditor()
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
    const result = apply(await removeImage(image.id))
    setRemoving(false)
    if (!result.ok && result.code !== 'gesperrt') setProblem(result.message)
  }

  return (
    <SectionFrame section={kind} footer={<DoneBar />}>
      <div className="space-y-6">
        {item ? (
          <div className={kind === 'logo' ? 'w-40' : 'max-w-xs'}>
            <PendingTile item={item} round={kind === 'logo'} onRetry={() => uploads.retry(item)} onDiscard={() => uploads.discard(item.key)} />
          </div>
        ) : image ? (
          kind === 'logo' ? (
            <div className="flex flex-wrap items-end gap-6">
              <figure className="space-y-2 text-center">
                <Image
                  src={image.url}
                  alt="Dein Logo, rund"
                  width={160}
                  height={160}
                  unoptimized
                  className="h-40 w-40 rounded-full border border-linen bg-snow object-cover"
                />
                <figcaption className="text-sm text-pebble">Rund</figcaption>
              </figure>
              <figure className="space-y-2 text-center">
                <Image
                  src={image.url}
                  alt="Dein Logo, quadratisch"
                  width={112}
                  height={112}
                  unoptimized
                  className="h-28 w-28 rounded-xl border border-linen bg-snow object-cover"
                />
                <figcaption className="text-sm text-pebble">Quadratisch</figcaption>
              </figure>
            </div>
          ) : (
            <Image src={image.url} alt="Dein Porträt" width={480} height={600} unoptimized className="aspect-[4/5] w-full max-w-xs rounded-xl object-cover" />
          )
        ) : (
          <p className="rounded-xl bg-paper p-5 text-base text-pebble">Noch kein {what}. Das ist freiwillig.</p>
        )}

        <PickButtons
          onFiles={(files) => uploads.start(files.slice(0, 1))}
          accept={kind === 'logo' ? LOGO_ACCEPT : PHOTO_ACCEPT}
          disabled={locked || Boolean(item && !item.error)}
        />
        {image && (
          <Button
            type="button"
            variant="ghost"
            disabled={removing || locked}
            onClick={remove}
            className="h-auto rounded-md px-2 py-2 text-base font-semibold text-ink underline underline-offset-4"
          >
            {removing ? <LoadingDots label="Wird entfernt" /> : `${what} entfernen`}
          </Button>
        )}
        <p className="text-sm text-pebble">
          {kind === 'logo'
            ? 'JPG, PNG oder WebP, bis 5 MB. Ein neues Logo ersetzt das alte.'
            : 'JPG, PNG, WebP oder HEIC, bis 10 MB. Ein neues Bild ersetzt das alte.'}
        </p>
        {problem && (
          <Alert variant="destructive" role="alert" className="motion-safe:animate-fade-in">
            <AlertDescription>{problem}</AlertDescription>
          </Alert>
        )}
      </div>
    </SectionFrame>
  )
}
