import { notFound, redirect } from 'next/navigation'
import { readOwnProduct } from '@shared/products/client'
import { isStepSlug } from '@shared/products/product'
import { Flow } from '@/components/products/flow/flow'
import { editorHref, PRODUCTS_PATH, stepHref } from '@/components/products/paths'
import { createClient } from '@/lib/supabase/server'

/**
 * PROJ-10: One page of "Produkt einstellen", e.g. /mein-laden/produkte/einstellen/preis?id=….
 * Before the first photo is up there is no product yet: only "start" and "fotos" work then.
 * A published product opens in the editor instead (except the page "fertig").
 */
export default async function ProductFlowStep({ params, searchParams }: { params: Promise<{ schritt: string }>; searchParams: Promise<{ id?: string }> }) {
  const [{ schritt }, { id }] = await Promise.all([params, searchParams])
  if (!isStepSlug(schritt)) notFound()
  if (!id) {
    if (schritt === 'start' || schritt === 'fotos') return <Flow slug={schritt} initialProduct={null} />
    redirect(stepHref('start'))
  }
  const loaded = await readOwnProduct(await createClient(), id).catch(() => null)
  if (!loaded || loaded.kind !== 'ok') redirect(PRODUCTS_PATH)
  if (loaded.product.status !== 'entwurf' && schritt !== 'fertig') redirect(editorHref(id))
  return <Flow slug={schritt} initialProduct={loaded.product} />
}
