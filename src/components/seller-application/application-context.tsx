'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { stepIndex, type SellerApplication } from '@shared/seller-application/application'
import { ApplicationError, createSupabaseStore, type ApplicationStore } from '@/lib/seller-application/store'

/**
 * PROJ-5: Shared state of the seller application for all steps
 * (loaded once, kept while moving between steps).
 */

export const BASE = '/verkaeufer-werden/antrag'
export const stepHref = (slug: string, back?: string) => `${BASE}/${slug}${back ? `?zurueck=${back}` : ''}`

type Direction = 'forward' | 'back'

interface ApplicationContextValue {
  /** undefined while loading, null if there is none yet */
  application: SellerApplication | null | undefined
  loadError: boolean
  store: ApplicationStore
  direction: Direction
  /** Runs a store action, keeps the result, turns errors into German messages */
  run: <T>(action: (store: ApplicationStore) => Promise<T>) => Promise<{ ok: true; value: T } | { ok: false; error: string }>
  setApplication: (a: SellerApplication | null) => void
  go: (slug: string, from?: string, back?: string) => void
  reload: () => void
}

const ApplicationContext = React.createContext<ApplicationContextValue | null>(null)

export function useApplication() {
  const value = React.useContext(ApplicationContext)
  if (!value) throw new Error('useApplication outside ApplicationProvider')
  return value
}

export function ApplicationProvider({ userId, children }: { userId: string; children: React.ReactNode }) {
  const router = useRouter()
  const store = React.useMemo(() => createSupabaseStore(userId), [userId])
  const [application, setApplication] = React.useState<SellerApplication | null | undefined>(undefined)
  const [loadError, setLoadError] = React.useState(false)
  const [direction, setDirection] = React.useState<Direction>('forward')
  const [attempt, setAttempt] = React.useState(0)

  React.useEffect(() => {
    let active = true
    store
      .load()
      .then((a) => active && (setApplication(a), setLoadError(false)))
      .catch(() => active && setLoadError(true))
    return () => {
      active = false
    }
  }, [store, attempt])

  const run = React.useCallback<ApplicationContextValue['run']>(async (action) => {
    try {
      return { ok: true, value: await action(store) }
    } catch (error) {
      const message =
        error instanceof ApplicationError ? error.message : 'Das hat leider nicht geklappt. Bitte prüfe deine Verbindung und versuche es erneut.'
      return { ok: false, error: message }
    }
  }, [store])

  const go = React.useCallback(
    (slug: string, from?: string, back?: string) => {
      setDirection(from && stepIndex(slug) < stepIndex(from) ? 'back' : 'forward')
      router.push(stepHref(slug, back))
    },
    [router],
  )

  const value = React.useMemo(
    () => ({ application, loadError, store, direction, run, setApplication, go, reload: () => setAttempt((n) => n + 1) }),
    [application, loadError, store, direction, run, go],
  )
  return <ApplicationContext.Provider value={value}>{children}</ApplicationContext.Provider>
}
