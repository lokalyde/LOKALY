import { redirect } from 'next/navigation'
import { rolesFromClaims } from '@shared/auth/roles'
import { berlinToday, type Shop } from '@shared/shop-editor/shop'
import { createClient } from '@/lib/supabase/server'
import { mockState, shopFromDraft, type DraftRow, type MockShop } from './mock'

/**
 * PROJ-7: Loading the own shop for the editor (server only).
 * Access: signed in, merchant role, shop readable. The shop row is only readable while
 * its access is "aktiv" (PROJ-6 rule), so a merchant without a readable shop is locked.
 * FRONTEND STAGE: edits live in mock.ts, started from the real shop draft.
 * /backend switches to the database functions; the returned shapes stay the same.
 */

export type OwnShop = { kind: 'ok'; shop: Shop; today: string } | { kind: 'gesperrt' }

const DRAFT_COLUMNS =
  'id, name, street, house_number, postal_code, city, phone, opening_hours, opening_hours_note, highlights, main_craft, extra_crafts, other_craft, story, photo_paths, visibility'

export type Access = { kind: 'ok'; userId: string; record: MockShop } | { kind: 'gesperrt' } | { kind: 'kein-zugang' } | { kind: 'abgemeldet' }

/** Who is asking and whether they may edit. Used by the pages and by every action. */
export async function ownShopAccess(): Promise<Access> {
  const supabase = await createClient()
  const { data: claimsData } = await supabase.auth.getClaims()
  const claims = claimsData?.claims
  const userId = typeof claims?.sub === 'string' ? claims.sub : null
  if (!userId) return { kind: 'abgemeldet' }
  if (!rolesFromClaims(claims).includes('merchant')) return { kind: 'kein-zugang' }

  const { data: row, error } = await supabase.from('shops').select(DRAFT_COLUMNS).eq('owner_id', userId).maybeSingle<DraftRow>()
  if (error) throw error
  // Merchant role (can be up to an hour old) but no readable shop: access was withdrawn.
  if (!row) return { kind: 'gesperrt' }

  const state = mockState()
  state.shops[userId] ??= { shop: shopFromDraft(row), history: [] }
  return { kind: 'ok', userId, record: state.shops[userId] }
}

export async function loadOwnShop(): Promise<OwnShop> {
  const access = await ownShopAccess()
  if (access.kind === 'abgemeldet') redirect('/anmelden?weiter=/konto/laden')
  if (access.kind === 'kein-zugang') redirect('/konto/einstellungen')
  if (access.kind === 'gesperrt') return { kind: 'gesperrt' }
  return { kind: 'ok', shop: structuredClone(access.record.shop), today: berlinToday() }
}
