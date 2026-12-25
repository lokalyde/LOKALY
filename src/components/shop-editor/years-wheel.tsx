'use client'

import * as React from 'react'
import { Minus, Plus } from 'lucide-react'
import { BUSINESS_YEARS_MAX, formatYears, stepYears } from '@shared/shop-editor/profile-questions'
import { cn } from '@/lib/utils'
import { playTick, primeTick } from './tick-sound'

/** Scroll distance (wheel) and finger travel (touch) for one half-year step */
const WHEEL_STEP_PX = 40
const DRAG_STEP_PX = 22

const roundButton =
  'flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-mist bg-snow text-ink transition-[border-color,opacity,transform] duration-150 hover:border-ink active:scale-[0.92] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-mist motion-reduce:active:scale-100'

/**
 * "So lange besitze ich mein Geschäft": a big number (60 px, semibold) with minus and plus.
 * Half-year steps; scrolling over the number (mouse wheel, trackpad, finger up/down) and the
 * arrow keys change it too. Every change makes a quiet click.
 */
export function YearsWheel({ value, onChange, label }: { value: number | null; onChange: (years: number) => void; label: string }) {
  const years = value ?? 0
  const numberRef = React.useRef<HTMLSpanElement>(null)
  const latest = React.useRef(years)
  const change = React.useRef(onChange)
  // Listeners below read the newest value and callback without being re-attached
  React.useLayoutEffect(() => {
    latest.current = years
    change.current = onChange
  })

  const step = React.useCallback((direction: 1 | -1) => {
    const next = stepYears(latest.current, direction)
    if (next === latest.current) return
    latest.current = next
    change.current(next)
    playTick()
    // The new number slides in from the side it came from
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      numberRef.current?.animate(
        [{ translate: `0 ${direction > 0 ? 14 : -14}px`, opacity: 0.35 }, { translate: '0 0', opacity: 1 }],
        { duration: 160, easing: 'cubic-bezier(0.3, 0.7, 0.3, 1)' },
      )
    }
  }, [])

  // Wheel and touch need non-passive listeners, so the page or sheet does not scroll along.
  const areaRef = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const area = areaRef.current
    if (!area) return
    let wheel = 0
    let touchY: number | null = null
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      wheel += event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY
      while (Math.abs(wheel) >= WHEEL_STEP_PX) {
        // Scrolling up (or swiping up) makes the number bigger, like a wheel turned upwards
        step(wheel < 0 ? 1 : -1)
        wheel -= Math.sign(wheel) * WHEEL_STEP_PX
      }
    }
    const onTouchStart = (event: TouchEvent) => {
      primeTick()
      touchY = event.touches[0].clientY
    }
    const onTouchMove = (event: TouchEvent) => {
      if (touchY === null) return
      event.preventDefault()
      const y = event.touches[0].clientY
      while (Math.abs(y - touchY) >= DRAG_STEP_PX) {
        const up = y < touchY
        step(up ? 1 : -1)
        touchY += up ? -DRAG_STEP_PX : DRAG_STEP_PX
      }
    }
    const onTouchEnd = () => {
      touchY = null
    }
    area.addEventListener('wheel', onWheel, { passive: false })
    area.addEventListener('touchstart', onTouchStart, { passive: true })
    area.addEventListener('touchmove', onTouchMove, { passive: false })
    area.addEventListener('touchend', onTouchEnd)
    area.addEventListener('touchcancel', onTouchEnd)
    return () => {
      area.removeEventListener('wheel', onWheel)
      area.removeEventListener('touchstart', onTouchStart)
      area.removeEventListener('touchmove', onTouchMove)
      area.removeEventListener('touchend', onTouchEnd)
      area.removeEventListener('touchcancel', onTouchEnd)
    }
  }, [step])

  const unit = years === 1 ? 'Jahr' : 'Jahre'
  return (
    <div className="flex items-center justify-center gap-6 py-6">
      <button
        type="button"
        aria-label="Ein halbes Jahr weniger"
        disabled={years <= 0}
        onClick={() => {
          primeTick()
          step(-1)
        }}
        className={roundButton}
      >
        <Minus className="h-5 w-5" aria-hidden="true" />
      </button>
      <div
        ref={areaRef}
        role="spinbutton"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={BUSINESS_YEARS_MAX}
        aria-valuenow={years}
        aria-valuetext={`${formatYears(years)} ${unit}`}
        onKeyDown={(event) => {
          if (event.key === 'ArrowUp' || event.key === 'ArrowRight') {
            event.preventDefault()
            primeTick()
            step(1)
          } else if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') {
            event.preventDefault()
            primeTick()
            step(-1)
          }
        }}
        className="flex min-w-[150px] cursor-ns-resize touch-none select-none flex-col items-center overflow-hidden rounded-2xl px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span ref={numberRef} className={cn('text-[60px] font-semibold leading-none tabular-nums tracking-[-0.02em]', value === null ? 'text-pebble' : 'text-ink')}>
          {formatYears(years)}
        </span>
        <span className="mt-2 text-[15px] text-pebble">{unit}</span>
      </div>
      <button
        type="button"
        aria-label="Ein halbes Jahr mehr"
        disabled={years >= BUSINESS_YEARS_MAX}
        onClick={() => {
          primeTick()
          step(1)
        }}
        className={roundButton}
      >
        <Plus className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  )
}
