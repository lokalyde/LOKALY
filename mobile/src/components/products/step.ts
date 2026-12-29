import * as React from 'react'
import type { Product } from '@shared/products/product'

/**
 * PROJ-10 (App): How a question screen talks to its frame (flow or editor). Each step reports
 * its current values, whether they pass the rules and what "Weiter"/"Speichern" does; the
 * frame shows the buttons and notices changes (compared with the first values reported).
 */

export interface StepReport {
  /** The values as text, to notice changes */
  key: string
  ready: boolean
  /** Optional pages: with an answer "Weiter", without "Überspringen" */
  hasAnswer: boolean
  submit: () => void
}

export interface StepProps {
  /** null only on "start" and "fotos" before the first photo is up */
  product: Product | null
  /** Saves the values of this page (null = nothing to save) and moves on */
  complete: (values: unknown) => Promise<void>
  busy: boolean
  register: (report: StepReport) => void
  setError: (message: string | null) => void
}

export function useStep(
  register: StepProps['register'],
  state: { values: unknown; ready: boolean; hasAnswer?: boolean; submit: () => void },
) {
  const key = JSON.stringify(state.values ?? null)
  const latest = React.useRef(state.submit)
  React.useEffect(() => {
    latest.current = state.submit
  })
  const hasAnswer = state.hasAnswer ?? true
  React.useEffect(() => {
    register({ key, ready: state.ready, hasAnswer, submit: () => latest.current() })
  }, [register, key, state.ready, hasAnswer])
}
