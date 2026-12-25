'use client'

import * as React from 'react'
import {
  Amphora,
  Anchor,
  Bike,
  Bird,
  BookOpen,
  Building2,
  CakeSlice,
  Camera,
  Cat,
  ChefHat,
  Clapperboard,
  Coffee,
  Dice5,
  Dog,
  Drama,
  Dumbbell,
  Fish,
  Flower2,
  Footprints,
  Gamepad2,
  Guitar,
  Hammer,
  Headphones,
  HeartHandshake,
  Landmark,
  Leaf,
  Mic,
  Mountain,
  Palette,
  PenTool,
  Plane,
  Recycle,
  Sailboat,
  Scissors,
  ScrollText,
  Search,
  Shirt,
  ShoppingBasket,
  Snowflake,
  Sprout,
  Telescope,
  Tent,
  Trees,
  Trophy,
  Users,
  Waves,
  Wine,
  X,
  type LucideIcon,
} from 'lucide-react'
import { interestBySlug, interestChips, INTERESTS_MAX, searchInterests, toggleInterest } from '@shared/shop-editor/interests'
import { LoadingDots } from '@/components/loading-dots'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { withMotion } from '@/components/motion-icon'
import { closeButtonClass } from '@/components/close-button'
import { useEditor } from './editor-provider'
import { useTabStorage } from './use-tab-storage'
import { useFlip } from './use-flip'

/** Suggestions shown below 1024 px (founder's request 2026-12-22) */
const MOBILE_CHIPS = 6

const ICONS: Record<string, LucideIcon> = {
  Amphora,
  Anchor,
  Bike,
  Bird,
  BookOpen,
  Building2,
  CakeSlice,
  Camera,
  Cat,
  ChefHat,
  Clapperboard,
  Coffee,
  Dice5,
  Dog,
  Drama,
  Dumbbell,
  Fish,
  Flower2,
  Footprints,
  Gamepad2,
  Guitar,
  Hammer,
  Headphones,
  HeartHandshake,
  Landmark,
  Leaf,
  Mic,
  Mountain,
  Palette,
  PenTool,
  Plane,
  Recycle,
  Sailboat,
  Scissors,
  ScrollText,
  Shirt,
  ShoppingBasket,
  Snowflake,
  Sprout,
  Telescope,
  Tent,
  Trees,
  Trophy,
  Users,
  Waves,
  Wine,
}
// With its own small motion on hover (src/components/motion-icon.tsx)
const iconOf = (name: string) => (ICONS[name] ? withMotion(name, ICONS[name]) : withMotion('Sprout', Sprout))

/** Chip as in Airbnb's interests: round, icon + name; a dark frame when chosen. */
const chip =
  'inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm text-ink transition-[border-color,box-shadow,transform] duration-150 active:scale-[0.96] motion-reduce:active:scale-100'

/** "Deine Interessen" on "Über dich": the chosen chips and "Interessen bearbeiten". */
export function InterestsBlock() {
  const { shop, locked } = useEditor()
  const [chosen, store] = useTabStorage<string[]>(`lokaly:interessen:${shop.id}`, [])
  const [open, setOpen] = React.useState(false)
  const [listRef, capture] = useFlip<HTMLUListElement>(chosen.join())
  const save = (next: string[]) => {
    capture()
    store(next)
  }

  return (
    <section aria-labelledby="interessen-titel" className="space-y-5">
      <div>
        <h2 id="interessen-titel" className="text-xl font-medium tracking-[-0.01em] text-ink">
          Deine Interessen
        </h2>
        <p className="mt-1 text-[15px] text-pebble">Was machst du gern, wenn du nicht in der Werkstatt stehst? Das macht dich für Kund:innen greifbar.</p>
      </div>
      {chosen.length > 0 && (
        <ul ref={listRef} className="flex flex-wrap gap-2.5">
          {chosen.map((slug) => {
            const interest = interestBySlug(slug)
            if (!interest) return null
            const Icon = iconOf(interest.icon)
            return (
              <li key={slug} data-flip={slug} className={cn(chip, 'border-linen active:scale-100')}>
                <Icon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                {interest.name}
              </li>
            )
          })}
        </ul>
      )}
      <Button type="button" variant="secondary" disabled={locked} onClick={() => setOpen(true)} className="h-11 rounded-lg bg-paper px-5 text-[15px] font-semibold text-ink hover:bg-linen">
        {chosen.length ? 'Interessen bearbeiten' : 'Interessen hinzufügen'}
      </Button>
      <InterestsDialog open={open} onOpenChange={setOpen} chosen={chosen} onSave={save} />
    </section>
  )
}

