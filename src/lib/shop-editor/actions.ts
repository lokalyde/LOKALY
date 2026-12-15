'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { fieldProblems, isFormSection, sectionSchemas, type FormSection } from '@shared/shop-editor/schemas'
import {
  berlinToday,
  CONFLICT_MESSAGE,
  FAILED_MESSAGE,
  gallery,
  GALLERY_MAX,
  LOCKED_MESSAGE,
  missingForPublish,
  NEEDS_PHOTO_MESSAGE,
  sectionSnapshot,
  specialDayProblem,
  uniqueSlug,
  type EditorResult,
  type ImageKind,
  type Shop,
  type SpecialDraft,
} from '@shared/shop-editor/shop'
import { ownShopAccess } from './data'
import { mockState, regionFor, type MockShop } from './mock'

/**
 * PROJ-7: Saving in the shop editor, one server action per step. Inputs are checked
 * with Zod, then (from /backend on) the database functions check owner, active access
 * and all rules again. FRONTEND STAGE: changes go to mock.ts.
 */

type Change = (record: MockShop, shop: Shop) => EditorResult | void

async function change(fn: Change, message?: string): Promise<EditorResult> {
  try {
    const access = await ownShopAccess()
    if (access.kind !== 'ok') return { ok: false, code: 'gesperrt', message: LOCKED_MESSAGE }
    // Work on a copy: nothing changes when a rule says no.
    const draft = structuredClone(access.record.shop)
    const refused = fn(access.record, draft)
    if (refused) return refused
    access.record.shop = draft
    revalidatePath('/konto/laden', 'layout')
    return { ok: true, shop: structuredClone(draft), message }
  } catch (error) {
    console.error('[ladenseite] Speichern fehlgeschlagen', error)
    return { ok: false, code: 'failed', message: FAILED_MESSAGE }
  }
}

const now = () => new Date().toISOString()

// --- Sections with a form -----------------------------------------------------------

export async function saveSection(section: FormSection, values: unknown, base: string, force = false): Promise<EditorResult> {
  if (!isFormSection(section)) return { ok: false, code: 'invalid', message: 'Unbekannter Bereich.' }
  const parsed = sectionSchemas[section].safeParse(values)
  if (!parsed.success) {
    return { ok: false, code: 'invalid', message: 'Bitte prüfe deine Eingaben.', fields: fieldProblems(parsed.error) }
  }
  return change((record, shop) => {
    if (!force && sectionSnapshot(shop, section) !== base) {
      return { ok: false, code: 'conflict', message: CONFLICT_MESSAGE, shop: structuredClone(shop) }
    }
    const before = { name: shop.name, address: `${shop.street} ${shop.houseNumber}, ${shop.postalCode} ${shop.city}` }
    Object.assign(shop, parsed.data)
    if (section === 'adresse') shop.region = regionFor(shop.postalCode)

    // Name or address changed: history entry for the admins (PROJ-6).
    const after = { name: shop.name, address: `${shop.street} ${shop.houseNumber}, ${shop.postalCode} ${shop.city}` }
    if (section === 'name' && before.name !== after.name) {
      record.history.push({ kind: 'laden_name_geaendert', at: now(), detail: `${before.name} → ${after.name}` })
    }
    if (section === 'adresse' && before.address !== after.address) {
      record.history.push({ kind: 'laden_adresse_geaendert', at: now(), detail: `${before.address} → ${after.address}` })
    }
  }, 'Gespeichert.')
}

// --- Pictures ---------------------------------------------------------------------------

const imageKind = z.enum(['galerie', 'portraet', 'logo'])
// FRONTEND STAGE: the picture comes as a small data address. /backend: upload to shop-media, then register.
const dataUrl = z
  .string()
  .max(1_400_000, 'Das Bild ist zu groß.')
  .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, 'Bitte wähle ein Bild als JPG, PNG oder WebP.')
const id = z.string().uuid()

export async function addImage(kind: ImageKind, url: string): Promise<EditorResult> {
  const parsed = z.object({ kind: imageKind, url: dataUrl }).safeParse({ kind, url })
  if (!parsed.success) return { ok: false, code: 'invalid', message: parsed.error.issues[0]?.message ?? 'Bitte wähle ein anderes Bild.' }
  return change((_, shop) => {
    if (parsed.data.kind === 'galerie') {
      const photos = gallery(shop)
      if (photos.length >= GALLERY_MAX) return { ok: false, code: 'regel', message: `Du kannst höchstens ${GALLERY_MAX} Fotos zeigen.` }
      shop.images.push({ id: crypto.randomUUID(), kind: 'galerie', url: parsed.data.url, position: photos.length, isCover: photos.length === 0 })
      return
    }
    // Portrait and logo: exactly one, a new one replaces the old one.
    shop.images = shop.images.filter((i) => i.kind !== parsed.data.kind)
    shop.images.push({ id: crypto.randomUUID(), kind: parsed.data.kind, url: parsed.data.url, position: 0, isCover: false })
  })
}

