'use client'

import * as React from 'react'
import { Plus, X } from 'lucide-react'
import {
  emptyOpeningHours,
  HOURS_NOTE_MAX,
  openingHoursProblems,
  WEEKDAY_NAMES,
  WEEKDAYS,
  WORKDAYS,
  type OpeningHours,
  type Weekday,
} from '@shared/seller-application/schemas'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { CharCount, StepHeading } from '../fields'
import { FORM_ID, type StepProps } from '../wizard'

const timeInput = 'h-11 w-[7.5rem] border-mist text-base tabular-nums focus-visible:border-ink focus-visible:ring-1 focus-visible:ring-ink focus-visible:ring-offset-0'

/** Opening hours like in Google Maps: per weekday open/closed, up to two time spans. */
export function HoursStep({ application, complete, setHasAnswer }: StepProps) {
  const [hours, setHours] = React.useState<OpeningHours>(application.openingHours ?? emptyOpeningHours())
  const [note, setNote] = React.useState(application.openingHoursNote)
  const [showProblems, setShowProblems] = React.useState(false)
  const problems = openingHoursProblems(hours)
  const anyOpen = WEEKDAYS.some((d) => hours[d].open)

  React.useEffect(() => setHasAnswer(anyOpen || note.trim().length > 0), [anyOpen, note, setHasAnswer])

  const update = (day: Weekday, change: (d: OpeningHours[Weekday]) => OpeningHours[Weekday]) =>
    setHours((h) => ({ ...h, [day]: change(h[day]) }))

  function copyToWorkdays(from: Weekday) {
    setHours((h) => {
      const next = { ...h }
      for (const d of WORKDAYS) next[d] = { open: h[from].open, ranges: h[from].ranges.map((r) => ({ ...r })) }
      return next
    })
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (Object.keys(problems).length) return setShowProblems(true)
    if (note.length > HOURS_NOTE_MAX) return setShowProblems(true)
    complete({ openingHours: anyOpen ? hours : null, openingHoursNote: note.trim() })
  }

  const firstOpen = WEEKDAYS.find((d) => hours[d].open)

  return (
    <>
      <StepHeading title="Wann hat dein Laden geöffnet?">Optional. Du kannst die Zeiten auch später im Shop-Editor eintragen.</StepHeading>
      <form id={FORM_ID} onSubmit={submit} noValidate>
        <ul className="divide-y divide-linen">
          {WEEKDAYS.map((day) => {
            const { open, ranges } = hours[day]
            const problem = showProblems ? problems[day] : undefined
            return (
              <li key={day} className="py-4">
                <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
                  <label className="flex min-w-[9.5rem] items-center gap-3 pt-2.5">
                    <Switch
                      checked={open}
                      onCheckedChange={(on) => update(day, () => ({ open: on, ranges: on ? [{ from: '10:00', to: '18:00' }] : [] }))}
                      aria-label={`${WEEKDAY_NAMES[day]} geöffnet`}
                    />
                    <span className="text-base font-medium text-ink">{WEEKDAY_NAMES[day]}</span>
                  </label>
                  {open ? (
                    <div className="flex flex-1 flex-col gap-2">
                      {ranges.map((range, i) => (
                        <div key={i} className="flex items-center gap-2 motion-safe:animate-fade-in">
                          <Input
                            type="time"
                            aria-label={`${WEEKDAY_NAMES[day]} ${i + 1}. Zeitspanne von`}
                            className={timeInput}
                            value={range.from}
                            onChange={(e) => update(day, (d) => ({ ...d, ranges: d.ranges.map((r, j) => (j === i ? { ...r, from: e.target.value } : r)) }))}
                          />
                          <span className="text-pebble">–</span>
                          <Input
                            type="time"
                            aria-label={`${WEEKDAY_NAMES[day]} ${i + 1}. Zeitspanne bis`}
                            className={timeInput}
                            value={range.to}
                            onChange={(e) => update(day, (d) => ({ ...d, ranges: d.ranges.map((r, j) => (j === i ? { ...r, to: e.target.value } : r)) }))}
                          />
                          {i === 1 ? (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="rounded-full"
                              aria-label={`${WEEKDAY_NAMES[day]}: zweite Zeitspanne entfernen`}
                              onClick={() => update(day, (d) => ({ ...d, ranges: d.ranges.slice(0, 1) }))}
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
                                aria-label={`${WEEKDAY_NAMES[day]}: zweite Zeitspanne hinzufügen (z. B. nach der Mittagspause)`}
                                title="Zweite Zeitspanne, z. B. nach der Mittagspause"
                                onClick={() => update(day, (d) => ({ ...d, ranges: [...d.ranges, { from: '14:00', to: '18:00' }] }))}
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                            )
                          )}
                        </div>
                      ))}
                      {problem && <p className="text-sm font-medium text-destructive" role="alert">{problem}</p>}
                    </div>
                  ) : (
                    <span className="pt-2.5 text-base text-pebble">Geschlossen</span>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
        {firstOpen && (
          <Button type="button" variant="link" className="mt-2 h-auto px-0 text-base font-semibold text-ink underline underline-offset-4" onClick={() => copyToWorkdays(firstOpen)}>
            Zeiten von {WEEKDAY_NAMES[firstOpen]} für alle Werktage übernehmen
          </Button>
        )}
        <div className="mt-6 space-y-2">
          <label htmlFor="hours-note" className="text-base font-medium text-ink">
            Hinweis (optional)
          </label>
          <Textarea
            id="hours-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={HOURS_NOTE_MAX}
            rows={2}
            placeholder="z. B. Im Winter nur Do–Sa oder Termine nach Vereinbarung"
            className="resize-none border-mist text-base focus-visible:border-ink focus-visible:ring-1 focus-visible:ring-ink focus-visible:ring-offset-0"
          />
          <CharCount value={note} max={HOURS_NOTE_MAX} />
        </div>
      </form>
    </>
  )
}
