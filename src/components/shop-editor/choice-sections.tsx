'use client'

import * as React from 'react'
import { Check, Pencil, Plus, Sparkles, Store, X } from 'lucide-react'
import { ALL_HIGHLIGHTS, craftName, CRAFTS, HIGHLIGHT_GROUPS, OTHER_CRAFT } from '@shared/seller-application/lists'
import { CraftPicker, type CraftChoice } from '@/components/seller-application/editors'
import { listIcon } from '@/components/seller-application/icons'
import { LoadingDots } from '@/components/loading-dots'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { EmptyState } from './empty-state'
import { Shell, useSectionForm } from './form-sections'
import { headingButton } from './section-frame'
import { PillFilter } from './pill-filter'
import { SidePanel } from './side-panel'

/**
 * PROJ-7 redesign: Highlights and crafts like Airbnb's amenities. The page lists what is
 * chosen (icon + name); "+" opens a list to add from, where "+" turns into a tick at once.
 * Unlike Airbnb the list slides in as a panel from the right (phone: from the bottom), and
 * the choice is saved when the panel is closed with "Fertig".
 */

const highlightIcon = (slug: string) => listIcon(ALL_HIGHLIGHTS.find((h) => h.slug === slug)?.icon ?? '')
const highlightLabel = (slug: string) => ALL_HIGHLIGHTS.find((h) => h.slug === slug)?.name ?? slug
const craftIcon = (slug: string) => listIcon(CRAFTS.find((c) => c.slug === slug)?.icon ?? '')

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** A chosen entry on the page: icon, name, maybe a note, maybe a button to remove it. */
function ChosenRow({
  icon: Icon,
  name,
  note,
  onRemove,
  disabled,
}: {
  icon: ReturnType<typeof listIcon>
  name: string
  note?: string
  onRemove?: () => void
  disabled?: boolean
}) {
  return (
    <li className="group flex items-center gap-4 py-3.5 motion-safe:animate-fade-in">
      <Icon className="h-6 w-6 shrink-0 text-ink" strokeWidth={1.5} aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] text-ink">{name}</span>
        {note && <span className="block text-sm text-pebble">{note}</span>}
      </span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          aria-label={`${name} entfernen`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-pebble opacity-100 transition-[background-color,color,opacity] duration-150 hover:bg-paper hover:text-ink focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 lg:opacity-0 lg:group-hover:opacity-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </li>
  )
}

/** "Fertig" at the bottom of a panel; shows the dots while saving. */
export function DoneButton({ busy, onClick }: { busy: boolean; onClick: () => void }) {
  return (
    <Button type="button" variant="brand" disabled={busy} onClick={onClick} className="h-12 min-w-[112px] rounded-lg px-6 text-base font-semibold">
      {busy ? <LoadingDots label="Wird gespeichert" /> : 'Fertig'}
    </Button>
  )
}

// --- Highlights ---------------------------------------------------------------------------

