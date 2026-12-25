import { LoadingDots } from '@/components/loading-dots'

/**
 * Shown while a page or section loads (Next.js loading.tsx): the frame stays, only the
 * open part shows the three pulsing dots, after a short delay so fast pages never flicker
 * (like Airbnb's editor and host area).
 */
export function PaneLoading({ immediate = false }: { immediate?: boolean }) {
  return (
    <div className={`flex min-h-[50dvh] w-full flex-1 items-center justify-center ${immediate ? 'motion-safe:animate-fade-in' : 'motion-safe:animate-veil-in'}`}>
      <LoadingDots label="Wird geladen" className="text-pebble" />
    </div>
  )
}
