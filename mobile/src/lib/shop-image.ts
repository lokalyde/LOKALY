import { randomUUID } from 'expo-crypto'
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'
import * as ImagePicker from 'expo-image-picker'
import { guessType } from '@shared/seller-application/schemas'
import { shopImageProblem } from '@shared/shop-editor/schemas'
import type { ImageKind } from '@shared/shop-editor/shop'
import { SHOP_MEDIA_BUCKET, shopMediaPath } from '@shared/shop-editor/state'
import { supabase } from '@/lib/supabase'

/**
 * PROJ-7 (App): Pictures for the shop: take one with the camera or choose from the photo
 * library, check type and size (as on the website), scale down on the phone (photos 2048 px,
 * logo 1024 px, JPG; a PNG/WebP logo stays PNG so transparent parts survive) and upload into
 * the own folder of the private storage shop-media. Registering happens afterwards (addImage).
 */

export class FileProblem extends Error {}

export type PickSource = 'kamera' | 'galerie'

export interface Picked {
  uri: string
  type: string
  size: number
  name: string
  width: number
  height: number
}

const LONG_EDGE: Record<ImageKind, number> = { galerie: 2048, portraet: 2048, logo: 1024 }

/** Opens camera or library; returns the chosen pictures (empty when cancelled). */
export async function pickImages(source: PickSource, { multiple = false, limit = 1 } = {}): Promise<Picked[]> {
  if (source === 'kamera') {
    const permission = await ImagePicker.requestCameraPermissionsAsync()
    if (!permission.granted) {
      throw new FileProblem('Bitte erlaube LOKALY den Zugriff auf die Kamera (in den Einstellungen deines Handys).')
    }
  }
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1, exif: false }
  const result =
    source === 'kamera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync({ ...options, allowsMultipleSelection: multiple, selectionLimit: limit, orderedSelection: true })
  if (result.canceled) return []
  return result.assets.map((a) => {
    const name = a.fileName ?? a.uri.split('/').pop() ?? 'foto.jpg'
    return { uri: a.uri, type: a.mimeType ?? guessType(name), size: a.fileSize ?? 0, name, width: a.width, height: a.height }
  })
}

/** Checks, scales down and uploads one picture; returns its path in shop-media. */
export async function uploadShopImage(kind: ImageKind, picked: Picked): Promise<string> {
  const problem = shopImageProblem(kind, picked)
  if (problem) throw new FileProblem(problem)

  const userId = await signedInUserId()
  const keepPng = kind === 'logo' && (picked.type === 'image/png' || picked.type === 'image/webp')
  const type = keepPng ? 'image/png' : 'image/jpeg'
  const path = shopMediaPath(userId, type, randomUUID())
  await uploadScaled(picked, LONG_EDGE[kind], keepPng, path)
  return path
}

/** The signed-in person's id (from the stored sign-in), or a problem to show. */
export async function signedInUserId(): Promise<string> {
  const { data } = await supabase.auth.getClaims()
  const userId = typeof data?.claims?.sub === 'string' ? data.claims.sub : null
  if (!userId) throw new FileProblem('Du bist nicht mehr angemeldet. Bitte melde dich erneut an.')
  return userId
}

/** Scales a picture down to `longEdge` (JPG, or PNG) and uploads it to `path` in shop-media. */
export async function uploadScaled(picked: Picked, longEdge: number, png: boolean, path: string): Promise<void> {
  let base64: string
  try {
    const context = ImageManipulator.manipulate(picked.uri)
    const longest = Math.max(picked.width, picked.height)
    if (longest > longEdge) {
      context.resize(picked.width >= picked.height ? { width: longEdge, height: null } : { width: null, height: longEdge })
    }
    const image = await context.renderAsync()
    const saved = await image.saveAsync({ format: png ? SaveFormat.PNG : SaveFormat.JPEG, compress: 0.85, base64: true })
    if (!saved.base64) throw new Error('no data')
    base64 = saved.base64
  } catch {
    throw new FileProblem('Das Bild konnte nicht verarbeitet werden. Bitte versuche es erneut oder wähle ein anderes.')
  }
  const { error } = await supabase.storage
    .from(SHOP_MEDIA_BUCKET)
    .upload(path, toBytes(base64), { contentType: png ? 'image/png' : 'image/jpeg', upsert: false, cacheControl: '3600' })
  if (error) throw new Error(error.message)
}

function toBytes(base64: string): ArrayBuffer {
  const text = atob(base64)
  const bytes = new Uint8Array(text.length)
  for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i)
  return bytes.buffer
}