export async function removeImage(imageId: string): Promise<EditorResult> {
  if (!id.safeParse(imageId).success) return { ok: false, code: 'invalid', message: 'Dieses Bild gibt es nicht mehr.' }
  return change((_, shop) => {
    const image = shop.images.find((i) => i.id === imageId)
    if (!image) return { ok: false, code: 'conflict', message: 'Dieses Bild gibt es nicht mehr.', shop: structuredClone(shop) }
    if (image.kind === 'galerie' && shop.visibility === 'veroeffentlicht' && gallery(shop).length === 1) {
      return { ok: false, code: 'regel', message: NEEDS_PHOTO_MESSAGE }
    }
    shop.images = shop.images.filter((i) => i.id !== imageId)
    renumber(shop, image.isCover)
  })
}

/** Positions 0..n-1; the cover moves to the next photo when it was removed. */
function renumber(shop: Shop, coverRemoved = false) {
  const photos = gallery(shop)
  photos.forEach((p, i) => (p.position = i))
  if (photos.length && (coverRemoved || !photos.some((p) => p.isCover))) photos[0].isCover = true
}

export async function reorderGallery(ids: string[]): Promise<EditorResult> {
  if (!z.array(id).max(GALLERY_MAX).safeParse(ids).success) return { ok: false, code: 'invalid', message: 'Ungültige Reihenfolge.' }
  return change((_, shop) => {
    const photos = gallery(shop)
    const same = photos.length === ids.length && photos.every((p) => ids.includes(p.id))
    if (!same) return { ok: false, code: 'conflict', message: CONFLICT_MESSAGE, shop: structuredClone(shop) }
    for (const p of photos) p.position = ids.indexOf(p.id)
  })
}

export async function setCover(imageId: string): Promise<EditorResult> {
  if (!id.safeParse(imageId).success) return { ok: false, code: 'invalid', message: 'Dieses Bild gibt es nicht mehr.' }
  return change((_, shop) => {
    const photos = gallery(shop)
    if (!photos.some((p) => p.id === imageId)) {
      return { ok: false, code: 'conflict', message: 'Dieses Bild gibt es nicht mehr.', shop: structuredClone(shop) }
    }
    for (const p of photos) p.isCover = p.id === imageId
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

export async function saveSpecialDay(entry: SpecialDraft): Promise<EditorResult> {
  const parsed = specialSchema.safeParse(entry)
  if (!parsed.success) return { ok: false, code: 'invalid', message: 'Bitte prüfe Datum, Uhrzeiten und Hinweis.' }
  const value = parsed.data
  // A holiday is always closed; a closed day has no hours.
  const clean = { ...value, closed: value.kind === 'urlaub' ? true : value.closed, ranges: value.kind === 'urlaub' || value.closed ? [] : value.ranges }
  return change((_, shop) => {
    const today = berlinToday()
    if (clean.id && !shop.specialDays.some((s) => s.id === clean.id)) {
      return { ok: false, code: 'conflict', message: 'Diesen Eintrag gibt es nicht mehr.', shop: structuredClone(shop) }
    }
    const problem = specialDayProblem(clean, shop.specialDays, today)
    if (problem) return { ok: false, code: 'regel', message: problem }
    // Entries that are over are not kept.
    shop.specialDays = shop.specialDays.filter((s) => s.to >= today && s.id !== clean.id)
    shop.specialDays.push({ ...clean, id: clean.id ?? crypto.randomUUID() })
  }, 'Gespeichert.')
}

export async function deleteSpecialDay(entryId: string): Promise<EditorResult> {
  if (!id.safeParse(entryId).success) return { ok: false, code: 'invalid', message: 'Diesen Eintrag gibt es nicht mehr.' }
  return change((_, shop) => {
    shop.specialDays = shop.specialDays.filter((s) => s.id !== entryId)
  }, 'Gelöscht.')
}

// --- Visibility -------------------------------------------------------------------------

export async function publishShop(): Promise<EditorResult> {
  return change((record, shop) => {
    if (shop.visibility === 'veroeffentlicht') return
    const missing = missingForPublish(shop)
    if (missing.length) {
      return { ok: false, code: 'regel', message: `Zum Veröffentlichen fehlt noch: ${missing.map((m) => m.text).join(', ')}.` }
    }
    if (!shop.slug) {
      const { slugs } = mockState()
      shop.slug = uniqueSlug(shop.name, shop.city, (s) => slugs.has(s))
      slugs.add(shop.slug)
    }
    shop.visibility = 'veroeffentlicht'
    shop.publishedSince = now()
    record.history.push({ kind: 'laden_veroeffentlicht', at: now(), detail: shop.slug })
  }, 'Dein Laden ist veröffentlicht.')
}

export async function unpublishShop(): Promise<EditorResult> {
  return change((record, shop) => {
    if (shop.visibility !== 'veroeffentlicht') return
    shop.visibility = 'entwurf'
    shop.publishedSince = null
    record.history.push({ kind: 'laden_offline', at: now(), detail: '' })
  }, 'Dein Laden ist offline. Deine Angaben bleiben erhalten.')
}
