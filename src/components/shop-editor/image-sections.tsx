'use client'

import * as React from 'react'
import Link from 'next/link'
import { DragDropProvider } from '@dnd-kit/react'
import { isSortable, useSortable } from '@dnd-kit/react/sortable'
import {
  ArrowLeft,
  ArrowRight,
  CalendarHeart,
  Camera,
  ChevronRight,
  GripVertical,
  Image as ImageIcon,
  Images,
  MoreHorizontal,
  Plus,
  RotateCw,
  Star,
  Trash2,
  UserRound,
  X,
} from 'lucide-react'
import { gallery, GALLERY_MAX, logo, portrait, type ImageKind, type ShopImage } from '@shared/shop-editor/shop'
import { SpotlightButton } from '@/components/auth/spotlight-button'
import { FadeImage } from '@/components/fade-image'
import { LoadingDots } from '@/components/loading-dots'
import { ResponsivePanel } from '@/components/seller/responsive-panel'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { addImage, removeImage, reorderGallery, setCover } from '@/lib/shop-editor/actions'
import { FileProblem, prepareShopImage, uploadShopImage } from '@/lib/shop-editor/image'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'
import { GLASS_LABEL } from '@/components/three-d'
import { useEditor } from './editor-provider'
import { sinceLabel } from '@shared/seller/editor-cards'
import { EmptyState } from './empty-state'
import { BioBlock } from './bio-block'
import { InterestsBlock } from './interests-block'
import { ProfileQuestionsBlock } from './profile-questions-block'
import { DoneBar, headingButton, SectionFrame } from './section-frame'

/**
 * PROJ-7: Pictures of the shop. Every step (add, remove, sort, cover) is saved right away,
 * the new order when the photo is dropped.
 */

const PHOTO_ACCEPT = 'image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif'
const LOGO_ACCEPT = 'image/jpeg,image/png,image/webp'

interface Pending {
  key: string
  file: File
  /** Local preview while uploading (empty if the browser cannot show the file, e.g. HEIC) */
  preview: string
  error: string | null
}

/** Uploads with "Erneut versuchen"; a half-done upload never shows as a picture. */
function useUploads(kind: ImageKind, onProblem: (message: string | null) => void) {
  const { apply } = useEditor()
  const [pending, setPending] = React.useState<Pending[]>([])

  const forget = (item: Pending) => item.preview && URL.revokeObjectURL(item.preview)

  async function upload(item: Pending) {
    setPending((list) => list.map((p) => (p.key === item.key ? { ...p, error: null } : p)))
    let error: string
    try {
      const blob = await prepareShopImage(kind, item.file)
      const path = await uploadShopImage(blob)
      const result = apply(await addImage(kind, path))
      if (result.ok) {
        forget(item)
        return setPending((list) => list.filter((p) => p.key !== item.key))
      }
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
      preview: canPreview(file) ? URL.createObjectURL(file) : '',
      error: null,
    }))
    setPending((p) => [...p, ...items])
    // One after another keeps the order the photos were chosen in.
    void items.reduce((chain, item) => chain.then(() => upload(item)), Promise.resolve())
  }

  const discard = (key: string) =>
    setPending((list) => {
      list.filter((p) => p.key === key).forEach(forget)
      return list.filter((p) => p.key !== key)
    })
  return { pending, start, retry: upload, discard }
}

const canPreview = (file: File) => /^image\/(jpeg|png|webp|gif)$/.test(file.type)

/**
 * Window "Fotos hinzufügen" like Airbnb's upload dialog: drop photos onto the field or
 * browse; on phones also "Foto aufnehmen". Chosen photos show as small previews first and
 * are only uploaded with "Hochladen".
 */
