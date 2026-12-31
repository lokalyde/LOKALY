'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { useFlow } from './flow-context'

/**
 * PROJ-10: Building blocks of the pages of "Produkt einstellen", after the founder's
 * prototype (2026-12-30). Kept apart from the seller application's StepHeading, which
 * stays as it is.
 */

/** Big question on the left, the answer on the right (computers); one below the other on
 *  phones and in the product editor. */
export function Split({ title, text, children, className, long }: { title: string; text?: React.ReactNode; children: React.ReactNode; className?: string; long?: boolean }) {
  const { editing } = useFlow()
  return (
    <div
      className={cn(
        'grid gap-8',
        !editing && 'mx-auto w-full max-w-[1040px] md:grid-cols-[minmax(0,600px)_minmax(0,440px)] md:justify-center md:gap-[clamp(40px,9vw,130px)]',
        !editing && (long ? 'md:items-start' : 'md:items-center'),
        className,
      )}
    >
      <ProductHeading title={title} text={text} className={cn(!editing && long && 'md:sticky md:top-0')} />
      <div className="w-full min-w-0">{children}</div>
    </div>
  )
}

export function ProductHeading({ title, text, className }: { title: string; text?: React.ReactNode; className?: string }) {
  const { editing } = useFlow()
  return (
    <div className={className}>
      <h1
        tabIndex={-1}
        className={cn(
          'font-semibold text-ink outline-none [text-wrap:balance]',
          editing ? 'text-[26px] leading-[1.15] tracking-[-0.02em] md:text-[32px]' : 'max-w-[520px] text-[26px] leading-[1.08] tracking-[-0.04em] lg:text-[clamp(26px,2.6vw,34px)]',
        )}
      >
        {title}
      </h1>
      {text && <p className="mt-3.5 max-w-[400px] text-[15px] leading-[1.35] text-pebble">{text}</p>}
    </div>
  )
}

/**
 * A card that leans towards the mouse (prototype "tilt"). The angle is handed to CSS as
 * variables on the element, so no inline styles are needed; without a mouse or with
 * reduced motion it stays as it is.
 */
export function TiltCard({ children, className, lean = 0 }: { children: React.ReactNode; className?: string; lean?: 0 | 5 }) {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const el = ref.current
    const zone = el?.parentElement
    if (!el || !zone) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(hover: hover)').matches) return
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2 + 160)))
      const y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2 + 160)))
      el.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`)
      el.style.setProperty('--rx', `${(-y * 14).toFixed(2)}deg`)
    }
    const leave = () => {
      el.style.setProperty('--ry', '0deg')
      el.style.setProperty('--rx', '0deg')
    }
    zone.addEventListener('pointermove', move)
    zone.addEventListener('pointerleave', leave)
    return () => {
      zone.removeEventListener('pointermove', move)
      zone.removeEventListener('pointerleave', leave)
    }
  }, [])
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        'transition-transform [transition-duration:500ms] [transition-timing-function:cubic-bezier(0.2,0.8,0.2,1)] [transform:perspective(900px)_rotate(var(--lean,0deg))_rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] motion-reduce:transition-none',
        lean === 5 && '[--lean:5deg]',
        className,
      )}
    >
      {children}
    </div>
  )
}

/** A short "+3" / "−1" that floats up from a number (prototype stock bubble), neutral grey. */
export function useBubble() {
  const [bubble, setBubble] = React.useState<{ id: number; text: string } | null>(null)
  const show = React.useCallback((step: number) => {
    setBubble((b) => ({ id: (b?.id ?? 0) + 1, text: `${step > 0 ? '+' : '−'}${Math.abs(step)}` }))
  }, [])
  const element = bubble ? (
    <span
      key={bubble.id}
      aria-hidden="true"
      onAnimationEnd={() => setBubble(null)}
      className="pointer-events-none absolute -top-2 left-1/2 rounded-full bg-ink px-2.5 py-0.5 text-[13px] font-semibold tabular-nums text-snow motion-safe:animate-float-up motion-reduce:hidden"
    >
      {bubble.text}
    </span>
  ) : null
  return { show, element }
}

/** Textarea that grows with its text (title of the product). */
export function useAutoGrow(value: string) {
  const ref = React.useRef<HTMLTextAreaElement>(null)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [value])
  return ref
}
