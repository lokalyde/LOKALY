import Link from 'next/link'
import { STATUS_LABELS } from '@shared/seller-application/application'
import { CHECKLIST, HISTORY_LABELS, type EarlierApplication, type HistoryEvent } from '@/lib/seller-review/review'

const timeFormat = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Berlin' })
const dateFormat = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeZone: 'Europe/Berlin' })

/** PROJ-6: History of an application (submitted, questions, decisions), newest first. */
export function ReviewHistory({ events }: { events: HistoryEvent[] }) {
  const sorted = [...events].sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
  return (
    <section aria-label="Verlauf" className="space-y-3">
      <h2 className="text-base font-semibold text-ink">Verlauf</h2>
      {sorted.length === 0 ? (
        <p className="text-sm text-pebble">Noch nicht abgesendet.</p>
      ) : (
        <ol className="relative space-y-4 border-l border-linen pl-5">
          {sorted.map((e) => (
            <li key={e.id} className="relative">
              <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-ink ring-4 ring-snow" aria-hidden="true" />
              <p className="text-[15px] font-medium text-ink">
                {HISTORY_LABELS[e.kind]}
                {e.reason && <span className="font-normal"> · {e.reason}</span>}
              </p>
              <p className="text-xs text-pebble">
                {timeFormat.format(new Date(e.at))}
                {e.adminName ? ` · ${e.adminName}` : ' · Verkäufer:in'}
                {e.ownApplication && ' · eigener Antrag'}
              </p>
              {e.text && <p className="mt-1 whitespace-pre-line text-sm text-ink">{e.text}</p>}
              {e.checklist && e.checklist.length > 0 && (
                <p className="mt-1 text-sm text-pebble">Geprüft: {CHECKLIST.filter((c) => e.checklist!.includes(c.key)).map((c) => c.title).join(', ')}</p>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

/** PROJ-6: Earlier applications of the same account and how they ended. */
export function EarlierApplications({ items }: { items: EarlierApplication[] }) {
  if (items.length === 0) return null
  return (
    <section aria-label="Frühere Anträge" className="space-y-2 rounded-xl bg-paper p-4">
      <h2 className="text-base font-semibold text-ink">Frühere Anträge dieses Kontos</h2>
      <ul className="space-y-1 text-sm">
        {items.map((e) => (
          <li key={e.id}>
            <Link href={`/verkaeuferinnen/${e.id}`} className="font-medium underline underline-offset-4">
              {e.businessName || 'Ohne Namen'}
            </Link>{' '}
            <span className="text-pebble">
              · {STATUS_LABELS[e.status]} · {dateFormat.format(new Date(e.date))}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
