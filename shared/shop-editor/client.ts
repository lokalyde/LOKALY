import { z } from 'zod'
import { rolesFromClaims } from '../auth/roles'
import { fieldProblems, isFormSection, sectionSchemas, type FormSection } from './schemas'
import { FAILED_MESSAGE, LOCKED_MESSAGE, type EditorResult, type ImageKind, type Shop, type SpecialDraft } from './shop'
import {
  editorErrorResult,
  editorErrorWord,
  SHOP_MEDIA_BUCKET,
  SHOP_MEDIA_PATH,
  shopFromState,
  shopMediaPath,
  SIGNED_URL_SECONDS,
  type EditorStateRow,
  type ErrorContext,
} from './state'

/**
 * PROJ-7: Talking to the database functions of the shop editor (shop_*), shared by the
 * website (server actions) and the app (directly, with the signed-in session).
 * Inputs are checked with Zod first; the database checks owner, active access and all
 * rules again. After a change the whole shop is read again and returned.
 */

// --- The parts of the Supabase client used here -----------------------------------------
// Web and app each have their own copy of supabase-js; a small structural type lets both
// pass their client without the two copies having to match.

interface DbError {
  code?: string
  message: string
}
type Answer<T> = PromiseLike<{ data: T | null; error: DbError | null }>

export interface EditorClient {
  rpc(fn: string, args?: Record<string, unknown>): PromiseLike<{ data: unknown; error: DbError | null }>
  storage: {
    from(bucket: string): {
      copy(from: string, to: string, options?: { destinationBucket?: string }): Answer<unknown>
      remove(paths: string[]): Answer<unknown>
      createSignedUrls(paths: string[], expiresIn: number): Answer<{ path: string | null; signedUrl: string | null }[]>
    }
  }
  auth: {
    getClaims(): PromiseLike<{ data: { claims: { sub?: unknown } & object } | null }>
  }
}

export interface EditorOptions {
  /** Random id for new files (web: crypto.randomUUID, app: expo-crypto). */
  newId: () => string
  /** Called after every successful change (web: refresh cached pages). */
  onChanged?: () => void
}

// --- Loading ---------------------------------------------------------------------------------

export type OwnShop = { kind: 'ok'; shop: Shop; today: string } | { kind: 'gesperrt' }
export type Loaded = OwnShop | { kind: 'kein-zugang' } | { kind: 'abgemeldet' }

const APPLICATION_BUCKET = 'trade-documents'

/**
 * Reads the own shop with the caller's session. Access: signed in, merchant role, own shop
 * with active access (shop_editor_state raises 'gesperrt' at once when it was withdrawn).
 * Without the role only "gesperrt" or "kein-zugang" comes back.
 * First open: the application photos are copied into shop-media and registered once.
 */
export async function readOwnShop(supabase: EditorClient, newId: () => string): Promise<Loaded> {
  const { data: claimsData } = await supabase.auth.getClaims()
  const claims = claimsData?.claims as Record<string, unknown> | undefined
  const userId = typeof claims?.sub === 'string' ? claims.sub : null
  if (!userId) return { kind: 'abgemeldet' }
  if (!rolesFromClaims(claims).includes('merchant')) {
    // Withdrawing the approval also takes the role away; such sellers still learn that their
    // shop is locked (red card on "Heute", PROJ-52 BUG-1). Nothing else is loaded for them.
    return (await editorState(supabase).catch(() => null)) === 'gesperrt' ? { kind: 'gesperrt' } : { kind: 'kein-zugang' }
  }

  let state = await editorState(supabase)
  if (state === 'gesperrt') return { kind: 'gesperrt' }
  if (!state) return { kind: 'kein-zugang' }

  if (state.pending_photos) {
    await copyApplicationPhotos(supabase, userId, state.pending_photos, newId)
    state = await editorState(supabase)
    if (state === 'gesperrt') return { kind: 'gesperrt' }
    if (!state) return { kind: 'kein-zugang' }
  }

  const urls = await signedUrls(supabase, state.images.map((i) => i.storage_path))
  return { kind: 'ok', shop: shopFromState(state, (path) => urls.get(path) ?? ''), today: state.today }
}

/**
 * PROJ-52: Address of the seller's own portrait ("Über dich"), for the round account button.
 * Null without a shop, without a portrait or when anything fails – the initial shows then.
 */
export async function readOwnPortraitUrl(supabase: EditorClient): Promise<string | null> {
  try {
    const state = await editorState(supabase)
    if (!state || state === 'gesperrt') return null
    const image = state.images.find((i) => i.kind === 'portraet')
    if (!image) return null
    return (await signedUrls(supabase, [image.storage_path])).get(image.storage_path) ?? null
  } catch {
    return null
  }
}

