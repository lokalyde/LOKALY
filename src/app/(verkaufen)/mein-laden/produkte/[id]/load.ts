import { redirect } from 'next/navigation'
import { readOwnProduct } from '@shared/products/client'
import { FLOW_PATH, PRODUCTS_PATH } from '@/components/products/paths'
import { createClient } from '@/lib/supabase/server'

/** PROJ-10: The product for the editor; unknown ones go to the list, drafts back into "Produkt einstellen". */
export async function loadEditedProduct(id: string) {
  const loaded = await readOwnProduct(await createClient(), id).catch(() => null)
  if (!loaded || loaded.kind !== 'ok') redirect(PRODUCTS_PATH)
  if (loaded.product.status === 'entwurf') redirect(`${FLOW_PATH}?id=${id}`)
  return loaded.product
}
