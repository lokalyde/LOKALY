import { emptyApplication, type SellerApplication } from '@shared/seller-application/application'
import { emptyOpeningHours, type OpeningHours } from '@shared/seller-application/schemas'
import {
  REJECTION_REASONS,
  type ChecklistKey,
  type DecisionResult,
  type HistoryEvent,
  type HistoryKind,
  type Region,
  type ReviewNote,
  type Submission,
} from './review'

/**
 * PROJ-6 FRONTEND STAGE ONLY: demo data held in the server's memory, so the pages can be
 * built and tried before the database exists. /backend replaces this file with database
 * functions (same shapes, see data.ts and actions.ts). Never used in the live environment.
 */

export interface MockRecord {
  userId: string
  email: string
  application: SellerApplication
  region: Region | null
  version: number
  rejectionReason: string | null
  mailFailed: boolean
  history: HistoryEvent[]
  submissions: Submission[]
  shop: { access: 'aktiv' | 'entzogen'; visibility: 'entwurf' | 'veroeffentlicht' } | null
  decidedAt: string | null
}

interface MockState {
  records: MockRecord[]
  notes: Record<string, (ReviewNote & { applicationId: string })[]>
}

const DAY = 24 * 60 * 60 * 1000
const ago = (days: number, hours = 0) => new Date(Date.now() - days * DAY - hours * 60 * 60 * 1000).toISOString()

function photo(label: string, color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900"><rect width="100%" height="100%" fill="${color}"/><text x="50%" y="50%" fill="#fff" font-family="sans-serif" font-size="64" text-anchor="middle">${label}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function hours(): OpeningHours {
  const h = emptyOpeningHours()
  for (const d of ['di', 'mi', 'do', 'fr'] as const) h[d] = { open: true, ranges: [{ from: '10:00', to: '18:00' }] }
  h.sa = { open: true, ranges: [{ from: '10:00', to: '14:00' }] }
  return h
}

/** Small sample PDF as a data link (an address on admin.lokaly.de could not be embedded: frame protection). */
function samplePdf(broken = false): string {
  if (broken) return `data:application/pdf;base64,${Buffer.from('kein echtes PDF').toString('base64')}`
  const text =
    'BT /F1 20 Tf 60 760 Td (Gewerbeanmeldung - Beispiel) Tj 0 -40 Td /F1 12 Tf (Nur Testdaten fuer das Admin-Panel, PROJ-6.) Tj ET'
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]
  let out = '%PDF-1.4\n'
  const offsets: number[] = []
  objects.forEach((o, i) => {
    offsets.push(out.length)
    out += `${i + 1} 0 obj\n${o}\nendobj\n`
  })
  const xref = out.length
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  for (const o of offsets) out += `${String(o).padStart(10, '0')} 00000 n \n`
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return `data:application/pdf;base64,${Buffer.from(out).toString('base64')}`
}

let fileCounter = 0
function files(name: string, color: string, extra: 'pdf' | 'bild' | 'kaputt' = 'pdf'): SellerApplication['files'] {
  const n = () => `datei-${++fileCounter}`
  const proof =
    extra === 'pdf'
      ? { name: 'gewerbeanmeldung.pdf', type: 'application/pdf', previewUrl: samplePdf() }
      : extra === 'kaputt'
        ? { name: 'scan-gewerbe.pdf', type: 'application/pdf', previewUrl: samplePdf(true) }
        : { name: 'gewerbeschein.jpg', type: 'image/jpeg', previewUrl: photo('Gewerbeanmeldung (Foto)', '#6a6a6a') }
  return [
    { id: n(), kind: 'foto', name: 'laden.jpg', size: 812_000, type: 'image/jpeg', previewUrl: photo(`${name} – Laden`, color) },
    { id: n(), kind: 'foto', name: 'werkstatt.jpg', size: 655_000, type: 'image/jpeg', previewUrl: photo(`${name} – Werkstatt`, '#2a9eab') },
    { id: n(), kind: 'nachweis', size: 240_000, ...proof },
  ]
}

const STORY =
  'Wir stellen alles in unserer eigenen Werkstatt direkt hinter dem Laden her. Jedes Stück entsteht von Hand, vom ersten Entwurf bis zur letzten Glasur. Besucher:innen können uns durch das Fenster bei der Arbeit zusehen und bekommen gern eine kleine Führung.'