function UploadDialog({
  open,
  onOpenChange,
  title,
  accept,
  max,
  hint,
  onUpload,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  accept: string
  /** How many pictures may still be added (1 = a single picture that replaces the old one) */
  max: number
  hint: string
  onUpload: (files: File[]) => void
}) {
  const mobile = useIsMobile()
  const picker = React.useRef<HTMLInputElement>(null)
  const camera = React.useRef<HTMLInputElement>(null)
  const [chosen, setChosen] = React.useState<{ file: File; preview: string }[]>([])
  const [over, setOver] = React.useState(false)
  const [note, setNote] = React.useState<string | null>(null)
  const multiple = max > 1

  // Fresh start every time the window opens; previews are freed when it closes.
  React.useEffect(() => {
    if (open) return
    setChosen((list) => {
      list.forEach((c) => c.preview && URL.revokeObjectURL(c.preview))
      return []
    })
    setNote(null)
  }, [open])

  function add(files: File[]) {
    const images = files.filter((f) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name))
    if (!images.length) return setNote('Bitte wähle Fotos aus (JPG, PNG, WebP oder HEIC).')
    setChosen((list) => {
      const next = multiple ? [...list] : []
      list.filter(() => !multiple).forEach((c) => c.preview && URL.revokeObjectURL(c.preview))
      for (const file of images) {
        if (next.length >= max) {
          setNote(`Du kannst noch ${max} ${max === 1 ? 'Foto' : 'Fotos'} hinzufügen.`)
          break
        }
        next.push({ file, preview: canPreview(file) ? URL.createObjectURL(file) : '' })
      }
      return next
    })
  }

  function take(input: HTMLInputElement) {
    if (input.files?.length) add(Array.from(input.files))
    input.value = ''
  }

  function drop(index: number) {
    setChosen((list) => {
      const gone = list[index]
      if (gone?.preview) URL.revokeObjectURL(gone.preview)
      return list.filter((_, i) => i !== index)
    })
  }

  const count = chosen.length
  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={count ? `${count} ${count === 1 ? 'Foto' : 'Fotos'} ausgewählt` : 'Noch nichts ausgewählt'}
      desktop="dialog"
      footer={
        <div className="flex items-center justify-between gap-4">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="h-11 rounded-lg px-3 text-base font-semibold text-ink underline-offset-4 hover:bg-paper hover:underline">
            Abbrechen
          </Button>
          <SpotlightButton
            type="button"
            disabled={!count}
            onClick={() => {
              onUpload(chosen.map((c) => c.file))
              onOpenChange(false)
            }}
            className="h-11 min-w-[128px] rounded-lg px-6 text-base font-semibold"
          >
            Hochladen
          </SpotlightButton>
        </div>
      }
    >
      <div className="space-y-4 py-2">
        {count > 0 && (
          <ul className="grid grid-cols-3 gap-2">
            {chosen.map((c, i) => (
              <li key={c.preview || `${c.file.name}-${i}`} className="relative aspect-square overflow-hidden rounded-xl bg-paper motion-safe:animate-fade-in">
                {c.preview ? (
                  // eslint-disable-next-line @next/next/no-img-element -- local preview of a chosen file
                  <img src={c.preview} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full w-full flex-col items-center justify-center gap-1 p-2 text-center text-xs text-pebble">
                    <ImageIcon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                    <span className="line-clamp-2 break-all">{c.file.name}</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => drop(i)}
                  aria-label={`${c.file.name} wieder entfernen`}
                  className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-snow/95 text-ink shadow-sm transition-transform duration-150 hover:bg-snow active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {(multiple ? count < max : count === 0) && (
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setOver(true)
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault()
              setOver(false)
              add(Array.from(e.dataTransfer.files))
            }}
            className={cn(
              'flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 text-center transition-colors duration-150',
              // Taller on phones and tablets in portrait, filling the sheet (two thirds of the screen, 2026-12-22)
              count ? 'py-6 max-lg:min-h-[200px]' : 'py-10 max-lg:min-h-[min(320px,32dvh)]',
              over ? 'border-ink bg-paper' : 'border-mist',
            )}
          >
            <Images className="h-8 w-8 text-ink" strokeWidth={1.25} aria-hidden="true" />
            {mobile ? (
              <div className="mt-4 grid w-full gap-2">
                <Button type="button" onClick={() => camera.current?.click()} className="h-12 rounded-lg text-base font-semibold">
                  <Camera className="h-5 w-5" aria-hidden="true" /> Foto aufnehmen
                </Button>
                <Button type="button" variant="secondary" onClick={() => picker.current?.click()} className="h-12 rounded-lg bg-paper text-base font-semibold text-ink hover:bg-linen">
                  Aus Galerie wählen
                </Button>
              </div>
            ) : (
              <>
                <p className="mt-3 text-lg font-medium text-ink">{count ? 'Weitere hier ablegen' : 'Hier ablegen'}</p>
                <p className="mt-1 text-sm text-pebble">oder durchsuche deine Fotos</p>
                <Button type="button" onClick={() => picker.current?.click()} className="mt-5 h-11 rounded-lg px-6 text-base font-semibold">
                  Durchsuchen
                </Button>
              </>
            )}
          </div>
        )}
        {note && (
          <p role="alert" className="text-sm font-medium text-destructive motion-safe:animate-fade-in">
            {note}
          </p>
        )}
        <p className="text-xs text-pebble">{hint}</p>
        <input ref={picker} type="file" accept={accept} multiple={multiple} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => take(e.target)} />
        <input ref={camera} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => take(e.target)} />
      </div>
    </ResponsivePanel>
  )
}

