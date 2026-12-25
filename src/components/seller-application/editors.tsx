'use client'

import * as React from 'react'
import { Check, Plus, X } from 'lucide-react'
import { CRAFTS, HIGHLIGHT_GROUPS, OTHER_CRAFT } from '@shared/seller-application/lists'
import {
  EXTRA_CRAFTS_MAX,
  OTHER_CRAFT_MAX,
  WEEKDAY_NAMES,
  WEEKDAYS,
  WORKDAYS,
  type OpeningHours,
  type TimeRange,
  type Weekday,
} from '@shared/seller-application/schemas'
import { floatingInput, floatingLabel } from '@/components/auth/styles'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Toggle } from '@/components/ui/toggle'
import { cn } from '@/lib/utils'
import { listIcon } from './icons'

/**
 * Editing blocks shared by the application (PROJ-5) and the shop editor (PROJ-7):
 * opening hours, time spans, crafts and highlights. They only show and change values;
 * checking and saving is up to the screen that uses them.
 */

const timeInput =
  'h-11 w-[7.5rem] border-mist text-base tabular-nums focus-visible:border-ink focus-visible:ring-1 focus-visible:ring-ink focus-visible:ring-offset-0'

/** One or two time spans ("10:00 – 13:00", "14:00 – 18:00") with add/remove. */
export function TimeRangesEditor({
  label,
  ranges,
  onChange,
  problem,
}: {
  label: string
  ranges: TimeRange[]
  onChange: (ranges: TimeRange[]) => void
  problem?: string
}) {
  const set = (i: number, patch: Partial<TimeRange>) => onChange(ranges.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  return (
    <div className="flex flex-1 flex-col gap-2">
      {ranges.map((range, i) => (
        <div key={i} className="flex items-center gap-2 motion-safe:animate-fade-in">
          <Input
            type="time"
            aria-label={`${label} ${i + 1}. Zeitspanne von`}
            className={timeInput}
            value={range.from}
            onChange={(e) => set(i, { from: e.target.value })}
          />
          <span className="text-pebble">–</span>
          <Input
            type="time"
            aria-label={`${label} ${i + 1}. Zeitspanne bis`}
            className={timeInput}
            value={range.to}
            onChange={(e) => set(i, { to: e.target.value })}
          />
          {i === 1 ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="rounded-full"
              aria-label={`${label}: zweite Zeitspanne entfernen`}
              onClick={() => onChange(ranges.slice(0, 1))}
            >
              <X className="h-4 w-4" />
            </Button>
          ) : (
            ranges.length === 1 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="rounded-full"
                aria-label={`${label}: zweite Zeitspanne hinzufügen (z. B. nach der Mittagspause)`}
                title="Zweite Zeitspanne, z. B. nach der Mittagspause"
                onClick={() => onChange([...ranges, { from: '14:00', to: '18:00' }])}
              >
                <Plus className="h-4 w-4" />
              </Button>
            )
          )}
        </div>
      ))}
      {problem && (
        <p className="text-sm font-medium text-destructive" role="alert">
          {problem}
        </p>
      )}
    </div>
  )
}

/** Opening hours like in Google Maps: per weekday open/closed, up to two time spans. */
export function OpeningHoursEditor({
  hours,
  onChange,
  problems,
}: {
  hours: OpeningHours
  onChange: (hours: OpeningHours) => void
  problems?: Partial<Record<Weekday, string>>
}) {
  const update = (day: Weekday, next: OpeningHours[Weekday]) => onChange({ ...hours, [day]: next })

  function copyToWorkdays(from: Weekday) {
    const next = { ...hours }
    for (const d of WORKDAYS) next[d] = { open: hours[from].open, ranges: hours[from].ranges.map((r) => ({ ...r })) }
    onChange(next)
  }

  const firstOpen = WEEKDAYS.find((d) => hours[d].open)
  return (
    <>
      <ul className="divide-y divide-linen">
        {WEEKDAYS.map((day) => {
          const { open, ranges } = hours[day]
          return (
            <li key={day} className="py-4">
              <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
                <label className="flex min-w-[9.5rem] items-center gap-3 pt-2.5">
                  <Switch
                    checked={open}
                    onCheckedChange={(on) => update(day, { open: on, ranges: on ? [{ from: '10:00', to: '18:00' }] : [] })}
                    aria-label={`${WEEKDAY_NAMES[day]} geöffnet`}
                  />
                  <span className="text-base font-medium text-ink">{WEEKDAY_NAMES[day]}</span>
                </label>
                {open ? (
                  <TimeRangesEditor
                    label={WEEKDAY_NAMES[day]}
                    ranges={ranges}
                    onChange={(next) => update(day, { open: true, ranges: next })}
                    problem={problems?.[day]}
                  />
                ) : (
                  <span className="pt-2.5 text-base text-pebble">Geschlossen</span>
                )}
              </div>
            </li>
          )
        })}
      </ul>
      {firstOpen && (
        <Button
          type="button"
          variant="link"
          className="mt-2 h-auto whitespace-normal px-0 text-left text-base font-semibold text-ink underline underline-offset-4"
          onClick={() => copyToWorkdays(firstOpen)}
        >
          Zeiten von {WEEKDAY_NAMES[firstOpen]} für alle Werktage übernehmen
        </Button>
      )}
    </>
  )
}