function InterestsDialog({
  open,
  onOpenChange,
  chosen,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  chosen: string[]
  onSave: (chosen: string[]) => void
}) {
  const [draft, setDraft] = React.useState(chosen)
  const [view, setView] = React.useState<'auswahl' | 'alle'>('auswahl')
  const [query, setQuery] = React.useState('')
  const [full, setFull] = React.useState(false)
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    if (!open) return
    setDraft(chosen)
    setView('auswahl')
    setQuery('')
    setFull(false)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps -- fresh copy only when the window opens

  const [chipsRef, capture] = useFlip<HTMLUListElement>(draft.join())

  function toggle(slug: string) {
    const result = toggleInterest(draft, slug)
    // A newly chosen chip pops up briefly while it glides to the front
    if (result.chosen !== draft) capture(result.chosen.includes(slug) ? slug : undefined)
    setDraft(result.chosen)
    setFull(result.full)
  }

  async function save() {
    setSaving(true)
    // Short pause so the dots are visible, like every other save.
    await new Promise((resolve) => setTimeout(resolve, 450))
    onSave(draft)
    setSaving(false)
    onOpenChange(false)
  }

  const results = searchInterests(query)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[88dvh] max-w-[600px] flex-col gap-0 overflow-hidden p-0 [&>button:last-child]:hidden">
        {view === 'auswahl' ? (
          <div key="auswahl" className="flex min-h-0 flex-1 flex-col motion-safe:animate-fade-in">
            {/* Below 1024 px like every sheet: title on top, close button on the right (more room for the chips) */}
            <div className="px-8 pt-6 max-lg:pr-14 max-lg:pt-10">
              <CloseButton onClick={() => onOpenChange(false)} className="max-lg:absolute max-lg:right-6 max-lg:top-9" />
              <DialogTitle className="mt-6 text-[26px] font-medium leading-tight tracking-[-0.02em] text-ink max-lg:mt-0 max-lg:text-[24px]">Was interessiert dich?</DialogTitle>
              <DialogDescription className="mt-2 text-[15px] text-pebble">Wähle einige Interessen aus, die in deinem Profil stehen sollen.</DialogDescription>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-8 pb-6 pt-6">
              {/* Chosen interests move to the front: every chip glides to its new place */}
              <ul ref={chipsRef} className="flex flex-wrap gap-2.5">
                {interestChips(draft).map((interest, index) => {
                  const Icon = iconOf(interest.icon)
                  const on = draft.includes(interest.slug)
                  // Phones and tablets in portrait: fewer suggestions, so "Alle anzeigen" stays
                  // visible without scrolling in the smaller sheet. Chosen ones always show.
                  const extra = !on && index >= MOBILE_CHIPS
                  return (
                    <li key={interest.slug} data-flip={interest.slug} className={cn(extra && 'max-lg:hidden')}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggle(interest.slug)}
                        className={cn(
                          chip,
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                          on ? 'border-ink shadow-[inset_0_0_0_1px_#222222]' : 'border-linen hover:border-ink',
                        )}
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                        {interest.name}
                      </button>
                    </li>
                  )
                })}
              </ul>
              <button
                type="button"
                onClick={() => setView('alle')}
                className="mt-5 rounded-md text-sm font-semibold text-ink underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Alle anzeigen
              </button>
              {full && <FullNote />}
            </div>
            <div className="flex h-20 shrink-0 items-center justify-between gap-4 border-t border-linen px-8">
              <span className="text-sm font-semibold text-ink" aria-live="polite">
                {draft.length}/{INTERESTS_MAX} ausgewählt
              </span>
              <Button type="button" variant="brand" disabled={saving} onClick={() => void save()} className="h-12 min-w-[120px] rounded-lg px-6 text-base font-semibold">
                {saving ? <LoadingDots label="Wird gespeichert" /> : 'Speichern'}
              </Button>
            </div>
          </div>
        ) : (
          <div key="alle" className="flex min-h-0 flex-1 flex-col motion-safe:animate-step-forward">
            <div className="relative flex h-16 shrink-0 items-center justify-center border-b border-linen px-8">
              <CloseButton onClick={() => setView('auswahl')} label="Zurück zur Auswahl" className="absolute left-6" />
              <DialogTitle className="text-base font-semibold text-ink">Interessen</DialogTitle>
              <DialogDescription className="sr-only">Durchsuche alle Interessen und hake an, was zu dir passt.</DialogDescription>
            </div>
            <div className="px-8 pb-2 pt-5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Nach Interessen suchen"
                  aria-label="Nach Interessen suchen"
                  className="h-12 w-full rounded-full border border-mist bg-snow pl-11 pr-11 text-[15px] text-ink outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-pebble focus:border-ink focus:shadow-[inset_0_0_0_1px_#222222] [&::-webkit-search-cancel-button]:hidden"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Suche leeren"
                    className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-paper text-ink hover:bg-linen"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-8 pb-4">
              {results.length ? (
                <ul className="divide-y divide-linen">
                  {results.map((interest) => {
                    const Icon = iconOf(interest.icon)
                    const id = `interesse-${interest.slug}`
                    return (
                      <li key={interest.slug}>
                        <label htmlFor={id} className="flex cursor-pointer items-center gap-4 py-3.5">
                          <Checkbox id={id} checked={draft.includes(interest.slug)} onCheckedChange={() => toggle(interest.slug)} className="h-5 w-5 rounded-[6px]" />
                          <Icon className="h-5 w-5 shrink-0 text-ink" strokeWidth={1.5} aria-hidden="true" />
                          <span className="text-[15px] text-ink">{interest.name}</span>
                        </label>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p className="py-10 text-center text-[15px] text-pebble">Nichts gefunden. Versuch es mit einem anderen Wort.</p>
              )}
              {full && <FullNote />}
            </div>
            <div className="flex h-20 shrink-0 items-center justify-between gap-4 border-t border-linen px-8">
              <span className="text-sm font-semibold text-ink">
                {draft.length}/{INTERESTS_MAX} ausgewählt
              </span>
              <Button type="button" variant="brand" onClick={() => setView('auswahl')} className="h-12 min-w-[112px] rounded-lg px-6 text-base font-semibold">
                Fertig
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

function FullNote() {
  return (
    <p role="alert" className="mt-4 text-sm font-medium text-destructive motion-safe:animate-fade-in">
      Du kannst höchstens {INTERESTS_MAX} Interessen zeigen.
    </p>
  )
}

function CloseButton({ onClick, label = 'Schließen', className }: { onClick: () => void; label?: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        closeButtonClass,
        className,
      )}
    >
      <X className="h-[18px] w-[18px]" aria-hidden="true" />
    </button>
  )
}
