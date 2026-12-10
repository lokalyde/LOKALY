'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { StickyNote } from 'lucide-react'
import { LoadingDots } from '@/components/loading-dots'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { addNote } from '@/lib/seller-review/actions'
import { TEXT_MAX, type ReviewNote } from '@/lib/seller-review/review'

const timeFormat = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Berlin' })

/**
 * PROJ-6: Internal notes, only for admins. They belong to the account (still there after
 * the approval and for later applications) and can neither be changed nor deleted.
 */
export function ReviewNotes({ id, notes }: { id: string; notes: ReviewNote[] }) {
  const router = useRouter()
  const [text, setText] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const tooLong = text.length > TEXT_MAX

  async function save(event: React.FormEvent) {
    event.preventDefault()
    const value = text.trim()
    if (!value) return setError('Bitte schreib eine Notiz.')
    if (tooLong) return setError(`Höchstens ${TEXT_MAX} Zeichen.`)
    setBusy(true)
    setError(null)
    try {
      const result = await addNote({ id, text: value })
      if (result.ok) {
        setText('')
        router.refresh()
      } else setError(result.message)
    } catch {
      setError('Keine Verbindung. Bitte versuch es noch einmal.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section aria-label="Interne Notizen" className="space-y-4">
      <div>
        <h2 className="flex items-center gap-1.5 text-base font-semibold text-ink">
          <StickyNote className="h-4 w-4" aria-hidden="true" /> Interne Notizen
        </h2>
        <p className="text-sm text-pebble">Nur für Admins sichtbar. Notizen lassen sich nicht ändern oder löschen.</p>
      </div>

      {notes.length > 0 ? (
        <ol className="space-y-3">
          {notes.map((n) => (
            <li key={n.id} className="rounded-xl bg-paper p-3 motion-safe:animate-fade-in">
              <p className="whitespace-pre-line text-[15px] text-ink">{n.text}</p>
              <p className="mt-1 text-xs text-pebble">
                {n.adminName} · {timeFormat.format(new Date(n.at))}
              </p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-pebble">Noch keine Notizen.</p>
      )}

      <form onSubmit={save} className="space-y-2">
        <Label htmlFor="neue-notiz" className="sr-only">
          Notiz hinzufügen
        </Label>
        <Textarea
          id="neue-notiz"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="z. B. Laden besucht, alles passt"
          rows={3}
          className="rounded-lg text-[15px]"
          aria-invalid={tooLong}
        />
        <div className="flex items-center justify-between gap-3">
          <span className={tooLong ? 'text-xs font-medium text-destructive' : 'text-xs text-pebble'}>
            {text.length} / {TEXT_MAX}
          </span>
          <Button type="submit" disabled={busy} className="h-10 rounded-lg bg-cloud px-4 font-semibold text-ink hover:bg-linen">
            {busy ? <LoadingDots /> : 'Notiz hinzufügen'}
          </Button>
        </div>
        {error && (
          <p className="text-sm font-medium text-destructive" role="alert">
            {error}
          </p>
        )}
      </form>
    </section>
  )
}
