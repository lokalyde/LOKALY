'use client'

import * as React from 'react'
import { flushSync } from 'react-dom'
import { DragDropProvider, DragOverlay, useDraggable, useDroppable } from '@dnd-kit/react'
import { ArrowLeft, ArrowLeftRight, ArrowRight, GripVertical, Image as ImageIcon, MoreHorizontal, Plus, RotateCw, Star, Trash2, X } from 'lucide-react'
import type { ProductImage } from '@shared/products/product'
import { FadeImage } from '@/components/fade-image'
import { LoadingDots } from '@/components/loading-dots'
import { GLASS_LABEL } from '@/components/three-d'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import type { PendingPhoto } from './use-photo-uploads'

/**
 * PROJ-10: The photos of a product (flow page "Deine Fotos" and the editor): drag a photo onto
 * another to swap the two (mouse, finger, keyboard), menu with "Als Titelbild", "Nach vorn",
 * "Nach hinten", "Entfernen". The first photo is the title photo. Photos on their way up
 * show faded with three dots, or the problem with "Erneut versuchen".
 */

/** Swap glide: like a card being set down, a short ease-out with a soft landing. */
const GLIDE = 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)'

export function PhotoGrid({
  images,
  pending,
  disabled,
  busyId,
  canAdd,
  onAdd,
  onReorder,
  onRemove,
  onRetry,
  onDiscard,
  hero,
}: {
  /** Prototype layout: four columns, the title photo twice as big (flow page "Deine Fotos") */
  hero?: boolean
  images: ProductImage[]
  pending: PendingPhoto[]
  disabled?: boolean
  /** Photo whose change is being saved */
  busyId?: string | null
  canAdd: boolean
  onAdd: () => void
  onReorder: (ids: string[], announce: string) => void
  onRemove: (image: ProductImage) => void
  onRetry: (item: PendingPhoto) => void
  onDiscard: (key: string) => void
}) {
  const serverOrder = images.map((i) => i.id)
  // Photos keep their place and role while one is dragged; only when it is dropped onto another
  // photo do the two swap places, gliding there (FLIP). The order stays until the server confirms.
  const [order, setOrder] = React.useState(serverOrder)
  const [seen, setSeen] = React.useState(serverOrder.join())
  const [dragId, setDragId] = React.useState<string | null>(null)
  const listRef = React.useRef<HTMLUListElement>(null)
  const from = React.useRef<Map<string, DOMRect> | null>(null)
  if (seen !== serverOrder.join() && dragId === null) {
    setSeen(serverOrder.join())
    setOrder(serverOrder)
  }
  const byId = new Map(images.map((i) => [i.id, i]))
  const shown = order.map((id) => byId.get(id)).filter((i): i is ProductImage => !!i)

  function tiles() {
    return Array.from(listRef.current?.querySelectorAll<HTMLElement>('[data-photo]') ?? [])
  }

  /** Remember where every photo is now, then change the order: the layout effect lets them glide. */
  function reorder(next: string[], announce: string, overrides?: Map<string, DOMRect>) {
    const rects = new Map<string, DOMRect>()
    for (const el of tiles()) rects.set(el.dataset.photo!, el.getBoundingClientRect())
    overrides?.forEach((rect, id) => rects.set(id, rect))
    from.current = rects
    setOrder(next)
    onReorder(next, announce)
  }

  React.useLayoutEffect(() => {
    const rects = from.current
    if (!rects) return
    from.current = null
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    for (const el of tiles()) {
      const old = rects.get(el.dataset.photo!)
      if (!old) continue
      const now = el.getBoundingClientRect()
      const dx = old.left - now.left
      const dy = old.top - now.top
      const scale = now.width ? old.width / now.width : 1
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(scale - 1) < 0.01) continue
      el.style.transition = 'none'
      el.style.transformOrigin = '0 0'
      el.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`
      el.style.zIndex = '10'
      void el.getBoundingClientRect()
      el.style.transition = GLIDE
      el.style.transform = ''
      const done = (e: TransitionEvent) => {
        // Only the tile's own glide, not the hover reactions of the layer inside it
        if (e.target !== el || e.propertyName !== 'transform') return
        el.removeEventListener('transitionend', done)
        el.style.transition = ''
        el.style.transformOrigin = ''
        el.style.zIndex = ''
      }
      el.addEventListener('transitionend', done)
    }
  }, [order])

  function swap(a: string, b: string, overrides?: Map<string, DOMRect>) {
    const i = order.indexOf(a)
    const j = order.indexOf(b)
    if (i < 0 || j < 0 || i === j) return
    const next = [...order]
    next[i] = b
    next[j] = a
    const announce =
      j === 0 ? `Foto ${i + 1} ist jetzt das Titelbild.` : i === 0 ? `Foto ${j + 1} ist jetzt das Titelbild.` : `Foto ${i + 1} und Foto ${j + 1} haben die Plätze getauscht.`
    reorder(next, announce, overrides)
  }

  function move(id: string, by: -1 | 1) {
    const at = order.indexOf(id)
    const to = at + by
    if (to < 0 || to >= order.length) return
    const next = [...order]
    next.splice(at, 1)
    next.splice(to, 0, id)
    reorder(next, `Foto ${at + 1} steht jetzt an Stelle ${to + 1}.`)
  }

  const dragged = dragId ? byId.get(dragId) : undefined
  return (
    <DragDropProvider
      onDragStart={(event) => setDragId(String(event.operation.source?.id ?? ''))}
      onDragEnd={(event) => {
        const source = event.operation.source?.id
        const target = event.operation.target?.id
        // The photo lands from where it was let go (the floating copy), not from its old place.
        const overlay = document.querySelector<HTMLElement>('[data-photo-overlay]')
        const landing = overlay ? new Map([[String(source), overlay.getBoundingClientRect()]]) : undefined
        const drop = () => {
          setDragId(null)
          if (event.canceled || source == null || target == null || source === target) return
          swap(String(source), String(target), landing)
        }
        // dnd-kit runs this handler inside a React transition, which renders late; the drop
        // should land at once, so it renders right after, outside the transition.
        queueMicrotask(() => flushSync(drop))
      }}
    >
      <ul
        ref={listRef}
        className={cn('grid grid-cols-2 gap-3 sm:gap-4', hero ? 'md:grid-cols-4' : 'sm:grid-cols-3')}
        aria-label="Deine Fotos. Zum Tauschen ein Foto auf ein anderes ziehen, oder mit Leertaste aufnehmen, mit den Pfeiltasten auf ein anderes Foto bewegen und mit Leertaste ablegen."
      >
        {shown.map((image, index) => (
          <PhotoTile
            key={image.id}
            image={image}
            index={index}
            count={images.length}
            hero={!!hero}
            dragging={dragId !== null}
            disabled={!!disabled}
            busy={busyId === image.id}
            onCover={() => swap(image.id, order[0])}
            onMove={(by) => move(image.id, by)}
            onRemove={() => onRemove(image)}
          />
        ))}
        {pending.map((item) => (
          <li key={item.key}>
            <PendingTile item={item} onRetry={() => onRetry(item)} onDiscard={() => onDiscard(item.key)} />
          </li>
        ))}
        {canAdd && !disabled && (
          <li>
            <button
              type="button"
              onClick={onAdd}
              className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-mist text-ink transition-colors hover:border-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="h-6 w-6" aria-hidden="true" />
              <span className="text-sm font-medium">Fotos hinzufügen</span>
            </button>
          </li>
        )}
      </ul>
      <DragOverlay dropAnimation={null}>
        {dragged ? (
          <div
            data-photo-overlay
            className="relative h-full w-full cursor-grabbing overflow-hidden rounded-2xl bg-paper shadow-[0_18px_40px_rgba(0,0,0,0.25),0_6px_14px_rgba(0,0,0,0.12)] motion-safe:animate-lift"
          >
            <FadeImage src={dragged.url} alt="" fill unoptimized draggable={false} sizes="33vw" className="pointer-events-none object-cover" />
          </div>
        ) : null}
      </DragOverlay>
    </DragDropProvider>
  )
}

function PhotoTile({
  image,
  index,
  count,
  hero,
  dragging,
  disabled,
  busy,
  onCover,
  onMove,
  onRemove,
}: {
  image: ProductImage
  index: number
  count: number
  hero: boolean
  /** Some photo is being dragged */
  dragging: boolean
  disabled: boolean
  busy: boolean
  onCover: () => void
  onMove: (by: -1 | 1) => void
  onRemove: () => void
}) {
  const { ref: dragRef, isDragSource } = useDraggable({ id: image.id, disabled })
  const { ref: dropRef, isDropTarget } = useDroppable({ id: image.id, disabled })
  const ref = React.useCallback(
    (el: HTMLLIElement | null) => {
      dragRef(el)
      dropRef(el)
    },
    [dragRef, dropRef],
  )
  const isTitle = index === 0
  const target = isDropTarget && !isDragSource
  const label = `Foto ${index + 1} von ${count}${isTitle ? ', Titelbild' : ''}`
  return (
    <li
      ref={ref}
      data-photo={image.id}
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      className={cn(
        'group relative aspect-square cursor-grab touch-manipulation select-none rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 active:cursor-grabbing',
        hero && isTitle && 'col-span-2 row-span-2',
      )}
    >
      {/* Inner layer: the hover and "drop here" reactions, so they never fight the swap glide on the tile */}
      <div
        className={cn(
          'relative h-full w-full overflow-hidden rounded-2xl bg-paper transition-[transform,opacity] [transition-duration:220ms] [transition-timing-function:cubic-bezier(0.34,1.3,0.5,1)] motion-reduce:transition-none',
          isDragSource && 'opacity-30',
          target && 'scale-[0.94]',
        )}
      >
        <FadeImage src={image.url} alt="" fill unoptimized draggable={false} sizes={hero && isTitle ? '(min-width: 768px) 50vw, 100vw' : '(min-width: 640px) 33vw, 50vw'} className="pointer-events-none object-cover" />
        {isTitle && <span className={cn('absolute left-2 top-2 inline-flex items-center', GLASS_LABEL)}>Titelbild</span>}
        {target && (
          <span aria-hidden="true" className="absolute inset-0 flex items-end justify-center bg-ink/20 pb-3 motion-safe:animate-fade-in">
            <span className={cn('inline-flex items-center gap-1.5', GLASS_LABEL)}>
              <ArrowLeftRight className="h-3.5 w-3.5" />
              {isTitle ? 'Als Titelbild tauschen' : 'Tauschen'}
            </span>
          </span>
        )}
        {!dragging && (
          <span aria-hidden="true" className="absolute bottom-2 left-2 hidden h-8 w-8 items-center justify-center rounded-full bg-snow/90 text-ink shadow-sm group-hover:flex">
            <GripVertical className="h-4 w-4" />
          </span>
        )}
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
      </div>
    </li>
  )
}

/** A photo on its way up: its preview, faded, with three dots – or the problem. */
function PendingTile({ item, onRetry, onDiscard }: { item: PendingPhoto; onRetry: () => void; onDiscard: () => void }) {
  return (
    <div className="relative flex aspect-square h-full w-full items-center justify-center overflow-hidden rounded-2xl bg-paper text-center motion-safe:animate-fade-in">
      {item.preview ? (
        // eslint-disable-next-line @next/next/no-img-element -- local preview of a file being uploaded
        <img src={item.preview} alt="" className={cn('absolute inset-0 h-full w-full object-cover', item.state === 'fehler' ? 'opacity-20' : 'opacity-40')} />
      ) : (
        item.state !== 'fehler' && <ImageIcon className="absolute h-6 w-6 text-pebble opacity-40" aria-hidden="true" />
      )}
      {item.state === 'fehler' ? (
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
