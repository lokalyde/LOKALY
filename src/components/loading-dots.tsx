import { cn } from '@/lib/utils'

/**
 * Three dots that light up one after another – the loading sign of the
 * Airbnb-inspired design (docs/design-system.md → "Bewegung und Übergänge").
 * Takes the text colour (grey on pages, white inside a Tealy button).
 */
export function LoadingDots({ className, label = 'Wird geladen' }: { className?: string; label?: string }) {
  return (
    <span role="status" aria-label={label} className={cn('inline-flex items-center gap-1.5', className)}>
      {[0, 160, 320].map((delay) => (
        <span
          key={delay}
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-current opacity-25 motion-safe:animate-dot-pulse motion-reduce:opacity-60"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  )
}
