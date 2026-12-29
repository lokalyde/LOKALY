import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * PROJ-10: Since PROJ-10 a shop is published only with at least one product online.
 * Tests of earlier features (PROJ-7/8/9/52) give their sellers such a product, so they test
 * what they were written for. Inserted with the service key (test setup only; sellers change
 * products through the product_* functions). Weight and size are set, so a shipping shop
 * shows no "Versandangaben fehlen".
 */
export async function addOnlineProduct(svc: SupabaseClient, shopId: string, name = 'Becher Nordsee') {
  const { data, error } = await svc
    .from('products')
    .insert({
      shop_id: shopId,
      status: 'online',
      name,
      description: 'Handgedrehter Becher aus Steinzeug, innen glasiert, spülmaschinenfest.',
      category: 'keramik',
      price_cents: 2490,
      stock: 10,
      weight_g: 600,
      length_cm: 20,
      width_cm: 15,
      height_cm: 10,
      last_step: 'fertig',
      first_published_at: new Date().toISOString(),
    })
    .select('id')
    .single()
  if (error) throw new Error(`addOnlineProduct: ${error.message}`)
  return data.id as string
}
