import { LoadingDots } from '@/components/loading-dots'

/**
 * PROJ-4: While the next admin page loads, the old content is gone, the whole
 * page turns pale and three dots pulse in the middle (Airbnb host area). Only
 * shows if loading takes longer than 150 ms.
 */
export default function AdminPanelLoading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-snow/60 motion-safe:animate-veil-in">
      <LoadingDots className="text-pebble [&>span]:h-2 [&>span]:w-2" />
    </div>
  )
}
