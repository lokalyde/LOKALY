import * as React from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

/**
 * A very light smooth scroll for every page (mounted once in the root layout) (mouse wheel and trackpad only; fingers keep the
 * phone's own scrolling), in the manner of Locomotive Scroll, whose engine Lenis is. The page
 * still scrolls natively, so sticky bands keep working. Kept light on purpose: it catches up
 * quickly (lerp 0.2 instead of the default 0.1), so it never feels sluggish. Off with
 * "reduce motion".
 *
 * Not smoothed: number fields (their wheel counts the stock) and anything inside an element with
 * `data-lenis-prevent`; nested scroll areas (side panel, menus) scroll on their own. While a
 * dialog locks the page, the smooth scroll pauses.
 */
export function useSmoothScroll(enabled = true) {
  React.useEffect(() => {
    if (!enabled) return
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.2,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      prevent: (node) =>
        node instanceof HTMLInputElement ||
        node instanceof HTMLTextAreaElement ||
        !!node.closest('[role="dialog"], [role="menu"], [role="listbox"], [data-radix-popper-content-wrapper]'),
    })
    // An open dialog, sheet or menu locks the page (shadcn/Radix mark it with data-scroll-locked on
    // <body>); Lenis scrolls the page itself, so it pauses while that lock is on (BUG-9).
    const body = document.body
    const sync = () => (body.hasAttribute('data-scroll-locked') ? lenis.stop() : lenis.start())
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(body, { attributes: true, attributeFilter: ['data-scroll-locked'] })
    return () => {
      observer.disconnect()
      lenis.destroy()
    }
  }, [enabled])
}
