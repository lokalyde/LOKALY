import * as React from 'react'
import type { LucideIcon, LucideProps } from 'lucide-react'

/**
 * PROJ-7 (founder's request 2026-12-24): icons of crafts, highlights, accessibility and
 * interests act out what they stand for – the hammer hammers, paint drops appear on the
 * palette, a page turns in the book, the door swings. The moves live in globals.css
 * ("Motion icons") and play while the row, chip or tile holding the icon is under the pointer
 * or has the keyboard focus. Nothing moves with "Bewegung reduzieren".
 *
 * `withMotion` keeps the Lucide icon and only adds `data-motion` (and, for a few icons, a
 * extra part such as the turning page or the lamp's pull chain). One component per name, so React never
 * remounts it.
 */

/**
 * Lucide's heart-with-handshake, cut into its two hands:
 * left hand = left half of the heart down to the tip, then the fingers wrapping the other hand;
 * right hand = right half of the heart, then the fingers reaching to the middle.
 */
const LEFT_HAND = [
  'M12.409 5.824a.6.6 0 0 1-.818.001A5.5 5.5 0 0 0 2 9.5c0 2.3 1.5 4 3 5.5l5.535 5.362',
  'M10.535 20.362a2 2 0 0 0 2.879.052 2.12 2.12 0 0 0-.004-3 2.124 2.124 0 1 0 3-3 2.124 2.124 0 0 0 3.004 0 2 2 0 0 0 0-2.828',
]
const EAR_LEFT =
  'M8.5 8.5c-.384 1.05-1.083 2.028-2.344 2.5-1.931.722-3.576-.297-3.656-1-.113-.994 1.177-6.53 4-7 1.923-.321 3.651.845 3.651 2.235'
const EAR_RIGHT =
  'M14 5.277c0-1.39 1.844-2.598 3.767-2.277 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5'

const RIGHT_HAND = [
  'M19.414 14.414C21 12.828 22 11.5 22 9.5a5.5 5.5 0 0 0-9.591-3.676',
  'M19.414 11.586l-1.881-1.882a2.41 2.41 0 0 0-3.409 0l-1.71 1.71a2 2 0 0 1-2.828 0 2 2 0 0 1 0-2.828l2.823-2.762',
]

/**
 * Extra parts. [data-part] only shows while moving; [data-bit] always belongs to the icon.
 * `id` is unique per icon, for clip paths.
 */
const EXTRAS: Record<string, (id: string) => React.ReactNode> = {
  // A page of the open book that turns from right to left
  BookOpen: () => <path data-part="page" d="M12 7a4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3z" />,
  // Rays around the light bulb
  Lightbulb: () => (
    <g data-part="rays">
      <path d="M12 0.5v-1.5" />
      <path d="M4.5 3.5 3.3 2.3" />
      <path d="M19.5 3.5l1.2-1.2" />
      <path d="M1.5 9H0" />
      <path d="M22.5 9H24" />
    </g>
  ),
  // The lamp gets a small pull chain; pulling it switches the light on
  Lamp: () => (
    <>
      <g data-bit="chain">
        <path d="M16.5 12v2.6" />
        <circle cx="16.5" cy="15.6" r="0.9" />
      </g>
      <g data-part="rays">
        <path d="M8.5 14.5 7 16.5" />
        <path d="M5 13.5l-2 1" />
        <path d="M19 13.5l2 1" />
      </g>
    </>
  ),
  // The water surface: a longer wavy line that travels right and back, seen only inside the glass
  GlassWater: (id) => (
    <>
      <defs>
        <clipPath id={`${id}g`}>
          <path d="M5.116 4.104A1 1 0 0 1 6.11 3h11.78a1 1 0 0 1 .994 1.105L17.19 20.21A2 2 0 0 1 15.2 22H8.8a2 2 0 0 1-2-1.79z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}g)`}>
        <path data-part="wave" d="M-6 12a5 5 0 0 1 6 0 5 5 0 0 0 6 0 5 5 0 0 1 6 0 5 5 0 0 0 6 0 5 5 0 0 1 6 0 5 5 0 0 0 6 0" />
      </g>
    </>
  ),
  // Lucide's dog head outline, cut into left ear, forehead and right ear: the ears prick up
  // and flop down. Below each ear lies the side of the head, which the hanging ear normally
  // stands for; a mask that turns with the ear hides it exactly where the ear is, so the head
  // never shows a gap and no lines cross.
  Dog: (id) => (
    <g data-part="ears">
      <defs>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="-6" y="-6" width="36" height="36">
          <rect x="-6" y="-6" width="36" height="36" fill="#fff" stroke="none" />
          <path data-piece="ear-left" d={EAR_LEFT} fill="#000" stroke="#000" />
          <path data-piece="ear-right" d={EAR_RIGHT} fill="#000" stroke="#000" />
        </mask>
      </defs>
      <g mask={`url(#${id}m)`}>
        <path d="M4.42 11.247C5.3 8 7.4 5.9 10.151 5.235" />
        <path d="M19.507 11.247C18.7 8 16.6 5.9 14 5.277" />
      </g>
      <path data-piece="ear-left" d={EAR_LEFT} />
      <path d="M10.151 5.235A7.497 7.497 0 0 1 14 5.277" />
      <path data-piece="ear-right" d={EAR_RIGHT} />
    </g>
  ),
  // Two wipers sweep across the windscreen of the bus
  BusFront: () => (
    <g data-part="wipers">
      <path data-piece="wiper-left" d="M8 10.5V7" />
      <path data-piece="wiper-right" d="M15 10.5V7" />
    </g>
  ),
  // A spinning coin is thrown in from above and drops into the sign through its top edge
  SquareParking: (id) => (
    <>
      <defs>
        <clipPath id={`${id}c`}>
          <rect x="-6" y="-24" width="36" height="26" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <circle data-part="coin" cx="12" cy="-2" r="2.2" />
      </g>
    </>
  ),
  // A small sparkle next to the gem
  Gem: () => <path data-part="sparkle" d="M20 1.5v3M18.5 3h3" />,
  // Two open hands reach for each other, then the fingers close around (drawn on) and they shake
  HeartHandshake: () => (
    <>
      <g data-part="hand-left">
        <path d={LEFT_HAND[0]} />
        <path data-piece="fingers" d={LEFT_HAND[1]} />
      </g>
      <g data-part="hand-right">
        <path d={RIGHT_HAND[0]} />
        <path data-piece="fingers" d={RIGHT_HAND[1]} />
      </g>
    </>
  ),
  // The two top flaps of the box, split along the tape: the front one folds open over the
  // front-left edge, the back one over the back-right edge (CSS: mi-flap-front / mi-flap-back)
  Package: () => (
    <>
      <path data-part="flap-front" d="M3.29 7 7.65 4.5l8.7 5L12 12z" />
      <path data-part="flap-back" d="M7.65 4.5 12 2l8.71 5-4.36 2.5z" />
    </>
  ),
}

const cache = new Map<string, LucideIcon>()

export function withMotion(name: string, Icon: LucideIcon): LucideIcon {
  const known = cache.get(name)
  if (known) return known
  const Moving = React.forwardRef<SVGSVGElement, LucideProps>(function Moving(props, ref) {
    const id = `mi${React.useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
    return (
      <Icon ref={ref} {...props} data-motion={name}>
        {EXTRAS[name]?.(id)}
      </Icon>
    )
  }) as unknown as LucideIcon
  ;(Moving as { displayName?: string }).displayName = `Motion${name}`
  cache.set(name, Moving)
  return Moving
}
