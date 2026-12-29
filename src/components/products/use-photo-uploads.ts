'use client'

import * as React from 'react'
import { PHOTOS_MAX, type Product } from '@shared/products/product'
import type { ProductResult } from '@shared/products/state'
import { addProductImage, createProduct } from '@/lib/products/actions'
import { FileProblem, prepareProductPhoto, uploadProductPhoto } from '@/lib/products/image'

/**
 * PROJ-10: Photos on their way up. Every photo (camera or files) is prepared and uploaded
 * right away, one after another, and then registered: the first one of a new product
 * creates the draft. Failed photos stay with "Erneut versuchen".
 */

export interface PendingPhoto {
  key: string
  file: File
  /** Local preview while uploading (empty if the browser cannot show the file, e.g. HEIC) */
  preview: string
  state: 'laeuft' | 'fehler' | 'fertig'
  error: string | null
  /** Where the photo came from (the camera strip shows its own) */
  source: 'kamera' | 'dateien'
  /** Once registered: its id in the product (to discard it from the camera strip) */
  imageId: string | null
}

const canPreview = (file: File) => /^image\/(jpeg|png|webp|gif)$/.test(file.type)

export function usePhotoUploads({
  product,
  onProduct,
  onLocked,
}: {
  product: Product | null
  /** A newer state of the product (or the new draft) */
  onProduct: (product: Product) => void
  onLocked?: () => void
}) {
  const [pending, setPending] = React.useState<PendingPhoto[]>([])
  const [note, setNote] = React.useState<string | null>(null)
  // The product as the queue knows it (the first upload creates it before the next one runs).
  const current = React.useRef<Product | null>(product)
  React.useEffect(() => {
    current.current = product
  }, [product])
  const chain = React.useRef<Promise<void>>(Promise.resolve())

  const update = (key: string, patch: Partial<PendingPhoto>) => setPending((list) => list.map((p) => (p.key === key ? { ...p, ...patch } : p)))

  async function upload(item: PendingPhoto) {
    update(item.key, { state: 'laeuft', error: null })
    let error: string
    try {
      const blob = await prepareProductPhoto(item.file)
      const path = await uploadProductPhoto(blob)
      const known = current.current
      const result: ProductResult = known ? await addProductImage(known.id, path) : await createProduct(path)
      if (result.ok) {
        current.current = result.value
        onProduct(result.value)
        const image = result.value.images.find((i) => i.path === path)
        if (item.preview) URL.revokeObjectURL(item.preview)
        return update(item.key, { state: 'fertig', imageId: image?.id ?? null, preview: '' })
      }
      if (result.code === 'gesperrt') {
        onLocked?.()
        return setPending([])
      }
      error = result.message
    } catch (e) {
      error = e instanceof FileProblem ? e.message : 'Hochladen hat nicht geklappt. Bitte versuche es erneut.'
    }
    update(item.key, { state: 'fehler', error })
  }

  /** How many photos may still be added. */
  const room = PHOTOS_MAX - (product?.images.length ?? 0) - pending.filter((p) => p.state === 'laeuft').length

  function start(files: File[], source: PendingPhoto['source']) {
    setNote(null)
    const images = files.filter((f) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name))
    if (images.length < files.length) setNote('Nur Fotos werden übernommen (JPG, PNG, WebP oder HEIC).')
    const free = Math.max(0, room)
    if (images.length > free) {
      setNote(free ? `Höchstens ${PHOTOS_MAX} Fotos pro Produkt. Es wurden nur ${free} übernommen.` : `Höchstens ${PHOTOS_MAX} Fotos pro Produkt. Es ist kein Platz mehr frei.`)
    }
    const items: PendingPhoto[] = images.slice(0, free).map((file) => ({
      key: `${Date.now()}-${Math.random()}`,
      file,
      preview: canPreview(file) ? URL.createObjectURL(file) : '',
      state: 'laeuft',
      error: null,
      source,
      imageId: null,
    }))
    if (!items.length) return
    setPending((p) => [...p.filter((x) => x.state !== 'fertig' || x.source === 'kamera'), ...items])
    // One after another keeps the order the photos were chosen in.
    for (const item of items) chain.current = chain.current.then(() => upload(item))
  }

  function retry(item: PendingPhoto) {
    chain.current = chain.current.then(() => upload(item))
  }

  const discard = (key: string) =>
    setPending((list) => {
      list.filter((p) => p.key === key && p.preview).forEach((p) => URL.revokeObjectURL(p.preview))
      return list.filter((p) => p.key !== key)
    })

  /** Forget the finished photos of the camera strip (when the camera closes). */
  const clearFinished = () => setPending((list) => list.filter((p) => p.state !== 'fertig'))

  return {
    /** Photos not yet in the product (uploading or failed) */
    open: pending.filter((p) => p.state !== 'fertig'),
    all: pending,
    room,
    note,
    setNote,
    start,
    retry,
    discard,
    clearFinished,
    busy: pending.some((p) => p.state === 'laeuft'),
  }
}

export type PhotoUploads = ReturnType<typeof usePhotoUploads>
