import { redirect } from 'next/navigation'
import { readOwnShop as readShop, type EditorClient, type Loaded, type OwnShop } from '@shared/shop-editor/client'
import { createClient } from '@/lib/supabase/server'

/**
 * PROJ-7: Loading the own shop for the editor (server only). The logic is shared with the
 * app (shared/shop-editor/client.ts): access check, copying the application photos on
 * first open, signed picture addresses.
 */

export type { Loaded, OwnShop }

/** Reads the shop with the caller's session (also used after every change). */
export function readOwnShop(supabase: EditorClient): Promise<Loaded> {
  return readShop(supabase, () => crypto.randomUUID())
}

export async function loadOwnShop(): Promise<OwnShop> {
  const loaded = await readOwnShop(await createClient())
  if (loaded.kind === 'abgemeldet') redirect('/anmelden?weiter=/konto/laden')
  if (loaded.kind === 'kein-zugang') redirect('/konto/einstellungen')
  return loaded
}
