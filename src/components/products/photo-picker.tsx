'use client'

import * as React from 'react'
import { Camera, Images } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { CameraDialog } from './camera-dialog'
import type { PhotoUploads } from './use-photo-uploads'

const ACCEPT = 'image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif'

export interface PhotoPicker {
  openCamera: () => void
  openFiles: () => void
  cameraOpen: boolean
  /** The hidden inputs and the camera window; render once */
  element: React.ReactNode
}

/**
 * PROJ-10: "Kamera öffnen" and "Dateien auswählen" for product photos (flow and editor).
 * Without camera access in the browser, the device's own camera or picker opens instead.
 */
export function usePhotoPicker({
  uploads,
  photoCount,
  onDiscardImage,
  onCameraClosed,
}: {
  uploads: PhotoUploads
  photoCount: number
  onDiscardImage: (imageId: string) => Promise<void>
  onCameraClosed?: () => void
}): PhotoPicker {
  const files = React.useRef<HTMLInputElement>(null)
  const deviceCamera = React.useRef<HTMLInputElement>(null)
  const [cameraOpen, setCameraOpen] = React.useState(false)

  function take(input: HTMLInputElement, source: 'kamera' | 'dateien') {
    if (input.files?.length) uploads.start(Array.from(input.files), source)
    input.value = ''
  }

  const element = (
    <>
      <input ref={files} type="file" accept={ACCEPT} multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => take(e.target, 'dateien')} />
      <input ref={deviceCamera} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => take(e.target, 'dateien')} />
      <CameraDialog
        open={cameraOpen}
        onOpenChange={(open) => {
          setCameraOpen(open)
          if (!open) onCameraClosed?.()
        }}
        uploads={uploads}
        photoCount={photoCount}
        onDiscardImage={onDiscardImage}
        onFallback={(reason) => {
          uploads.setNote(reason)
          deviceCamera.current?.click()
        }}
      />
    </>
  )

  return { openCamera: () => setCameraOpen(true), openFiles: () => files.current?.click(), cameraOpen, element }
}

/** The two buttons, big (flow page "Fotos hinzufügen") or small (above the grid). */
/** size "stack": one below the other, full width, the second outlined (prototype photo page). */
export function PickerButtons({ picker, disabled, size = 'big' }: { picker: PhotoPicker; disabled?: boolean; size?: 'big' | 'small' | 'stack' }) {
  const big = size !== 'small'
  const stack = size === 'stack'
  return (
    <div className={cn('flex gap-3', stack ? 'flex-col' : big ? 'flex-col sm:flex-row' : 'flex-wrap')}>
      <Button type="button" onClick={picker.openCamera} disabled={disabled} className={cn('rounded-lg font-semibold', big ? 'h-12 px-6 text-base' : 'h-10 px-4 text-sm', stack && 'w-full')}>
        <Camera className="h-5 w-5" aria-hidden="true" /> Kamera öffnen
      </Button>
      <Button
        type="button"
        variant="secondary"
        onClick={picker.openFiles}
        disabled={disabled}
        className={cn(
          'rounded-lg font-semibold text-ink',
          stack ? 'h-12 w-full border border-ink bg-snow hover:bg-paper' : 'bg-paper hover:bg-linen',
          big ? 'px-6 text-base' : 'h-10 px-4 text-sm',
          big && !stack && 'h-12',
        )}
      >
        <Images className="h-5 w-5" aria-hidden="true" /> Dateien auswählen
      </Button>
    </div>
  )
}