async function editorState(supabase: EditorClient): Promise<EditorStateRow | null | 'gesperrt'> {
  const { data, error } = await supabase.rpc('shop_editor_state')
  if (error) {
    if (editorErrorWord(error) === 'gesperrt') return 'gesperrt'
    throw new Error(error.message)
  }
  return (data as EditorStateRow | null) ?? null
}

async function signedUrls(supabase: EditorClient, paths: string[]): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  if (!paths.length) return map
  const { data, error } = await supabase.storage.from(SHOP_MEDIA_BUCKET).createSignedUrls(paths, SIGNED_URL_SECONDS)
  if (error) throw new Error(error.message)
  for (const item of data ?? []) if (item.path && item.signedUrl) map.set(item.path, item.signedUrl)
  return map
}

/**
 * Copies the application photos into the shop's own folder (the application files stay
 * as proof for the review) and registers them. A photo that cannot be copied is left out.
 * Two devices at once: only the first registration counts, the other removes its copies.
 */
async function copyApplicationPhotos(supabase: EditorClient, userId: string, sources: string[], newId: () => string) {
  const items: { source: string; path: string }[] = []
  for (const source of sources.slice(0, 10)) {
    const type = source.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg'
    const path = shopMediaPath(userId, type, newId())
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

// --- Changes ---------------------------------------------------------------------------------

/** A refusal of a shop_* function (the word it raised). */
class Refused extends Error {
  constructor(
    readonly word: string | null,
    readonly ctx: ErrorContext = {},
  ) {
    super(word ?? 'failed')
  }
}

const base = z.record(z.string(), z.unknown())
const imageKind = z.enum(['galerie', 'portraet', 'logo'])
const id = z.string().uuid()
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)
const specialSchema = z.object({
  id: id.optional(),
  kind: z.enum(['tag', 'urlaub']),
  from: date,
  to: date,
  closed: z.boolean(),
  ranges: z.array(z.object({ from: time, to: time })).max(2),
  note: z.string().trim().max(80),
})

const GONE_IMAGE = 'Dieses Bild gibt es nicht mehr.'
const GONE_ENTRY = 'Diesen Eintrag gibt es nicht mehr.'

export type EditorApi = ReturnType<typeof editorApi>

/** All changes of the shop editor, for one Supabase client (the signed-in person). */
export function editorApi(supabase: EditorClient, { newId, onChanged }: EditorOptions) {
  async function rpc<T = unknown>(fn: string, args: Record<string, unknown> = {}, ctx: ErrorContext = {}): Promise<T> {
    const { data, error } = await supabase.rpc(fn, args)
    if (error) {
      const word = editorErrorWord(error)
      if (!word) console.error(`[ladenseite] ${fn} fehlgeschlagen`, error.message)
      throw new Refused(word, ctx)
    }
    return data as T
  }

  /** Files the database no longer uses (replaced or removed pictures). Best effort. */
  async function removeFiles(paths: (string | null | undefined)[]) {
    const list = paths.filter((p): p is string => typeof p === 'string' && SHOP_MEDIA_PATH.test(p))
    if (!list.length) return
    const { error } = await supabase.storage.from(SHOP_MEDIA_BUCKET).remove(list)
    // Left-over files are removed by the daily cleanup.
    if (error) console.error('[ladenseite] Datei nicht gelöscht', error.message)
  }

  async function change(fn: () => Promise<void>, message?: string): Promise<EditorResult> {
    try {
      await fn()
    } catch (error) {
      if (!(error instanceof Refused)) {
        console.error('[ladenseite] Speichern fehlgeschlagen', error)
        return { ok: false, code: 'failed', message: FAILED_MESSAGE }
      }
      return refusal(error)
    }
    onChanged?.()
    try {
      const loaded = await readOwnShop(supabase, newId)
      if (loaded.kind !== 'ok') return { ok: false, code: 'gesperrt', message: LOCKED_MESSAGE }
      return { ok: true, shop: loaded.shop, message }
    } catch (error) {
      console.error('[ladenseite] Neu laden fehlgeschlagen', error)
      return { ok: false, code: 'failed', message: 'Gespeichert, aber die Anzeige konnte nicht aktualisiert werden. Bitte lade neu.' }
    }
  }

  /** Explains a refusal with the current state (conflict, missing fields, special days). */
  async function refusal(error: Refused): Promise<EditorResult> {
    const result = editorErrorResult(error.word, error.ctx)
    if (result.ok || result.code === 'gesperrt' || result.code === 'failed' || result.code === 'invalid') return result
    try {
      const loaded = await readOwnShop(supabase, newId)
      if (loaded.kind !== 'ok') return { ok: false, code: 'gesperrt', message: LOCKED_MESSAGE }
      return editorErrorResult(error.word, { ...error.ctx, shop: loaded.shop, today: loaded.today })
    } catch {
      return result
    }
  }

  return {
    /** Saves one section with a form; `before` is the state when it was opened. */
    async saveSection(section: FormSection, values: unknown, before: unknown, force = false): Promise<EditorResult> {
      if (!isFormSection(section)) return { ok: false, code: 'invalid', message: 'Unbekannter Bereich.' }
      const parsed = sectionSchemas[section].safeParse(values)
      if (!parsed.success) {
        return { ok: false, code: 'invalid', message: 'Bitte prüfe deine Eingaben.', fields: fieldProblems(parsed.error) }
      }
      const parsedBefore = base.safeParse(before)
      if (!parsedBefore.success) return { ok: false, code: 'invalid', message: 'Bitte lade neu.' }
      return change(async () => {
        await rpc('shop_save_section', {
          p_section: section,
          p_values: parsed.data,
          p_before: parsedBefore.data,
          p_force: force === true,
        })
      }, 'Gespeichert.')
    },

    /** Registers a picture the device has uploaded into its shop-media folder. */
    async addImage(kind: ImageKind, path: string): Promise<EditorResult> {
      const parsed = z.object({ kind: imageKind, path: z.string().regex(SHOP_MEDIA_PATH) }).safeParse({ kind, path })
      if (!parsed.success) return { ok: false, code: 'invalid', message: 'Bitte wähle ein anderes Bild.' }
      return change(async () => {
        try {
          const added = await rpc<{ removed: string | null }>('shop_add_image', { p_kind: parsed.data.kind, p_path: parsed.data.path })
          await removeFiles([added?.removed])
        } catch (error) {
          // Not registered: the uploaded file is not needed.
          await removeFiles([parsed.data.path])
          throw error
        }
      })
    },

    async removeImage(imageId: string): Promise<EditorResult> {
      if (!id.safeParse(imageId).success) return { ok: false, code: 'invalid', message: GONE_IMAGE }
      return change(async () => {
        const path = await rpc<string>('shop_remove_image', { p_id: imageId }, { goneMessage: GONE_IMAGE })
        await removeFiles([path])
      })
    },

    async reorderGallery(ids: string[]): Promise<EditorResult> {
      if (!z.array(id).max(10).safeParse(ids).success) return { ok: false, code: 'invalid', message: 'Ungültige Reihenfolge.' }
      return change(async () => {
        await rpc('shop_reorder_images', { p_ids: ids })
      })
    },

    async setCover(imageId: string): Promise<EditorResult> {
      if (!id.safeParse(imageId).success) return { ok: false, code: 'invalid', message: GONE_IMAGE }
      return change(async () => {
        await rpc('shop_set_cover', { p_id: imageId }, { goneMessage: GONE_IMAGE })
      }, 'Titelfoto festgelegt.')
    },

    async saveSpecialDay(entry: SpecialDraft): Promise<EditorResult> {
      const parsed = specialSchema.safeParse(entry)
      if (!parsed.success) return { ok: false, code: 'invalid', message: 'Bitte prüfe Datum, Uhrzeiten und Hinweis.' }
      const value = parsed.data
      // A holiday is always closed; a closed day has no hours.
      const clean: SpecialDraft = {
        ...value,
        closed: value.kind === 'urlaub' ? true : value.closed,
        ranges: value.kind === 'urlaub' || value.closed ? [] : value.ranges,
      }
      return change(async () => {
        await rpc('shop_save_special_day', { p_entry: clean }, { entry: clean, goneMessage: GONE_ENTRY })
      }, 'Gespeichert.')
    },

    async deleteSpecialDay(entryId: string): Promise<EditorResult> {
      if (!id.safeParse(entryId).success) return { ok: false, code: 'invalid', message: GONE_ENTRY }
      return change(async () => {
        await rpc('shop_delete_special_day', { p_id: entryId })
      }, 'Gelöscht.')
    },

    async publishShop(): Promise<EditorResult> {
      return change(async () => {
        await rpc('shop_publish')
      }, 'Dein Laden ist veröffentlicht.')
    },

    async unpublishShop(): Promise<EditorResult> {
      return change(async () => {
        await rpc('shop_unpublish')
      }, 'Dein Laden ist offline. Deine Angaben bleiben erhalten.')
    },
  }
}