/** A photo on its way up: its preview, faded, with the three dots – or the problem. */
function PendingTile({ item, onRetry, onDiscard, round }: { item: Pending; onRetry: () => void; onDiscard: () => void; round?: boolean }) {
  return (
    <div
      className={cn(
        'relative flex h-full w-full items-center justify-center overflow-hidden bg-paper text-center motion-safe:animate-fade-in',
        round ? 'rounded-full' : 'aspect-square rounded-2xl',
      )}
    >
      {item.preview && (
        // eslint-disable-next-line @next/next/no-img-element -- local preview of a file being uploaded
        <img src={item.preview} alt="" className={cn('absolute inset-0 h-full w-full object-cover', item.error ? 'opacity-20' : 'opacity-40')} />
      )}
      {item.error ? (
        <div className="relative flex flex-col items-center gap-2 p-3">
          <p className="text-sm font-medium text-destructive" role="alert">
            {item.error}
          </p>
          <div className="flex gap-2">
            <Button type="button" size="sm" variant="outline" onClick={onRetry} className="bg-snow">
              <RotateCw className="mr-1.5 h-3.5 w-3.5" /> Erneut versuchen
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={onDiscard} aria-label={`${item.file.name} verwerfen`} className="bg-snow/80">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <LoadingDots label="Wird hochgeladen" className="relative text-ink" />
      )}
    </div>
  )
}

// --- Gallery ------------------------------------------------------------------------------

