'use client'

import * as React from 'react'
import { confirmationsSchema, STORY_MAX, STORY_MIN, storySchema } from '@shared/seller-application/schemas'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { CharCount, StepHeading } from '../fields'
import { FORM_ID, type StepProps } from '../wizard'

export function StoryStep({ application, complete }: StepProps) {
  const [story, setStory] = React.useState(application.story)
  const [problem, setProblem] = React.useState<string | null>(null)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const result = storySchema.safeParse(story)
    if (!result.success) return setProblem(result.error.issues[0]?.message ?? 'Bitte prüfe deinen Text.')
    complete({ story: result.data })
  }

  return (
    <>
      <StepHeading title="Wie entstehen deine Produkte?">
        Erzähl kurz, was du wo herstellst, welche Materialien du nutzt und wer mitarbeitet. So können wir die lokale Herstellung prüfen.
      </StepHeading>
      <form id={FORM_ID} onSubmit={submit} noValidate className="space-y-2">
        <label htmlFor="story" className="sr-only">
          Beschreibung der Herstellung
        </label>
        <Textarea
          id="story"
          value={story}
          autoFocus
          rows={9}
          maxLength={STORY_MAX}
          onChange={(e) => {
            setStory(e.target.value)
            setProblem(null)
          }}
          placeholder="z. B. Wir töpfern alle Stücke in unserer Werkstatt hinter dem Laden in Eutin. Den Ton beziehen wir …"
          aria-invalid={Boolean(problem)}
          aria-describedby={problem ? 'story-error' : undefined}
          className="min-h-[220px] resize-y rounded-lg border-mist p-4 text-base leading-relaxed focus-visible:border-ink focus-visible:ring-1 focus-visible:ring-ink focus-visible:ring-offset-0"
        />
        <div className="flex items-start justify-between gap-4">
          <p id="story-error" className="text-sm font-medium text-destructive" role={problem ? 'alert' : undefined}>
            {problem}
          </p>
          <CharCount value={story} min={STORY_MIN} max={STORY_MAX} className="shrink-0" />
        </div>
      </form>
    </>
  )
}

export function ConfirmStep({ application, complete }: StepProps) {
  const [own, setOwn] = React.useState(application.confirmedOwnProduction)
  const [terms, setTerms] = React.useState(application.acceptedTerms)
  const [problems, setProblems] = React.useState<Record<string, string>>({})

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const result = confirmationsSchema.safeParse({ confirmedOwnProduction: own, acceptedTerms: terms })
    if (!result.success) {
      return setProblems(Object.fromEntries(result.error.issues.map((i) => [String(i.path[0]), i.message])))
    }
    complete(result.data)
  }

  const row = 'flex cursor-pointer items-start gap-4 rounded-xl border border-linen p-5 transition-colors hover:border-ink has-[:focus-visible]:border-ink'

  return (
    <>
      <StepHeading title="Fast geschafft">Bitte bestätige noch zwei Dinge.</StepHeading>
      <form id={FORM_ID} onSubmit={submit} noValidate className="space-y-4">
        <div>
          <label className={row}>
            <Checkbox
              checked={own}
              onCheckedChange={(v) => {
                setOwn(v === true)
                setProblems((p) => ({ ...p, confirmedOwnProduction: '' }))
              }}
              className="mt-0.5 h-5 w-5"
              aria-invalid={Boolean(problems.confirmedOwnProduction)}
            />
            <span className="text-base leading-normal text-ink">
              Ich stelle die Produkte, die ich anbiete, selbst bzw. in meinem Betrieb her.
            </span>
          </label>
          {problems.confirmedOwnProduction && (
            <p className="mt-2 text-sm font-medium text-destructive" role="alert">{problems.confirmedOwnProduction}</p>
          )}
        </div>
        <div>
          <div className={row}>
            <Checkbox
              id="terms"
              checked={terms}
              onCheckedChange={(v) => {
                setTerms(v === true)
                setProblems((p) => ({ ...p, acceptedTerms: '' }))
              }}
              className="mt-0.5 h-5 w-5"
              aria-invalid={Boolean(problems.acceptedTerms)}
            />
            <span className="text-base leading-normal text-ink">
              <label htmlFor="terms" className="cursor-pointer">Ich stimme den </label>
              <TermsDialog />
              <label htmlFor="terms" className="cursor-pointer"> zu.</label>
            </span>
          </div>
          {problems.acceptedTerms && <p className="mt-2 text-sm font-medium text-destructive" role="alert">{problems.acceptedTerms}</p>}
        </div>
      </form>
    </>
  )
}

/**
 * Placeholder until the legal text exists (open question, belongs to PROJ-26).
 * Shows the core points so nobody agrees to something unseen.
 */
function TermsDialog() {
  return (
    <Dialog>
      <DialogTrigger className="font-semibold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        Bedingungen für Verkäufer:innen
      </DialogTrigger>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Bedingungen für Verkäufer:innen</DialogTitle>
          <DialogDescription>Entwurf. Der vollständige Text folgt vor dem Start.</DialogDescription>
        </DialogHeader>
        <ul className="list-disc space-y-2 pl-5 text-base leading-normal text-ink">
          <li>Du verkaufst nur Produkte, die du selbst bzw. in deinem Betrieb herstellst.</li>
          <li>Du hast ein angemeldetes Gewerbe und ein Ladengeschäft oder eine Werkstatt mit Verkauf.</li>
          <li>Du bist Verkäufer:in im rechtlichen Sinn und für deine Produkte, Preise und den Versand verantwortlich.</li>
          <li>LOKALY nimmt derzeit keine Provision. Über eine spätere Provision informieren wir dich rechtzeitig vorher.</li>
          <li>LOKALY prüft jeden Antrag und kann Shops bei Verstößen sperren.</li>
        </ul>
      </DialogContent>
    </Dialog>
  )
}
