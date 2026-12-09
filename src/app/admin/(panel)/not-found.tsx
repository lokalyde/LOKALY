import Link from 'next/link'
import { Button } from '@/components/ui/button'

/** PROJ-4: Admin variant of "page not found". */
export default function AdminNotFound() {
  return (
    <div className="flex flex-col items-start gap-4 py-12">
      <p className="text-sm font-medium text-pebble">Fehler 404</p>
      <h1 className="text-[28px] font-bold leading-tight text-ink">Seite nicht gefunden</h1>
      <p className="text-sm text-pebble">Diese Seite gibt es im Admin-Bereich nicht.</p>
      <Button asChild variant="brand">
        <Link href="/">Zur Startseite</Link>
      </Button>
    </div>
  )
}
