import type { LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

/** Empty state like Airbnb's editor: a sign in a grey circle, one line, one sentence, one grey button. */
export function EmptyState({
  icon: Icon,
  title,
  text,
  action,
  disabled,
  onAction,
}: {
  icon: LucideIcon
  title: string
  text: string
  action: string
  disabled?: boolean
  onAction: () => void
}) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center motion-safe:animate-fade-in">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-paper text-ink">
        <Icon className="h-9 w-9" strokeWidth={1.25} aria-hidden="true" />
      </span>
      <p className="mt-5 text-base font-semibold text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-pebble">{text}</p>
      <Button type="button" variant="secondary" disabled={disabled} onClick={onAction} className="mt-6 h-11 rounded-lg bg-paper px-5 text-base font-semibold text-ink hover:bg-linen">
        {action}
      </Button>
    </div>
  )
}
