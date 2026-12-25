'use client'

import * as React from 'react'

const CHANGE_EVENT = 'lokaly:tab-storage'

/**
 * Keeps a value in this browser tab (sessionStorage) – stand-in until /backend stores it
 * with the shop (interests, short biography). Survives moving between sections.
 */
export function useTabStorage<T>(key: string, initial: T) {
  const [value, setValue] = React.useState<T>(initial)
  React.useEffect(() => {
    const read = () => {
      try {
        const raw = sessionStorage.getItem(key)
        if (raw) setValue(JSON.parse(raw) as T)
      } catch {
        // ignore broken or blocked storage
      }
    }
    read()
    // Other parts of the page using the same key (e.g. the card on the left) follow at once.
    const onChange = (event: Event) => {
      if ((event as CustomEvent<string>).detail === key) read()
    }
    window.addEventListener(CHANGE_EVENT, onChange)
    return () => window.removeEventListener(CHANGE_EVENT, onChange)
  }, [key])
  const save = React.useCallback(
    (next: T) => {
      setValue(next)
      try {
        sessionStorage.setItem(key, JSON.stringify(next))
        window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: key }))
      } catch {
        // ignore blocked storage
      }
    },
    [key],
  )
  return [value, save] as const
}
