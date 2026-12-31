import * as React from 'react'

/**
 * The page scrolls under the sticky header (test banner + bar), whose height varies, so an element
 * that should stick docks right below it: its `top` follows the header height, also given as the
 * CSS variable --sticky-top (e.g. for a panel as tall as the rest of the screen). Pass `active`
 * for an element that is only shown sometimes.
 */
export function useStickyBelowHeader<T extends HTMLElement = HTMLDivElement>(active = true) {
  const ref = React.useRef<T>(null)
  React.useEffect(() => {
    const header = document.querySelector<HTMLElement>('[data-sticky-header]')
    const el = ref.current
    if (!active || !header || !el) return
    const update = () => {
      const h = `${header.getBoundingClientRect().height}px`
      el.style.top = h
      el.style.setProperty('--sticky-top', h)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(header)
    return () => observer.disconnect()
  }, [active])
  return ref
}
