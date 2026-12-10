import {
  addressSchema,
  businessNameSchema,
  confirmationsSchema,
  craftsSchema,
  emptyOpeningHours,
  FILES_MAX,
  FILES_MIN,
  linksSchema,
  openingHoursProblems,
  ownerSchema,
  phoneSchema,
  storySchema,
  type FileKind,
  type OpeningHours,
} from './schemas'

/**
 * PROJ-5: The seller application and its steps (web and app use the same order).
 */

export type ApplicationStatus = 'entwurf' | 'in_pruefung' | 'rueckfrage' | 'freigegeben' | 'abgelehnt' | 'zurueckgezogen'

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  entwurf: 'Entwurf',
  in_pruefung: 'In Prüfung',
  rueckfrage: 'Rückfrage',
  freigegeben: 'Freigegeben',
  abgelehnt: 'Abgelehnt',
  zurueckgezogen: 'Zurückgezogen',
}

/** Only these can be changed by the applicant. */
export const EDITABLE: ApplicationStatus[] = ['entwurf', 'rueckfrage']
/** A new application can be started after these. */
export const CLOSED: ApplicationStatus[] = ['abgelehnt', 'zurueckgezogen']

export interface ApplicationFile {
  id: string
  kind: FileKind
  name: string
  size: number
  type: string
  /** Small preview (photos), if available */
  previewUrl: string | null
}

export interface SellerApplication {
  id: string
  status: ApplicationStatus
  businessName: string
  ownerFirstName: string
  ownerLastName: string
  street: string
  houseNumber: string
  postalCode: string
  city: string
  phone: string
  highlights: string[]
  openingHours: OpeningHours | null
  openingHoursNote: string
  mainCraft: string
  extraCrafts: string[]
  otherCraft: string
  story: string
  website: string
  instagram: string
  confirmedOwnProduction: boolean
  acceptedTerms: boolean
  files: ApplicationFile[]
  /** Optional steps the person has seen (answered or skipped) */
  visitedSteps: string[]
  updatedAt: string
  submittedAt: string | null
  /** Text of LOKALY's question (status "rueckfrage", set in PROJ-6) */
  reviewQuestion: string | null
  /** Reason of a rejection (status "abgelehnt", set in PROJ-6) */
  rejectionReason: string | null
}

export function emptyApplication(id: string, now: string): SellerApplication {
  return {
    id,
    status: 'entwurf',
    businessName: '',
    ownerFirstName: '',
    ownerLastName: '',
    street: '',
    houseNumber: '',
    postalCode: '',
    city: '',
    phone: '',
    highlights: [],
    openingHours: null,
    openingHoursNote: '',
    mainCraft: '',
    extraCrafts: [],
    otherCraft: '',
    story: '',
    website: '',
    instagram: '',
    confirmedOwnProduction: false,
    acceptedTerms: false,
    files: [],
    visitedSteps: [],
    updatedAt: now,
    submittedAt: null,
    reviewQuestion: null,
    rejectionReason: null,
  }
}

// --- Steps ---------------------------------------------------------------------------

export type Phase = 1 | 2 | 3

export interface StepInfo {
  slug: string
  /** null: start page and overview (no phase) */
  phase: Phase | null
  /** Phase intro pages are not questions */
  intro?: boolean
  optional?: boolean
  /** Short name in the overview / progress */
  label: string
}

export const PHASE_TITLES: Record<Phase, string> = {
  1: 'Erzähl uns von deinem Betrieb',
  2: 'Zeig uns, was du herstellst',
  3: 'Nachweis und Absenden',
}

