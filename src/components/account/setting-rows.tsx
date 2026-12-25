'use client'

import * as React from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSettings } from './settings-shell'

/**
 * PROJ-53: Rows like Airbnb – label and value, "Bearbeiten" on the right. A click opens the
 * row; while one row is open the others are greyed out and locked. After saving the row
 * closes and briefly shows "Gespeichert".
 */

interface RowsContextValue {
  open: string | null
  setOpen: (id: string | null) => void
  saved: string | null
  markSaved: (id: string) => void
}

const RowsContext = React.createContext<RowsContextValue | null>(null)

export function SettingRows({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState<string | null>(null)
  const [saved, setSaved] = React.useState<string | null>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const markSaved = React.useCallback((id: string) => {
    setSaved(id)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setSaved(null), 3000)
  }, [])
  React.useEffect(() => () => clearTimeout(timer.current), [])
  const value = React.useMemo(() => ({ open, setOpen, saved, markSaved }), [open, saved, markSaved])
  return (
    <RowsContext.Provider value={value}>
      <ul className="divide-y divide-linen border-b border-linen">{children}</ul>
    </RowsContext.Provider>
  )
}

/** What the form inside an open row gets. */
export interface RowControls {
  /** Saved: close the row and show "Gespeichert" */
  done: () => void
  /** The form reports unsaved changes */
  onDirtyChange: (dirty: boolean) => void
}

interface SettingRowProps {
  id: string
  label: string
  /** Current value (closed row); empty = nothing entered yet */
  value?: React.ReactNode
  /** Text of the action: "Bearbeiten" (default), "Hinzufügen", "Loslegen" … */
  action?: string
  /** Short explanation shown in the open row */
  hint?: string
  /** No editing possible (e.g. admins cannot turn off two-factor) */
  note?: React.ReactNode
  children?: (controls: RowControls) => React.ReactNode
}

export function SettingRow({ id, label, value, action = 'Bearbeiten', hint, note, children }: SettingRowProps) {
  const rows = React.useContext(RowsContext)
  const settings = useSettings()
  if (!rows) throw new Error('SettingRow outside of SettingRows')
  const isOpen = rows.open === id
  const locked = rows.open !== null && !isOpen
  const heading = React.useRef<HTMLButtonElement>(null)

  const close = React.useCallback(() => {
    settings.setDirty(false)
    rows.setOpen(null)
  }, [rows, settings])

  // After closing, the focus goes back to the row's button.
  const wasOpen = React.useRef(false)
  React.useEffect(() => {
    if (wasOpen.current && !isOpen) heading.current?.focus()
    wasOpen.current = isOpen
  }, [isOpen])

  const controls: RowControls = React.useMemo(
    () => ({
      done: () => {
        close()
        rows.markSaved(id)
      },
      onDirtyChange: (dirty: boolean) => settings.setDirty(dirty),
    }),
    [close, rows, id, settings],
  )

  return (
    <li className={cn('py-6 transition-opacity duration-200 motion-reduce:transition-none', locked && 'pointer-events-none opacity-40')} aria-disabled={locked || undefined}>
      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0 flex-1">
          <h3 className="text-base text-ink">{label}</h3>
          {isOpen ? (
            hint && <p className="mt-1 text-sm text-pebble">{hint}</p>
          ) : (
            <p className="mt-1 break-words text-sm text-pebble">
              {rows.saved === id ? (
                <span role="status" className="inline-flex items-center gap-1.5 font-medium text-ink motion-safe:animate-fade-in">
                  <Check className="h-4 w-4 text-tealy" aria-hidden="true" /> Gespeichert
                </span>
              ) : (
                (value ?? 'Nicht angegeben')
              )}
            </p>
          )}
          {note && !isOpen && <div className="mt-2 text-sm text-pebble">{note}</div>}
        </div>
        {children && (
          <button
            ref={heading}
            type="button"
            disabled={locked}
            aria-expanded={isOpen}
            onClick={() => (isOpen ? close() : rows.setOpen(id))}
            className="shrink-0 rounded-md px-1 text-base font-semibold text-ink underline underline-offset-4 transition-colors hover:text-pebble focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:no-underline"
          >
            {isOpen ? 'Abbrechen' : action}
          </button>
        )}
      </div>
      {isOpen && children && <div className="mt-5 motion-safe:animate-rise-in">{children(controls)}</div>}
    </li>
  )
}

/** Heading of an area (right side). */
export function AreaHeading({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-[26px] font-medium leading-tight tracking-[-0.02em] text-ink md:text-[32px]">{title}</h2>
      {intro && <p className="mt-2 text-base text-pebble">{intro}</p>}
    </div>
  )
}
