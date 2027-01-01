import { router } from 'expo-router'
import * as React from 'react'
import { PHOTOS_MAX, type Product, type ProductShop, type StepSlug } from '@shared/products/product'
import type { ProductResult } from '@shared/products/state'
import { online, products, uploadProductPhoto, useProductCache } from '@/lib/products'
import { FileProblem, type Picked } from '@/lib/shop-image'

/**
 * PROJ-10 (App): Shared state of "Produkt einstellen" and of the product editor: the shop,
 * the product (null until the first photo is up) and the photos on their way up (they keep
 * going while the seller moves to the next screen).
 */

export interface PendingPhoto {
  key: string
  picked: Picked
  state: 'laeuft' | 'fehler' | 'fertig'
  error: string | null
  /** The camera strip shows only its own photos */
  source: 'kamera' | 'galerie'
  /** Once registered: its id in the product (to discard it from the camera strip) */
  imageId: string | null
}

const UPLOAD_FAILED = 'Hochladen hat nicht geklappt. Bitte versuche es erneut.'

/** Every photo is scaled and uploaded right away, one after another; the first one creates the draft. */
function usePhotoUploads({ product, onProduct, onLocked }: { product: Product | null; onProduct: (p: Product) => void; onLocked: () => void }) {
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
      const path = await uploadProductPhoto(item.picked)
      const known = current.current
      const result: ProductResult = await online(() => (known ? products.addImage(known.id, path) : products.create(path)))
      if (result.ok) {
        current.current = result.value
        onProduct(result.value)
        const image = result.value.images.find((i) => i.path === path)
        return update(item.key, { state: 'fertig', imageId: image?.id ?? null })
      }
      if (result.code === 'gesperrt') {
        onLocked()
        return setPending([])
      }
      error = result.message
    } catch (e) {
      error = e instanceof FileProblem ? e.message : UPLOAD_FAILED
    }
    update(item.key, { state: 'fehler', error })
  }

  /** How many photos may still be added. */
  const room = PHOTOS_MAX - (product?.images.length ?? 0) - pending.filter((p) => p.state === 'laeuft').length

  function start(files: Picked[], source: PendingPhoto['source']) {
    setNote(null)
    const free = Math.max(0, room)
    if (files.length > free) {
      setNote(free ? `Höchstens ${PHOTOS_MAX} Fotos pro Produkt. Es wurden nur ${free} übernommen.` : `Höchstens ${PHOTOS_MAX} Fotos pro Produkt. Es ist kein Platz mehr frei.`)
    }
    const items: PendingPhoto[] = files.slice(0, free).map((picked) => ({
      key: `${Date.now()}-${Math.random()}`,
      picked,
      state: 'laeuft',
      error: null,
      source,
      imageId: null,
    }))
    if (!items.length) return
    setPending((p) => [...p.filter((x) => x.state !== 'fertig' || x.source === 'kamera'), ...items])
    // One after another keeps the order the photos were taken or chosen in.
    for (const item of items) chain.current = chain.current.then(() => upload(item))
  }

  function retry(item: PendingPhoto) {
    chain.current = chain.current.then(() => upload(item))
  }

  const discard = (key: string) => setPending((list) => list.filter((p) => p.key !== key))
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

interface FlowValue {
  shop: ProductShop
  product: Product | null
  setProduct: (product: Product) => void
  /** Start over with a new product ("Weiteres Produkt einstellen") */
  reset: () => void
  uploads: PhotoUploads
  go: (slug: StepSlug, from: StepSlug, productId?: string | null) => void
  locked: boolean
  setLocked: (locked: boolean) => void
  /** True in the product editor: the same questions, but each area saved on its own */
  editing: boolean
}

const STEP_ORDER: StepSlug[] = ['start', 'fotos', 'galerie', 'name', 'kategorie', 'alkohol', 'lebensmittel', 'fuellmenge', 'material', 'preis', 'tags', 'ausfuehrungen', 'merkmale', 'varianten', 'versand', 'ueberpruefen', 'fertig']

const FlowContext = React.createContext<FlowValue | null>(null)

export function useFlow() {
  const value = React.useContext(FlowContext)
  if (!value) throw new Error('useFlow outside FlowProvider')
  return value
}

export const flowHref = (slug: StepSlug, id?: string | null) =>
  ({ pathname: '/produkt-einstellen/[schritt]', params: id ? { schritt: slug, id } : { schritt: slug } }) as const

export const editorHref = (id: string, area?: string) =>
  area ? ({ pathname: '/produkte/[id]/[bereich]', params: { id, bereich: area } } as const) : ({ pathname: '/produkte/[id]', params: { id } } as const)

/** Back to the list of products (from the flow, which lies above the tabs). */
export const leaveFlow = () => router.dismissTo('/produkte')

export function FlowProvider({ shop, editing = false, children }: { shop: ProductShop; editing?: boolean; children: React.ReactNode }) {
  const cache = useProductCache()
  const [product, setProductState] = React.useState<Product | null>(null)
  const [locked, setLockedState] = React.useState(false)

  // Keep the newest state (screens also hand in what they loaded).
  const setProduct = React.useCallback(
    (next: Product) => {
      setProductState((old) => (old && old.id === next.id && old.updatedAt > next.updatedAt ? old : next))
      cache.put(next)
    },
    [cache],
  )

  const setLocked = React.useCallback(
    (value: boolean) => {
      setLockedState(value)
      if (value) cache.lock()
    },
    [cache],
  )

  const reset = React.useCallback(() => setProductState(null), [])
  const uploads = usePhotoUploads({ product, onProduct: setProduct, onLocked: () => setLocked(true) })

  const go = React.useCallback(
    (slug: StepSlug, from: StepSlug, productId?: string | null) => {
      const id = productId ?? product?.id ?? null
      if (editing) {
        // In the editor the photos stay on one screen; other moves open that area.
        if (slug === 'fotos' || slug === 'galerie' || !id) return
        router.push(editorHref(id, slug))
        return
      }
      // The fixed order of all pages (a new category may add pages the old one did not have).
      const back = STEP_ORDER.indexOf(slug) < STEP_ORDER.indexOf(from)
      if (back && router.canGoBack()) router.back()
      else router.push(flowHref(slug, id))
    },
    [product, editing],
  )

  const value = React.useMemo(
    () => ({ shop, product, setProduct, reset, uploads, go, locked, setLocked, editing }),
    [shop, product, setProduct, reset, uploads, go, locked, setLocked, editing],
  )
  return <FlowContext.Provider value={value}>{children}</FlowContext.Provider>
}
