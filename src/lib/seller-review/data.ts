import { createClient } from '@/lib/supabase/server'
import { mockState, type MockRecord } from './mock'
import {
  changedSince,
  isOverdue,
  LIST_PAGE_SIZE,
  REJECTION_REASONS,
  REVIEW_TABS,
  SEARCH_MAX,
  type ReviewDetail,
  type ReviewList,
  type ReviewTab,
} from './review'

/**
 * PROJ-6: Loading data for the review pages (server only).
 * FRONTEND STAGE: reads the demo data from mock.ts. /backend switches each function to
 * the admin-only database functions; the returned shapes stay the same.
 */

function dateFor(r: MockRecord): string {
  const a = r.application
  switch (a.status) {
    case 'in_pruefung':
      return a.submittedAt ?? a.updatedAt
    case 'entwurf':
    case 'rueckfrage':
      return a.updatedAt
    default:
      return r.decidedAt ?? a.updatedAt
  }
}

function matches(r: MockRecord, query: string): boolean {
  if (!query) return true
  const q = query.toLocaleLowerCase('de')
  const a = r.application
  return [a.businessName, a.city, `${a.ownerFirstName} ${a.ownerLastName}`, r.email].some((v) => v.toLocaleLowerCase('de').includes(q))
}

export function normalizeQuery(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().replace(/\s+/g, ' ').slice(0, SEARCH_MAX) : ''
}

export async function loadReviewList(options: { tab: ReviewTab | null; query: string; page: number }): Promise<ReviewList> {
  const { records } = mockState()
  const now = new Date()
  const found = records.filter((r) => matches(r, options.query))
  const counts = Object.fromEntries(REVIEW_TABS.map((t) => [t.id, found.filter((r) => r.application.status === t.status).length])) as Record<
    ReviewTab,
    number
  >
  // Searching without a chosen tab: open the first tab with hits.
  const tab = options.tab ?? (options.query ? (REVIEW_TABS.find((t) => counts[t.id] > 0)?.id ?? 'zu-pruefen') : 'zu-pruefen')
  const status = REVIEW_TABS.find((t) => t.id === tab)!.status
  const oldestFirst = status === 'in_pruefung' || status === 'rueckfrage'
  const inTab = found
    .filter((r) => r.application.status === status)
    .sort((a, b) => (oldestFirst ? 1 : -1) * (Date.parse(dateFor(a)) - Date.parse(dateFor(b))))
  const page = Math.max(1, options.page)
  const items = inTab.slice((page - 1) * LIST_PAGE_SIZE, page * LIST_PAGE_SIZE).map((r) => ({
    id: r.application.id,
    status: r.application.status,
    businessName: r.application.businessName || 'Ohne Namen',
    ownerName: `${r.application.ownerFirstName} ${r.application.ownerLastName}`.trim(),
    email: r.email,
    city: r.application.city,
    mainCraft: r.application.mainCraft,
    otherCraft: r.application.otherCraft,
    region: r.region,
    date: dateFor(r),
    overdue: isOverdue(r.application.status, r.application.submittedAt, now),
    mailFailed: r.mailFailed,
    revoked: r.shop?.access === 'entzogen',
    hasEarlier: records.some((o) => o.userId === r.userId && o !== r && Date.parse(o.application.updatedAt) < Date.parse(r.application.updatedAt)),
  }))
  return { tab, query: options.query, page, total: inTab.length, counts, items }
}

export async function loadReviewDetail(id: string): Promise<ReviewDetail | null> {
  const state = mockState()
  const record = state.records.find((r) => r.application.id === id)
  if (!record) return null
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const subs = record.submissions
  const changes = subs.length >= 2 && record.application.status === 'in_pruefung' ? changedSince(subs[subs.length - 2], subs[subs.length - 1]) : []
  return {
    application: record.application,
    email: record.email,
    region: record.region,
    version: String(record.version),
    files: record.application.files.map((f) => ({ id: f.id, kind: f.kind, name: f.name, type: f.type, size: f.size, url: f.previewUrl })),
    history: record.history,
    notes: (state.notes[record.userId] ?? []).map(({ id: noteId, text, at, adminName }) => ({ id: noteId, text, at, adminName })),
    earlier: state.records
      .filter((o) => o.userId === record.userId && o !== record)
      .map((o) => ({ id: o.application.id, status: o.application.status, businessName: o.application.businessName, date: dateFor(o) })),
    changes,
    rejectionReason: REJECTION_REASONS.find((r) => r.slug === record.rejectionReason)?.name ?? null,
    mailFailed: record.mailFailed,
    ownApplication: data?.claims?.sub === record.userId,
    shop: record.shop,
    decidedAt: record.decidedAt,
  }
}

/** Start page tile: applications to review and how many of them are overdue. */
export async function countToReview(): Promise<{ open: number; overdue: number }> {
  const now = new Date()
  const open = mockState().records.filter((r) => r.application.status === 'in_pruefung')
  return { open: open.length, overdue: open.filter((r) => isOverdue('in_pruefung', r.application.submittedAt, now)).length }
}

