'use client'

import { fileProblem, guessType, type FileKind } from '@shared/seller-application/schemas'

/**
 * PROJ-5: Prepares a chosen file before upload.
 * Photos (also iPhone HEIC, where the browser can read it) are scaled down and turned
 * into JPG: faster over mobile data, readable everywhere. PDFs stay as they are.
 */

export interface PreparedFile {
  blob: Blob
  name: string
  size: number
  type: string
  /** Small JPG preview as data URL (images only) */
  previewUrl: string | null
}

const LONG_EDGE = { foto: 2048, nachweis: 2500 } as const
const PREVIEW_EDGE = 480

export class FileProblem extends Error {}

export async function prepareFile(kind: FileKind, file: File): Promise<PreparedFile> {
  const problem = fileProblem(kind, file)
  if (problem) throw new FileProblem(problem)
  const type = file.type || guessType(file.name)
  if (type === 'application/pdf') {
    return { blob: file, name: file.name, size: file.size, type, previewUrl: null }
  }

  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new FileProblem('Dieses Bild kann dein Browser nicht öffnen. Bitte wähle ein JPG oder PNG.')
  }
  try {
    const blob = await toJpeg(bitmap, LONG_EDGE[kind], 0.85)
    const preview = await toJpeg(bitmap, PREVIEW_EDGE, 0.7)
    const name = file.name.replace(/\.[^.]+$/, '') + '.jpg'
    return { blob, name, size: blob.size, type: 'image/jpeg', previewUrl: await toDataUrl(preview) }
  } finally {
    bitmap.close()
  }
}

async function toJpeg(bitmap: ImageBitmap, longEdge: number, quality: number): Promise<Blob> {
  const scale = Math.min(1, longEdge / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new FileProblem('Das Bild konnte nicht verarbeitet werden. Bitte versuche es erneut.')
  // White background: transparent PNGs would otherwise turn black as JPG.
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
  ctx.drawImage(bitmap, 0, 0, width, height)
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new FileProblem('Das Bild konnte nicht verarbeitet werden.'))), 'image/jpeg', quality),
  )
}

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}
