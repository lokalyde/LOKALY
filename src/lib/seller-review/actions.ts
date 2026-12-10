'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { isAdmin } from '@shared/auth/roles'
import { getOwnFirstName } from '@/lib/auth/profile'
import { createClient } from '@/lib/supabase/server'
import { mockAddNote, mockApprove, mockAskQuestion, mockReinstate, mockReject, mockRevoke, mockSetRegion } from './mock'
import { CHECKLIST, REJECTION_REASONS, TEXT_MAX, type DecisionResult } from './review'

/**
 * PROJ-6: Decisions of the review area as server actions.
 * Every decision carries the version the admin saw; a changed application is refused
 * (two admins at once, withdrawn, deleted). FRONTEND STAGE: changes the demo data.
 * /backend calls the database functions instead, which check everything again.
 */

const id = z.string().min(1).max(100)
const version = z.string().min(1).max(100)
const text = (what: string) =>
  z
    .string()
    .trim()
    .min(1, `Bitte schreib ${what}.`)
    .max(TEXT_MAX, `Höchstens ${TEXT_MAX} Zeichen.`)

const schemas = {
  approve: z.object({ id, version, checklist: z.array(z.enum(CHECKLIST.map((c) => c.key) as [string, ...string[]])).max(4) }),
  question: z.object({ id, version, text: text('deine Rückfrage') }),
  reject: z.object({
    id,
    version,
    reason: z.enum(REJECTION_REASONS.map((r) => r.slug) as [string, ...string[]], { message: 'Bitte wähle einen Grund aus.' }),
    text: text('einen persönlichen Text'),
  }),
  revoke: z.object({ id, version, text: text('eine Begründung') }),
  reinstate: z.object({ id, version }),
  region: z.object({ id, version, region: z.enum(['luebeck', 'ostholstein', 'ausserhalb']) }),
  note: z.object({ id, text: text('eine Notiz') }),
}

async function currentAdmin(): Promise<{ name: string } | null> {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims
  if (!claims || !isAdmin(claims) || claims.aal !== 'aal2') return null
  return { name: (await getOwnFirstName(supabase, claims.sub)) ?? 'Admin' }
}

const forbidden: DecisionResult = { ok: false, code: 'forbidden', message: 'Dafür fehlen dir die Rechte. Bitte melde dich neu an.' }

function invalid(error: z.ZodError): DecisionResult {
  return { ok: false, code: 'invalid', message: error.issues[0]?.message ?? 'Bitte prüfe deine Eingaben.' }
}

function done(result: DecisionResult, applicationId: string): DecisionResult {
  revalidatePath('/admin/verkaeuferinnen')
  revalidatePath(`/admin/verkaeuferinnen/${applicationId}`)
  revalidatePath('/admin')
  return result
}

async function run<S extends z.ZodType<{ id: string }>>(
  schema: S,
  input: unknown,
  apply: (data: z.infer<S>, admin: { name: string }) => DecisionResult
): Promise<DecisionResult> {
  const admin = await currentAdmin()
  if (!admin) return forbidden
  const parsed = schema.safeParse(input)
  if (!parsed.success) return invalid(parsed.error)
  try {
    return done(apply(parsed.data, admin), parsed.data.id)
  } catch (error) {
    console.error('[verkaeuferinnen] Entscheidung fehlgeschlagen', error)
    return { ok: false, code: 'failed', message: 'Das hat nicht geklappt. Bitte versuch es noch einmal.' }
  }
}

export async function approveApplication(input: { id: string; version: string; checklist: string[] }) {
  return run(schemas.approve, input, (d, admin) => mockApprove(d.id, d.version, d.checklist as never, admin))
}

export async function askQuestion(input: { id: string; version: string; text: string }) {
  return run(schemas.question, input, (d, admin) => mockAskQuestion(d.id, d.version, d.text, admin))
}

export async function rejectApplication(input: { id: string; version: string; reason: string; text: string }) {
  return run(schemas.reject, input, (d, admin) => mockReject(d.id, d.version, d.reason, d.text, admin))
}

export async function revokeApproval(input: { id: string; version: string; text: string }) {
  return run(schemas.revoke, input, (d, admin) => mockRevoke(d.id, d.version, d.text, admin))
}

export async function reinstateApproval(input: { id: string; version: string }) {
  return run(schemas.reinstate, input, (d, admin) => mockReinstate(d.id, d.version, admin))
}

export async function setRegion(input: { id: string; version: string; region: string }) {
  return run(schemas.region, input, (d, admin) =>
    mockSetRegion(d.id, d.version, d.region === 'ausserhalb' ? null : (d.region as 'luebeck' | 'ostholstein'), admin)
  )
}

export async function addNote(input: { id: string; text: string }) {
  return run(schemas.note, input, (d, admin) => mockAddNote(d.id, d.text, admin))
}
