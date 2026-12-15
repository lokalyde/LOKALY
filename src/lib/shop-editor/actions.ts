'use server'

import { revalidatePath } from 'next/cache'
import { editorApi } from '@shared/shop-editor/client'
import type { FormSection } from '@shared/shop-editor/schemas'
import type { EditorResult, ImageKind, SpecialDraft } from '@shared/shop-editor/shop'
import { createClient } from '@/lib/supabase/server'

/**
 * PROJ-7: Saving in the shop editor, one server action per step. Checking, calling the
 * database functions (shop_*) and explaining refusals is shared with the app
 * (shared/shop-editor/client.ts). After a change the cached editor pages are refreshed.
 */

async function api() {
  return editorApi(await createClient(), {
    newId: () => crypto.randomUUID(),
    onChanged: () => revalidatePath('/konto/laden', 'layout'),
  })
}

export async function saveSection(section: FormSection, values: unknown, before: unknown, force = false): Promise<EditorResult> {
  return (await api()).saveSection(section, values, before, force)
}

/** Registers a picture the device has uploaded into its shop-media folder. */
export async function addImage(kind: ImageKind, path: string): Promise<EditorResult> {
  return (await api()).addImage(kind, path)
}

export async function removeImage(imageId: string): Promise<EditorResult> {
  return (await api()).removeImage(imageId)
}

export async function reorderGallery(ids: string[]): Promise<EditorResult> {
  return (await api()).reorderGallery(ids)
}

export async function setCover(imageId: string): Promise<EditorResult> {
  return (await api()).setCover(imageId)
}

export async function saveSpecialDay(entry: SpecialDraft): Promise<EditorResult> {
  return (await api()).saveSpecialDay(entry)
}

export async function deleteSpecialDay(entryId: string): Promise<EditorResult> {
  return (await api()).deleteSpecialDay(entryId)
}

export async function publishShop(): Promise<EditorResult> {
  return (await api()).publishShop()
}

export async function unpublishShop(): Promise<EditorResult> {
  return (await api()).unpublishShop()
}