function app(
  id: string,
  over: Partial<SellerApplication> & Pick<SellerApplication, 'businessName' | 'ownerFirstName' | 'ownerLastName' | 'city' | 'postalCode' | 'mainCraft'>
): SellerApplication {
  return {
    ...emptyApplication(id, ago(1)),
    street: 'Hauptstraße',
    houseNumber: '12',
    phone: '+494511234567',
    highlights: ['familienbetrieb', 'barrierefrei'],
    openingHours: hours(),
    openingHoursNote: 'Im Januar nur nach Absprache.',
    story: STORY,
    website: '',
    instagram: '',
    confirmedOwnProduction: true,
    acceptedTerms: true,
    visitedSteps: [],
    ...over,
  }
}

function submissionOf(a: SellerApplication): Submission {
  return {
    businessName: a.businessName,
    ownerFirstName: a.ownerFirstName,
    ownerLastName: a.ownerLastName,
    street: a.street,
    houseNumber: a.houseNumber,
    postalCode: a.postalCode,
    city: a.city,
    phone: a.phone,
    highlights: [...a.highlights],
    openingHours: a.openingHours,
    openingHoursNote: a.openingHoursNote,
    mainCraft: a.mainCraft,
    extraCrafts: [...a.extraCrafts],
    otherCraft: a.otherCraft,
    story: a.story,
    website: a.website,
    instagram: a.instagram,
    fileIds: {
      foto: a.files.filter((f) => f.kind === 'foto').map((f) => f.id),
      nachweis: a.files.filter((f) => f.kind === 'nachweis').map((f) => f.id),
    },
  }
}

let eventCounter = 0
function event(kind: HistoryKind, at: string, extra: Partial<HistoryEvent> = {}): HistoryEvent {
  return { id: `ereignis-${++eventCounter}`, kind, at, adminName: null, text: null, reason: null, checklist: null, ownApplication: false, ...extra }
}

const ALL_CHECKS: ChecklistKey[] = ['nachweis', 'herstellung', 'laden', 'sortiment']

