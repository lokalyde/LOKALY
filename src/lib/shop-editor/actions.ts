'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { SupabaseClient } from '@supabase/supabase-js'
import { fieldProblems, isFormSection, sectionSchemas, type FormSection } from '@shared/shop-editor/schemas'
import { FAILED_MESSAGE, LOCKED_MESSAGE, type EditorResult, type ImageKind, type SpecialDraft } from '@shared/shop-editor/shop'
import { editorErrorResult, editorErrorWord, SHOP_MEDIA_BUCKET, SHOP_MEDIA_PATH, type ErrorContext } from '@shared/shop-editor/state'
import { createClient } from '@/lib/supabase/server'
import { readOwnShop } from './data'

/**
 * PROJ-7: Saving in the shop editor, one server action per step. Inputs are checked with
 * Zod first; the database functions (shop_*) then check owner, active access and all
 * rules again. After a change the whole shop is read again and returned.
 */

/** A refusal of a shop_* function (the word it raised). */
class Refused extends Error {
  constructor(
    readonly word: string | null,
    readonly ctx: ErrorContext = {},
  ) {
    super(word ?? 'failed')
  }
}

async function rpc<T = unknown>(supabase: SupabaseClient, fn: string, args: Record<string, unknown> = {}, ctx: ErrorContext = {}): Promise<T> {
  const { data, error } = await supabase.rpc(fn, args)
  if (error) {
    const word = editorErrorWord(error)
    if (!word) console.error(`[ladenseite] ${fn} fehlgeschlagen`, error.message)
    throw new Refused(word, ctx)
  }
  return data as T
}

/** Files the database no longer uses (replaced or removed pictures). Best effort. */
async function removeFiles(supabase: SupabaseClient, paths: (string | null | undefined)[]) {
  const list = paths.filter((p): p is string => typeof p === 'string' && SHOP_MEDIA_PATH.test(p))
  if (!list.length) return
  const { error } = await supabase.storage.from(SHOP_MEDIA_BUCKET).remove(list)
  // Left-over files are removed by the daily cleanup.
  if (error) console.error('[ladenseite] Datei nicht gelöscht', error.message)
}

async function change(fn: (supabase: SupabaseClient) => Promise<void>, message?: string): Promise<EditorResult> {
  const supabase = await createClient()
  try {
    await fn(supabase)
  } catch (error) {
    if (!(error instanceof Refused)) {
      console.error('[ladenseite] Speichern fehlgeschlagen', error)
      return { ok: false, code: 'failed', message: FAILED_MESSAGE }
    }
    return refusal(supabase, error)
  }
  revalidatePath('/konto/laden', 'layout')
  try {
    const loaded = await readOwnShop(supabase)
    if (loaded.kind !== 'ok') return { ok: false, code: 'gesperrt', message: LOCKED_MESSAGE }
    return { ok: true, shop: loaded.shop, message }
  } catch (error) {
    console.error('[ladenseite] Neu laden fehlgeschlagen', error)
    return { ok: false, code: 'failed', message: 'Gespeichert, aber die Anzeige konnte nicht aktualisiert werden. Bitte lade die Seite neu.' }
  }
}

/** Explains a refusal with the current state (conflict, missing fields, special days). */
async function refusal(supabase: SupabaseClient, error: Refused): Promise<EditorResult> {
  const result = editorErrorResult(error.word, error.ctx)
  if (result.ok || result.code === 'gesperrt' || result.code === 'failed' || result.code === 'invalid') return result
  try {
    const loaded = await readOwnShop(supabase)
    if (loaded.kind !== 'ok') return { ok: false, code: 'gesperrt', message: LOCKED_MESSAGE }
    return editorErrorResult(error.word, { ...error.ctx, shop: loaded.shop, today: loaded.today })
  } catch {
    return result
  }
}

// --- Sections with a form -----------------------------------------------------------

const base = z.record(z.string(), z.unknown())

export async function saveSection(section: FormSection, values: unknown, before: unknown, force = false): Promise<EditorResult> {
  if (!isFormSection(section)) return { ok: false, code: 'invalid', message: 'Unbekannter Bereich.' }
  const parsed = sectionSchemas[section].safeParse(values)
  if (!parsed.success) {
    return { ok: false, code: 'invalid', message: 'Bitte prüfe deine Eingaben.', fields: fieldProblems(parsed.error) }
  }
  const parsedBefore = base.safeParse(before)
  if (!parsedBefore.success) return { ok: false, code: 'invalid', message: 'Bitte lade die Seite neu.' }
  return change(async (supabase) => {
    await rpc(supabase, 'shop_save_section', {
      p_section: section,
      p_values: parsed.data,
      p_before: parsedBefore.data,
      p_force: force === true,
    })
  }, 'Gespeichert.')
}

