import { payoutsFromRow, type PayoutRow } from '@shared/shop-editor/payouts'
import type { ApplicationStatus } from '@shared/seller-application/application'
import { fromRow, type ApplicationRow, type FileRow } from '@/lib/seller-application/rows'
import { createClient } from '@/lib/supabase/server'
import {
  changedSince,
  REVIEW_TABS,
  SEARCH_MAX,
  type ChecklistKey,
  type HistoryEvent,
  type HistoryKind,
  type Region,
  type ReviewDetail,
  type ReviewList,
  type ReviewTab,
  type Submission,
} from './review'

/**
 * PROJ-6: Loading data for the review pages (server only), with the admin's own sign-in.
 * The database functions check admin role and two-factor themselves (admin_seller_review_*).
 */

const BUCKET = 'trade-documents'
/** Links to photos and trade licences are valid for 5 minutes. */
const LINK_SECONDS = 5 * 60

export function normalizeQuery(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().replace(/\s+/g, ' ').slice(0, SEARCH_MAX) : ''
}

const statusOf = (tab: ReviewTab) => REVIEW_TABS.find((t) => t.id === tab)!.status
const tabOfStatus = (status: string): ReviewTab => REVIEW_TABS.find((t) => t.status === status)?.id ?? 'zu-pruefen'
const region = (slug: unknown): Region | null => (slug === 'luebeck' || slug === 'ostholstein' ? slug : null)

interface ListRow {
  id: string
  status: ApplicationStatus
  business_name: string
  owner_name: string
  email: string
  city: string
  main_craft: string
  other_craft: string
  region: string | null
  date: string
  overdue: boolean
  mail_failed: boolean
  revoked: boolean
  has_earlier: boolean
  /** PROJ-7: delivered by the database from /backend on */
  name_address_changed_at?: string | null
}

export async function loadReviewList(options: { tab: ReviewTab | null; query: string; page: number }): Promise<ReviewList> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('admin_seller_review_list', {
    p_status: options.tab ? statusOf(options.tab) : null,
    p_query: options.query,
    p_page: Math.max(1, options.page),
  })
  if (error || !data) throw new Error(`Liste konnte nicht geladen werden: ${error?.message ?? 'leer'}`)
  const result = data as { status: string; total: number; counts: Record<string, number>; items: ListRow[] }
  const counts = Object.fromEntries(REVIEW_TABS.map((t) => [t.id, Number(result.counts?.[t.status] ?? 0)])) as Record<ReviewTab, number>
  return {
    tab: tabOfStatus(result.status),
    query: options.query,
    page: Math.max(1, options.page),
    total: Number(result.total ?? 0),
    counts,
    items: (result.items ?? []).map((r) => ({
      id: r.id,
      status: r.status,
      businessName: r.business_name || 'Ohne Namen',
      ownerName: r.owner_name,
      email: r.email,
      city: r.city,
      mainCraft: r.main_craft,
      otherCraft: r.other_craft,
      region: region(r.region),
      date: r.date,
      overdue: r.overdue,
      mailFailed: r.mail_failed,
      revoked: r.revoked,
      hasEarlier: r.has_earlier,
      nameAddressChangedAt: r.name_address_changed_at ?? null,
    })),
  }
}

/** Start page tile: applications to review and how many of them are overdue. */
export async function countToReview(): Promise<{ open: number; overdue: number }> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('admin_seller_review_count')
  if (error || !data) throw new Error(`Zähler konnte nicht geladen werden: ${error?.message ?? 'leer'}`)
  const result = data as { open: number; overdue: number }
  return { open: Number(result.open), overdue: Number(result.overdue) }
}

type SubmissionRow = Record<string, unknown> & { file_ids?: { foto?: string[]; nachweis?: string[] } }

function toSubmission(s: SubmissionRow): Submission {
  const text = (key: string) => (typeof s[key] === 'string' ? (s[key] as string) : '')
  const list = (key: string) => (Array.isArray(s[key]) ? (s[key] as string[]) : [])
  return {
    businessName: text('business_name'),
    ownerFirstName: text('owner_first_name'),
    ownerLastName: text('owner_last_name'),
    street: text('street'),
    houseNumber: text('house_number'),
    postalCode: text('postal_code'),
    city: text('city'),
    phone: text('phone'),
    highlights: list('highlights'),
    openingHours: (s.opening_hours as Submission['openingHours']) ?? null,
    openingHoursNote: text('opening_hours_note'),
    mainCraft: text('main_craft'),
    extraCrafts: list('extra_crafts'),
    otherCraft: text('other_craft'),
    story: text('story'),
    website: text('website'),
    instagram: text('instagram'),
    fileIds: { foto: s.file_ids?.foto ?? [], nachweis: s.file_ids?.nachweis ?? [] },
  }
}

