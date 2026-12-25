/**
 * Round close cross (decision 2026-12-22): no background at rest, a round #F7F7F7 (paper)
 * background on hover, 40 px so the cross keeps distance from the edge.
 */
export const closeButtonClass =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink transition-[background-color,transform] duration-150 hover:bg-paper active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none motion-reduce:active:scale-100'