export function HighlightsSection() {
  const form = useSectionForm('highlights')
  const [open, setOpen] = React.useState(false)
  const chosen = form.values.highlights
  const save = (highlights: string[]) => form.save({ highlights })

  return (
    <Shell
      section="highlights"
      form={form}
      input={() => form.values}
      instant
      actions={
        chosen.length > 0 && (
          <button type="button" onClick={() => setOpen(true)} disabled={form.locked} aria-label="Highlights hinzufügen" title="Highlights hinzufügen" className={headingButton}>
            <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        )
      }
    >
      {chosen.length ? (
        <ul className="divide-y divide-linen">
          {chosen.map((slug) => (
            <ChosenRow
              key={slug}
              icon={highlightIcon(slug)}
              name={highlightLabel(slug)}
              disabled={form.busy || form.locked}
              onRemove={() => void save(chosen.filter((s) => s !== slug))}
            />
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={Sparkles}
          title="Noch keine Highlights"
          text="Zeig auf einen Blick, was deinen Laden besonders macht, zum Beispiel barrierefrei, Familienbetrieb oder Reparaturservice."
          action="Highlights hinzufügen"
          disabled={form.locked}
          onAction={() => setOpen(true)}
        />
      )}
      <HighlightPanel open={open} onOpenChange={setOpen} chosen={chosen} busy={form.busy} problem={form.problem} onSave={save} />
    </Shell>
  )
}

function HighlightPanel({
  open,
  onOpenChange,
  chosen,
  busy,
  problem,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  chosen: string[]
  busy: boolean
  problem: string | null
  onSave: (highlights: string[]) => Promise<boolean>
}) {
  const [draft, setDraft] = React.useState(chosen)
  const [group, setGroup] = React.useState('alle')
  React.useEffect(() => {
    if (!open) return
    setDraft(chosen)
    setGroup('alle')
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps -- fresh copy only when the panel opens

  async function done() {
    if (same(draft, chosen) || (await onSave(draft))) onOpenChange(false)
  }

  const toggle = (slug: string) => setDraft((d) => (d.includes(slug) ? d.filter((s) => s !== slug) : [...d, slug]))
  const groups = group === 'alle' ? HIGHLIGHT_GROUPS : HIGHLIGHT_GROUPS.filter((g) => g.title === group)

  return (
    <SidePanel
      open={open}
      onClose={() => void done()}
      title="Highlights hinzufügen"
      description={`${draft.length} ausgewählt`}
      footer={<DoneButton busy={busy} onClick={() => void done()} />}
      toolbar={(scrolled) => (
        <PillFilter
          label="Gruppe"
          value={group}
          onChange={setGroup}
          compact={scrolled}
          options={[{ value: 'alle', label: 'Alle' }, ...HIGHLIGHT_GROUPS.map((g) => ({ value: g.title, label: g.title }))]}
        />
      )}
    >
      <div key={group} className="space-y-6 motion-safe:animate-fade-in">
        {groups.map((g) => (
          <section key={g.title} aria-label={g.title}>
            {group === 'alle' && <h3 className="mb-1 text-sm font-semibold text-pebble">{g.title}</h3>}
            <ul>
              {g.items.map((h) => (
                <AddRow key={h.slug} icon={listIcon(h.icon)} name={h.name} on={draft.includes(h.slug)} onToggle={() => toggle(h.slug)} />
              ))}
            </ul>
          </section>
        ))}
      </div>
      {problem && (
        <p role="alert" className="mt-4 text-sm font-medium text-destructive motion-safe:animate-fade-in">
          {problem}
        </p>
      )}
    </SidePanel>
  )
}

/** Row in the list to add from: the round "+" turns into a black tick at once. */
function AddRow({ icon: Icon, name, on, onToggle }: { icon: ReturnType<typeof listIcon>; name: string; on: boolean; onToggle: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={on}
        className="-mx-3 flex w-[calc(100%+24px)] items-center gap-4 rounded-xl px-3 py-3 text-left transition-colors duration-150 hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Icon className="h-6 w-6 shrink-0 text-ink" strokeWidth={1.5} aria-hidden="true" />
        <span className="min-w-0 flex-1 text-[15px] text-ink">{name}</span>
        <span
          aria-hidden="true"
          className={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,color,transform] duration-200 [transition-timing-function:cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none',
            on ? 'scale-100 border-ink bg-ink text-snow' : 'border-mist bg-snow text-ink',
          )}
        >
          {on ? <Check className="h-4 w-4 motion-safe:animate-fade-in" strokeWidth={2.5} /> : <Plus className="h-4 w-4" />}
        </span>
      </button>
    </li>
  )
}

// --- Crafts -------------------------------------------------------------------------------

export function CraftsSection() {
  const form = useSectionForm('gewerk')
  const [open, setOpen] = React.useState(false)
  const v = form.values
  const crafts = [v.mainCraft, ...v.extraCrafts].filter(Boolean)
  const clean = (c: CraftChoice) => {
    const usesOther = c.mainCraft === OTHER_CRAFT || c.extraCrafts.includes(OTHER_CRAFT)
    return { ...c, otherCraft: usesOther ? c.otherCraft : '' }
  }

  return (
    <Shell
      section="gewerk"
      form={form}
      input={() => clean(v)}
      instant
      actions={
        crafts.length > 0 && (
          <button type="button" onClick={() => setOpen(true)} disabled={form.locked} className={headingButton}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Bearbeiten
          </button>
        )
      }
    >
      {crafts.length ? (
        <ul className="divide-y divide-linen">
          {crafts.map((slug, i) => (
            <ChosenRow
              key={slug}
              icon={craftIcon(slug)}
              name={slug === OTHER_CRAFT && v.otherCraft ? v.otherCraft : craftName(slug)}
              note={i === 0 ? 'Haupt-Gewerk' : undefined}
            />
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={Store}
          title="Noch kein Gewerk"
          text="Das Gewerk zeigt Kund:innen, was bei dir entsteht. Dein Haupt-Gewerk brauchst du, um deinen Laden zu veröffentlichen."
          action="Gewerk wählen"
          disabled={form.locked}
          onAction={() => setOpen(true)}
        />
      )}
      <CraftPanel open={open} onOpenChange={setOpen} value={v} busy={form.busy} problems={form.fields} problem={form.problem} onSave={(c) => form.save(clean(c))} />
    </Shell>
  )
}

function CraftPanel({
  open,
  onOpenChange,
  value,
  busy,
  problems,
  problem,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  value: CraftChoice
  busy: boolean
  problems: Record<string, string>
  problem: string | null
  onSave: (value: CraftChoice) => Promise<boolean>
}) {
  const [draft, setDraft] = React.useState(value)
  const [note, setNote] = React.useState<string | null>(null)
  React.useEffect(() => {
    if (!open) return
    setDraft(value)
    setNote(null)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps -- fresh copy only when the panel opens

  async function done() {
    if (same(draft, value) || (await onSave(draft))) onOpenChange(false)
  }

  return (
    <SidePanel
      open={open}
      onClose={() => void done()}
      title="Was stellst du her?"
      description="Dein Haupt-Gewerk zuerst, dann bis zu 2 weitere. Tippst du das Haupt-Gewerk erneut an, rückt das nächste nach."
      footer={<DoneButton busy={busy} onClick={() => void done()} />}
    >
      <CraftPicker
        value={draft}
        onChange={(next) => {
          setNote(null)
          setDraft(next)
        }}
        onLimit={setNote}
        problems={problems}
        list
      />
      {(note ?? problem) && (
        <p role="alert" className="mt-4 text-sm font-medium text-destructive motion-safe:animate-fade-in">
          {note ?? problem}
        </p>
      )}
    </SidePanel>
  )
}
