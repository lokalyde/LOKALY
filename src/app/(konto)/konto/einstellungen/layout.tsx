import { redirect } from 'next/navigation'
import { settingsAreas } from '@shared/account/settings-areas'
import { SettingsShell } from '@/components/account/settings-shell'
import { EnvironmentBanner } from '@/components/environment-banner'
import { getPublicEnv } from '@/lib/env'
import { createClient } from '@/lib/supabase/server'
import { getViewer, hasWithdrawnShop, rememberedMode } from '@/lib/seller/viewer'

/** PROJ-53: Account settings with areas (own quiet bar with "Fertig"). */
export default async function AccountSettingsLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer()
  if (!viewer.signedIn) redirect('/anmelden?weiter=/konto/einstellungen')
  const mode = await rememberedMode()
  // "Zahlungen & Auszahlungen" also for owners of a locked shop without the role (PROJ-9 BUG-1)
  const payments = viewer.seller || (await hasWithdrawnShop(await createClient()))
  const { appEnv } = getPublicEnv()
  return (
    <div className="flex min-h-dvh flex-col bg-snow">
      <EnvironmentBanner appEnv={appEnv} />
      <SettingsShell areas={settingsAreas({ seller: payments })} fallbackHref={viewer.seller && mode === 'laden' ? '/mein-laden' : '/'}>
        {children}
      </SettingsShell>
    </div>
  )
}
