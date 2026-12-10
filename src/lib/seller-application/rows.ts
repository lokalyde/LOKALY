// Mapping between the screens and the database rows of a seller application.
// No 'use client': also used on the server (PROJ-6 review pages).

import type { SellerApplication, ApplicationFile, ApplicationStatus } from '@shared/seller-application/application'
import type { FileKind, OpeningHours } from '@shared/seller-application/schemas'

// --- Mapping between the screens and the database ----------------------------------

export interface FileRow {
  id: string
  kind: FileKind
  storage_path: string
  file_name: string
  size_bytes: number
  mime_type: string
  created_at: string
}

export interface ApplicationRow {
  id: string
  status: ApplicationStatus
  business_name: string
  owner_first_name: string
  owner_last_name: string
  street: string
  house_number: string
  postal_code: string
  city: string
  phone: string
  highlights: string[]
  opening_hours: OpeningHours | null
  opening_hours_note: string
  main_craft: string
  extra_crafts: string[]
  other_craft: string
  story: string
  website: string
  instagram: string
  confirmed_own_production: boolean
  accepted_terms: boolean
  visited_steps: string[]
  updated_at: string
  submitted_at: string | null
  review_question: string | null
  rejection_reason: string | null
  seller_application_files?: FileRow[]
}

const COLUMNS: Partial<Record<keyof SellerApplication, keyof ApplicationRow>> = {
  businessName: 'business_name',
  ownerFirstName: 'owner_first_name',
  ownerLastName: 'owner_last_name',
  street: 'street',
  houseNumber: 'house_number',
  postalCode: 'postal_code',
  city: 'city',
  phone: 'phone',
  highlights: 'highlights',
  openingHours: 'opening_hours',
  openingHoursNote: 'opening_hours_note',
  mainCraft: 'main_craft',
  extraCrafts: 'extra_crafts',
  otherCraft: 'other_craft',
  story: 'story',
  website: 'website',
  instagram: 'instagram',
  confirmedOwnProduction: 'confirmed_own_production',
  acceptedTerms: 'accepted_terms',
  visitedSteps: 'visited_steps',
}

/** Only the answer columns the applicant may change; everything else is ignored. */
export function toColumns(patch: Partial<SellerApplication>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(patch)) {
    const column = COLUMNS[key as keyof SellerApplication]
    if (column && value !== undefined) out[column] = value
  }
  return out
}

export function fromRow(row: ApplicationRow, previews: Record<string, string> = {}): SellerApplication {
  const files = [...(row.seller_application_files ?? [])]
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map(
      (f): ApplicationFile => ({
        id: f.id,
        kind: f.kind,
        name: f.file_name,
        size: f.size_bytes,
        type: f.mime_type,
        previewUrl: previews[f.storage_path] ?? null,
      }),
    )
  return {
    id: row.id,
    status: row.status,
    businessName: row.business_name,
    ownerFirstName: row.owner_first_name,
    ownerLastName: row.owner_last_name,
    street: row.street,
    houseNumber: row.house_number,
    postalCode: row.postal_code,
    city: row.city,
    phone: row.phone,
    highlights: row.highlights ?? [],
    openingHours: row.opening_hours,
    openingHoursNote: row.opening_hours_note,
    mainCraft: row.main_craft,
    extraCrafts: row.extra_crafts ?? [],
    otherCraft: row.other_craft,
    story: row.story,
    website: row.website,
    instagram: row.instagram,
    confirmedOwnProduction: row.confirmed_own_production,
    acceptedTerms: row.accepted_terms,
    files,
    visitedSteps: row.visited_steps ?? [],
    updatedAt: row.updated_at,
    submittedAt: row.submitted_at,
    reviewQuestion: row.review_question,
    rejectionReason: row.rejection_reason,
  }
}

