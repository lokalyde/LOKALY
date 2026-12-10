'use client'

import { CloudOff } from 'lucide-react'
import { EmptyState } from '@/components/admin/empty-state'
import { Button } from '@/components/ui/button'

/** PROJ-4: An admin page could not load its data (e.g. connection lost) – say so and offer a retry. */
export default function AdminPageError({ reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyState
      icon={CloudOff}
      title="Konnte nicht geladen werden"
      action={
        <Button type="button" variant="ghost" className="h-12 rounded-sm bg-cloud px-6 text-base font-semibold hover:bg-linen" onClick={reset}>
          Erneut versuchen
        </Button>
      }
    >
      Bitte prüfe die Internetverbindung und versuche es noch einmal.
    </EmptyState>
  )
}
