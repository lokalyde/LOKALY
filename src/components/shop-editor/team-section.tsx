'use client'

import * as React from 'react'
import Image from 'next/image'
import {
  CalendarDays,
  Camera,
  ChartColumn,
  ChevronRight,
  CreditCard,
  GraduationCap,
  Hammer,
  HandHelping,
  Handshake,
  KeyRound,
  Mail,
  MessageCircle,
  Package,
  Plus,
  ShoppingBag,
  Store,
  Tag,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { portrait } from '@shared/shop-editor/shop'
import {
  accessLabel,
  cleanMember,
  emptyMember,
  permissionsLabel,
  TEAM_ABOUT_MAX,
  TEAM_JOB_MAX,
  TEAM_MAX,
  TEAM_NAME_MAX,
  TEAM_PERMISSIONS,
  TEAM_STEP_OF_FIELD,
  TEAM_STEPS,
  teamStepProblem,
  teamSummary,
  type TeamDraft,
  type TeamMember,
  type TeamPermission,
  type TeamProblemField,
  type TeamStep,
} from '@shared/shop-editor/team'
import { LoadingDots } from '@/components/loading-dots'
import { ResponsivePanel } from '@/components/seller/responsive-panel'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { EditorLink, useEditor } from './editor-provider'
import { DoneBar, headingButton, SectionFrame } from './section-frame'
import { sectionHref } from './texts'
import { primeTick } from './tick-sound'
import { useTabStorage } from './use-tab-storage'
import { YearsWheel } from './years-wheel'

/** Key of the team in this browser tab (also read by the card on the left) */
export const teamKey = (shopId: string) => `lokaly:team:${shopId}`

/** Shortest time the dots show on "Speichern", like every other save */
const MIN_DOTS_MS = 450
/** Side of the square profile picture kept in the tab */
const PHOTO_PX = 192

const row =
  '-mx-3 flex w-[calc(100%+24px)] items-center gap-4 rounded-xl px-3 py-3.5 text-left transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50'
const input = 'h-14 rounded-xl px-4 text-base md:text-base'
const textButton =
  'rounded-md text-[15px] font-semibold text-ink underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:text-pebble disabled:no-underline'

type PanelState = { mode: 'neu'; hasAccess: boolean } | { mode: 'bearbeiten'; id: string }

/**
 * PROJ-7 "Team" (2026-12-23, after Airbnb's co-hosts and the founder's drafts): people from the
 * shop with a small profile and, if wanted, their own access with chosen rights. Compact list
 * like Airbnb; adding and editing run in a window with 4–5 steps.
 * Kept in this browser tab until the Team-Center (PROJ-54) sends invitations and checks rights.
 */
export function TeamSection() {
  const { shop, locked } = useEditor()
  const [team, save] = useTabStorage<TeamMember[]>(teamKey(shop.id), [])
  const [panel, setPanel] = React.useState<PanelState | null>(null)
  // Keep the last state while the window closes, so its content does not vanish mid-animation
  const [shown, setShown] = React.useState<PanelState>({ mode: 'neu', hasAccess: true })
  const full = team.length >= TEAM_MAX

  function open(next: PanelState) {
    primeTick() // the click unlocks the quiet sound of the years wheel
    setShown(next)
    setPanel(next)
  }

  const editing = shown.mode === 'bearbeiten' ? team.find((m) => m.id === shown.id) : undefined

  return (
    <SectionFrame
      section="team"
      footer={<DoneBar />}
      actions={
        team.length > 0 && !full ? (
          <button
            type="button"
            disabled={locked}
            onClick={() => open({ mode: 'neu', hasAccess: true })}
            aria-label="Mitarbeiter:in hinzufügen"
            title="Mitarbeiter:in hinzufügen"
            className={headingButton}
          >
            <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        ) : undefined
      }
    >
      {team.length === 0 ? (
        <div className="space-y-3">
          <StartOption
            icon={Mail}
            title="Lade eine Person ein, die du kennst"
            text="Sie bekommt per E-Mail einen eigenen Zugang mit den Rechten, die du festlegst."
            disabled={locked}
            onClick={() => open({ mode: 'neu', hasAccess: true })}
          />
          <StartOption
            icon={UserRound}
            title="Zeig eine Person ohne Zugang"
            text="Nur mit kleinem Profil auf deiner Ladenseite, zum Beispiel für Auszubildende oder Aushilfen."
            disabled={locked}
            onClick={() => open({ mode: 'neu', hasAccess: false })}
          />
        </div>
      ) : (
        <>
          <ul>
            <OwnerRow />
            {team.map((member) => (
              <li key={member.id} className="motion-safe:animate-fade-in">
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => open({ mode: 'bearbeiten', id: member.id })}
                  aria-label={`${member.firstName} bearbeiten`}
                  className={row}
                >
                  <TeamAvatar photo={member.photo} name={member.firstName} className="h-12 w-12 text-lg" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium text-ink">{member.firstName}</span>
                    <span className="block truncate text-sm text-pebble">
                      {[
                        member.jobTitle,
                        accessLabel(member),
                        member.hasAccess && permissionsLabel(member.permissions),
                        !member.isPublic && 'Nicht öffentlich',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-pebble" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          {full && <p className="mt-6 text-sm text-pebble">Dein Team ist voll: Bis zu {TEAM_MAX} Personen sind möglich.</p>}
        </>
      )}
      <MemberWizard
        open={panel !== null}
        onClose={() => setPanel(null)}
        member={editing}
        hasAccess={shown.mode === 'neu' ? shown.hasAccess : (editing?.hasAccess ?? false)}
        others={team.filter((m) => m.id !== editing?.id)}
        onSave={(draft) => {
          if (editing) save(team.map((m) => (m.id === editing.id ? { ...draft, id: editing.id } : m)))
          else save([...team, { ...draft, id: crypto.randomUUID() }])
        }}
        onRemove={() => editing && save(team.filter((m) => m.id !== editing.id))}
      />
    </SectionFrame>
  )
}

/** Like Airbnb's "Lade eine Person ein, die du kennst" cards: icon, title, one line. */
function StartOption({
  icon: Icon,
  title,
  text,
  disabled,
  onClick,
}: {
  icon: React.ElementType
  title: string
  text: string
  disabled: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="block w-full rounded-xl border border-linen bg-snow p-5 text-left transition-[border-color,box-shadow] duration-200 hover:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 md:px-6"
    >
      <Icon className="h-6 w-6 text-ink" strokeWidth={1.5} aria-hidden="true" />
      <span className="mt-4 block text-base font-medium text-ink">{title}</span>
      <span className="mt-1 block text-sm leading-relaxed text-pebble">{text}</span>
    </button>
  )
}

/** The seller themself: always first, all rights, profile lives under "Über dich". */
function OwnerRow() {
  const { shop, ownerFirstName } = useEditor()
  const image = portrait(shop)
  return (
    <li>
      <EditorLink href={sectionHref('portraet')} aria-label={`${ownerFirstName ?? 'Du'}, Inhaber:in – Über dich bearbeiten`} className={row}>
        <TeamAvatar photo={image?.url ?? null} name={ownerFirstName ?? '?'} className="h-12 w-12 text-lg" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-medium text-ink">{ownerFirstName ?? 'Du'}</span>
          <span className="block truncate text-sm text-pebble">Inhaber:in · Alle Rechte</span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-pebble" aria-hidden="true" />
      </EditorLink>
    </li>
  )
}

export function TeamAvatar({ photo, name, className }: { photo: string | null; name: string; className?: string }) {
  if (photo) {
    return <Image src={photo} alt="" width={96} height={96} unoptimized className={cn('shrink-0 rounded-full bg-paper object-cover', className)} />
  }
  return (
    <span aria-hidden="true" className={cn('flex shrink-0 items-center justify-center rounded-full bg-tealy/10 font-semibold text-tealy', className)}>
      {(name.trim() || '?').charAt(0).toUpperCase()}
    </span>
  )
}

/** Cuts the middle square out of a photo and shrinks it, so it fits in the tab's storage. */
async function squarePhoto(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const side = Math.min(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = PHOTO_PX
  canvas.height = PHOTO_PX
  const context = canvas.getContext('2d')
  if (!context) throw new Error('no canvas')
  context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, PHOTO_PX, PHOTO_PX)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', 0.85)
}

/** Filled part of the progress bar after each of the six steps (written out for Tailwind) */
const PROGRESS = ['scale-x-[0.1667]', 'scale-x-[0.3333]', 'scale-x-50', 'scale-x-[0.6667]', 'scale-x-[0.8333]', 'scale-x-100']

/** Quick picks for "Was macht … bei dir?" */
const JOB_SUGGESTIONS: { name: string; icon: LucideIcon }[] = [
  { name: 'Verkauf', icon: ShoppingBag },
  { name: 'Werkstatt', icon: Hammer },
  { name: 'Auszubildende:r', icon: GraduationCap },
  { name: 'Aushilfe', icon: HandHelping },
  { name: 'Mitinhaber:in', icon: Handshake },
]

/** One icon per right in the window "Befugnisse" */
const PERMISSION_ICONS: Record<TeamPermission, LucideIcon> = {
  bestellungen: Package,
  produkte: Tag,
  shop: Store,
  erlebnisse: CalendarDays,
  nachrichten: MessageCircle,
  kasse: CreditCard,
  zahlen: ChartColumn,
}

/**
 * Adding or editing one person in six short steps, like Airbnb's flows: one question per step
 * with plenty of room, a progress bar and "Zurück" / "Weiter" at the bottom. The rights open in
 * their own window above this one. Editing can save from any step.
 */
function MemberWizard({
  open,
  onClose,
  member,
  hasAccess,
  others,
  onSave,
  onRemove,
}: {
  open: boolean
  onClose: () => void
  member: TeamMember | undefined
  hasAccess: boolean
  others: TeamMember[]
  onSave: (draft: TeamDraft) => void
  onRemove: () => void
}) {
  const [draft, setDraft] = React.useState<TeamDraft>(() => emptyMember(hasAccess))
  const [index, setIndex] = React.useState(0)
  const [direction, setDirection] = React.useState<'vor' | 'zurueck'>('vor')
  const [problem, setProblem] = React.useState<{ field: TeamProblemField | 'photo'; text: string } | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [confirmRemove, setConfirmRemove] = React.useState(false)
  const [rightsOpen, setRightsOpen] = React.useState(false)
  const heading = React.useRef<HTMLHeadingElement>(null)
  const moved = React.useRef(false)

  React.useEffect(() => {
    if (!open) return
    setDraft(member ? { ...member } : emptyMember(hasAccess))
    setIndex(0)
    setProblem(null)
    moved.current = false
  }, [open, member?.id]) // eslint-disable-line react-hooks/exhaustive-deps -- fresh copy only when the window opens

  // After "Weiter" / "Zurück" the new question starts at the top and is read out
  React.useEffect(() => {
    if (!moved.current) return
    const scroller = heading.current?.closest('.overflow-y-auto')
    if (scroller) scroller.scrollTop = 0
    heading.current?.focus({ preventScroll: true })
  }, [index])

  const step = TEAM_STEPS[index]
  const last = index === TEAM_STEPS.length - 1
  const isNew = !member
  const name = draft.firstName.trim()
  const who = name || 'die Person'

  const change = (patch: Partial<TeamDraft>) => {
    setProblem(null)
    setDraft((d) => ({ ...d, ...patch }))
  }

  function go(to: number) {
    moved.current = true
    setDirection(to > index ? 'vor' : 'zurueck')
    setProblem(null)
    setIndex(to)
  }

  function next() {
    const found = teamStepProblem(step, draft, others)
    if (found) return setProblem({ field: found.field, text: found.problem })
    go(index + 1)
  }

  async function finish() {
    const result = cleanMember(draft, others)
    if ('problem' in result) {
      const at = TEAM_STEPS.indexOf(TEAM_STEP_OF_FIELD[result.field])
      if (at !== index) go(at)
      setProblem({ field: result.field, text: result.problem })
      return
    }
    setBusy(true)
    await new Promise((resolve) => setTimeout(resolve, MIN_DOTS_MS))
    onSave(result.member)
    setBusy(false)
    onClose()
  }

  const finishLabel = isNew ? (draft.hasAccess ? 'Einladen' : 'Hinzufügen') : 'Speichern'
  const primary = () => (last || !isNew ? void finish() : next())

  const footer = (
    <div>
      {/* Progress like Airbnb: one thin bar that fills step by step */}
      <div className="mb-4 h-1 overflow-hidden rounded-full bg-linen" aria-hidden="true">
        <div
          className={cn(
            'h-full origin-left rounded-full bg-ink transition-transform [transition-duration:500ms] [transition-timing-function:cubic-bezier(0.2,0,0,1)]',
            PROGRESS[index],
          )}
        />
      </div>
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => (index === 0 ? onClose() : go(index - 1))} disabled={busy} className={textButton}>
          {index === 0 ? 'Abbrechen' : 'Zurück'}
        </button>
        <div className="flex items-center gap-2">
          {!isNew && !last && (
            <Button type="button" variant="ghost" onClick={next} disabled={busy} className="h-12 rounded-lg px-4 text-base font-semibold hover:bg-paper">
              Weiter
            </Button>
          )}
          <Button type="button" variant="brand" onClick={primary} disabled={busy} className="h-12 min-w-[112px] rounded-lg px-6 text-base font-semibold">
            {busy ? <LoadingDots label="Wird gespeichert" /> : last || !isNew ? finishLabel : 'Weiter'}
          </Button>
        </div>
      </div>
    </div>
  )

  const fieldProblem = (field: TeamProblemField | 'photo') =>
    problem?.field === field ? (
      <p role="alert" className="mt-3 text-sm font-medium text-destructive motion-safe:animate-fade-in">
        {problem.text}
      </p>
    ) : null

  const texts: Record<TeamStep, { title: string; hint: string }> = {
    name: { title: 'Wie heißt die Person?', hint: 'Kund:innen sehen den Vornamen, wenn das Profil öffentlich ist.' },
    aufgabe: { title: `Was macht ${who} bei dir?`, hint: 'Wähle einen Vorschlag oder schreib es selbst. Freiwillig.' },
    foto: { title: `Füge ein Foto von ${who} hinzu`, hint: 'Ein freundliches Porträt, gern bei der Arbeit. Freiwillig.' },
    ueber: { title: `Erzähl etwas über ${who}`, hint: 'Ein paar Sätze reichen. Freiwillig.' },
    zeit: { title: `Wie lange ist ${who} schon dabei?`, hint: 'Mit Plus und Minus in halben Jahren – oder über der Zahl scrollen.' },
    zugang: { title: `Bekommt ${who} einen eigenen Zugang?`, hint: 'Dann meldet sich die Person selbst an und hilft im Laden mit.' },
  }

  const chosenRights = TEAM_PERMISSIONS.filter((p) => draft.permissions.includes(p.id))

  return (
    <>
      <ResponsivePanel
        desktop="dialog"
        open={open}
        onOpenChange={(nextOpen) => !nextOpen && !rightsOpen && onClose()}
        title={isNew ? 'Mitarbeiter:in hinzufügen' : `${member.firstName} bearbeiten`}
        footer={footer}
      >
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            primary()
          }}
          key={step}
          className={cn(
            'flex min-h-[320px] flex-col py-6 lg:min-h-[380px] lg:px-4 lg:py-10',
            direction === 'vor' ? 'motion-safe:animate-step-forward' : 'motion-safe:animate-step-back',
          )}
        >
          <p className="sr-only">
            Schritt {index + 1} von {TEAM_STEPS.length}
          </p>
          <h3 ref={heading} tabIndex={-1} className="text-[26px] font-medium leading-tight tracking-[-0.02em] text-ink outline-none lg:text-[30px]">
            {texts[step].title}
          </h3>
          <p className="mt-2 text-[15px] leading-relaxed text-pebble lg:text-base">{texts[step].hint}</p>

          <div className="mt-8 lg:mt-10">
            {step === 'name' && (
              <div>
                <label htmlFor="team-name" className="sr-only">
                  Vorname
                </label>
                <Input
                  id="team-name"
                  autoFocus
                  value={draft.firstName}
                  maxLength={TEAM_NAME_MAX}
                  autoComplete="off"
                  placeholder="Vorname"
                  aria-invalid={problem?.field === 'firstName'}
                  onChange={(event) => change({ firstName: event.target.value })}
                  className={input}
                />
                {fieldProblem('firstName')}
                {!isNew && (
                  <button type="button" onClick={() => setConfirmRemove(true)} className={cn(textButton, 'mt-10 text-destructive')}>
                    Aus dem Team entfernen
                  </button>
                )}
              </div>
            )}

            {step === 'aufgabe' && (
              <div>
                <label htmlFor="team-job" className="sr-only">
                  Aufgabe im Laden
                </label>
                <Input
                  id="team-job"
                  autoFocus
                  value={draft.jobTitle}
                  maxLength={TEAM_JOB_MAX}
                  placeholder="Zum Beispiel Verkäuferin oder Goldschmied"
                  onChange={(event) => change({ jobTitle: event.target.value })}
                  className={input}
                />
                <div className="mt-5 flex flex-wrap gap-2.5">
                  {JOB_SUGGESTIONS.map(({ name: job, icon: Icon }) => {
                    const on = draft.jobTitle.trim() === job
                    return (
                      <button
                        key={job}
                        type="button"
                        aria-pressed={on}
                        onClick={() => change({ jobTitle: on ? '' : job })}
                        className={cn(
                          'inline-flex h-11 items-center gap-2 rounded-full border bg-snow pl-3.5 pr-4 text-[15px] text-ink transition-[border-color,box-shadow,transform] duration-150 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:active:scale-100',
                          on ? 'border-ink shadow-[inset_0_0_0_1px_#222222]' : 'border-linen hover:border-ink',
                        )}
                      >
                        <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        {job}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {step === 'foto' && <PhotoStep draft={draft} name={name} change={change} problem={fieldProblem('photo')} onPhotoProblem={(text) => setProblem({ field: 'photo', text })} />}

            {step === 'ueber' && (
              <div className="space-y-8">
                <div>
                  <label htmlFor="team-about" className="sr-only">
                    {name ? `Über ${name}` : 'Über diese Person'}
                  </label>
                  <Textarea
                    id="team-about"
                    autoFocus
                    value={draft.about}
                    maxLength={TEAM_ABOUT_MAX}
                    rows={5}
                    placeholder={`${name || 'Die Person'} ist von Beginn an dabei und …`}
                    aria-describedby="team-about-zaehler"
                    onChange={(event) => change({ about: event.target.value })}
                    className="rounded-xl p-4 text-base md:text-base"
                  />
                  <p id="team-about-zaehler" className="mt-2 text-right text-xs tabular-nums text-pebble">
                    {draft.about.length} / {TEAM_ABOUT_MAX}
                  </p>
                </div>
                <label htmlFor="team-public" className="flex cursor-pointer items-center justify-between gap-4">
                  <span className="min-w-0">
                    <span className="block text-[15px] font-medium text-ink">Auf der Ladenseite zeigen</span>
                    <span className="mt-0.5 block text-sm text-pebble">Kund:innen sehen Foto, Vorname und Text.</span>
                  </span>
                  <Switch id="team-public" checked={draft.isPublic} onCheckedChange={(isPublic) => change({ isPublic })} />
                </label>
              </div>
            )}

            {step === 'zeit' && (
              <div className="pt-2">
                <YearsWheel label="Jahre im Team" value={draft.years} onChange={(years) => change({ years })} />
                <div className="mt-6 text-center">
                  <button type="button" onClick={() => change({ years: null })} disabled={draft.years === null} className={cn(textButton, 'text-sm')}>
                    Keine Angabe
                  </button>
                </div>
              </div>
            )}

            {step === 'zugang' && (
              <div className="space-y-6">
                <RadioGroup
                  value={draft.hasAccess ? 'ja' : 'nein'}
                  onValueChange={(value) => {
                    const on = value === 'ja'
                    change({ hasAccess: on, permissions: on && !draft.permissions.length ? emptyMember(true).permissions : draft.permissions })
                  }}
                  aria-label={texts.zugang.title}
                  className="gap-3"
                >
                  <ChoiceCard value="ja" title="Ja, mit eigenem Zugang" text="Wir laden die Person per E-Mail ein." selected={draft.hasAccess} />
                  <ChoiceCard value="nein" title="Nein, nur ein Profil" text="Ohne Anmeldung, nur auf deiner Ladenseite." selected={!draft.hasAccess} />
                </RadioGroup>
                {draft.hasAccess && (
                  <div className="space-y-4 motion-safe:animate-fade-in">
                    <div>
                      <label htmlFor="team-email" className="mb-2 block text-sm font-medium text-ink">
                        E-Mail-Adresse
                      </label>
                      <Input
                        id="team-email"
                        type="email"
                        inputMode="email"
                        autoComplete="off"
                        value={draft.email}
                        aria-invalid={problem?.field === 'email'}
                        onChange={(event) => change({ email: event.target.value })}
                        className={input}
                      />
                      {fieldProblem('email')}
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={() => setRightsOpen(true)}
                        className="flex w-full items-center gap-4 rounded-xl border border-linen px-4 py-4 text-left transition-colors hover:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <KeyRound className="h-5 w-5 shrink-0 text-ink" strokeWidth={1.5} aria-hidden="true" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[15px] font-medium text-ink">Befugnisse</span>
                          <span className="block truncate text-sm text-pebble">
                            {chosenRights.length ? chosenRights.map((p) => p.name).join(', ') : 'Noch keine ausgewählt'}
                          </span>
                        </span>
                        <span className="shrink-0 text-sm font-semibold text-ink underline underline-offset-4">{permissionsLabel(draft.permissions)}</span>
                      </button>
                      {fieldProblem('permissions')}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          {/* Enter in a field moves on */}
          <button type="submit" hidden tabIndex={-1} aria-hidden="true" />
        </form>
      </ResponsivePanel>
      <RightsPanel
        open={rightsOpen}
        who={who}
        value={draft.permissions}
        onClose={() => setRightsOpen(false)}
        onApply={(permissions) => {
          change({ permissions })
          setRightsOpen(false)
        }}
      />
      <AlertDialog open={confirmRemove} onOpenChange={setConfirmRemove}>
        <AlertDialogContent className="rounded-[24px]">
          <AlertDialogHeader>
            <AlertDialogTitle>{member?.firstName ?? 'Person'} aus dem Team entfernen?</AlertDialogTitle>
            <AlertDialogDescription>
              {member?.hasAccess ? 'Der Zugang zu deinem Laden endet, und das' : 'Das'} Profil verschwindet von deiner Ladenseite.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                onRemove()
                onClose()
              }}
            >
              Entfernen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

/** "Befugnisse": its own window with its own dark backdrop, above the steps window. */
function RightsPanel({
  open,
  who,
  value,
  onClose,
  onApply,
}: {
  open: boolean
  who: string
  value: TeamPermission[]
  onClose: () => void
  onApply: (permissions: TeamPermission[]) => void
}) {
  const [chosen, setChosen] = React.useState<TeamPermission[]>(value)

  React.useEffect(() => {
    if (open) setChosen(value)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps -- fresh copy only when the window opens

  const all = chosen.length === TEAM_PERMISSIONS.length
  const footer = (
    <div className="flex items-center justify-between gap-4">
      <button type="button" onClick={() => setChosen(all ? [] : TEAM_PERMISSIONS.map((p) => p.id))} className={textButton}>
        {all ? 'Alle abwählen' : 'Alle auswählen'}
      </button>
      <Button
        type="button"
        variant="brand"
        onClick={() => onApply(TEAM_PERMISSIONS.map((p) => p.id).filter((id) => chosen.includes(id)))}
        className="h-12 min-w-[112px] rounded-lg px-6 text-base font-semibold"
      >
        Übernehmen
      </Button>
    </div>
  )

  return (
    <ResponsivePanel
      desktop="dialog"
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title="Befugnisse"
      description={`Was darf ${who}? Auszahlungen, Rechtliches und das Team verwaltest nur du.`}
      footer={footer}
      narrow
    >
      <fieldset>
        <legend className="sr-only">Befugnisse</legend>
        <ul className="divide-y divide-linen">
          {TEAM_PERMISSIONS.map((permission) => {
            const id = `team-recht-${permission.id}`
            const Icon = PERMISSION_ICONS[permission.id]
            return (
              <li key={permission.id}>
                <label htmlFor={id} className="flex cursor-pointer items-center gap-4 py-[18px]">
                  <Icon className="h-6 w-6 shrink-0 text-ink" strokeWidth={1.5} aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] text-ink">{permission.name}</span>
                    <span className="mt-0.5 block text-sm text-pebble">{permission.description}</span>
                  </span>
                  <Checkbox
                    id={id}
                    checked={chosen.includes(permission.id)}
                    onCheckedChange={(on) => setChosen((list) => (on ? [...list, permission.id] : list.filter((p) => p !== permission.id)))}
                    className="h-6 w-6 rounded-md"
                  />
                </label>
              </li>
            )
          })}
        </ul>
      </fieldset>
    </ResponsivePanel>
  )
}

function PhotoStep({
  draft,
  name,
  change,
  problem,
  onPhotoProblem,
}: {
  draft: TeamDraft
  name: string
  change: (patch: Partial<TeamDraft>) => void
  problem: React.ReactNode
  onPhotoProblem: (text: string) => void
}) {
  const fileInput = React.useRef<HTMLInputElement>(null)

  async function pick(file: File | undefined) {
    if (!file) return
    try {
      change({ photo: await squarePhoto(file) })
    } catch {
      onPhotoProblem('Dieses Foto lässt sich nicht öffnen. Versuch es mit einem JPG oder PNG.')
    }
  }

  return (
    <div className="flex flex-col items-center text-center">
      <button
        type="button"
        onClick={() => fileInput.current?.click()}
        aria-label={draft.photo ? 'Foto ändern' : 'Foto hinzufügen'}
        className="group relative rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
      >
        {draft.photo ? (
          <TeamAvatar photo={draft.photo} name={name} className="h-36 w-36 shadow-[0_2px_6px_rgba(0,0,0,0.08),0_10px_28px_rgba(0,0,0,0.12)]" />
        ) : (
          <span className="flex h-36 w-36 items-center justify-center rounded-full border-2 border-dashed border-mist bg-paper text-pebble transition-colors group-hover:border-ink group-hover:text-ink">
            <Camera className="h-9 w-9" strokeWidth={1.25} aria-hidden="true" />
          </span>
        )}
      </button>
      <div className="mt-6 flex items-center gap-5">
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="h-10 rounded-lg border border-ink px-4 text-[15px] font-semibold text-ink transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {draft.photo ? 'Foto ändern' : 'Foto hochladen'}
        </button>
        {draft.photo && (
          <button type="button" onClick={() => change({ photo: null })} className={textButton}>
            Entfernen
          </button>
        )}
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          void pick(event.target.files?.[0])
          event.target.value = ''
        }}
      />
      {problem}
    </div>
  )
}

/** Radio card like in "Angaben zur Barrierefreiheit" */
function ChoiceCard({ value, title, text, selected }: { value: string; title: string; text: string; selected: boolean }) {
  const id = `team-zugang-${value}`
  return (
    <label
      htmlFor={id}
      className={cn(
        'flex cursor-pointer items-center justify-between gap-4 rounded-xl border px-5 py-5 transition-[border-color,box-shadow] duration-150',
        selected ? 'border-ink shadow-[inset_0_0_0_1px_#222222]' : 'border-linen hover:border-ink',
      )}
    >
      <span className="min-w-0">
        <span className="block text-base font-medium text-ink">{title}</span>
        <span className="mt-0.5 block text-sm text-pebble">{text}</span>
      </span>
      <RadioGroupItem id={id} value={value} className="h-5 w-5 shrink-0" />
    </label>
  )
}

/**
 * The "Team" card on the left. Empty: a soft box with an arrow inviting to get help (like
 * Airbnb's co-host card). With people: their pictures overlapping and the head count.
 */
export function TeamCardContent({ shopId }: { shopId: string }) {
  const [team] = useTabStorage<TeamMember[]>(teamKey(shopId), [])
  const summary = teamSummary(team)
  if (!summary) {
    return (
      <span className="mt-3 flex items-center gap-3 rounded-xl bg-paper p-3">
        <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-tealy/10 text-tealy">
          <Users className="h-6 w-6" strokeWidth={1.5} />
        </span>
        <span className="min-w-0 flex-1 text-sm leading-snug text-ink">Hol dir Unterstützung: Lade Mitarbeiter:innen ein und leg fest, was sie dürfen.</span>
        <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-snow">
          <ChevronRight className="h-4 w-4" />
        </span>
      </span>
    )
  }
  const shown = team.slice(0, 4)
  return (
    <span className="mt-3 flex items-center gap-3">
      <span className="flex -space-x-3">
        {/* Solid white disc behind each picture, so the tinted initials never show the one below */}
        {shown.map((m) => (
          <span key={m.id} className="flex rounded-full bg-snow p-0.5">
            <TeamAvatar photo={m.photo} name={m.firstName} className="h-10 w-10 text-base" />
          </span>
        ))}
      </span>
      <span className="text-sm text-pebble">{summary}</span>
    </span>
  )
}
