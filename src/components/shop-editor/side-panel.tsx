'use client'

import * as React from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { closeButtonClass } from '@/components/close-button'
import { SheetGrabber } from '@/components/sheet-grabber'
import { cn } from '@/lib/utils'

/**
 * PROJ-7 redesign: Side panel of "Shop bearbeiten" (e.g. "Highlights hinzufügen").
 * Computer: it slides in from the right WITHOUT a dark veil and pushes the page to the
 * left – the column of cards folds away and the open section moves over, like Airbnb's
 * amenities editor. Phones and tablets in portrait (below 1024 px): it rises from the bottom
 * as a sheet over a light veil while the page sinks a little (2026-12-22).
 */

/** Must match [transition-duration:500ms] below (computer). Soft in-out curve for a smooth glide (2026-12-22). */
const DURATION = 500

interface Host {
  /** Element on the right of the open section that the panel is drawn into */
  slot: HTMLElement | null
  setSlot: (slot: HTMLElement | null) => void
  /** Whether a panel is open (the shell folds the card column away) */
  open: boolean
  setOpen: (open: boolean) => void
  /**
   * Hand-over between panels (founder's request 2026-12-26): which panel is open right now and
   * when the last one let go. A panel that opens the moment another closes (e.g. "Adresse" →
   * "Rund um den Laden") stays in place and only swaps its content instead of sliding in again.
   */
  handoff: Handoff
}

/** Window in which a panel that opens counts as taking over from the one that just closed. */
const HANDOFF_MS = 80

interface Handoff {
  /** A panel opens; true when it takes over from another one. */
  claim: (id: string) => boolean
  release: (id: string) => void
  /** Whether some panel is open right now. */
  busy: () => boolean
}

function createHandoff(): Handoff {
  let active: string | null = null
  let released: string | null = null
  let releasedAt = 0
  return {
    claim(id) {
      // The same panel claiming again (React's double start in development) is no takeover.
      const takeover = (active !== null && active !== id) || (released !== id && performance.now() - releasedAt < HANDOFF_MS)
      active = id
      return takeover
    },
    release(id) {
      if (active !== id) return
      active = null
      released = id
      releasedAt = performance.now()
    },
    busy: () => active !== null,
  }
}

const HostContext = React.createContext<Host | null>(null)

export function SidePanelHost({ children }: { children: React.ReactNode }) {
  const [slot, setSlot] = React.useState<HTMLElement | null>(null)
  const [open, setOpen] = React.useState(false)
  const [handoff] = React.useState(createHandoff)
  const value = React.useMemo(() => ({ slot, setSlot, open, setOpen, handoff }), [slot, open, handoff])
  return <HostContext.Provider value={value}>{children}</HostContext.Provider>
}

export function useSidePanelHost() {
  return React.useContext(HostContext)
}

/** Place on the right of the section frame where the panel appears on computers. */
export function SidePanelSlot() {
  const host = useSidePanelHost()
  return <div ref={host?.setSlot} className="hidden shrink-0 lg:flex" />
}

const WIDE_QUERY = '(min-width: 1024px)'

function subscribeWide(onChange: () => void) {
  const query = window.matchMedia(WIDE_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/**
 * Read straight from the window (not after a first render), so a panel never shows for a
 * moment as the bottom sheet before it moves to the right on computers (fixed 2026-12-26).
 */
function useWide() {
  return React.useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(WIDE_QUERY).matches,
    () => false,
  )
}

/**
 * Keeps the panel in the page while it slides out, then removes it. When it takes over from
 * another panel it appears at once (no slide) and the panel it replaces leaves at once.
 */
function usePresence(open: boolean, id: string) {
  const host = useSidePanelHost()
  const [mounted, setMounted] = React.useState(open)
  const [shown, setShown] = React.useState(false)
  const [instant, setInstant] = React.useState(false)
  const handoff = host?.handoff

  // Layout effects: the closing panel lets go before the opening one claims (same commit),
  // and the change happens before the browser paints – so nothing slides.
  React.useLayoutEffect(() => {
    if (!open || !handoff) return
    if (handoff.claim(id)) {
      setMounted(true)
      setShown(true)
      setInstant(true)
    }
    return () => handoff.release(id)
  }, [open, id, handoff])

  React.useEffect(() => {
    if (!instant) return
    // Once the panel stands, closing it later slides again.
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => setInstant(false)))
    return () => cancelAnimationFrame(frame)
  }, [instant])

  React.useEffect(() => {
    if (open) {
      setMounted(true)
      // Next frame: start from the closed position so the slide is visible.
      const frame = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)))
      return () => cancelAnimationFrame(frame)
    }
    setShown(false)
    // Another panel took over: leave at once instead of sliding out next to it.
    if (handoff?.busy()) {
      setMounted(false)
      return
    }
    const timer = setTimeout(() => setMounted(false), DURATION)
    return () => clearTimeout(timer)
  }, [open, handoff])
  return { mounted, shown, instant }
}

