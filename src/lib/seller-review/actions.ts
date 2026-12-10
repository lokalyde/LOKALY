'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { CHECKLIST, decisionError, TEXT_MAX, type DecisionResult } from './review'

/**
 * PROJ-6: Decisions of the review area as server actions. Inputs are checked with Zod,
 * then the database functions check everything again (admin with two-factor, status,
 * checklist, version) and do status, role, shop, mail, history and admin log in one step.
 * Every decision carries the version the admin saw: two admins at once, withdrawn and
 * deleted applications are refused with a clear message.
 */

const id = z.string().uuid()
const version = z.coerce.number().int().min(1).max(2_000_000_000)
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
    reason: z.string().regex(/^[a-z0-9_]{1,60}$/, 'Bitte wähle einen Grund aus.'),
    text: text('einen persönlichen Text'),
  }),
  revoke: z.object({ id, version, text: text('eine Begründung') }),
  reinstate: z.object({ id, version }),
  region: z.object({ id, version, region: z.enum(['luebeck', 'ostholstein', 'ausserhalb']) }),
  note: z.object({ id, text: text('eine Notiz') }),
}

function refresh(applicationId: string) {
  revalidatePath('/admin/verkaeuferinnen')
  revalidatePath(`/admin/verkaeuferinnen/${applicationId}`)
  revalidatePath('/admin')
}

async function call<S extends z.ZodType<{ id: string }>>(
  schema: S,
  input: unknown,
  fn: string,
  args: (data: z.infer<S>) => Record<string, unknown>,
  success: string
): Promise<DecisionResult> {
  const parsed = schema.safeParse(input)
  if (!parsed.success) return { ok: false, code: 'invalid', message: parsed.error.issues[0]?.message ?? 'Bitte prüfe deine Eingaben.' }
  try {
    const supabase = await createClient()
    const { error } = await supabase.rpc(fn, args(parsed.data))
    refresh(parsed.data.id)
    if (error) {
      const result = decisionError(error)
      if (result.ok === false && result.code === 'failed') console.error(`[verkaeuferinnen] ${fn} fehlgeschlagen`, error)
      return result
    }
    return { ok: true, message: success }
  } catch (error) {
    console.error(`[verkaeuferinnen] ${fn} fehlgeschlagen`, error)
    return { ok: false, code: 'failed', message: 'Das hat nicht geklappt. Bitte versuch es noch einmal.' }
  }
}

export async function approveApplication(input: { id: string; version: string; checklist: string[] }) {
  return call(
    schemas.approve,
    input,
    'admin_approve_seller_application',
    (d) => ({ p_id: d.id, p_version: d.version, p_checklist: d.checklist }),
    'Freigegeben. Die Willkommens-Mail ist unterwegs.'
  )
}

export async function askQuestion(input: { id: string; version: string; text: string }) {
  return call(
    schemas.question,
    input,
    'admin_ask_seller_question',
    (d) => ({ p_id: d.id, p_version: d.version, p_text: d.text }),
    'Die Rückfrage ist gestellt. Die Verkäufer:in bekommt eine Mail.'
  )
}

export async function rejectApplication(input: { id: string; version: string; reason: string; text: string }) {
  return call(
    schemas.reject,
    input,
    'admin_reject_seller_application',
    (d) => ({ p_id: d.id, p_version: d.version, p_reason: d.reason, p_text: d.text }),
    'Der Antrag ist abgelehnt. Die Verkäufer:in bekommt eine Mail.'
  )
}

export async function revokeApproval(input: { id: string; version: string; text: string }) {
  return call(
    schemas.revoke,
    input,
    'admin_revoke_seller',
    (d) => ({ p_id: d.id, p_version: d.version, p_text: d.text }),
    'Die Freigabe ist entzogen. Der Laden ist ab sofort nicht mehr sichtbar.'
  )
}

export async function reinstateApproval(input: { id: string; version: string }) {
  return call(
    schemas.reinstate,
    input,
    'admin_reinstate_seller',
    (d) => ({ p_id: d.id, p_version: d.version }),
    'Wieder freigeschaltet. Der Laden ist im vorherigen Zustand.'
  )
}

export async function setRegion(input: { id: string; version: string; region: string }) {
  return call(
    schemas.region,
    input,
    'admin_set_seller_region',
    (d) => ({ p_id: d.id, p_version: d.version, p_region: d.region }),
    'Region gespeichert.'
  )
}

export async function addNote(input: { id: string; text: string }) {
  return call(schemas.note, input, 'admin_add_seller_note', (d) => ({ p_id: d.id, p_text: d.text }), 'Notiz gespeichert.')
}
