'use client'

import * as React from 'react'
import { Cake, CalendarHeart, ChevronRight, Footprints, HandHeart, Heart, Lightbulb, MapPin, Music, PawPrint, Salad, TreePalm, type LucideIcon } from 'lucide-react'
import {
  cleanProfileAnswer,
  decadeLabel,
  DECADES,
  PROFILE_ANSWER_MAX,
  PROFILE_QUESTIONS,
  profileRow,
  withAnswer,
  type ProfileAnswers,
  type ProfileQuestion,
} from '@shared/shop-editor/profile-questions'
import { LoadingDots } from '@/components/loading-dots'
import { ResponsivePanel } from '@/components/seller/responsive-panel'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'
import { useEditor } from './editor-provider'
import { useTabStorage } from './use-tab-storage'
import { primeTick } from './tick-sound'
import { YearsWheel } from './years-wheel'

const ICONS: Record<string, LucideIcon> = { Cake, CalendarHeart, Footprints, HandHeart, Heart, Lightbulb, MapPin, Music, PawPrint, Salad, TreePalm }

/** Shortest time the dots show on "Speichern", like every other save */
const MIN_DOTS_MS = 450

/** "Mein Profil" on "Über dich": short questions in two columns, each answered in a window. */
export function ProfileQuestionsBlock() {
  const { shop, locked } = useEditor()
  const [answers, save] = useTabStorage<ProfileAnswers>(`lokaly:profilfragen:${shop.id}`, {})
  const [openId, setOpenId] = React.useState<string | null>(null)
  // Keep the last question while the window closes, so its content does not vanish mid-animation.
  const [shown, setShown] = React.useState<ProfileQuestion>(PROFILE_QUESTIONS[0])

  function open(question: ProfileQuestion) {
    // The click unlocks the quiet wheel sound of the years window
    if (question.kind === 'jahre') primeTick()
    setShown(question)
    setOpenId(question.id)
  }

  return (
    <section aria-labelledby="profil-titel" className="space-y-5">
      <div>
        <h2 id="profil-titel" className="text-xl font-medium tracking-[-0.01em] text-ink">
          Mein Profil
        </h2>
        <p className="mt-1 text-[15px] text-pebble">Ein paar persönliche Antworten machen dich für Kund:innen greifbar. Alle Fragen sind freiwillig.</p>
      </div>
      <ul className="sm:columns-2 sm:gap-x-8">
        {PROFILE_QUESTIONS.map((question) => {
          const Icon = ICONS[question.icon] ?? Heart
          const row = profileRow(question, answers[question.id])
          return (
            <li key={question.id} className="break-inside-avoid border-b border-linen">
              <button
                type="button"
                disabled={locked}
                onClick={() => open(question)}
                aria-label={row.answer ? `${row.label} ${row.answer} – bearbeiten` : `${row.label} – beantworten`}
                className="-mx-3 flex w-[calc(100%+24px)] items-center gap-4 rounded-xl px-3 py-5 text-left text-[15px] text-ink transition-colors duration-150 hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
              >
                <Icon className="h-6 w-6 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span className="min-w-0 flex-1 break-words">
                  <span className={cn(!row.answer && !answers[question.id] && 'text-pebble')}>{row.label}</span>
                  {row.answer && <span key={row.answer} className="block motion-safe:animate-fade-in">{row.answer}</span>}
                </span>
                <ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" />
              </button>
            </li>
          )
        })}
      </ul>
      <AnswerPanel
        question={shown}
        open={openId !== null}
        onOpenChange={(next) => !next && setOpenId(null)}
        answer={answers[shown.id] ?? ''}
        onSave={(value) => save(withAnswer(answers, shown.id, value))}
      />
    </section>
  )
}

