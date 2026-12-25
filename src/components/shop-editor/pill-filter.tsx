'use client'

import * as React from 'react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'
import { ScrollRow } from './scroll-row'

const EASE = 'cubic-bezier(0.2, 0, 0, 1)'
const DURATION = 320

/**
 * Filter pills for a side panel (founder's request 2026-12-22): at first they wrap onto
 * several rows; once the list is scrolled down they glide into one row that scrolls
 * sideways (fading out to the right). Every pill moves from its old to its new place
 * (FLIP), and the row's height follows, so the change feels soft.
 */
export function PillFilter({
  options,
  value,
  onChange,
  compact,
  label,
}: {
  options: { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
  compact: boolean
  label: string
}) {
  const box = React.useRef<HTMLDivElement>(null)
  const before = React.useRef<{ height: number; pills: Map<string, DOMRect> } | null>(null)
  // The layout shown; it follows `compact` one step later, so the old places can be measured.
  const [shown, setShown] = React.useState(compact)

  React.useLayoutEffect(() => {
    const el = box.current
    if (compact === shown || !el) return
    const pills = new Map<string, DOMRect>()
    el.querySelectorAll<HTMLElement>('[data-pill]').forEach((pill) => pills.set(pill.dataset.pill!, pill.getBoundingClientRect()))
    before.current = { height: el.offsetHeight, pills }
    setShown(compact) // re-renders before the browser paints, so nothing flickers
  }, [compact, shown])

  React.useLayoutEffect(() => {
    const el = box.current
    const old = before.current
    before.current = null
    if (!el || !old || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const height = el.offsetHeight
    const moved: HTMLElement[] = []
    el.querySelectorAll<HTMLElement>('[data-pill]').forEach((pill) => {
      const from = old.pills.get(pill.dataset.pill!)
      if (!from) return
      const to = pill.getBoundingClientRect()
      const dx = from.left - to.left
      const dy = from.top - to.top
      if (!dx && !dy) return
      pill.style.transition = 'none'
      pill.style.transform = `translate(${dx}px, ${dy}px)`
      moved.push(pill)
    })
    el.style.transition = 'none'
    el.style.height = `${old.height}px`
    void el.offsetHeight // apply the start positions before animating

    el.style.transition = `height ${DURATION}ms ${EASE}`
    el.style.height = `${height}px`
    for (const pill of moved) {
      pill.style.transition = `transform ${DURATION}ms ${EASE}`
      pill.style.transform = ''
    }
    const timer = setTimeout(() => {
      el.style.transition = ''
      el.style.height = ''
      for (const pill of moved) pill.style.transition = ''
    }, DURATION + 20)
    return () => clearTimeout(timer)
  }, [shown])

  return (
    <div ref={box} className="overflow-hidden">
      <ScrollRow watch={shown}>
        <ToggleGroup
          type="single"
          value={value}
          onValueChange={(next) => next && onChange(next)}
          aria-label={label}
          className={cn('justify-start gap-2 px-8 py-1', shown ? 'w-max flex-nowrap' : 'flex-wrap')}
        >
          {options.map((option) => (
            <ToggleGroupItem
              key={option.value}
              value={option.value}
              data-pill={option.value}
              className="h-9 shrink-0 whitespace-nowrap rounded-full border border-linen bg-snow px-4 text-sm font-medium text-ink transition-[border-color,box-shadow] duration-150 hover:border-ink hover:bg-snow data-[state=on]:border-ink data-[state=on]:bg-snow data-[state=on]:shadow-[inset_0_0_0_1px_#222222]"
            >
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </ScrollRow>
    </div>
  )
}
