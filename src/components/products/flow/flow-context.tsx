'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Toaster } from '@/components/ui/sonner'
import type { Product, ProductShop, StepSlug } from '@shared/products/product'
import { flowSteps } from '@shared/products/product'
import { editorHref, stepHref } from '../paths'
import { usePhotoUploads, type PhotoUploads } from '../use-photo-uploads'

/**
 * PROJ-10: Shared state of "Produkt einstellen" for all pages: the shop, the product (null
 * until the first photo is up), the photos on their way up (they keep going while the
 * seller moves to the next page) and the direction of the last move (for the slide).
 */

type Direction = 'forward' | 'back'

interface FlowValue {
  shop: ProductShop
  product: Product | null
  setProduct: (product: Product) => void
  /** Start over with a new product ("Weiteres Produkt einstellen") */
  reset: () => void
  uploads: PhotoUploads
  direction: Direction
  go: (slug: StepSlug, from: StepSlug, productId?: string | null) => void
  locked: boolean
  setLocked: (locked: boolean) => void
  /** True in the product editor: the same pages, but each saved on its own */
  editing: boolean
  /** Short note at the bottom of the screen (prototype "toast", shadcn Sonner), gone after a few seconds */
  notify: (text: string) => void
}

const FlowContext = React.createContext<FlowValue | null>(null)

export function useFlow() {
  const value = React.useContext(FlowContext)
  if (!value) throw new Error('useFlow outside FlowProvider')
  return value
}

export function FlowProvider({ shop, editing = false, children }: { shop: ProductShop; editing?: boolean; children: React.ReactNode }) {
  const router = useRouter()
  const [product, setProductState] = React.useState<Product | null>(null)
  const [direction, setDirection] = React.useState<Direction>('forward')
  const [locked, setLocked] = React.useState(false)

  // Keep the newest state (pages also hand in what the server loaded).
  const setProduct = React.useCallback((next: Product) => {
    setProductState((old) => (old && old.id === next.id && old.updatedAt > next.updatedAt ? old : next))
  }, [])

  const reset = React.useCallback(() => setProductState(null), [])

  const notify = React.useCallback((text: string) => {
    toast.dismiss()
    toast(text, { duration: 3200 })
  }, [])

  const uploads = usePhotoUploads({ product, onProduct: setProduct, onLocked: () => setLocked(true) })

  const go = React.useCallback(
    (slug: StepSlug, from: StepSlug, productId?: string | null) => {
      if (editing) {
        // In the editor the photos stay on one page; other moves open that area.
        const id = productId ?? product?.id
        if (slug === 'fotos' || slug === 'galerie' || !id) return
        router.push(editorHref(id, slug))
        return
      }
      const steps = flowSteps(product?.category ?? null, shop, product?.hasVariants ?? null).map((s) => s.slug)
      setDirection(steps.indexOf(slug) < steps.indexOf(from) ? 'back' : 'forward')
      router.push(stepHref(slug, productId ?? product?.id))
    },
    [router, product, shop, editing],
  )

  const value = React.useMemo(
    () => ({ shop, product, setProduct, reset, uploads, direction, go, locked, setLocked, editing, notify }),
    [shop, product, setProduct, reset, uploads, direction, go, locked, editing, notify],
  )
  return (
    <FlowContext.Provider value={value}>
      {children}
      {/* Above the footer, so a notice never covers "Weiter" (QA 2027-01-01) */}
      <Toaster
        position="bottom-center"
        offset={{ bottom: 104 }}
        mobileOffset={{ bottom: 96 }}
        toastOptions={{ classNames: { toast: 'group-[.toaster]:rounded-xl group-[.toaster]:border-0 group-[.toaster]:bg-ink group-[.toaster]:text-sm group-[.toaster]:text-snow' } }}
      />
    </FlowContext.Provider>
  )
}