// --- Pictures ---------------------------------------------------------------------------

const imageKind = z.enum(['galerie', 'portraet', 'logo'])
const id = z.string().uuid()
const GONE_IMAGE = 'Dieses Bild gibt es nicht mehr.'

/** Registers a picture the device has uploaded into its shop-media folder. */
export async function addImage(kind: ImageKind, path: string): Promise<EditorResult> {
  const parsed = z.object({ kind: imageKind, path: z.string().regex(SHOP_MEDIA_PATH) }).safeParse({ kind, path })
  if (!parsed.success) return { ok: false, code: 'invalid', message: 'Bitte wähle ein anderes Bild.' }
  return change(async (supabase) => {
    try {
      const added = await rpc<{ removed: string | null }>(supabase, 'shop_add_image', { p_kind: parsed.data.kind, p_path: parsed.data.path })
      await removeFiles(supabase, [added?.removed])
    } catch (error) {
      // Not registered: the uploaded file is not needed.
      await removeFiles(supabase, [parsed.data.path])
      throw error
    }
  })
}

export async function removeImage(imageId: string): Promise<EditorResult> {
  if (!id.safeParse(imageId).success) return { ok: false, code: 'invalid', message: GONE_IMAGE }
  return change(async (supabase) => {
    const path = await rpc<string>(supabase, 'shop_remove_image', { p_id: imageId }, { goneMessage: GONE_IMAGE })
    await removeFiles(supabase, [path])
  })
}

export async function reorderGallery(ids: string[]): Promise<EditorResult> {
  if (!z.array(id).max(10).safeParse(ids).success) return { ok: false, code: 'invalid', message: 'Ungültige Reihenfolge.' }
  return change(async (supabase) => {
    await rpc(supabase, 'shop_reorder_images', { p_ids: ids })
  })
}

export async function setCover(imageId: string): Promise<EditorResult> {
  if (!id.safeParse(imageId).success) return { ok: false, code: 'invalid', message: GONE_IMAGE }
  return change(async (supabase) => {
    await rpc(supabase, 'shop_set_cover', { p_id: imageId }, { goneMessage: GONE_IMAGE })
  }, 'Titelbild festgelegt.')
}

// --- Special days -----------------------------------------------------------------------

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
const GONE_ENTRY = 'Diesen Eintrag gibt es nicht mehr.'

export async function saveSpecialDay(entry: SpecialDraft): Promise<EditorResult> {
  const parsed = specialSchema.safeParse(entry)
  if (!parsed.success) return { ok: false, code: 'invalid', message: 'Bitte prüfe Datum, Uhrzeiten und Hinweis.' }
  const value = parsed.data
  // A holiday is always closed; a closed day has no hours.
  const clean: SpecialDraft = {
    ...value,
    closed: value.kind === 'urlaub' ? true : value.closed,
    ranges: value.kind === 'urlaub' || value.closed ? [] : value.ranges,
  }
  return change(async (supabase) => {
    await rpc(supabase, 'shop_save_special_day', { p_entry: clean }, { entry: clean, goneMessage: GONE_ENTRY })
  }, 'Gespeichert.')
}

export async function deleteSpecialDay(entryId: string): Promise<EditorResult> {
  if (!id.safeParse(entryId).success) return { ok: false, code: 'invalid', message: GONE_ENTRY }
  return change(async (supabase) => {
    await rpc(supabase, 'shop_delete_special_day', { p_id: entryId })
  }, 'Gelöscht.')
}

// --- Visibility -------------------------------------------------------------------------

export async function publishShop(): Promise<EditorResult> {
  return change(async (supabase) => {
    await rpc(supabase, 'shop_publish')
  }, 'Dein Laden ist veröffentlicht.')
}

export async function unpublishShop(): Promise<EditorResult> {
  return change(async (supabase) => {
    await rpc(supabase, 'shop_unpublish')
  }, 'Dein Laden ist offline. Deine Angaben bleiben erhalten.')
}