function seed(): MockState {
  const records: MockRecord[] = []
  const add = (r: Omit<MockRecord, 'version' | 'submissions' | 'mailFailed' | 'rejectionReason' | 'shop' | 'decidedAt'> & Partial<MockRecord>) => {
    const record: MockRecord = {
      version: 1,
      mailFailed: false,
      rejectionReason: null,
      shop: null,
      decidedAt: null,
      submissions: r.application.submittedAt ? [submissionOf(r.application)] : [],
      ...r,
    }
    records.push(record)
    return record
  }

  add({
    userId: 'konto-1',
    email: 'anna@toepferei-beispiel.de',
    region: 'ostholstein',
    application: app('antrag-1', {
      status: 'in_pruefung',
      businessName: 'Töpferei am Hafen',
      ownerFirstName: 'Anna',
      ownerLastName: 'Muster',
      street: 'Am Hafen',
      houseNumber: '3',
      postalCode: '23730',
      city: 'Neustadt in Holstein',
      mainCraft: 'keramik',
      highlights: ['familienbetrieb', 'parkplaetze', 'fahrrad'],
      files: files('Töpferei', '#00626d'),
      submittedAt: ago(8),
      updatedAt: ago(8),
    }),
    history: [event('abgesendet', ago(8))],
  })

  add({
    userId: 'konto-2',
    email: 'jonas@holz-beispiel.de',
    region: 'luebeck',
    application: app('antrag-2', {
      status: 'in_pruefung',
      businessName: 'Holzwerkstatt Jonas',
      ownerFirstName: 'Jonas',
      ownerLastName: 'Beispiel',
      postalCode: '23552',
      city: 'Lübeck',
      mainCraft: 'holz',
      extraCrafts: ['wohnen'],
      website: 'https://holz-beispiel.de',
      instagram: 'holzwerkstatt.jonas',
      files: files('Holzwerkstatt', '#8a5a2b', 'bild'),
      submittedAt: ago(0, 3),
      updatedAt: ago(0, 3),
    }),
    history: [event('abgesendet', ago(0, 3))],
  })

  // Earlier, rejected application of the same account.
  add({
    userId: 'konto-2',
    email: 'jonas@holz-beispiel.de',
    region: 'luebeck',
    application: app('antrag-2-alt', {
      status: 'abgelehnt',
      businessName: 'Holzwerkstatt Jonas',
      ownerFirstName: 'Jonas',
      ownerLastName: 'Beispiel',
      postalCode: '23552',
      city: 'Lübeck',
      mainCraft: 'holz',
      files: files('Holzwerkstatt', '#8a5a2b'),
      submittedAt: ago(60),
      updatedAt: ago(58),
      rejectionReason: 'Auf deinen Fotos sehen wir vor allem zugekaufte Möbel. Wenn du eigene Stücke zeigst, melde dich gern wieder.',
    }),
    rejectionReason: 'keine_eigene_herstellung',
    decidedAt: ago(58),
    history: [
      event('abgesendet', ago(60)),
      event('abgelehnt', ago(58), {
        adminName: 'Fynn',
        reason: 'Keine eigene Herstellung',
        text: 'Auf deinen Fotos sehen wir vor allem zugekaufte Möbel. Wenn du eigene Stücke zeigst, melde dich gern wieder.',
      }),
    ],
  })

  // Re-submitted after a question, with changes.
  const strick = add({
    userId: 'konto-3',
    email: 'mia@strickstube-beispiel.de',
    region: 'ostholstein',
    application: app('antrag-3', {
      status: 'in_pruefung',
      businessName: 'Strickstube Eutin',
      ownerFirstName: 'Mia',
      ownerLastName: 'Wolle',
      postalCode: '23701',
      city: 'Eutin',
      mainCraft: 'textil',
      files: files('Strickstube', '#a14d6b'),
      submittedAt: ago(5),
      updatedAt: ago(5),
    }),
    history: [],
  })
  const strickAfter: SellerApplication = {
    ...strick.application,
    story: `${STORY} Seit 2019 haben wir zusätzlich eine kleine Färberei für Naturgarne.`,
    files: [...strick.application.files, ...files('Strickstube', '#a14d6b').filter((f) => f.kind === 'foto').slice(0, 1)],
    submittedAt: ago(1),
    updatedAt: ago(1),
  }
  strick.submissions = [submissionOf(strick.application), submissionOf(strickAfter)]
  strick.application = strickAfter
  strick.history = [
    event('abgesendet', ago(5)),
    event('rueckfrage', ago(4), { adminName: 'Fynn', text: 'Kannst du noch ein Foto deiner Werkstatt ergänzen und kurz beschreiben, was du selbst färbst?' }),
    event('erneut_abgesendet', ago(1)),
  ]

  add({
    userId: 'konto-4',
    email: 'glas@beispiel.de',
    region: null,
    application: app('antrag-4', {
      status: 'in_pruefung',
      businessName: 'Glasbläserei Nord',
      ownerFirstName: 'Lars',
      ownerLastName: 'Glas',
      postalCode: '21029',
      city: 'Hamburg',
      mainCraft: 'glas',
      files: files('Glasbläserei', '#3b6e8f', 'kaputt'),
      submittedAt: ago(2),
      updatedAt: ago(2),
    }),
    history: [event('abgesendet', ago(2))],
  })

  add({
    userId: 'konto-5',
    email: 'seife@beispiel.de',
    region: 'luebeck',
    application: app('antrag-5', {
      status: 'rueckfrage',
      businessName: 'Seifenmanufaktur Travemünde',
      ownerFirstName: 'Lea',
      ownerLastName: 'Schaum',
      postalCode: '23570',
      city: 'Lübeck-Travemünde',
      mainCraft: 'naturkosmetik',
      files: files('Seifen', '#6b8f3b'),
      submittedAt: ago(20),
      updatedAt: ago(18),
      reviewQuestion: 'Bitte lade deine Gewerbeanmeldung noch einmal hoch, auf dem Scan ist die Adresse nicht lesbar.',
    }),
    mailFailed: true,
    history: [
      event('abgesendet', ago(20)),
      event('rueckfrage', ago(18), { adminName: 'Fynn', text: 'Bitte lade deine Gewerbeanmeldung noch einmal hoch, auf dem Scan ist die Adresse nicht lesbar.' }),
    ],
  })

  add({
    userId: 'konto-6',
    email: 'papier@beispiel.de',
    region: 'ostholstein',
    application: app('antrag-6', {
      status: 'entwurf',
      businessName: 'Papierwerkstatt Plön',
      ownerFirstName: 'Paul',
      ownerLastName: 'Papier',
      postalCode: '24306',
      city: 'Plön',
      mainCraft: 'papier',
      story: '',
      confirmedOwnProduction: false,
      acceptedTerms: false,
      files: [],
      updatedAt: ago(3),
    }),
    history: [],
  })

  add({
    userId: 'konto-7',
    email: 'schmuck@beispiel.de',
    region: 'ostholstein',
    application: app('antrag-7', {
      status: 'freigegeben',
      businessName: 'Schmuckatelier Bad Schwartau',
      ownerFirstName: 'Sara',
      ownerLastName: 'Gold',
      postalCode: '23611',
      city: 'Bad Schwartau',
      mainCraft: 'schmuck',
      files: files('Schmuckatelier', '#b08d2b'),
      submittedAt: ago(30),
      updatedAt: ago(28),
    }),
    shop: { access: 'aktiv', visibility: 'entwurf' },
    decidedAt: ago(28),
    history: [event('abgesendet', ago(30)), event('freigegeben', ago(28), { adminName: 'Fynn', checklist: ALL_CHECKS })],
  })

  add({
    userId: 'konto-8',
    email: 'leder@beispiel.de',
    region: 'luebeck',
    application: app('antrag-8', {
      status: 'freigegeben',
      businessName: 'Lederei Altstadt',
      ownerFirstName: 'Tom',
      ownerLastName: 'Riemen',
      postalCode: '23552',
      city: 'Lübeck',
      mainCraft: 'leder',
      files: files('Lederei', '#7a3e1d'),
      submittedAt: ago(45),
      updatedAt: ago(44),
    }),
    shop: { access: 'entzogen', visibility: 'veroeffentlicht' },
    decidedAt: ago(44),
    history: [
      event('abgesendet', ago(45)),
      event('freigegeben', ago(44), { adminName: 'Fynn', checklist: ALL_CHECKS }),
      event('freigabe_entzogen', ago(6), { adminName: 'Fynn', text: 'Mehrere Kund:innen berichten, dass Bestellungen nicht verschickt werden.' }),
    ],
  })

  add({
    userId: 'konto-9',
    email: 'kunst@beispiel.de',
    region: 'ostholstein',
    application: app('antrag-9', {
      status: 'zurueckgezogen',
      businessName: 'Galerie Malente',
      ownerFirstName: 'Ida',
      ownerLastName: 'Farbe',
      postalCode: '23714',
      city: 'Malente',
      mainCraft: 'kunst',
      files: files('Galerie', '#5b3b8f'),
      submittedAt: ago(12),
      updatedAt: ago(10),
    }),
    decidedAt: ago(10),
    history: [event('abgesendet', ago(12)), event('zurueckgezogen', ago(10))],
  })

  return {
    records,
    notes: {
      'konto-1': [{ id: 'notiz-1', applicationId: 'antrag-1', text: 'Laden am Samstag besucht, sehr schöne Werkstatt.', at: ago(2), adminName: 'Fynn' }],
      'konto-7': [{ id: 'notiz-2', applicationId: 'antrag-7', text: 'Hat nach Stripe gefragt, kommt mit PROJ-9.', at: ago(27), adminName: 'Fynn' }],
    },
  }
}