export function SidePanel({
  open,
  onClose,
  title,
  description,
  toolbar,
  footer,
  children,
}: {
  open: boolean
  /** Called by the close button and the Escape key */
  onClose: () => void
  title: string
  description?: string
  /**
   * Stays in place above the scrolling list (e.g. filter pills); nothing scrolls underneath.
   * As a function it learns whether the list is scrolled down (to become more compact).
   */
  toolbar?: React.ReactNode | ((scrolled: boolean) => React.ReactNode)
  footer?: React.ReactNode
  children: React.ReactNode
}) {
  const host = useSidePanelHost()
  const [scrolled, setScrolled] = React.useState(false)
  // A little hysteresis: compact after 16 px, back only at the very top, so a toolbar that
  // changes its height cannot flip back and forth.
  const onBodyScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const top = event.currentTarget.scrollTop
    setScrolled((was) => (was ? top > 0 : top > 16))
  }
  React.useEffect(() => {
    if (open) setScrolled(false)
  }, [open])
  const wide = useWide()
  const titleId = React.useId()
  const { mounted, shown, instant } = usePresence(open, titleId)
  const heading = React.useRef<HTMLHeadingElement>(null)
  const opener = React.useRef<HTMLElement | null>(null)
  const handoff = host?.handoff
  const setHostOpen = host?.setOpen

  // Tell the shell (folds the card column away), move focus in and back out.
  React.useEffect(() => {
    if (!open) return
    setHostOpen?.(true)
    opener.current = document.activeElement as HTMLElement | null
    const timer = setTimeout(() => heading.current?.focus({ preventScroll: true }), 50)
    return () => {
      clearTimeout(timer)
      setHostOpen?.(false)
      // Handed over to another panel: focus moves into that one, not back to our row.
      if (!handoff?.busy()) opener.current?.focus({ preventScroll: true })
    }
  }, [open, setHostOpen, handoff])

  if (!mounted) return null

  const panel = (
    <section
      role="dialog"
      aria-modal={wide ? undefined : true}
      aria-labelledby={titleId}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation()
          onClose()
        }
      }}
      className="flex h-full w-full flex-col bg-snow"
    >
      <div className="flex items-start justify-between gap-4 px-8 pb-4 pt-10">
        <div className="min-w-0">
          <h2 ref={heading} id={titleId} tabIndex={-1} className="text-[24px] font-medium leading-tight tracking-[-0.02em] text-ink outline-none">
            {title}
          </h2>
          {description && <p className="mt-2 text-[15px] leading-normal text-pebble">{description}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Schließen"
          className={cn(closeButtonClass, '-mr-2 -mt-1')}
        >
          <X className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
      </div>
      {toolbar && (
        <div className={cn('shrink-0 border-b pb-4 pt-2 transition-colors duration-200', scrolled ? 'border-linen' : 'border-transparent')}>{typeof toolbar === 'function' ? toolbar(scrolled) : toolbar}</div>
      )}
      <div onScroll={onBodyScroll} className={cn('min-h-0 flex-1 overflow-y-auto px-8 pb-10', toolbar ? 'pt-4' : 'pt-2')}>
        {children}
      </div>
      {footer && <div className="flex h-20 shrink-0 items-center justify-end gap-4 border-t border-linen px-8">{footer}</div>}
    </section>
  )

  // Computer: inside the page, next to the section – the width grows, the rest moves left.
  if (wide && host?.slot) {
    return createPortal(
      <div
        className={cn(
          'sticky top-[80px] h-[calc(100dvh-80px)] overflow-hidden [body:has([data-env-banner])_&]:top-[108px] [body:has([data-env-banner])_&]:h-[calc(100dvh-108px)] border-l',
          instant ? 'transition-none' : 'transition-[width,border-color] [transition-duration:500ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none',
          shown ? 'w-[440px] border-linen' : 'w-0 border-transparent',
        )}
      >
        {/* The panel sticks to the growing edge, so the whole panel with its content slides in
            together with the page moving left – no delay (founder's request 2026-12-22). */}
        <div className={cn('h-full w-[440px]', instant && 'motion-safe:animate-fade-in')}>
          {panel}
        </div>
      </div>,
      host.slot,
    )
  }

  // Phones and tablets in portrait: exactly the same sheet as every other window there – same
  // keyframes, same timing (data-sheet + data-state, globals.css), with the pull-down bar.
  const state = open ? 'open' : 'closed'
  return createPortal(
    <>
      <div
        data-state={state}
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/25 animate-in fade-in-0 [animation-duration:500ms] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:[animation-duration:400ms] motion-reduce:!animate-none"
      />
      <div data-sheet data-state={state} className="fixed inset-x-0 bottom-0 z-50 h-[66dvh] overflow-hidden bg-snow">
        <SheetGrabber onClose={onClose} />
        {panel}
      </div>
    </>,
    document.body,
  )
}
