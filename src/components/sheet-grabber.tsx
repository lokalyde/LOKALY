'use client'

import * as React from 'react'

/**
 * PROJ-52 (2026-12-22): Pull-down bar at the top of every sheet on phones and tablets in
 * portrait (below 1024 px; hidden from 1024 px). Pulling the sheet down far enough – or
 * flicking it – closes it; otherwise it springs back.
 *
 * Works for every window marked with data-sheet (dialogs, questions, menu, side panels):
 * it moves the sheet with the CSS `translate` property, which does not interfere with the
 * open/close animation on `transform`, and closes it like the Escape key would.
 */
export function SheetGrabber({ onClose }: { /** Called instead of the Escape key (e.g. the side panel) */ onClose?: () => void } = {}) {
  const drag = React.useRef<{ sheet: HTMLElement; startY: number; lastY: number; lastT: number; speed: number } | null>(null)

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    const sheet = event.currentTarget.closest<HTMLElement>('[data-sheet]')
    if (!sheet || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    sheet.style.transition = 'none'
    drag.current = { sheet, startY: event.clientY, lastY: event.clientY, lastT: event.timeStamp, speed: 0 }
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d) return
    const dt = Math.max(1, event.timeStamp - d.lastT)
    d.speed = (event.clientY - d.lastY) / dt
    d.lastY = event.clientY
    d.lastT = event.timeStamp
    // Downwards it follows the finger; upwards only a little resistance.
    const dy = event.clientY - d.startY
    d.sheet.style.translate = `0 ${dy > 0 ? dy : dy / 6}px`
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current
    drag.current = null
    if (!d) return
    const dy = event.clientY - d.startY
    const height = d.sheet.getBoundingClientRect().height
    const close = dy > height * 0.25 || (dy > 24 && d.speed > 0.5)
    d.sheet.style.transition = 'translate 400ms cubic-bezier(0.32, 0.72, 0, 1)'
    if (close) {
      d.sheet.style.translate = '0 100%'
      // Close like the Escape key: Radix windows listen for it.
      if (onClose) onClose()
      else event.currentTarget.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    } else {
      d.sheet.style.translate = '0 0'
      // Afterwards the sheet's own transitions apply again (e.g. the side panel's slide out).
      const sheet = d.sheet
      setTimeout(() => {
        if (!drag.current) sheet.style.transition = ''
      }, 420)
    }
  }

  return (
    <div
      aria-hidden="true"
      data-sheet-grabber
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className="absolute inset-x-0 top-0 z-20 flex h-7 cursor-grab touch-none items-center justify-center active:cursor-grabbing lg:hidden"
    >
      <span className="h-[5px] w-9 rounded-full bg-mist" />
    </div>
  )
}
