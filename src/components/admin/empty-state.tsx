import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  /** h1 when the empty state is the whole page (start page), otherwise h2. */
  as?: 'h1' | 'h2'
  size?: 'large' | 'medium'
  children?: React.ReactNode
  /** e.g. a grey button or a text link below the explanation. */
  action?: React.ReactNode
}

/**
 * PROJ-4: Empty state as on Airbnb's host pages: on white, centered – large
 * symbol in a soft circle, bold title, a short grey explanation, optional action.
 */
export function EmptyState({ icon: Icon, title, as: Heading = 'h2', size = 'medium', children, action }: EmptyStateProps) {
  const large = size === 'large'
  return (
    <div className={cn('mx-auto flex max-w-md flex-col items-center text-center motion-safe:animate-rise-in', large ? 'py-16 md:py-24' : 'py-14 md:py-20')}>
      <div className={cn('flex items-center justify-center rounded-full bg-paper', large ? 'h-28 w-28' : 'h-20 w-20')}>
        <Icon className={cn('text-ink', large ? 'h-12 w-12' : 'h-9 w-9')} strokeWidth={1.25} aria-hidden="true" />
      </div>
      <Heading
        className={cn(
          'font-medium leading-tight tracking-[-0.02em] text-ink',
          large ? 'mt-9 text-[28px] md:text-[32px]' : 'mt-7 text-[22px] md:text-[26px]'
        )}
      >
        {title}
      </Heading>
      {children && <div className={cn('mt-3 max-w-[23rem] text-pebble', large ? 'text-lg leading-[1.45]' : 'text-base leading-normal')}>{children}</div>}
      {action && <div className="mt-8">{action}</div>}
    </div>
  )
}
