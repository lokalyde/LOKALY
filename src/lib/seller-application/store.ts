'use client'

import type { SupabaseClient } from '@supabase/supabase-js'
import { STEPS, type ApplicationFile, type SellerApplication } from '@shared/seller-application/application'
import type { FileKind } from '@shared/seller-application/schemas'
import { createClient } from '@/lib/supabase/client'
import type { PreparedFile } from './image'

/**
 * PROJ-5: Where the seller application is kept: Supabase (table seller_applications,
 * files in the private bucket trade-documents/<user id>/). Rules live in the database
 * (RLS, status functions), so web and app behave the same.
 */
export interface ApplicationStore {
  /** The current application of this account (open or last closed), or null */
  load(): Promise<SellerApplication | null>
  /** Starts a draft, or returns the open one */
  start(): Promise<SellerApplication>
  save(patch: Partial<SellerApplication>): Promise<SellerApplication>
  addFile(kind: FileKind, file: PreparedFile): Promise<ApplicationFile>
  removeFile(id: string): Promise<SellerApplication>
  submit(): Promise<SellerApplication>
  withdraw(): Promise<SellerApplication>
  discard(): Promise<void>
  /** New draft after a rejection/withdrawal, filled with the previous answers */
  restart(): Promise<SellerApplication>
}

export class ApplicationError extends Error {}

const BUCKET = 'trade-documents'
const EDITABLE_STATUSES = ['entwurf', 'rueckfrage']
const PREVIEW_SECONDS = 60 * 60

export { fromRow, toColumns, type ApplicationRow, type FileRow } from './rows'
import { fromRow, toColumns, type ApplicationRow, type FileRow } from './rows'

/** Turns database messages into sentences for people. */
export function toApplicationError(error: { message?: string; details?: string | null; code?: string } | null): ApplicationError {
  const message = error?.message ?? ''
  const label = (slug: string) => STEPS.find((s) => s.slug === slug)?.label ?? slug
  if (message.includes('incomplete')) {
    const missing = (error?.details ?? '').split(',').filter(Boolean).map(label)
    return new ApplicationError(missing.length ? `Es fehlt noch: ${missing.join(', ')}.` : 'Es fehlen noch Angaben.')
  }
  const known: Record<string, string> = {
    email_unconfirmed: 'Bitte bestätige zuerst deine E-Mail-Adresse. Den Link dazu haben wir dir per E-Mail geschickt.',
    already_merchant: 'Du verkaufst bereits auf LOKALY.',
    not_editable: 'Dieser Antrag kann nicht mehr geändert werden.',
    not_withdrawable: 'Nur ein Antrag in Prüfung kann zurückgezogen werden.',
    not_discardable: 'Nur ein Entwurf kann verworfen werden.',
    already_open: 'Du hast schon einen offenen Antrag.',
    nothing_to_restart: 'Es gibt keinen früheren Antrag.',
    too_many_files: 'Du kannst höchstens 3 Dateien hochladen.',
    file_not_uploaded: 'Die Datei ist nicht angekommen. Bitte versuche es erneut.',
    invalid_highlight: 'Bitte wähle nur Highlights aus der Liste.',
    invalid_craft: 'Bitte wähle Gewerke aus der Liste.',
    invalid_opening_hours: 'Bitte prüfe die Öffnungszeiten: Das Ende muss nach dem Beginn liegen.',
    not_authenticated: 'Bitte melde dich erneut an.',
  }
  for (const [key, text] of Object.entries(known)) if (message.includes(key)) return new ApplicationError(text)
  if (error?.code === '23514') return new ApplicationError('Eine Angabe ist ungültig. Bitte prüfe deine Eingaben.')
  return new ApplicationError('Das hat leider nicht geklappt. Bitte prüfe deine Verbindung und versuche es erneut.')
}

/** Storage name of a new file: flat in the account folder, never the original name. */
export function storagePath(userId: string, applicationId: string, kind: FileKind, type: string, id: string): string {
  const ext = type === 'application/pdf' ? 'pdf' : type === 'image/png' ? 'png' : 'jpg'
  return `${userId}/antrag-${applicationId.slice(0, 8)}-${kind}-${id}.${ext}`
}