export const STEPS: StepInfo[] = [
  { slug: 'start', phase: null, intro: true, label: 'Start' },
  { slug: 'phase-1', phase: 1, intro: true, label: PHASE_TITLES[1] },
  { slug: 'name', phase: 1, label: 'Name des Ladens' },
  { slug: 'inhaber', phase: 1, label: 'Inhaber:in' },
  { slug: 'adresse', phase: 1, label: 'Adresse' },
  { slug: 'telefon', phase: 1, label: 'Telefon' },
  { slug: 'highlights', phase: 1, optional: true, label: 'Highlights' },
  { slug: 'oeffnungszeiten', phase: 1, optional: true, label: 'Öffnungszeiten' },
  { slug: 'phase-2', phase: 2, intro: true, label: PHASE_TITLES[2] },
  { slug: 'gewerk', phase: 2, label: 'Gewerk' },
  { slug: 'herstellung', phase: 2, label: 'Herstellung' },
  { slug: 'fotos', phase: 2, label: 'Fotos' },
  { slug: 'links', phase: 2, optional: true, label: 'Website und Instagram' },
  { slug: 'phase-3', phase: 3, intro: true, label: PHASE_TITLES[3] },
  { slug: 'nachweis', phase: 3, label: 'Gewerbeanmeldung' },
  { slug: 'bestaetigungen', phase: 3, label: 'Bestätigungen' },
  { slug: 'ueberblick', phase: null, label: 'Überblick' },
]

export const stepIndex = (slug: string) => STEPS.findIndex((s) => s.slug === slug)
export const findStep = (slug: string) => STEPS.find((s) => s.slug === slug)
export const nextStep = (slug: string) => STEPS[stepIndex(slug) + 1] ?? null
export const previousStep = (slug: string) => STEPS[stepIndex(slug) - 1] ?? null

const filesOf = (a: SellerApplication, kind: FileKind) => a.files.filter((f) => f.kind === kind)

/** Is the step answered completely? Intro pages count as done once a later step is done. */
export function isStepDone(a: SellerApplication, slug: string): boolean {
  switch (slug) {
    case 'name':
      return businessNameSchema.safeParse(a.businessName).success
    case 'inhaber':
      return ownerSchema.safeParse(a).success
    case 'adresse':
      return addressSchema.safeParse(a).success
    case 'telefon':
      return phoneSchema.safeParse(a.phone).success
    case 'highlights':
    case 'links':
      return a.visitedSteps.includes(slug) && (slug !== 'links' || linksSchema.safeParse(a).success)
    case 'oeffnungszeiten':
      return a.visitedSteps.includes(slug) && (!a.openingHours || Object.keys(openingHoursProblems(a.openingHours)).length === 0)
    case 'gewerk':
      return craftsSchema.safeParse(a).success
    case 'herstellung':
      return storySchema.safeParse(a.story).success
    case 'fotos':
      return filesOf(a, 'foto').length >= FILES_MIN && filesOf(a, 'foto').length <= FILES_MAX
    case 'nachweis':
      return filesOf(a, 'nachweis').length >= FILES_MIN && filesOf(a, 'nachweis').length <= FILES_MAX
    case 'bestaetigungen':
      return confirmationsSchema.safeParse(a).success
    default:
      return true
  }
}

const QUESTIONS = STEPS.filter((s) => !s.intro && s.slug !== 'ueberblick')

/** Where "Weitermachen" lands: the first unanswered question, else the overview. */
export function resumeStep(a: SellerApplication): string {
  if (QUESTIONS.every((s) => !isStepDone(a, s.slug)) && a.visitedSteps.length === 0) return 'start'
  return QUESTIONS.find((s) => !isStepDone(a, s.slug))?.slug ?? 'ueberblick'
}

/** Required steps still missing before sending (empty = ready). */
export function missingSteps(a: SellerApplication): StepInfo[] {
  return QUESTIONS.filter((s) => !s.optional && !isStepDone(a, s.slug))
}

/** Share of answered questions in a phase, 0–1 (for the progress bar). */
export function phaseProgress(phase: Phase, currentSlug: string): number {
  const steps = STEPS.filter((s) => s.phase === phase)
  const current = stepIndex(currentSlug)
  const reached = steps.filter((s) => stepIndex(s.slug) < current).length
  return steps.length ? reached / steps.length : 0
}

export { emptyOpeningHours }
