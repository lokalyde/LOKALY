import { createClient } from '@supabase/supabase-js'
import { SHOP_MEDIA_BUCKET } from '@shared/shop-editor/state'
import { getPublicEnv } from '@/lib/env'
import { createAdminClient } from '@/lib/supabase/admin'

/**
 * PROJ-7: Public address of a shop picture (/laden-bilder/<id>).
 * The pictures lie in the private storage shop-media. On every request the database
 * (public_shop_image) checks that the picture belongs to a published, active shop;
 * otherwise "not found". Short caching: after going offline, being locked or deleted
 * the picture disappears within a few minutes.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const CACHE_SECONDS = 300

function notFound() {
  return new Response('Nicht gefunden', { status: 404, headers: { 'Cache-Control': 'public, max-age=60' } })
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!UUID.test(id)) return notFound()

  // Asked as a visitor (no sign-in): the function only answers for public pictures.
  const { supabaseUrl, supabasePublishableKey } = getPublicEnv()
  const visitor = createClient(supabaseUrl, supabasePublishableKey, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data, error } = await visitor.rpc('public_shop_image', { p_id: id })
  if (error) {
    console.error('[laden-bilder] Abfrage fehlgeschlagen', error.message)
    return new Response('Fehler', { status: 500, headers: { 'Cache-Control': 'no-store' } })
  }
  const image = data as { path: string; mime: string } | null
  if (!image) return notFound()

  const { data: file, error: downloadError } = await createAdminClient().storage.from(SHOP_MEDIA_BUCKET).download(image.path)
  if (downloadError || !file) return notFound()

  return new Response(file, {
    headers: {
      'Content-Type': image.mime,
      'Cache-Control': `public, max-age=${CACHE_SECONDS}`,
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
