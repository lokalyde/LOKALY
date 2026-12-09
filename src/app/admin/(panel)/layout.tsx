import { AdminSidebar } from '@/components/admin/admin-sidebar'
import { SignOutLink } from '@/components/admin/sign-out-link'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { countAllOpenTasks } from '@/lib/admin/tasks'
import { getOwnFirstName } from '@/lib/auth/profile'
import { getPublicEnv } from '@/lib/env'
import { createClient } from '@/lib/supabase/server'

/**
 * PROJ-4: Frame of every admin page after sign-in: menu on the left, name and
 * "Abmelden" on top. Access is checked before (proxy) and on every data access (database).
 */
export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const { appEnv } = getPublicEnv()
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const userId = data?.claims?.sub
  const [firstName, counts] = await Promise.all([userId ? getOwnFirstName(supabase, userId) : null, countAllOpenTasks()])

  return (
    <SidebarProvider>
      <AdminSidebar counts={counts} appEnv={appEnv} />
      <SidebarInset className="bg-paper">
        <header className="flex h-14 items-center justify-between gap-3 border-b border-linen bg-snow px-4 md:px-6">
          <SidebarTrigger aria-label="Menü ein- oder ausklappen" />
          <div className="flex items-center gap-4">
            {firstName && <span className="text-sm font-medium text-ink">{firstName}</span>}
            <SignOutLink />
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 md:px-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}
