import type { AppEnv } from '@/lib/env'

/**
 * PROJ-1: Thin strip at the very top of every page while the app is connected
 * to the TEST environment, so nobody mistakes test data for real orders.
 * Renders nothing in the live environment.
 */
interface EnvironmentBannerProps {
  appEnv: AppEnv
}

export function EnvironmentBanner({ appEnv }: EnvironmentBannerProps) {
  if (appEnv !== 'test') return null

  return (
    <div
      role="note"
      aria-label="Hinweis zur Umgebung"
      className="w-full bg-ink px-4 py-1.5 text-center text-xs font-medium text-snow"
    >
      <span className="font-semibold">Testumgebung</span>
      <span aria-hidden="true"> · </span>
      <span>keine echten Bestellungen, Zahlungen oder Kundendaten</span>
    </div>
  )
}
