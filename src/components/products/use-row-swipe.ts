import * as React from 'react'

/**
 * PROJ-10: Swiping a list row with the finger (phones and tablets, like iOS Mail; founder
 * 2026-12-30): to the left it opens the row's actions behind it, to the right it ticks the row.
 * Only touch moves the row; vertical scrolling stays the browser's. The offset is the CSS
 * variable --swipe on the moving layer (no inline styles in JSX).
 */
const PICK_AT = 64
const PULL_MAX = 96

export function useRowSwipe({ enabled, open, actionsWidth, onOpen, onPick }: { enabled: boolean; open: boolean; actionsWidth: number; onOpen: (open: boolean) => void; onPick: () => void }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const start = React.useRef<{ x: number; y: number; base: number; dragging: boolean } | null>(null)
  const moved = React.useRef(false)

  const place = React.useCallback((x: number) => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--swipe', `${x}px`)
    el.dataset.dir = x > 0 ? 'rechts' : x < 0 ? 'links' : ''
  }, [])

  React.useEffect(() => place(open ? -actionsWidth : 0), [open, actionsWidth, place])

  const onPointerDown = (e: React.PointerEvent) => {
    if (!enabled || e.pointerType !== 'touch' || (e.target as HTMLElement).closest('input')) return
    start.current = { x: e.clientX, y: e.clientY, base: open ? -actionsWidth : 0, dragging: false }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const s = start.current
    const el = ref.current
    if (!s || !el) return
    const dx = e.clientX - s.x
    const dy = e.clientY - s.y
    if (!s.dragging) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) start.current = null
      else if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        s.dragging = true
        el.dataset.dragging = 'true'
        // Only one row stays open: starting on another row closes the open one.
        if (!open) onOpen(false)
        try {
          el.setPointerCapture(e.pointerId)
        } catch {
          // the pointer may already be gone
        }
      }
      return
    }
    place(Math.max(-actionsWidth - 24, Math.min(PULL_MAX, s.base + dx)))
  }
  const finish = (e: React.PointerEvent, cancelled: boolean) => {
    const s = start.current
    const el = ref.current
    start.current = null
    if (!s?.dragging || !el) return
    delete el.dataset.dragging
    moved.current = true
    const x = s.base + (e.clientX - s.x)
    if (!cancelled && x >= PICK_AT) {
      navigator.vibrate?.(10)
      onPick()
      place(0)
      onOpen(false)
    } else if (!cancelled && x < -actionsWidth / 2) {
      place(-actionsWidth)
      onOpen(true)
    } else {
      place(0)
      onOpen(false)
    }
  }
  /** After a swipe the finger's "click" does not open the product; an open row closes first. */
  const onClickCapture = (e: React.MouseEvent) => {
    if (moved.current || (open && !(e.target as HTMLElement).closest('[data-swipe-action]'))) {
      e.preventDefault()
      e.stopPropagation()
      if (!moved.current) {
        place(0)
        onOpen(false)
      }
    }
    moved.current = false
  }

  return {
    ref,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (e: React.PointerEvent) => finish(e, false),
      onPointerCancel: (e: React.PointerEvent) => finish(e, true),
      onClickCapture,
    },
  }
}
