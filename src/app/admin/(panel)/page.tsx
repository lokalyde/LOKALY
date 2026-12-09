import type { Metadata } from 'next'
import { Suspense } from 'react'
import { CheckCircle2, Sparkles } from 'lucide-react'
import { TaskTile, TaskTileSkeleton } from '@/components/admin/task-tile'
import { countAllOpenTasks, sectionsWithTasks } from '@/lib/admin/tasks'
import { getOwnFirstName } from '@/lib/auth/profile'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Start' }
export const dynamic = 'force-dynamic'

/** PROJ-4: Start page – what is there to do? One tile per admin area with open tasks. */
export default async function AdminStartPage() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const userId = data?.claims?.sub
  const firstName = userId ? await getOwnFirstName(supabase, userId) : null
  const sections = sectionsWithTasks()
  const counts = sections.length ? await countAllOpenTasks() : {}
  const allLoaded = sections.every((s) => s.id in counts)
  const nothingOpen = sections.length > 0 && allLoaded && Object.values(counts).every((c) => c === 0)

  return (
    <div className="space-y-8">
      <h1 className="text-[28px] font-bold leading-tight text-ink">{firstName ? `Hallo ${firstName}` : 'Hallo'}</h1>

      {sections.length === 0 ? (
        <EmptyNote icon={<Sparkles className="h-6 w-6 shrink-0 text-tealy" aria-hidden="true" />} title="Willkommen im Admin-Bereich">
          Hier erscheinen künftig deine offenen Aufgaben – zum Beispiel neue Händler zum Prüfen oder Kundenanfragen. Die
          Bereiche kommen nach und nach dazu.
        </EmptyNote>
      ) : (
        <>
          {nothingOpen && (
            <EmptyNote icon={<CheckCircle2 className="h-6 w-6 text-tealy" aria-hidden="true" />} title="Alles erledigt">
              Keine offenen Aufgaben.
            </EmptyNote>
          )}
          <section aria-label="Offene Aufgaben" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {sections.map((section) => (
              <Suspense key={section.id} fallback={<TaskTileSkeleton />}>
                <TaskTile section={section} />
              </Suspense>
            ))}
          </section>
        </>
      )}
    </div>
  )
}

function EmptyNote({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="flex max-w-2xl items-start gap-4 rounded-xl bg-snow p-6">
      {icon}
      <div className="space-y-1">
        <p className="text-base font-semibold text-ink">{title}</p>
        <p className="text-sm text-pebble">{children}</p>
      </div>
    </div>
  )
}