const globalKey = Symbol.for('lokaly.proj6.mock')
type GlobalWithMock = typeof globalThis & { [globalKey]?: MockState }

export function mockState(): MockState {
  if (process.env.NEXT_PUBLIC_APP_ENV === 'live') throw new Error('Beispieldaten sind im Live-Betrieb nicht verfügbar.')
  const g = globalThis as GlobalWithMock
  g[globalKey] ??= seed()
  return g[globalKey]
}

// --- Decisions -------------------------------------------------------------------------

interface Actor {
  name: string
}

function find(id: string) {
  return mockState().records.find((r) => r.application.id === id)
}

function check(record: MockRecord | undefined, version: string, allowed: SellerApplication['status'][]): DecisionResult | null {
  if (!record) return { ok: false, code: 'gone', message: 'Diesen Antrag gibt es nicht mehr.' }
  if (record.application.status === 'zurueckgezogen' && !allowed.includes('zurueckgezogen')) {
    return { ok: false, code: 'withdrawn', message: 'Der Antrag wurde zurückgezogen.' }
  }
  if (String(record.version) !== version) {
    const last = [...record.history].reverse().find((e) => e.adminName)
    const who = last?.adminName ? ` von ${last.adminName}` : ''
    return { ok: false, code: 'conflict', message: `Dieser Antrag wurde gerade${who} bearbeitet. Du siehst jetzt den neuen Stand.` }
  }
  if (!allowed.includes(record.application.status)) {
    return { ok: false, code: 'invalid', message: 'Das geht in diesem Status nicht.' }
  }
  return null
}

function touch(record: MockRecord, kind: HistoryKind, actor: Actor, extra: Partial<HistoryEvent> = {}) {
  const now = new Date().toISOString()
  record.version++
  record.history.push(event(kind, now, { adminName: actor.name, ...extra }))
  return now
}

