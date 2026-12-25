'use client'

import * as React from 'react'

/** Glide (spring at the end) for items moving to their new place */
const MOVE = { duration: 520, easing: 'cubic-bezier(0.34, 1.15, 0.5, 1)' }
/** Items that newly appear grow in softly, after the others start moving */
const ENTER = { duration: 360, delay: 140, easing: 'cubic-bezier(0.3, 0.7, 0.3, 1)', fill: 'backwards' as const }
/** A just-chosen item pops up briefly while it glides to its place */
const POP = { duration: 420, easing: 'cubic-bezier(0.3, 0.7, 0.3, 1)' }
const POP_FRAMES = [{ scale: '1' }, { scale: '1.14', offset: 0.35 }, { scale: '0.98', offset: 0.7 }, { scale: '1' }]

/**
 * Smooth reordering for a list (FLIP): attach the returned ref to the list and call `capture()` right before the state change that
 * reorders the list. After React has rendered the new order, every item marked with
 * `data-flip="<id>"` glides from where it was on screen to its new place. Items that just
 * appeared fade and grow in; `capture(id)` lets that item pop up briefly. Hidden items (no size) are skipped. Respects "reduce motion".
 */
export function useFlip<T extends HTMLElement>(dependency: unknown) {
  const ref = React.useRef<T>(null)
  const before = React.useRef<Map<string, DOMRect> | null>(null)
  const pop = React.useRef<string | null>(null)

  const capture = React.useCallback((popId?: string) => {
    const root = ref.current
    if (!root) return
    pop.current = popId ?? null
    const rects = new Map<string, DOMRect>()
    // Where the items are on screen right now, mid-animation included, so a quick second
    // click carries on from the current spot instead of jumping.
    root.querySelectorAll<HTMLElement>('[data-flip]').forEach((node) => {
      const rect = node.getBoundingClientRect()
      if (rect.width) rects.set(node.dataset.flip!, rect)
    })
    before.current = rects
  }, [])

  React.useLayoutEffect(() => {
    const root = ref.current
    const old = before.current
    const popId = pop.current
    before.current = null
    pop.current = null
    if (!root || !old) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    root.querySelectorAll<HTMLElement>('[data-flip]').forEach((node) => {
      node.getAnimations().forEach((animation) => animation.cancel())
      const rect = node.getBoundingClientRect()
      if (!rect.width) return
      if (node.dataset.flip === popId) node.animate(POP_FRAMES, POP)
      const from = old.get(node.dataset.flip!)
      if (!from) {
        node.animate([{ opacity: 0, scale: '0.85' }, { opacity: 1, scale: '1' }], ENTER)
        return
      }
      const dx = from.left - rect.left
      const dy = from.top - rect.top
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return
      node.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], MOVE)
    })
  }, [dependency])

  return [ref, capture] as const
}
