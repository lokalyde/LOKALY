'use client'

import * as React from 'react'
import { Check } from 'lucide-react'
import { CRAFTS, HIGHLIGHT_GROUPS, OTHER_CRAFT } from '@shared/seller-application/lists'
import { craftsSchema, EXTRA_CRAFTS_MAX, OTHER_CRAFT_MAX } from '@shared/seller-application/schemas'
import { floatingInput, floatingLabel } from '@/components/auth/styles'
import { Input } from '@/components/ui/input'
import { Toggle } from '@/components/ui/toggle'
import { cn } from '@/lib/utils'
import { StepHeading } from '../fields'
import { listIcon } from '../icons'
import { FORM_ID, type StepProps } from '../wizard'

/** Chip as in Airbnb's amenities: rounded, icon + text, dark frame when chosen. */
const chip =
  'h-auto min-h-12 justify-start gap-2.5 rounded-xl border border-linen bg-snow px-4 py-2.5 text-left text-[15px] font-medium text-ink shadow-none transition-[border-color,box-shadow,background-color] duration-150 hover:border-ink hover:bg-snow hover:text-ink data-[state=on]:border-ink data-[state=on]:bg-paper data-[state=on]:text-ink data-[state=on]:shadow-[inset_0_0_0_1px_#222222]'

export function HighlightsStep({ application, complete, setHasAnswer }: StepProps) {
  const [chosen, setChosen] = React.useState<string[]>(application.highlights)
  React.useEffect(() => setHasAnswer(chosen.length > 0), [chosen, setHasAnswer])
  const toggle = (slug: string, on: boolean) => setChosen((list) => (on ? [...list, slug] : list.filter((s) => s !== slug)))

  return (
    <>
      <StepHeading title="Was macht deinen Laden besonders?">Wähle alles, was zutrifft. Du kannst das später jederzeit ändern.</StepHeading>
      <form id={FORM_ID} onSubmit={(e) => (e.preventDefault(), complete({ highlights: chosen }))} className="space-y-8">
        {HIGHLIGHT_GROUPS.map((group) => (
          <fieldset key={group.title}>
            <legend className="mb-3 text-lg font-medium text-ink">{group.title}</legend>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {group.items.map((h) => {
                const Icon = listIcon(h.icon)
                return (
                  <Toggle key={h.slug} pressed={chosen.includes(h.slug)} onPressedChange={(on) => toggle(h.slug, on)} className={chip}>
                    <Icon className="h-5 w-5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    {h.name}
                  </Toggle>
                )
              })}
            </div>
          </fieldset>
        ))}
      </form>
    </>
  )
}

/** Big tile as in "Which of these best describes your place?". */
const tile =
  'relative h-auto min-h-[104px] flex-col items-start justify-between gap-3 rounded-xl border border-linen bg-snow p-4 text-left text-[15px] font-medium text-ink shadow-none transition-[border-color,box-shadow,background-color] duration-150 hover:border-ink hover:bg-snow hover:text-ink data-[state=on]:border-ink data-[state=on]:bg-paper data-[state=on]:text-ink data-[state=on]:shadow-[inset_0_0_0_1px_#222222]'

export function CraftsStep({ application, complete, setError }: StepProps) {
  const [main, setMain] = React.useState(application.mainCraft)
  const [extra, setExtra] = React.useState<string[]>(application.extraCrafts)
  const [other, setOther] = React.useState(application.otherCraft)
  const [problems, setProblems] = React.useState<Record<string, string>>({})
  const usesOther = main === OTHER_CRAFT || extra.includes(OTHER_CRAFT)

  function pick(slug: string) {
    setProblems({})
    setError(null)
    if (!main) return setMain(slug)
    if (slug === main) {
      // Unselecting the main craft: the first extra one moves up.
      setMain(extra[0] ?? '')
      return setExtra(extra.slice(1))
    }
    if (extra.includes(slug)) return setExtra(extra.filter((s) => s !== slug))
    if (extra.length >= EXTRA_CRAFTS_MAX) return setError(`Du kannst höchstens ${EXTRA_CRAFTS_MAX} weitere Gewerke wählen.`)
    setExtra([...extra, slug])
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const result = craftsSchema.safeParse({ mainCraft: main, extraCrafts: extra, otherCraft: usesOther ? other : '' })
    if (!result.success) {
      return setProblems(Object.fromEntries(result.error.issues.map((i) => [String(i.path[0] ?? 'mainCraft'), i.message])))
    }
    complete(result.data)
  }

  return (
    <>
      <StepHeading title="Was stellst du her?">
        Wähle dein Haupt-Gewerk zuerst, dann bis zu {EXTRA_CRAFTS_MAX} weitere, wenn du mehr machst.
      </StepHeading>
      <form id={FORM_ID} onSubmit={submit} noValidate>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {CRAFTS.map((c) => {
            const Icon = listIcon(c.icon)
            const isMain = c.slug === main
            const on = isMain || extra.includes(c.slug)
            return (
              <Toggle key={c.slug} pressed={on} onPressedChange={() => pick(c.slug)} className={tile}>
                <Icon className="h-7 w-7" strokeWidth={1.25} aria-hidden="true" />
                <span className="leading-snug">{c.name}</span>
                {on && (
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-[11px] font-semibold text-snow motion-safe:animate-fade-in">
                    {isMain ? 'Haupt' : <Check className="h-3 w-3" aria-label="gewählt" />}
                  </span>
                )}
              </Toggle>
            )
          })}
        </div>
        {problems.mainCraft && <p className="mt-3 text-sm font-medium text-destructive" role="alert">{problems.mainCraft}</p>}
        {problems.extraCrafts && <p className="mt-3 text-sm font-medium text-destructive" role="alert">{problems.extraCrafts}</p>}
        {usesOther && (
          <div className="mt-6 motion-safe:animate-rise-in">
            <div className="group relative">
              <Input
                id="other-craft"
                placeholder=" "
                className={cn(floatingInput)}
                value={other}
                maxLength={OTHER_CRAFT_MAX}
                onChange={(e) => setOther(e.target.value)}
                aria-invalid={Boolean(problems.otherCraft)}
                aria-describedby={problems.otherCraft ? 'other-craft-error' : undefined}
              />
              <label htmlFor="other-craft" className={floatingLabel}>
                Welches Handwerk? (z. B. Korbflechterei)
              </label>
            </div>
            {problems.otherCraft && (
              <p id="other-craft-error" className="mt-2 text-sm font-medium text-destructive">
                {problems.otherCraft}
              </p>
            )}
          </div>
        )}
      </form>
    </>
  )
}