export function mockApprove(id: string, version: string, checklist: ChecklistKey[], actor: Actor): DecisionResult {
  const record = find(id)
  const problem = check(record, version, ['in_pruefung'])
  if (problem) return problem
  if (!ALL_CHECKS.every((c) => checklist.includes(c))) {
    return { ok: false, code: 'invalid', message: 'Freigeben geht erst, wenn alle vier Punkte der Prüfliste abgehakt sind.' }
  }
  const now = touch(record!, 'freigegeben', actor, { checklist: ALL_CHECKS })
  record!.application = { ...record!.application, status: 'freigegeben', updatedAt: now }
  record!.decidedAt = now
  record!.shop = record!.shop ? { ...record!.shop, access: 'aktiv' } : { access: 'aktiv', visibility: 'entwurf' }
  return { ok: true, message: `„${record!.application.businessName}“ ist freigegeben. Die Willkommens-Mail ist unterwegs.` }
}

export function mockAskQuestion(id: string, version: string, text: string, actor: Actor): DecisionResult {
  const record = find(id)
  const problem = check(record, version, ['in_pruefung'])
  if (problem) return problem
  const now = touch(record!, 'rueckfrage', actor, { text })
  record!.application = { ...record!.application, status: 'rueckfrage', reviewQuestion: text, updatedAt: now }
  return { ok: true, message: 'Die Rückfrage ist gestellt. Die Verkäufer:in bekommt eine Mail.' }
}

export function mockReject(id: string, version: string, reasonSlug: string, text: string, actor: Actor): DecisionResult {
  const record = find(id)
  const problem = check(record, version, ['in_pruefung', 'rueckfrage'])
  if (problem) return problem
  const reason = REJECTION_REASONS.find((r) => r.slug === reasonSlug)
  if (!reason) return { ok: false, code: 'invalid', message: 'Bitte wähle einen Grund aus.' }
  const now = touch(record!, 'abgelehnt', actor, { reason: reason.name, text })
  record!.application = { ...record!.application, status: 'abgelehnt', rejectionReason: text, updatedAt: now }
  record!.rejectionReason = reason.slug
  record!.decidedAt = now
  return { ok: true, message: 'Der Antrag ist abgelehnt. Die Verkäufer:in bekommt eine Mail.' }
}

export function mockRevoke(id: string, version: string, text: string, actor: Actor): DecisionResult {
  const record = find(id)
  const problem = check(record, version, ['freigegeben'])
  if (problem) return problem
  if (record!.shop?.access === 'entzogen') return { ok: false, code: 'invalid', message: 'Die Freigabe ist schon entzogen.' }
  touch(record!, 'freigabe_entzogen', actor, { text })
  record!.shop = { ...(record!.shop ?? { visibility: 'entwurf' }), access: 'entzogen' }
  return { ok: true, message: 'Die Freigabe ist entzogen. Der Laden ist ab sofort nicht mehr sichtbar.' }
}

export function mockReinstate(id: string, version: string, actor: Actor): DecisionResult {
  const record = find(id)
  const problem = check(record, version, ['freigegeben'])
  if (problem) return problem
  if (record!.shop?.access !== 'entzogen') return { ok: false, code: 'invalid', message: 'Die Freigabe ist nicht entzogen.' }
  touch(record!, 'wieder_freigeschaltet', actor)
  record!.shop = { ...record!.shop, access: 'aktiv' }
  return { ok: true, message: 'Wieder freigeschaltet. Der Laden ist im vorherigen Zustand.' }
}

export function mockSetRegion(id: string, version: string, region: Region | null, actor: Actor): DecisionResult {
  const record = find(id)
  const problem = check(record, version, ['entwurf', 'in_pruefung', 'rueckfrage', 'freigegeben', 'abgelehnt', 'zurueckgezogen'])
  if (problem) return problem
  record!.region = region
  touch(record!, 'region_geaendert', actor, { text: region ? (region === 'luebeck' ? 'Lübeck' : 'Ostholstein') : 'Außerhalb der Startregion' })
  return { ok: true, message: 'Region gespeichert.' }
}

export function mockAddNote(id: string, text: string, actor: Actor): DecisionResult {
  const record = find(id)
  if (!record) return { ok: false, code: 'gone', message: 'Diesen Antrag gibt es nicht mehr.' }
  const notes = (mockState().notes[record.userId] ??= [])
  notes.push({ id: `notiz-${Date.now()}`, applicationId: id, text, at: new Date().toISOString(), adminName: actor.name })
  return { ok: true, message: 'Notiz gespeichert.' }
}

