'use client'

import * as React from 'react'
import { Check, RefreshCw, X } from 'lucide-react'
import { PHOTOS_MAX } from '@shared/products/product'
import { LoadingDots } from '@/components/loading-dots'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import type { PhotoUploads } from './use-photo-uploads'

/**
 * PROJ-10: Camera in the browser, as in the prototype: live picture, shutter, switching
 * front/back, a strip of the photos just taken (each can be discarded) and "Fertig".
 * Every photo is uploaded right away. Where the browser gives no camera access, `onFallback`
 * opens the device's own camera or photo picker instead.
 */
export function CameraDialog({
  open,
  onOpenChange,
  uploads,
  photoCount,
  onFallback,
  onDiscardImage,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  uploads: PhotoUploads
  /** Photos already in the product */
  photoCount: number
  onFallback: (reason: string) => void
  /** Removes a photo that is already uploaded (from the strip) */
  onDiscardImage: (imageId: string) => Promise<void>
}) {
  const video = React.useRef<HTMLVideoElement>(null)
  const stream = React.useRef<MediaStream | null>(null)
  const [facing, setFacing] = React.useState<'environment' | 'user'>('environment')
  const [ready, setReady] = React.useState(false)
  const [removing, setRemoving] = React.useState<string | null>(null)
  const strip = uploads.all.filter((p) => p.source === 'kamera')
  const full = uploads.room <= 0
  const total = photoCount + uploads.open.filter((p) => p.state === 'laeuft').length

  const stop = React.useCallback(() => {
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
    setReady(false)
  }, [])

  React.useEffect(() => {
    if (!open) return stop()
    let cancelled = false
    async function start() {
      stop()
      if (!navigator.mediaDevices?.getUserMedia) {
        onOpenChange(false)
        return onFallback('Kein direkter Kamerazugriff möglich. Wir öffnen stattdessen die Kamera bzw. Fotoauswahl deines Geräts.')
      }
      try {
        const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1920 } }, audio: false })
        if (cancelled) return media.getTracks().forEach((t) => t.stop())
        stream.current = media
        if (video.current) {
          video.current.srcObject = media
          await video.current.play().catch(() => undefined)
        }
        setReady(true)
      } catch {
        if (cancelled) return
        onOpenChange(false)
        onFallback('Die Kamera ließ sich nicht öffnen. Wir öffnen stattdessen die Kamera bzw. Fotoauswahl deines Geräts.')
      }
    }
    void start()
    return () => {
      cancelled = true
    }
    // onFallback / onOpenChange are callbacks of the parent; the camera restarts only on open or switch
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, facing, stop])

  React.useEffect(() => stop, [stop])

  function shoot() {
    const v = video.current
    if (!v || !v.videoWidth || full) return
    const canvas = document.createElement('canvas')
    canvas.width = v.videoWidth
    canvas.height = v.videoHeight
    canvas.getContext('2d')?.drawImage(v, 0, 0)
    canvas.toBlob(
      (blob) => {
        if (!blob) return
        uploads.start([new File([blob], `kamera-${Date.now()}.jpg`, { type: 'image/jpeg' })], 'kamera')
      },
      'image/jpeg',
      0.9,
    )
  }

  async function discard(key: string, imageId: string | null) {
    if (!imageId) return uploads.discard(key)
    setRemoving(key)
    await onDiscardImage(imageId)
    setRemoving(null)
    uploads.discard(key)
  }

  function close(next: boolean) {
    if (!next) uploads.clearFinished()
    onOpenChange(next)
  }

  const message = full
    ? `Höchstens ${PHOTOS_MAX} Fotos erreicht.`
    : strip.length
      ? `${strip.length} ${strip.length === 1 ? 'Foto' : 'Fotos'} aufgenommen. Jedes Foto wird sofort hochgeladen.`
      : 'Tippe auf den Auslöser, um ein Foto aufzunehmen.'

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="flex h-dvh max-h-dvh w-screen max-w-none flex-col gap-0 rounded-none border-0 bg-ink p-0 text-snow sm:h-[min(860px,94dvh)] sm:w-[min(720px,94vw)] sm:rounded-2xl [&>button]:hidden">
        <DialogTitle className="sr-only">Kamera</DialogTitle>
        <DialogDescription className="sr-only">{message}</DialogDescription>
        <div className="relative min-h-0 flex-1 overflow-hidden sm:rounded-t-2xl">
          <video ref={video} autoPlay playsInline muted className="h-full w-full object-cover" />
          {!ready && (
            <div className="absolute inset-0 flex items-center justify-center text-snow">
              <LoadingDots label="Kamera wird geöffnet" />
            </div>
          )}
          <span className="absolute left-4 top-4 rounded-full bg-ink/60 px-3 py-1 text-sm font-medium tabular-nums">
            {Math.min(total, PHOTOS_MAX)} / {PHOTOS_MAX}
          </span>
          <button
            type="button"
            onClick={() => close(false)}
            aria-label="Kamera schließen"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-ink/60 text-snow transition-colors hover:bg-ink/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-snow"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-4">
          <ul className="flex min-h-16 gap-2 overflow-x-auto" aria-label="Aufgenommene Fotos" aria-live="polite">
            {strip.length === 0 && <li className="self-center text-sm text-mist">Aufgenommene Fotos erscheinen hier.</li>}
            {strip.map((item, i) => (
              <li key={item.key} className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-pebble motion-safe:animate-fade-in">
                {item.preview ? (
                  // eslint-disable-next-line @next/next/no-img-element -- local preview of a photo just taken
                  <img src={item.preview} alt={`Aufgenommenes Foto ${i + 1}`} className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center" aria-label={`Foto ${i + 1} hochgeladen`}>
                    <Check className="h-5 w-5" aria-hidden="true" />
                  </span>
                )}
                {item.state === 'laeuft' && <span className="absolute inset-0 flex items-center justify-center bg-ink/40"><LoadingDots label="Wird hochgeladen" /></span>}
                {item.state === 'fehler' && <span className="absolute inset-x-0 bottom-0 bg-destructive px-1 text-center text-[10px]">Fehler</span>}
                <button
                  type="button"
                  disabled={removing === item.key || item.state === 'laeuft'}
                  onClick={() => discard(item.key, item.imageId)}
                  aria-label={`Foto ${i + 1} verwerfen`}
                  className="absolute right-0.5 top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink/70 text-snow disabled:opacity-50"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <p className="text-center text-sm text-mist" role="status">
            {message}
          </p>
          <div className="grid grid-cols-3 items-center">
            <span />
            <button
              type="button"
              onClick={shoot}
              disabled={!ready || full}
              aria-label="Foto aufnehmen"
              className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full border-4 border-snow transition-transform active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-snow focus-visible:ring-offset-2 focus-visible:ring-offset-ink disabled:opacity-40"
            >
              <span className="h-14 w-14 rounded-full bg-snow" aria-hidden="true" />
            </button>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))}
                aria-label="Kamera wechseln"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-snow/15 text-snow transition-colors hover:bg-snow/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-snow"
              >
                <RefreshCw className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
          <Button type="button" onClick={() => close(false)} className="h-12 w-full rounded-lg bg-snow text-base font-semibold text-ink hover:bg-paper">
            Fertig
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
