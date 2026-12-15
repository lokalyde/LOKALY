'use client'

import * as React from 'react'
import { OTHER_CRAFT } from '@shared/seller-application/lists'
import { craftsSchema, EXTRA_CRAFTS_MAX } from '@shared/seller-application/schemas'
import { CraftPicker, HighlightPicker } from '../editors'
import { StepHeading } from '../fields'
import { FORM_ID, type StepProps } from '../wizard'

export function HighlightsStep({ application, complete, setHasAnswer }: StepProps) {
  const [chosen, setChosen] = React.useState<string[]>(application.highlights)
  React.useEffect(() => setHasAnswer(chosen.length > 0), [chosen, setHasAnswer])

  return (
    <>
      <StepHeading title="Was macht deinen Laden besonders?">Wähle alles, was zutrifft. Du kannst das später jederzeit ändern.</StepHeading>
      <form id={FORM_ID} onSubmit={(e) => (e.preventDefault(), complete({ highlights: chosen }))}>
        <HighlightPicker chosen={chosen} onChange={setChosen} />
      </form>
    </>
  )
}

export function CraftsStep({ application, complete, setError }: StepProps) {
  const [value, setValue] = React.useState({
    mainCraft: application.mainCraft,
    extraCrafts: application.extraCrafts,
    otherCraft: application.otherCraft,
  })
  const [problems, setProblems] = React.useState<Record<string, string>>({})
  const usesOther = value.mainCraft === OTHER_CRAFT || value.extraCrafts.includes(OTHER_CRAFT)

  function change(next: typeof value) {
    setProblems({})
    setError(null)
    setValue(next)
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const result = craftsSchema.safeParse({ ...value, otherCraft: usesOther ? value.otherCraft : '' })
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
        <CraftPicker value={value} onChange={change} onLimit={setError} problems={problems} />
      </form>
    </>
  )
}
