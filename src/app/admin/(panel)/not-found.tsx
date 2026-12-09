import Link from 'next/link'
import { Button } from '@/components/ui/button'

/** PROJ-4: Admin variant of "page not found" – centered, calm, one way back. */
export default function AdminNotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center motion-safe:animate-fade-in md:py-24">
      <p className="text-sm font-semibold text-pebble">Fehler 404</p>
      <h1 className="text-[28px] font-medium leading-tight tracking-[-0.02em] text-ink md:text-[32px]">Seite nicht gefunden</h1>
      <p className="max-w-sm text-base text-pebble">Diese Seite gibt es im Admin-Bereich nicht.</p>
      <Button asChild variant="brand" className="mt-2 h-12 px-6">
        <Link href="/">Zur Startseite</Link>
      </Button>
    </div>
  )
}
