'use client'

import * as React from 'react'
import { Clock, FileCheck2, PenLine, Store } from 'lucide-react'
import { PHASE_TITLES, type Phase } from '@shared/seller-application/application'
import { FORM_ID, type StepProps } from '../wizard'

const PHASES: { phase: Phase; text: string; icon: typeof Store }[] = [
  { phase: 1, text: 'Name, Adresse und Kontakt deines Ladens. Highlights und Öffnungszeiten kannst du gleich oder später eintragen.', icon: Store },
  { phase: 2, text: 'Dein Gewerk, wie deine Produkte entstehen, und ein paar Fotos deiner Werkstatt oder deines Ladens.', icon: PenLine },
  { phase: 3, text: 'Deine Gewerbeanmeldung hochladen, alles prüfen und absenden. Wir melden uns meist innerhalb von 3 Werktagen.', icon: FileCheck2 },
]

const DELAYS = ['', '[animation-delay:80ms]', '[animation-delay:160ms]']

/** Start page "So funktioniert's" (Airbnb: "It's easy to get started"). */
export function StartStep({ complete }: StepProps) {
  return (
    <form
      id={FORM_ID}
      onSubmit={(e) => {
        e.preventDefault()
        complete({})
      }}
      className="grid gap-10 md:grid-cols-2 md:items-center md:gap-20 md:pt-16"
    >
      <div className="space-y-4">
        <h1 tabIndex={-1} className="text-[32px] font-medium leading-[1.1] tracking-[-0.02em] text-ink outline-none md:text-[44px]">
          So funktioniert’s
        </h1>
        <p className="flex items-start gap-2 text-base text-pebble md:text-lg">
          <Clock className="mt-[0.3em] h-4 w-4 shrink-0" aria-hidden="true" />
          Dauert etwa 10 Minuten. Du brauchst deine Gewerbeanmeldung.
        </p>
      </div>
      <ol className="divide-y divide-linen">
        {PHASES.map(({ phase, text, icon: Icon }, i) => (
          <li key={phase} className={`flex gap-4 py-6 first:pt-0 motion-safe:animate-rise-in ${DELAYS[i]}`}>
            <span className="w-4 shrink-0 text-lg font-semibold text-ink">{phase}</span>
            <div className="flex-1 space-y-1">
              <h2 className="text-lg font-semibold leading-snug text-ink">{PHASE_TITLES[phase]}</h2>
              <p className="text-base leading-normal text-pebble">{text}</p>
            </div>
            <Icon className="h-10 w-10 shrink-0 text-tealy" strokeWidth={1.25} aria-hidden="true" />
          </li>
        ))}
      </ol>
    </form>
  )
}

/** Short intro before each phase ("Schritt 1 · Erzähl uns von deinem Betrieb"). */
export function PhaseIntroStep({ complete, phase }: StepProps & { phase: Phase }) {
  const { text, icon: Icon } = PHASES[phase - 1]
  return (
    <form
      id={FORM_ID}
      onSubmit={(e) => {
        e.preventDefault()
        complete({})
      }}
      className="flex min-h-[50dvh] flex-col justify-center gap-5"
    >
      <Icon className="h-14 w-14 text-tealy motion-safe:animate-rise-in" strokeWidth={1} aria-hidden="true" />
      <p className="text-base font-semibold text-pebble">Schritt {phase}</p>
      <h1 tabIndex={-1} className="text-[32px] font-medium leading-[1.1] tracking-[-0.02em] text-ink outline-none md:text-[44px]">
        {PHASE_TITLES[phase]}
      </h1>
      <p className="text-lg leading-normal text-pebble">{text}</p>
    </form>
  )
}
