'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * One row that scrolls sideways (e.g. filter pills), without a visible scrollbar.
 * Fades out to the right while there is more to see. A mouse wheel scrolls it sideways too.
 */
export function ScrollRow({ children, className, watch }: { children: React.ReactNode; className?: string; /** Re-check the fade when this changes (e.g. layout switch) */ watch?: unknown }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [more, setMore] = React.useState(false)

  const update = React.useCallback(() => {
    const el = ref.current
    if (el) setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
  }, [])

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    if (el.firstElementChild) observer.observe(el.firstElementChild)
    return () => observer.disconnect()
  }, [update])

  React.useEffect(() => {
    if (ref.current) ref.current.scrollLeft = 0
    update()
  }, [watch, update])

  return (
    <div className="relative">
      <div
        ref={ref}
        onScroll={update}
        onWheel={(event) => {
          const el = ref.current
          if (el && Math.abs(event.deltaY) > Math.abs(event.deltaX)) el.scrollLeft += event.deltaY
        }}
        className={cn('overflow-x-auto overscroll-x-contain scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden', className)}
      >
        {children}
      </div>
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-snow via-snow/80 to-transparent transition-opacity duration-200',
          more ? 'opacity-100' : 'opacity-0',
        )}
      />
    </div>
  )
}