interface DetailRow {
  application: ApplicationRow & {
    user_id: string
    version: number
    decided_at: string | null
    confirmed_own_production_at: string | null
    accepted_terms_at: string | null
    terms_version: string | null
  }
  email: string | null
  region: string | null
  files: FileRow[]
  history: {
    id: string
    kind: HistoryKind
    at: string
    admin_name: string | null
    text: string | null
    reason: string | null
    checklist: string[] | null
    own_application: boolean
  }[]
  notes: { id: string; text: string; at: string; admin_name: string }[]
  earlier: { id: string; status: ApplicationStatus; business_name: string; date: string }[]
  submissions: SubmissionRow[]
  rejection_reason: string | null
  rejection_reasons: { slug: string; name: string }[] | null
  mail_failed: boolean
  own_application: boolean
  /** PROJ-9: payout_* columns delivered by the database from /backend on */
  shop: (PayoutRow & { access: 'aktiv' | 'entzogen'; visibility: 'entwurf' | 'veroeffentlicht' }) | null
  /** PROJ-7: delivered by the database from /backend on */
  name_address_changed_at?: string | null
}

export async function loadReviewDetail(id: string): Promise<ReviewDetail | null> {
  // Not a valid id: treat like a removed application (no database error page).
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('admin_seller_review_detail', { p_id: id })
  if (error) throw new Error(`Antrag konnte nicht geladen werden: ${error.message}`)
  if (!data) return null
  const d = data as DetailRow

  // Short-lived personal links for photos and trade licences (private storage, admin rule from PROJ-1).
  const paths = d.files.map((f) => f.storage_path)
  const links: Record<string, string> = {}
  if (paths.length) {
    const { data: signed } = await supabase.storage.from(BUCKET).createSignedUrls(paths, LINK_SECONDS)
    for (const s of signed ?? []) if (s.path && s.signedUrl) links[s.path] = s.signedUrl
  }

  const application = fromRow({ ...d.application, seller_application_files: d.files }, links)
  const subs = (d.submissions ?? []).map(toSubmission)
  const changes = subs.length >= 2 && application.status === 'in_pruefung' ? changedSince(subs[subs.length - 2], subs[subs.length - 1]) : []

  return {
    application,
    email: d.email ?? '',
    region: region(d.region),
    version: String(d.application.version),
    files: d.files.map((f) => ({
      id: f.id,
      kind: f.kind,
      name: f.file_name,
      type: f.mime_type,
      size: f.size_bytes,
      url: links[f.storage_path] ?? null,
    })),
    history: d.history.map(
      (e): HistoryEvent => ({
        id: e.id,
        kind: e.kind,
        at: e.at,
        adminName: e.admin_name,
        text: e.text,
        reason: e.reason,
        checklist: (e.checklist as ChecklistKey[] | null) ?? null,
        ownApplication: e.own_application,
      })
    ),
    notes: d.notes.map((n) => ({ id: n.id, text: n.text, at: n.at, adminName: n.admin_name })),
    earlier: d.earlier.map((e) => ({ id: e.id, status: e.status, businessName: e.business_name, date: e.date })),
    changes,
    rejectionReason: d.rejection_reason,
    rejectionReasons: d.rejection_reasons ?? [],
    mailFailed: d.mail_failed,
    confirmations: {
      ownProductionAt: d.application.confirmed_own_production_at ?? null,
      termsAcceptedAt: d.application.accepted_terms_at ?? null,
      termsVersion: d.application.terms_version ?? null,
    },
    ownApplication: d.own_application,
    shop: d.shop ? { access: d.shop.access, visibility: d.shop.visibility, payouts: payoutsFromRow(d.shop) } : null,
    decidedAt: d.application.decided_at,
    nameAddressChangedAt: d.name_address_changed_at ?? null,
  }
}
