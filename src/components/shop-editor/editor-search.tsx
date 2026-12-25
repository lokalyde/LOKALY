'use client'

import * as React from 'react'
import { ChevronRight, Search, X } from 'lucide-react'
import { markMatches, searchEditor, suggestedEntries, type SearchHit } from '@shared/shop-editor/search'
import { cn } from '@/lib/utils'
import { EditorLink } from './editor-provider'
import { sectionHref } from './texts'

/**
 * PROJ-7 search in "Shop bearbeiten" (founder's request 2026-12-25). The magnifier next to the
 * gear grows into a search bar while "Shop bearbeiten" fades out. Before typing it suggests
 * common places; while typing it shows matches with the matching letters in bold. Arrow keys
 * move, Enter opens, Escape closes.
 */

const LIST_ID = 'editor-search-list'
const optionId = (key: string) => `editor-search-${key}`

export function EditorSearchRow({ title, trailing }: { title: React.ReactNode; trailing: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState('')
  const [active, setActive] = React.useState(0)
  const input = React.useRef<HTMLInputElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const row = React.useRef<HTMLDivElement>(null)

  const hits: SearchHit[] = query.trim() ? searchEditor(query) : suggestedEntries().map((entry) => ({ entry, word: null }))
  const current = hits[Math.min(active, hits.length - 1)]

  function close(focusTrigger = true) {
    setOpen(false)
    setQuery('')
    setActive(0)
    if (focusTrigger) requestAnimationFrame(() => trigger.current?.focus())
  }

  // Focus the field once it has grown
  React.useEffect(() => {
    if (open) input.current?.focus()
  }, [open])

  // A click outside closes the search
  React.useEffect(() => {
    if (!open) return
    const onDown = (event: PointerEvent) => {
      if (!row.current?.contains(event.target as Node)) close(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
    } else if (event.key === 'ArrowDown' && hits.length) {
      event.preventDefault()
      setActive((a) => (a + 1) % hits.length)
    } else if (event.key === 'ArrowUp' && hits.length) {
      event.preventDefault()
      setActive((a) => (a - 1 + hits.length) % hits.length)
    } else if (event.key === 'Enter' && current) {
      event.preventDefault()
      document.getElementById(optionId(current.entry.key))?.click()
    }
  }

  return (
    <div ref={row} className="relative">
      <div className="flex items-center gap-3">
        <div
          aria-hidden={open || undefined}
          inert={open || undefined}
          className={cn(
            'min-w-0 flex-1 transition-[opacity,transform] [transition-duration:300ms] [transition-timing-function:cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none',
            open ? '-translate-x-3 opacity-0' : 'opacity-100',
          )}
        >
          {title}
        </div>
        {/* Keeps the place of the magnifier, so the title does not move */}
        <span className="h-10 w-10 shrink-0" aria-hidden="true" />
        {trailing}
      </div>

      {/* The magnifier, growing to the left into the search bar (gear stays on the right) */}
      <div
        className={cn(
          'absolute right-[52px] top-1/2 h-12 -translate-y-1/2 overflow-hidden rounded-full transition-[width,background-color,box-shadow] [transition-duration:400ms] [transition-timing-function:cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none',
          open
            ? 'w-[calc(100%-52px)] bg-snow shadow-[0_0_0_1px_#dddddd,0_2px_8px_rgba(0,0,0,0.08)] focus-within:shadow-[0_0_0_2px_#222222,0_2px_8px_rgba(0,0,0,0.08)]'
            : 'w-10 bg-transparent',
        )}
      >
        {open ? (
          <div className="flex h-full items-center gap-2 pl-4 pr-1.5">
            <Search className="h-[18px] w-[18px] shrink-0 text-ink" aria-hidden="true" />
            <input
              ref={input}
              type="search"
              role="combobox"
              aria-label="Shop bearbeiten durchsuchen"
              aria-expanded="true"
              aria-controls={LIST_ID}
              aria-autocomplete="list"
              aria-activedescendant={current ? optionId(current.entry.key) : undefined}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setActive(0)
              }}
              onKeyDown={onKeyDown}
              placeholder="Suchen, z. B. Urlaub oder Versand"
              autoComplete="off"
              enterKeyHint="go"
              className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-pebble [&::-webkit-search-cancel-button]:hidden"
            />
            <button
              type="button"
              onClick={() => close()}
              aria-label="Suche schließen"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            ref={trigger}
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Suchen"
            title="Suchen"
            className="absolute inset-y-1 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink transition-colors hover:bg-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Search className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute inset-x-0 top-[calc(100%+12px)] z-40 overflow-hidden rounded-2xl bg-snow py-2 shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_8px_28px_rgba(0,0,0,0.14)] motion-safe:animate-fade-in">
          <p className="px-5 pb-1 pt-2 text-xs font-medium text-pebble" id={`${LIST_ID}-label`}>
            {query.trim() ? (hits.length ? 'Treffer' : '') : 'Häufig gesucht'}
          </p>
          {hits.length ? (
            <ul id={LIST_ID} role="listbox" aria-labelledby={`${LIST_ID}-label`} className="max-h-[min(420px,60dvh)] overflow-y-auto">
              {hits.map((hit, i) => (
                <li key={hit.entry.key} role="presentation">
                  <Option hit={hit} query={query} active={hit === current} onHover={() => setActive(i)} onPick={() => close(false)} />
                </li>
              ))}
            </ul>
          ) : (
            <p id={LIST_ID} role="status" className="px-5 pb-3 pt-1 text-[15px] leading-snug text-pebble">
              Keine Treffer für „{query.trim()}“. Versuch es mit einem anderen Wort, z. B. „Urlaub“, „Telefon“ oder „Versand“.
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function Option({ hit, query, active, onHover, onPick }: { hit: SearchHit; query: string; active: boolean; onHover: () => void; onPick: () => void }) {
  const { entry, word } = hit
  return (
    <EditorLink
      id={optionId(entry.key)}
      href={sectionHref(entry.section)}
      role="option"
      aria-selected={active}
      tabIndex={-1}
      onMouseMove={onHover}
      onClick={onPick}
      className={cn('flex items-center gap-3 px-5 py-3 text-left transition-colors', active && 'bg-paper')}
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] text-ink">
          <Marked text={entry.title} query={word ? '' : query} />
        </span>
        <span className="mt-0.5 block truncate text-[13px] text-pebble">
          {word ? (
            <>
              <Marked text={word} query={query} /> · {entry.where}
            </>
          ) : (
            entry.where
          )}
        </span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-pebble" aria-hidden="true" />
    </EditorLink>
  )
}

/** The text with the parts that match the search in bold (nothing bold before typing). */
function Marked({ text, query }: { text: string; query: string }) {
  return (
    <>
      {markMatches(text, query).map((part, i) =>
        part.hit ? (
          <strong key={i} className="font-semibold text-ink">
            {part.text}
          </strong>
        ) : (
          <React.Fragment key={i}>{part.text}</React.Fragment>
        ),
      )}
    </>
  )
}

