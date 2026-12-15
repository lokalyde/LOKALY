import { redirect } from 'next/navigation'
import type { SupabaseClient } from '@supabase/supabase-js'
import { rolesFromClaims } from '@shared/auth/roles'
import type { Shop } from '@shared/shop-editor/shop'
import {
  editorErrorWord,
  SHOP_MEDIA_BUCKET,
  shopFromState,
  shopMediaPath,
  SIGNED_URL_SECONDS,
  type EditorStateRow,
} from '@shared/shop-editor/state'
import { createClient } from '@/lib/supabase/server'

/**
 * PROJ-7: Loading the own shop for the editor (server only).
 * Access: signed in, merchant role, own shop with active access. The database function
 * shop_editor_state checks owner and access (locked access: 'gesperrt', immediately).
 * First open: the application photos are copied into shop-media and registered once.
 */

export type OwnShop = { kind: 'ok'; shop: Shop; today: string } | { kind: 'gesperrt' }
export type Loaded = OwnShop | { kind: 'kein-zugang' } | { kind: 'abgemeldet' }

const APPLICATION_BUCKET = 'trade-documents'

/** Reads the shop with the caller's session (also used after every change). */
export async function readOwnShop(supabase: SupabaseClient): Promise<Loaded> {
  const { data: claimsData } = await supabase.auth.getClaims()
  const claims = claimsData?.claims
  const userId = typeof claims?.sub === 'string' ? claims.sub : null
  if (!userId) return { kind: 'abgemeldet' }
  if (!rolesFromClaims(claims).includes('merchant')) return { kind: 'kein-zugang' }

  let state = await editorState(supabase)
  if (state === 'gesperrt') return { kind: 'gesperrt' }
  if (!state) return { kind: 'kein-zugang' }

  if (state.pending_photos) {
    await copyApplicationPhotos(supabase, userId, state.pending_photos)
    state = await editorState(supabase)
    if (state === 'gesperrt') return { kind: 'gesperrt' }
    if (!state) return { kind: 'kein-zugang' }
  }

  const urls = await signedUrls(supabase, state.images.map((i) => i.storage_path))
  return { kind: 'ok', shop: shopFromState(state, (path) => urls.get(path) ?? ''), today: state.today }
}

async function editorState(supabase: SupabaseClient): Promise<EditorStateRow | null | 'gesperrt'> {
  const { data, error } = await supabase.rpc('shop_editor_state')
  if (error) {
    if (editorErrorWord(error) === 'gesperrt') return 'gesperrt'
    throw error
  }
  return (data as EditorStateRow | null) ?? null
}

async function signedUrls(supabase: SupabaseClient, paths: string[]): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  if (!paths.length) return map
  const { data, error } = await supabase.storage.from(SHOP_MEDIA_BUCKET).createSignedUrls(paths, SIGNED_URL_SECONDS)
  if (error) throw error
  for (const item of data ?? []) if (item.path && item.signedUrl) map.set(item.path, item.signedUrl)
  return map
}

/**
 * Copies the application photos into the shop's own folder (the application files stay
 * as proof for the review) and registers them. A photo that cannot be copied is left out.
 * Two tabs at once: only the first registration counts, the other removes its copies.
 */
async function copyApplicationPhotos(supabase: SupabaseClient, userId: string, sources: string[]) {
  const items: { source: string; path: string }[] = []
  for (const source of sources.slice(0, 10)) {
    const type = source.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg'
    const path = shopMediaPath(userId, type, crypto.randomUUID())
    const { error } = await supabase.storage.from(APPLICATION_BUCKET).copy(source, path, { destinationBucket: SHOP_MEDIA_BUCKET })
    if (error) {
      console.error('[ladenseite] Antragsfoto nicht kopiert', error.message)
      continue
    }
    items.push({ source, path })
  }
  const { data: done, error } = await supabase.rpc('shop_init_images', { p_items: items })
  if (error || done !== true) {
    if (error) console.error('[ladenseite] Antragsfotos nicht übernommen', error.message)
    if (items.length) await supabase.storage.from(SHOP_MEDIA_BUCKET).remove(items.map((i) => i.path))
  }
}

export async function loadOwnShop(): Promise<OwnShop> {
  const loaded = await readOwnShop(await createClient())
  if (loaded.kind === 'abgemeldet') redirect('/anmelden?weiter=/konto/laden')
  if (loaded.kind === 'kein-zugang') redirect('/konto/einstellungen')
  return loaded
}
