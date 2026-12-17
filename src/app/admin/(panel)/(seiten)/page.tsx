import type { Metadata } from 'next'
import { Suspense } from 'react'
import { CheckCircle2, Sparkles } from 'lucide-react'
import { EmptyState } from '@/components/admin/empty-state'
import { ShippingRatesStatus } from '@/components/admin/shipping-rates-status'
import { TaskTile, TaskTileSkeleton } from '@/components/admin/task-tile'
import { countAllOpenTasks, sectionsWithTasks } from '@/lib/admin/tasks'
import { getOwnFirstName } from '@/lib/auth/profile'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Start' }
export const dynamic = 'force-dynamic'

const today = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Berlin' })

/**
 * PROJ-4: Start page after Airbnb's host "Heute": task cards in a soft band on top
 * (once areas exist), below a calm centered greeting.
 */
export default async function AdminStartPage() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const userId = data?.claims?.sub
  const firstName = userId ? await getOwnFirstName(supabase, userId) : null
  const greeting = firstName ? `Hallo ${firstName}` : 'Hallo'
  const sections = sectionsWithTasks()
  const counts = sections.length ? await countAllOpenTasks() : {}
  const allLoaded = sections.every((s) => s.id in counts)
  const nothingOpen = sections.length > 0 && allLoaded && Object.values(counts).every((c) => c === 0)

  if (sections.length === 0) {
    return (
      <div>
        <EmptyState icon={Sparkles} title={greeting} as="h1" size="large">
          Willkommen im Admin-Bereich. Hier erscheinen künftig deine offenen Aufgaben – zum Beispiel neue Händler zum Prüfen
          oder Kundenanfragen.
        </EmptyState>
        <Suspense fallback={null}>
          <ShippingRatesStatus />
        </Suspense>
      </div>
    )
  }

  return (
    <div>
      <section aria-label="Offene Aufgaben" className="-mx-6 -mt-6 bg-paper px-6 py-5 md:-mx-10 md:-mt-10 md:px-10">
        <div className="mx-auto grid max-w-[1120px] gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sections.map((section) => (
            <Suspense key={section.id} fallback={<TaskTileSkeleton />}>
              <TaskTile section={section} />
            </Suspense>
          ))}
        </div>
      </section>
      <EmptyState icon={nothingOpen ? CheckCircle2 : Sparkles} title={greeting} as="h1" size="large">
        {nothingOpen ? 'Alles erledigt – gerade ist nichts offen.' : today.format(new Date())}
      </EmptyState>
      {/* PROJ-8: daily DHL price refresh */}
      <Suspense fallback={null}>
        <ShippingRatesStatus />
      </Suspense>
    </div>
  )
}