export function PhotosSection() {
  const { shop, apply, locked } = useEditor()
  const [problem, setProblem] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState<string | null>(null)
  const [adding, setAdding] = React.useState(false)
  const saved = gallery(shop)
  // Order shown while dragging and until the server answered.
  const [order, setOrder] = React.useState<string[]>(() => saved.map((p) => p.id))
  const savedKey = saved.map((p) => p.id).join()
  React.useEffect(() => setOrder(savedKey ? savedKey.split(',') : []), [savedKey])
  const photos = order.map((id) => saved.find((p) => p.id === id)).filter((p): p is ShopImage => Boolean(p))
  const uploads = useUploads('galerie', setProblem)
  const room = GALLERY_MAX - saved.length - uploads.pending.filter((p) => !p.error).length
  const [announce, setAnnounce] = React.useState('')

  // The first photo is always the title photo (founder's decision 2026-12-22). Until /backend
  // sets the database flag together with the order, the page moves the flag after the first one.
  const first = saved[0]
  const synced = React.useRef<string | null>(null)
  React.useEffect(() => {
    if (!first || first.isCover || locked || synced.current === first.id) return
    synced.current = first.id
    void setCover(first.id).then((result) => {
      apply(result)
      if (!result.ok) synced.current = null
    })
  }, [first, locked, apply])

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

  const empty = photos.length === 0 && uploads.pending.length === 0
  const canAdd = room > 0 && !locked

  return (
    <SectionFrame
      section="fotos"
      footer={<DoneBar note={`${saved.length} von ${GALLERY_MAX} Fotos`} />}
      actions={
        !empty && (
          <>
            {/* Placeholder (founder's request 2026-12-23): no function yet, the button only holds its place. */}
            <button type="button" className={cn(headingButton, 'px-4')}>
              Fotos sortieren
            </button>
            <button type="button" onClick={() => setAdding(true)} disabled={!canAdd} aria-label="Fotos hinzufügen" title="Fotos hinzufügen" className={headingButton}>
              <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          </>
        )
      }
    >
      <div className="space-y-6">
        {empty ? (
          <EmptyState
            icon={Images}
            title="Noch keine Fotos"
            text="Ein Foto brauchst du mindestens, um deinen Laden zu veröffentlichen. Am besten zeigst du Laden, Werkstatt und deine Arbeit."
            action="Fotos hinzufügen"
            disabled={!canAdd}
            onAction={() => setAdding(true)}
          />
        ) : (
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
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4"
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
                  onCover={() => {
                    const next = [photo.id, ...order.filter((id) => id !== photo.id)]
                    void saveOrder(next, `Foto ${index + 1} ist jetzt das Titelfoto.`)
                  }}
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
        <p className="sr-only" aria-live="polite">
          {announce}
        </p>
        {problem && (
          <Alert variant="destructive" role="alert" className="motion-safe:animate-fade-in">
            <AlertDescription>{problem}</AlertDescription>
          </Alert>
        )}
      </div>
      <UploadDialog
        open={adding}
        onOpenChange={setAdding}
        title="Fotos hinzufügen"
        accept={PHOTO_ACCEPT}
        max={Math.max(room, 0)}
        hint="JPG, PNG, WebP oder HEIC, je bis 10 MB. Große Fotos verkleinern wir vor dem Hochladen."
        onUpload={uploads.start}
      />
    </SectionFrame>
  )
}

/**
 * Drag and drop of photos (founder's request 2026-12-23): the others glide aside softly and
 * a little slower; the photo in your hand lifts off. The library's own drop animation stays:
 * a custom one doubled photos together with the redrawn list (tested 2026-12-23).
 */
const SORT_TRANSITION = { duration: 420, easing: 'cubic-bezier(0.3, 0.7, 0.25, 1)', idle: true }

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
  const { ref, isDragSource } = useSortable({ id: photo.id, index, disabled, transition: SORT_TRANSITION })
  const isTitle = index === 0
  const label = `Foto ${index + 1} von ${count}${isTitle ? ', Titelfoto' : ''}`
  return (
    <li
      ref={ref}
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      className={cn(
        'group relative aspect-square cursor-grab touch-manipulation select-none overflow-hidden rounded-2xl bg-paper outline-none transition-[box-shadow,transform] [transition-duration:250ms] [transition-timing-function:cubic-bezier(0.34,1.3,0.5,1)] focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 active:cursor-grabbing motion-reduce:transition-none',
        // The photo in your hand lifts off (slightly bigger, soft shadow) so the swap is easy to follow.
        isDragSource && 'z-20 scale-[1.04] shadow-[0_14px_30px_rgba(0,0,0,0.22),0_4px_10px_rgba(0,0,0,0.12)]',
      )}
    >
      <FadeImage src={photo.url} alt="" fill unoptimized draggable={false} sizes="(min-width: 640px) 33vw, 50vw" className="pointer-events-none object-cover" />
      {isTitle && (
        // Label without an icon, slightly 3D in a subtle "liquid glass" look (2026-12-23)
        <span className={cn('absolute left-2 top-2 inline-flex items-center', GLASS_LABEL)}>
          Titelfoto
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
          {!isTitle && (
            <DropdownMenuItem onSelect={onCover}>
              <Star className="mr-2 h-4 w-4" /> Als Titelfoto (nach vorn)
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

/** A row like in Airbnb's host profile: icon, text, maybe an arrow; grey when hovered. */
const rowClass =
  '-mx-3 flex w-[calc(100%+24px)] items-center gap-4 rounded-xl px-3 py-4 text-left text-[15px] text-ink transition-colors duration-150 hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50'

export function SingleImageSection({ kind }: { kind: 'portraet' | 'logo' }) {
  const { shop, apply, locked, ownerFirstName } = useEditor()
  const [problem, setProblem] = React.useState<string | null>(null)
  const [removing, setRemoving] = React.useState(false)
  const [adding, setAdding] = React.useState(false)
  const image = kind === 'logo' ? logo(shop) : portrait(shop)
  const uploads = useUploads(kind, setProblem)
  const item = uploads.pending[uploads.pending.length - 1]
  const what = kind === 'logo' ? 'Logo' : 'Porträt'
  const year = shop.memberSince ? new Date(shop.memberSince).getFullYear() : null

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
      <div className="space-y-10">
        <div className="flex flex-wrap items-end gap-8">
          <div className="relative h-44 w-44 shrink-0">
            {item ? (
              <PendingTile item={item} round onRetry={() => uploads.retry(item)} onDiscard={() => uploads.discard(item.key)} />
            ) : image ? (
              <span className="block h-full w-full overflow-hidden rounded-full border border-linen bg-paper">
                <FadeImage key={image.id} src={image.url} alt={kind === 'logo' ? 'Dein Logo, rund' : 'Dein Porträt'} width={176} height={176} unoptimized className="h-full w-full object-cover" />
              </span>
            ) : kind === 'portraet' ? (
              <span className="flex h-full w-full items-center justify-center rounded-full bg-tealy/10 text-7xl font-semibold text-tealy" aria-hidden="true">
                {(ownerFirstName ?? '?').charAt(0).toUpperCase()}
              </span>
            ) : (
              <span className="flex h-full w-full items-center justify-center rounded-full border border-dashed border-mist bg-paper text-pebble" aria-hidden="true">
                <ImageIcon className="h-10 w-10" strokeWidth={1.25} />
              </span>
            )}
            {!item && (
              <button
                type="button"
                onClick={() => setAdding(true)}
                disabled={locked}
                className="absolute -bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-snow px-4 py-2 text-sm font-semibold text-ink shadow-[0_2px_10px_rgba(0,0,0,0.14)] transition-[box-shadow,transform] duration-150 hover:shadow-[0_4px_16px_rgba(0,0,0,0.18)] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 motion-reduce:active:scale-100"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                {image ? 'Ändern' : 'Hinzufügen'}
              </button>
            )}
          </div>
          {kind === 'logo' && image && !item && (
            <figure className="space-y-2 text-center">
              <FadeImage src={image.url} alt="Dein Logo, quadratisch" width={80} height={80} unoptimized className="h-20 w-20 rounded-xl border border-linen bg-snow object-cover" />
              <figcaption className="text-xs text-pebble">Quadratisch</figcaption>
            </figure>
          )}
        </div>

        <ul className="divide-y divide-linen border-y border-linen">
          {kind === 'portraet' && (
            <>
              <li>
                <Link href="/konto/einstellungen/persoenliche-daten" className={rowClass}>
                  <UserRound className="h-5 w-5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    {ownerFirstName ? (
                      <>
                        Dein Vorname: <span className="font-medium">{ownerFirstName}</span>
                      </>
                    ) : (
                      'Vorname hinzufügen'
                    )}
                    <span className="block text-sm text-pebble">Steht neben deinem Porträt. Du änderst ihn in den Kontoeinstellungen.</span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                </Link>
              </li>
              <li className="flex items-center gap-4 py-4 text-[15px] text-ink">
                <CalendarHeart className="h-5 w-5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>{sinceLabel(year)}</span>
              </li>
            </>
          )}
          {image && (
            <li>
              <button type="button" onClick={remove} disabled={removing || locked || Boolean(item)} className={rowClass}>
                <Trash2 className="h-5 w-5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span className="min-w-0 flex-1">{what} entfernen</span>
                {removing && <LoadingDots label="Wird entfernt" className="text-pebble" />}
              </button>
            </li>
          )}
          {!image && kind === 'logo' && <li className="py-4 text-[15px] text-pebble">Noch kein Logo. Das ist freiwillig.</li>}
        </ul>
        {!image && kind === 'portraet' && !item && <p className="-mt-4 text-sm text-pebble">Ein Porträt ist freiwillig. Ohne Foto zeigen wir den ersten Buchstaben deines Vornamens.</p>}
        {kind === 'portraet' && (
          <>
            <div className="border-t border-linen pt-10">
              <ProfileQuestionsBlock />
            </div>
            <div className="border-t border-linen pt-10">
              <BioBlock />
            </div>
            <div className="border-t border-linen pt-10">
              <InterestsBlock />
            </div>
          </>
        )}

        {problem && (
          <Alert variant="destructive" role="alert" className="motion-safe:animate-fade-in">
            <AlertDescription>{problem}</AlertDescription>
          </Alert>
        )}
      </div>
      <UploadDialog
        open={adding}
        onOpenChange={setAdding}
        title={image ? `${what} ändern` : `${what} hinzufügen`}
        accept={kind === 'logo' ? LOGO_ACCEPT : PHOTO_ACCEPT}
        max={1}
        hint={kind === 'logo' ? 'JPG, PNG oder WebP, bis 5 MB. Ein neues Logo ersetzt das alte.' : 'JPG, PNG, WebP oder HEIC, bis 10 MB. Ein neues Bild ersetzt das alte.'}
        onUpload={(files) => uploads.start(files.slice(0, 1))}
      />
    </SectionFrame>
  )
}
