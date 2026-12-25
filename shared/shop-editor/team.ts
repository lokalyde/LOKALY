/**
 * PROJ-7 "Team" (2026-12-23, after Airbnb's co-hosts): the seller adds people from the shop,
 * each with a small profile and, if wanted, their own access with chosen rights.
 * Kept in the browser tab until the Team-Center is built (PROJ-54: invitations, logins, rights).
 */

export type TeamPermission = 'bestellungen' | 'produkte' | 'shop' | 'erlebnisse' | 'nachrichten' | 'kasse' | 'zahlen'

export interface TeamPermissionInfo {
  id: TeamPermission
  name: string
  description: string
}

export const TEAM_PERMISSIONS: TeamPermissionInfo[] = [
  { id: 'bestellungen', name: 'Bestellungen bearbeiten', description: 'Bestellungen ansehen und als abholbereit oder versendet markieren' },
  { id: 'produkte', name: 'Produkte verwalten', description: 'Produkte anlegen, ändern und den Bestand pflegen' },
  { id: 'shop', name: 'Shop bearbeiten', description: 'Fotos, Texte und Öffnungszeiten ändern' },
  { id: 'erlebnisse', name: 'Workshops verwalten', description: 'Termine anlegen und Teilnehmende einchecken' },
  { id: 'nachrichten', name: 'Nachrichten beantworten', description: 'Fragen von Kund:innen beantworten' },
  { id: 'kasse', name: 'Kasse bedienen', description: 'Im Laden kassieren und Geschenkkarten einlösen' },
  { id: 'zahlen', name: 'Umsätze ansehen', description: 'Einblicke und Monatsberichte ansehen, ohne etwas zu ändern' },
]

/** Rights a new person with access starts with */
export const DEFAULT_PERMISSIONS: TeamPermission[] = ['bestellungen', 'nachrichten']

export const TEAM_MAX = 20
export const TEAM_NAME_MAX = 40
export const TEAM_JOB_MAX = 40
export const TEAM_ABOUT_MAX = 300

export interface TeamMember {
  id: string
  firstName: string
  /** e.g. "Verkäuferin", "Goldschmied"; may be empty */
  jobTitle: string
  about: string
  /** How long the person has been in the team, in half-year steps (null = not given) */
  years: number | null
  /** Profile shown on the shop page */
  isPublic: boolean
  /** Own login to LOKALY (invited by e-mail); false = profile only */
  hasAccess: boolean
  email: string
  permissions: TeamPermission[]
  /** Small square picture (data address) kept in this tab */
  photo: string | null
}

export type TeamDraft = Omit<TeamMember, 'id'>

export const emptyMember = (hasAccess: boolean): TeamDraft => ({
  firstName: '',
  jobTitle: '',
  about: '',
  years: null,
  isPublic: true,
  hasAccess,
  email: '',
  permissions: hasAccess ? [...DEFAULT_PERMISSIONS] : [],
  photo: null,
})

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export type TeamProblemField = 'firstName' | 'email' | 'permissions'

/** Checks and tidies one person; `others` are the rest of the team (for the same e-mail twice). */
export function cleanMember(draft: TeamDraft, others: TeamMember[]): { member: TeamDraft } | { field: TeamProblemField; problem: string } {
  const firstName = draft.firstName.trim().replace(/\s+/g, ' ')
  if (!firstName) return { field: 'firstName', problem: 'Bitte gib einen Vornamen ein.' }
  if (firstName.length > TEAM_NAME_MAX) return { field: 'firstName', problem: `Höchstens ${TEAM_NAME_MAX} Zeichen.` }
  const email = draft.hasAccess ? draft.email.trim().toLowerCase() : ''
  if (draft.hasAccess) {
    if (!EMAIL.test(email)) return { field: 'email', problem: 'Bitte gib eine gültige E-Mail-Adresse ein.' }
    if (others.some((m) => m.hasAccess && m.email === email)) return { field: 'email', problem: 'Diese Person ist schon in deinem Team.' }
    if (!draft.permissions.length) return { field: 'permissions', problem: 'Wähle mindestens ein Recht aus.' }
  }
  return {
    member: {
      ...draft,
      firstName,
      jobTitle: draft.jobTitle.trim().slice(0, TEAM_JOB_MAX),
      about: draft.about.trim().slice(0, TEAM_ABOUT_MAX),
      email,
      // Fixed order, no doubles; no rights without access
      permissions: draft.hasAccess ? TEAM_PERMISSIONS.map((p) => p.id).filter((id) => draft.permissions.includes(id)) : [],
    },
  }
}

/** Under the card title: null while the team is empty */
export function teamSummary(team: TeamMember[]): string | null {
  if (!team.length) return null
  return team.length === 1 ? '1 Mitarbeiter:in' : `${team.length} Mitarbeiter:innen`
}

/** "Eingeladen" (own access, invitation not accepted yet) or "Ohne Zugang" (profile only) */
export const accessLabel = (m: Pick<TeamMember, 'hasAccess'>) => (m.hasAccess ? 'Eingeladen' : 'Ohne Zugang')

/** "Alle Rechte", "1 Recht", "3 Rechte" */
export function permissionsLabel(permissions: TeamPermission[]): string {
  if (permissions.length === TEAM_PERMISSIONS.length) return 'Alle Rechte'
  return permissions.length === 1 ? '1 Recht' : `${permissions.length} Rechte`
}

// --- Steps of the add / edit window (2026-12-24: six short steps, Airbnb style) ---------------

export type TeamStep = 'name' | 'aufgabe' | 'foto' | 'ueber' | 'zeit' | 'zugang'

/** Always six steps; the rights are chosen in their own window inside "zugang". */
export const TEAM_STEPS: TeamStep[] = ['name', 'aufgabe', 'foto', 'ueber', 'zeit', 'zugang']

/** The step where a problem has to be fixed */
export const TEAM_STEP_OF_FIELD: Record<TeamProblemField, TeamStep> = { firstName: 'name', email: 'zugang', permissions: 'zugang' }

/** What stops "Weiter" on one step (null = fine). Same rules as `cleanMember`. */
export function teamStepProblem(step: TeamStep, draft: TeamDraft, others: TeamMember[]): { field: TeamProblemField; problem: string } | null {
  const result = cleanMember(draft, others)
  if (!('problem' in result)) return null
  return TEAM_STEP_OF_FIELD[result.field] === step ? result : null
}