function AnswerPanel({
  question,
  open,
  onOpenChange,
  answer,
  onSave,
}: {
  question: ProfileQuestion
  open: boolean
  onOpenChange: (open: boolean) => void
  answer: string
  onSave: (value: string) => void
}) {
  const [draft, setDraft] = React.useState(answer)
  const [problem, setProblem] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const inputId = `profilfrage-${question.id}`

  React.useEffect(() => {
    if (!open) return
    setDraft(answer)
    setProblem(null)
  }, [open, question.id]) // eslint-disable-line react-hooks/exhaustive-deps -- fresh copy only when a window opens

  async function submit(event?: React.FormEvent) {
    event?.preventDefault()
    const result = cleanProfileAnswer(question, draft)
    if ('problem' in result) return setProblem(result.problem)
    if (result.value === answer) return onOpenChange(false)
    setBusy(true)
    await new Promise((resolve) => setTimeout(resolve, MIN_DOTS_MS))
    onSave(result.value)
    setBusy(false)
    onOpenChange(false)
  }

  const footer = (
    <div className="flex items-center justify-between gap-4">
      <button
        type="button"
        onClick={() => {
          setProblem(null)
          setDraft('')
        }}
        disabled={!draft || busy}
        className="rounded-md text-[15px] font-semibold text-ink underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:text-pebble disabled:no-underline"
      >
        Leeren
      </button>
      <Button type="submit" form={`${inputId}-form`} variant="brand" disabled={busy} className="h-12 min-w-[120px] rounded-lg px-6 text-base font-semibold">
        {busy ? <LoadingDots label="Wird gespeichert" /> : 'Speichern'}
      </Button>
    </div>
  )

  return (
    <ResponsivePanel desktop="dialog" open={open} onOpenChange={onOpenChange} title={question.title} description={question.hint} footer={footer}>
      <form id={`${inputId}-form`} onSubmit={(event) => void submit(event)} className="py-2">
        {question.kind === 'jahrzehnt' ? (
          <ToggleGroup
            type="single"
            value={draft}
            onValueChange={(value) => {
              setProblem(null)
              setDraft(value)
            }}
            aria-label={question.title}
            className="flex flex-wrap justify-start gap-2.5"
          >
            {DECADES.map((decade) => (
              <ToggleGroupItem
                key={decade}
                value={decade}
                className="h-11 rounded-full border border-linen bg-snow px-5 text-[15px] text-ink transition-[border-color,box-shadow,transform] duration-150 hover:border-ink hover:bg-snow active:scale-[0.96] data-[state=on]:border-ink data-[state=on]:bg-snow data-[state=on]:shadow-[inset_0_0_0_1px_#222222] motion-reduce:active:scale-100"
              >
                {decadeLabel(decade).replace('Geboren in den ', '')}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        ) : question.kind === 'jahre' ? (
          <YearsWheel
            label={question.title}
            value={draft === '' ? null : Number(draft)}
            onChange={(years) => {
              setProblem(null)
              setDraft(String(years))
            }}
          />
        ) : (
          <>
            <label htmlFor={inputId} className="sr-only">
              {question.title}
            </label>
            <Input
              id={inputId}
              autoFocus
              value={draft}
              maxLength={PROFILE_ANSWER_MAX}
              placeholder={question.placeholder}
              aria-describedby={`${inputId}-zaehler`}
              onChange={(event) => {
                setProblem(null)
                setDraft(event.target.value)
              }}
              className="h-14 rounded-xl text-base md:text-base"
            />
            <p id={`${inputId}-zaehler`} className={cn('mt-2 text-right text-sm tabular-nums', draft.length >= PROFILE_ANSWER_MAX ? 'font-medium text-ink' : 'text-pebble')}>
              {draft.length} / {PROFILE_ANSWER_MAX}
            </p>
          </>
        )}
        {problem && (
          <p role="alert" className="mt-4 text-sm font-medium text-destructive motion-safe:animate-fade-in">
            {problem}
          </p>
        )}
      </form>
    </ResponsivePanel>
  )
}
