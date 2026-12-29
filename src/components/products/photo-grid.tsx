'use client'

import * as React from 'react'
import { DragDropProvider } from '@dnd-kit/react'
import { isSortable, useSortable } from '@dnd-kit/react/sortable'
import { ArrowLeft, ArrowRight, GripVertical, Image as ImageIcon, MoreHorizontal, Plus, RotateCw, Star, Trash2, X } from 'lucide-react'
import type { ProductImage } from '@shared/products/product'
import { FadeImage } from '@/components/fade-image'
import { LoadingDots } from '@/components/loading-dots'
import { GLASS_LABEL } from '@/components/three-d'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import type { PendingPhoto } from './use-photo-uploads'

/**
 * PROJ-10: The photos of a product (flow page "Deine Fotos" and the editor), like the shop
 * photos: drag to sort (mouse, finger, keyboard), menu with "Als Titelbild", "Nach vorn",
 * "Nach hinten", "Entfernen". The first photo is the title photo. Photos on their way up
 * show faded with three dots, or the problem with "Erneut versuchen".
 */

const SORT_TRANSITION = { duration: 420, easing: 'cubic-bezier(0.3, 0.7, 0.25, 1)', idle: true }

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
}: {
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
  const order = images.map((i) => i.id)

  function move(id: string, by: -1 | 1) {
    const from = order.indexOf(id)
    const to = from + by
    if (to < 0 || to >= order.length) return
    const next = [...order]
    next.splice(from, 1)
    next.splice(to, 0, id)
    onReorder(next, `Foto ${from + 1} steht jetzt an Stelle ${to + 1}.`)
  }

  return (
    <DragDropProvider
      onDragEnd={(event) => {
        if (event.canceled) return
        const { source } = event.operation
        if (!isSortable(source) || source.initialIndex === source.index) return
        const next = [...order]
        const [moved] = next.splice(source.initialIndex, 1)
        next.splice(source.index, 0, moved)
        onReorder(next, `Foto ${source.initialIndex + 1} steht jetzt an Stelle ${source.index + 1}.`)
      }}
    >
      {/* New key per order: drawn fresh after each move, so the DOM moved by the drag library
          and React never disagree (as for the shop photos). */}
      <ul
        key={order.join()}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4"
        aria-label="Deine Fotos. Zum Sortieren ein Foto ziehen oder mit Leertaste aufnehmen und mit den Pfeiltasten verschieben."
      >
        {images.map((image, index) => (
          <SortablePhoto
            key={image.id}
            image={image}
            index={index}
            count={images.length}
            disabled={!!disabled}
            busy={busyId === image.id}
            onCover={() => onReorder([image.id, ...order.filter((id) => id !== image.id)], `Foto ${index + 1} ist jetzt das Titelbild.`)}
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
    </DragDropProvider>
  )
}

function SortablePhoto({
  image,
  index,
  count,
  disabled,
  busy,
  onCover,
  onMove,
  onRemove,
}: {
  image: ProductImage
  index: number
  count: number
  disabled: boolean
  busy: boolean
  onCover: () => void
  onMove: (by: -1 | 1) => void
  onRemove: () => void
}) {
  const { ref, isDragSource } = useSortable({ id: image.id, index, disabled, transition: SORT_TRANSITION })
  const isTitle = index === 0
  const label = `Foto ${index + 1} von ${count}${isTitle ? ', Titelbild' : ''}`
  return (
    <li
      ref={ref}
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      className={cn(
        'group relative aspect-square cursor-grab touch-manipulation select-none overflow-hidden rounded-2xl bg-paper outline-none transition-[box-shadow,transform] [transition-duration:250ms] [transition-timing-function:cubic-bezier(0.34,1.3,0.5,1)] focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 active:cursor-grabbing motion-reduce:transition-none',
        isDragSource && 'z-20 scale-[1.04] shadow-[0_14px_30px_rgba(0,0,0,0.22),0_4px_10px_rgba(0,0,0,0.12)]',
      )}
    >
      <FadeImage src={image.url} alt="" fill unoptimized draggable={false} sizes="(min-width: 640px) 33vw, 50vw" className="pointer-events-none object-cover" />
      {isTitle && <span className={cn('absolute left-2 top-2 inline-flex items-center', GLASS_LABEL)}>Titelbild</span>}
      <span aria-hidden="true" className="absolute bottom-2 left-2 hidden h-8 w-8 items-center justify-center rounded-full bg-snow/90 text-ink shadow-sm group-hover:flex">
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
              <Star className="mr-2 h-4 w-4" /> Als Titelbild (nach vorn)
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