// --- Store -------------------------------------------------------------------------

const SELECT = '*, seller_application_files(id, kind, storage_path, file_name, size_bytes, mime_type, created_at)'

export function createSupabaseStore(userId: string, client?: SupabaseClient): ApplicationStore {
  const supabase = client ?? createClient()

  async function withPreviews(row: ApplicationRow): Promise<SellerApplication> {
    const images = (row.seller_application_files ?? []).filter((f) => f.mime_type.startsWith('image/')).map((f) => f.storage_path)
    const previews: Record<string, string> = {}
    if (images.length) {
      const { data } = await supabase.storage.from(BUCKET).createSignedUrls(images, PREVIEW_SECONDS)
      for (const item of data ?? []) if (item.path && item.signedUrl) previews[item.path] = item.signedUrl
    }
    return fromRow(row, previews)
  }

  async function load(): Promise<SellerApplication | null> {
    const { data, error } = await supabase
      .from('seller_applications')
      .select(SELECT)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (error) throw toApplicationError(error)
    return data ? withPreviews(data as ApplicationRow) : null
  }

  async function mustLoad(): Promise<SellerApplication> {
    const a = await load()
    if (!a) throw new ApplicationError('Es gibt noch keinen Antrag.')
    return a
  }

  async function call(fn: string, args?: Record<string, unknown>) {
    const { error } = await supabase.rpc(fn, args)
    if (error) throw toApplicationError(error)
  }

  async function openId(): Promise<string> {
    const { data, error } = await supabase
      .from('seller_applications')
      .select('id')
      .eq('user_id', userId)
      .in('status', EDITABLE_STATUSES)
      .limit(1)
      .maybeSingle()
    if (error) throw toApplicationError(error)
    if (!data) throw new ApplicationError('Dieser Antrag kann nicht mehr geändert werden.')
    return data.id as string
  }

  return {
    load,
    async start() {
      await call('start_seller_application')
      return mustLoad()
    },
    async save(patch) {
      const columns = toColumns(patch)
      if (Object.keys(columns).length === 0) return mustLoad()
      const { data, error } = await supabase
        .from('seller_applications')
        .update(columns)
        .eq('user_id', userId)
        .in('status', EDITABLE_STATUSES)
        .select(SELECT)
        .maybeSingle()
      if (error) throw toApplicationError(error)
      if (!data) throw new ApplicationError('Dieser Antrag kann nicht mehr geändert werden.')
      return withPreviews(data as ApplicationRow)
    },
    async addFile(kind, file) {
      const applicationId = await openId()
      const path = storagePath(userId, applicationId, kind, file.type, crypto.randomUUID())
      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, file.blob, { contentType: file.type, upsert: false, cacheControl: '3600' })
      if (uploadError) throw new ApplicationError('Hochladen hat nicht geklappt. Bitte versuche es erneut.')
      const { data, error } = await supabase
        .from('seller_application_files')
        .insert({
          application_id: applicationId,
          user_id: userId,
          kind,
          storage_path: path,
          file_name: file.name.slice(0, 200) || 'Datei',
          size_bytes: file.size,
          mime_type: file.type,
        })
        .select('id, kind, storage_path, file_name, size_bytes, mime_type, created_at')
        .single()
      if (error) throw toApplicationError(error)
      const row = data as FileRow
      return { id: row.id, kind: row.kind, name: row.file_name, size: row.size_bytes, type: row.mime_type, previewUrl: file.previewUrl }
    },
    async removeFile(id) {
      await call('remove_seller_application_file', { p_file_id: id })
      return mustLoad()
    },
    async submit() {
      await call('submit_seller_application')
      return mustLoad()
    },
    async withdraw() {
      await call('withdraw_seller_application')
      return mustLoad()
    },
    async discard() {
      await call('discard_seller_application')
    },
    async restart() {
      await call('restart_seller_application')
      return mustLoad()
    },
  }
}
