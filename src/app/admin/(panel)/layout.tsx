import { AdminHeader } from '@/components/admin/admin-header'
import { currentShopUrl } from '@/lib/admin/server'
import { countAllOpenTasks } from '@/lib/admin/tasks'
import { getOwnFirstName } from '@/lib/auth/profile'
import { getPublicEnv } from '@/lib/env'
import { createClient } from '@/lib/supabase/server'

/**
 * PROJ-4: Frame of every admin page after sign-in, styled after Airbnb's host area:
 * white page, top bar with tabs and a round menu button (name, further areas, Abmelden).
 * Access is checked before (proxy) and on every data access (database).
 */
export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const { appEnv } = getPublicEnv()
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const userId = data?.claims?.sub
  const [firstName, counts, shopUrl] = await Promise.all([
    userId ? getOwnFirstName(supabase, userId) : null,
    countAllOpenTasks(),
    currentShopUrl(),
  ])

  return (
    <div className="flex flex-1 flex-col bg-snow">
      <AdminHeader firstName={firstName} counts={counts} appEnv={appEnv} shopUrl={shopUrl} />
      <main className="w-full flex-1 px-6 pb-20 pt-6 md:px-10 md:pt-10">{children}</main>
    </div>
  )
}
