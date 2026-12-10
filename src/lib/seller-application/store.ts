'use client'

import {
  CLOSED,
  EDITABLE,
  emptyApplication,
  missingSteps,
  type ApplicationFile,
  type SellerApplication,
} from '@shared/seller-application/application'
import type { FileKind } from '@shared/seller-application/schemas'
import type { PreparedFile } from './image'

/**
 * PROJ-5: Where the seller application is kept.
 *
 * TEMPORARY (frontend phase): kept in this browser (localStorage), files only as
 * name + small preview. `/backend` replaces this with Supabase (database + private
 * storage) behind the same interface, so the screens do not change.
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

const key = (userId: string) => `lokaly.verkaeufer-antrag.${userId}`
const now = () => new Date().toISOString()
const newId = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : String(Date.now()))

export function createLocalStore(userId: string): ApplicationStore {
  const read = (): SellerApplication | null => {
    try {
      const raw = window.localStorage.getItem(key(userId))
      return raw ? (JSON.parse(raw) as SellerApplication) : null
    } catch {
      return null
    }
  }
  const write = (a: SellerApplication) => {
    try {
      window.localStorage.setItem(key(userId), JSON.stringify(a))
    } catch {
      throw new ApplicationError('Speichern hat nicht geklappt. Bitte versuche es erneut.')
    }
    return a
  }
  const editable = () => {
    const a = read()
    if (!a) throw new ApplicationError('Es gibt noch keinen Antrag.')
    if (!EDITABLE.includes(a.status)) throw new ApplicationError('Dieser Antrag kann nicht mehr geändert werden.')
    return a
  }
  // Feels like a network round trip, so loading states are visible while building.
  const later = <T,>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 150))

  return {
    load: () => later(read()),
    start: () => {
      const current = read()
      if (current && !CLOSED.includes(current.status)) return later(current)
      return later(write(emptyApplication(newId(), now())))
    },
    save: (patch) => later(write({ ...editable(), ...patch, updatedAt: now() })),
    addFile: (kind, file) => {
      const a = editable()
      const max = 3
      if (a.files.filter((f) => f.kind === kind).length >= max) throw new ApplicationError(`Höchstens ${max} Dateien.`)
      const entry: ApplicationFile = { id: newId(), kind, name: file.name, size: file.size, type: file.type, previewUrl: file.previewUrl }
      write({ ...a, files: [...a.files, entry], updatedAt: now() })
      return later(entry)
    },
    removeFile: (id) => {
      const a = editable()
      return later(write({ ...a, files: a.files.filter((f) => f.id !== id), updatedAt: now() }))
    },
    submit: () => {
      const a = editable()
      const missing = missingSteps(a)
      if (missing.length) throw new ApplicationError(`Es fehlt noch: ${missing.map((s) => s.label).join(', ')}.`)
      return later(write({ ...a, status: 'in_pruefung', submittedAt: now(), reviewQuestion: null, updatedAt: now() }))
    },
    withdraw: () => {
      const a = read()
      if (!a || a.status !== 'in_pruefung') throw new ApplicationError('Nur ein Antrag in Prüfung kann zurückgezogen werden.')
      return later(write({ ...a, status: 'zurueckgezogen', updatedAt: now() }))
    },
    discard: () => {
      const a = read()
      if (a && a.status !== 'entwurf') throw new ApplicationError('Nur ein Entwurf kann verworfen werden.')
      window.localStorage.removeItem(key(userId))
      return later(undefined)
    },
    restart: () => {
      const a = read()
      if (!a || !CLOSED.includes(a.status)) throw new ApplicationError('Ein neuer Antrag ist erst nach Ablehnung oder Zurückziehen möglich.')
      const fresh: SellerApplication = {
        ...a,
        id: newId(),
        status: 'entwurf',
        // Confirmations are given again for every application.
        confirmedOwnProduction: false,
        acceptedTerms: false,
        submittedAt: null,
        reviewQuestion: null,
        rejectionReason: null,
        updatedAt: now(),
      }
      return later(write(fresh))
    },
  }
}