/** Chip as in Airbnb's amenities: rounded, icon + text, dark frame when chosen. */
const chip =
  'h-auto min-h-12 justify-start gap-2.5 whitespace-normal rounded-xl border border-linen bg-snow px-4 py-2.5 text-left text-[15px] font-medium text-ink shadow-none transition-[border-color,box-shadow,background-color] duration-150 hover:border-ink hover:bg-snow hover:text-ink data-[state=on]:border-ink data-[state=on]:bg-paper data-[state=on]:text-ink data-[state=on]:shadow-[inset_0_0_0_1px_#222222]'

export function HighlightPicker({ chosen, onChange }: { chosen: string[]; onChange: (chosen: string[]) => void }) {
  const toggle = (slug: string, on: boolean) => onChange(on ? [...chosen, slug] : chosen.filter((s) => s !== slug))
  return (
    <div className="space-y-8">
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
    </div>
  )
}

/** Big tile as in "Which of these best describes your place?". */
const tile =
  'relative h-auto min-h-[104px] flex-col items-start justify-between gap-3 whitespace-normal rounded-xl border border-linen bg-snow p-4 text-left text-[15px] font-medium text-ink shadow-none transition-[border-color,box-shadow,background-color] duration-150 hover:border-ink hover:bg-snow hover:text-ink data-[state=on]:border-ink data-[state=on]:bg-paper data-[state=on]:text-ink data-[state=on]:shadow-[inset_0_0_0_1px_#222222]'

/** A row in the one-column craft list: like the highlight list, "+" turns into a tick. */
const listRow =
  '-mx-3 flex h-auto w-[calc(100%+24px)] items-center justify-start gap-4 rounded-xl px-3 py-3 text-left font-normal transition-colors duration-150 hover:bg-paper hover:text-ink data-[state=on]:bg-transparent data-[state=on]:text-ink data-[state=on]:hover:bg-paper'

export interface CraftChoice {
  mainCraft: string
  extraCrafts: string[]
  otherCraft: string
}

/**
 * Main craft first, then up to two more. Tapping the main craft again lets the first
 * extra one move up. `onLimit` is called when a fourth craft is tapped.
 */
export function CraftPicker({
  value,
  onChange,
  onLimit,
  problems,
  list = false,
}: {
  value: CraftChoice
  onChange: (value: CraftChoice) => void
  onLimit: (message: string) => void
  problems?: Record<string, string>
  /** One column of rows (icon left, name right), e.g. inside a side panel */
  list?: boolean
}) {
  const { mainCraft: main, extraCrafts: extra, otherCraft: other } = value
  const usesOther = main === OTHER_CRAFT || extra.includes(OTHER_CRAFT)

  function pick(slug: string) {
    if (!main) return onChange({ ...value, mainCraft: slug })
    if (slug === main) return onChange({ ...value, mainCraft: extra[0] ?? '', extraCrafts: extra.slice(1) })
    if (extra.includes(slug)) return onChange({ ...value, extraCrafts: extra.filter((s) => s !== slug) })
    if (extra.length >= EXTRA_CRAFTS_MAX) return onLimit(`Du kannst höchstens ${EXTRA_CRAFTS_MAX} weitere Gewerke wählen.`)
    onChange({ ...value, extraCrafts: [...extra, slug] })
  }

  return (
    <>
      {list ? (
        <ul>
          {CRAFTS.map((c) => {
            const Icon = listIcon(c.icon)
            const isMain = c.slug === main
            const on = isMain || extra.includes(c.slug)
            return (
              <li key={c.slug}>
                <Toggle pressed={on} onPressedChange={() => pick(c.slug)} className={listRow}>
                  <Icon className="!h-6 !w-6 text-ink" strokeWidth={1.5} aria-hidden="true" />
                  <span className="min-w-0 flex-1 text-[15px] text-ink">{c.name}</span>
                  {isMain ? (
                    <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-snow motion-safe:animate-fade-in">Haupt</span>
                  ) : (
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,color] duration-200 [transition-timing-function:cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none',
                        on ? 'border-ink bg-ink text-snow' : 'border-mist bg-snow text-ink',
                      )}
                    >
                      {on ? <Check className="!h-4 !w-4 motion-safe:animate-fade-in" strokeWidth={2.5} /> : <Plus className="!h-4 !w-4" />}
                    </span>
                  )}
                </Toggle>
              </li>
            )
          })}
        </ul>
      ) : (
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
      )}
      {problems?.mainCraft && (
        <p className="mt-3 text-sm font-medium text-destructive" role="alert">
          {problems.mainCraft}
        </p>
      )}
      {problems?.extraCrafts && (
        <p className="mt-3 text-sm font-medium text-destructive" role="alert">
          {problems.extraCrafts}
        </p>
      )}
      {usesOther && (
        <div className="mt-6 motion-safe:animate-rise-in">
          <div className="group relative">
            <Input
              id="other-craft"
              placeholder=" "
              className={cn(floatingInput)}
              value={other}
              maxLength={OTHER_CRAFT_MAX}
              onChange={(e) => onChange({ ...value, otherCraft: e.target.value })}
              aria-invalid={Boolean(problems?.otherCraft)}
              aria-describedby={problems?.otherCraft ? 'other-craft-error' : undefined}
            />
            <label htmlFor="other-craft" className={floatingLabel}>
              Welches Handwerk? (z. B. Korbflechterei)
            </label>
          </div>
          {problems?.otherCraft && (
            <p id="other-craft-error" className="mt-2 text-sm font-medium text-destructive">
              {problems.otherCraft}
            </p>
          )}
        </div>
      )}
    </>
  )
}
