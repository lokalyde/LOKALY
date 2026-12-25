import type { OrderTab } from '@shared/seller/tasks'
import { cn } from '@/lib/utils'

/**
 * PROJ-52: Icons of the four order filters that move inside themselves (founder's request
 * 2026-12-24) – drawn after the Lucide icons Inbox, History, Truck and CircleX. They play when
 * the pointer is over the button and once when the filter is chosen; the button needs the
 * class `group`. Nothing moves with "Bewegung reduzieren".
 */

const base = 'shrink-0 overflow-visible'
const svgProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}
// Each plays on hover and when the filter becomes the chosen one (written out so Tailwind finds them)
const LETTER = 'motion-safe:group-hover:animate-icon-letter motion-safe:group-data-[state=active]:animate-icon-letter'
const REWIND = 'motion-safe:group-hover:animate-icon-rewind motion-safe:group-data-[state=active]:animate-icon-rewind'
const HATCH = 'motion-safe:group-hover:animate-icon-hatch motion-safe:group-data-[state=active]:animate-icon-hatch'
const WHEEL = 'motion-safe:group-hover:animate-icon-wheel motion-safe:group-data-[state=active]:animate-icon-wheel'
const CROSS = 'motion-safe:group-hover:animate-icon-cross motion-safe:group-data-[state=active]:animate-icon-cross'
const SHAKE = 'motion-safe:group-hover:animate-icon-shake motion-safe:group-data-[state=active]:animate-icon-shake'

/** "Neu": a letter drops into the tray */
function InboxIcon({ className }: { className?: string }) {
  return (
    <svg {...svgProps} className={cn(base, className)}>
      <rect x="9" y="5.5" width="6" height="4.5" rx="0.8" strokeWidth={1.5} className={cn('[transform-box:fill-box]', LETTER)} />
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  )
}

/** "Vergangen": the arrow runs once backwards around the clock */
function HistoryIcon({ className }: { className?: string }) {
  return (
    <svg {...svgProps} className={cn(base, className)}>
      <g className={cn('origin-center [transform-box:fill-box]', REWIND)}>
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
        <path d="M3 3v5h5" />
      </g>
      <path d="M12 7v5l4 2" />
    </svg>
  )
}

/** "In Zustellung": the back door of the van folds down and up again, the wheels bump */
function TruckIcon({ className }: { className?: string }) {
  return (
    <svg {...svgProps} className={cn(base, className)}>
      {/* Back door, hinged at the bottom */}
      <path d="M2 6v11" className={cn('origin-bottom [transform-box:fill-box]', HATCH)} />
      <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2" />
      <path d="M2 17a1 1 0 0 0 1 1h2" />
      <path d="M15 18H9" />
      <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
      <g className={WHEEL}>
        <circle cx="17" cy="18" r="2" />
        <circle cx="7" cy="18" r="2" />
      </g>
    </svg>
  )
}

/** "Storniert": the cross turns, the whole sign shakes its head */
function CancelIcon({ className }: { className?: string }) {
  return (
    <svg {...svgProps} className={cn(base, SHAKE, className)}>
      <circle cx="12" cy="12" r="10" />
      <g className={cn('origin-center [transform-box:fill-box]', CROSS)}>
        <path d="m15 9-6 6" />
        <path d="m9 9 6 6" />
      </g>
    </svg>
  )
}

export const ORDER_ICONS: Record<OrderTab, (props: { className?: string }) => React.ReactElement> = {
  neu: InboxIcon,
  vergangen: HistoryIcon,
  zustellung: TruckIcon,
  storniert: CancelIcon,
}
