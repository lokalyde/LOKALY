'use client'

import * as React from 'react'
import {
  emptyOpeningHours,
  HOURS_NOTE_MAX,
  openingHoursProblems,
  WEEKDAYS,
  type OpeningHours,
} from '@shared/seller-application/schemas'
import { Textarea } from '@/components/ui/textarea'
import { OpeningHoursEditor } from '../editors'
import { CharCount, StepHeading } from '../fields'
import { FORM_ID, type StepProps } from '../wizard'

/** Opening hours like in Google Maps: per weekday open/closed, up to two time spans. */
export function HoursStep({ application, complete, setHasAnswer }: StepProps) {
  const [hours, setHours] = React.useState<OpeningHours>(application.openingHours ?? emptyOpeningHours())
  const [note, setNote] = React.useState(application.openingHoursNote)
  const [showProblems, setShowProblems] = React.useState(false)
  const problems = openingHoursProblems(hours)
  const anyOpen = WEEKDAYS.some((d) => hours[d].open)

  React.useEffect(() => setHasAnswer(anyOpen || note.trim().length > 0), [anyOpen, note, setHasAnswer])

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (Object.keys(problems).length) return setShowProblems(true)
    if (note.length > HOURS_NOTE_MAX) return setShowProblems(true)
    complete({ openingHours: anyOpen ? hours : null, openingHoursNote: note.trim() })
  }

  return (
    <>
      <StepHeading title="Wann hat dein Laden geöffnet?">Optional. Du kannst die Zeiten auch später im Shop-Editor eintragen.</StepHeading>
      <form id={FORM_ID} onSubmit={submit} noValidate>
        <OpeningHoursEditor hours={hours} onChange={setHours} problems={showProblems ? problems : undefined} />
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
