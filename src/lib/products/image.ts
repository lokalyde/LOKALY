'use client'

import { productPhotoProblem } from '@shared/products/schemas'
import { productMediaPath } from '@shared/products/state'
import { SHOP_MEDIA_BUCKET } from '@shared/shop-editor/state'
import { FileProblem } from '@/lib/seller-application/image'
import { createClient } from '@/lib/supabase/client'

/**
 * PROJ-10: Prepares a product photo on the device before upload (like the shop photos):
 * scaled down to 2048 px on the long side and saved as JPG. HEIC photos (iPhone) are opened
 * by the browser itself where it can (Safari); elsewhere the converter is loaded only then.
 * Then uploaded into the own folder of shop-media (<user>/produkte/<id>.jpg).
 */

export { FileProblem }

const LONG_EDGE = 2048
const UNREADABLE = 'Dieses Foto kann dein Browser nicht öffnen. Bitte wähle ein JPG oder PNG.'

const isHeic = (file: File) => /^image\/hei[cf]$/.test(file.type) || /\.(heic|heif)$/i.test(file.name)

async function openPhoto(file: File): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file)
  } catch {
    if (!isHeic(file)) throw new FileProblem(UNREADABLE)
  }
  try {
    const { heicTo } = await import('heic-to/next')
    return await heicTo({ blob: file, type: 'bitmap' })
  } catch {
    throw new FileProblem(UNREADABLE)
  }
}

export async function prepareProductPhoto(file: File | Blob, name = 'foto.jpg'): Promise<Blob> {
  const asFile = file instanceof File ? file : new File([file], name, { type: file.type || 'image/jpeg' })
  const problem = productPhotoProblem(asFile)
  if (problem) throw new FileProblem(problem)

  const bitmap = await openPhoto(asFile)
  try {
    const scale = Math.min(1, LONG_EDGE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new FileProblem('Das Foto konnte nicht verarbeitet werden. Bitte versuche es erneut.')
    // White below transparent parts, otherwise they would turn black as JPG.
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new FileProblem('Das Foto konnte nicht verarbeitet werden. Bitte versuche es erneut.'))),
        'image/jpeg',
        0.85,
      ),
    )
  } finally {
    bitmap.close()
  }
}

/** Uploads into shop-media/<user id>/produkte/<random id>.jpg; returns the path to register. */
export async function uploadProductPhoto(blob: Blob): Promise<string> {
  const supabase = createClient()
  const { data } = await supabase.auth.getClaims()
  const userId = typeof data?.claims?.sub === 'string' ? data.claims.sub : null
  if (!userId) throw new FileProblem('Du bist nicht mehr angemeldet. Bitte melde dich erneut an.')
  const path = productMediaPath(userId, blob.type, crypto.randomUUID())
  const { error } = await supabase.storage.from(SHOP_MEDIA_BUCKET).upload(path, blob, { contentType: blob.type, upsert: false, cacheControl: '3600' })
  if (error) throw new Error(error.message)
  return path
}
