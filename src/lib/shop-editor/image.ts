'use client'

import { fileProblem, guessType } from '@shared/seller-application/schemas'
import { LOGO_MAX_BYTES, LOGO_TYPES, type ImageKind } from '@shared/shop-editor/shop'
import { SHOP_MEDIA_BUCKET, shopMediaPath } from '@shared/shop-editor/state'
import { FileProblem } from '@/lib/seller-application/image'
import { createClient } from '@/lib/supabase/client'

/**
 * PROJ-7: Prepares a picture for the shop before upload, on the device (like PROJ-5):
 * scaled down and saved as JPG; a logo with transparent parts stays PNG.
 * Then uploads it into the own folder of the private storage shop-media; the server
 * action registers it afterwards (addImage).
 */

export { FileProblem }

const LONG_EDGE: Record<ImageKind, number> = { galerie: 2048, portraet: 2048, logo: 1024 }

export function imageProblem(kind: ImageKind, file: { type: string; size: number; name: string }): string | null {
  if (kind !== 'logo') return fileProblem('foto', file)
  const type = file.type || guessType(file.name)
  if (!LOGO_TYPES.includes(type)) return 'Bitte lade dein Logo als JPG, PNG oder WebP hoch.'
  if (file.size > LOGO_MAX_BYTES) return 'Das Logo ist größer als 5 MB. Bitte wähle ein kleineres.'
  return null
}

export async function prepareShopImage(kind: ImageKind, file: File): Promise<Blob> {
  const problem = imageProblem(kind, file)
  if (problem) throw new FileProblem(problem)

  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new FileProblem('Dieses Bild kann dein Browser nicht öffnen. Bitte wähle ein JPG oder PNG.')
  }
  try {
    const scale = Math.min(1, LONG_EDGE[kind] / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new FileProblem('Das Bild konnte nicht verarbeitet werden. Bitte versuche es erneut.')
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    if (kind === 'logo' && hasTransparency(ctx, canvas.width, canvas.height)) return await toBlob(canvas, 'image/png')
    // Photos: white below transparent parts, otherwise they would turn black as JPG.
    ctx.globalCompositeOperation = 'destination-over'
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    return await toBlob(canvas, 'image/jpeg', 0.85)
  } finally {
    bitmap.close()
  }
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new FileProblem('Das Bild konnte nicht verarbeitet werden. Bitte versuche es erneut.'))),
      type,
      quality,
    ),
  )
}

/** Uploads into shop-media/<user id>/<random id>; returns the path for addImage. */
export async function uploadShopImage(blob: Blob): Promise<string> {
  const supabase = createClient()
  const { data } = await supabase.auth.getClaims()
  const userId = typeof data?.claims?.sub === 'string' ? data.claims.sub : null
  if (!userId) throw new FileProblem('Du bist nicht mehr angemeldet. Bitte melde dich erneut an.')
  const path = shopMediaPath(userId, blob.type, crypto.randomUUID())
  const { error } = await supabase.storage
    .from(SHOP_MEDIA_BUCKET)
    .upload(path, blob, { contentType: blob.type, upsert: false, cacheControl: '3600' })
  if (error) throw new Error(error.message)
  return path
}

function hasTransparency(ctx: CanvasRenderingContext2D, width: number, height: number): boolean {
  const { data } = ctx.getImageData(0, 0, width, height)
  for (let i = 3; i < data.length; i += 4) if (data[i] < 255) return true
  return false
}
