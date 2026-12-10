import { craftName, highlightName, OTHER_CRAFT } from '@shared/seller-application/lists'
import { WEEKDAY_NAMES, WEEKDAYS } from '@shared/seller-application/schemas'
import type { SellerApplication } from '@shared/seller-application/application'
import { Badge } from '@/components/ui/badge'
import { CHANGE_LABELS, type ChangeKey, type Confirmations } from '@/lib/seller-review/review'
import { cn } from '@/lib/utils'

/**
 * PROJ-6: All answers of an application, read only (admins cannot change them, only
 * the region). After a re-submission, changed areas carry the badge "Geändert".
 */

function Section({ title, changed, children }: { title: string; changed?: boolean; children: React.ReactNode }) {
  return (
    <section
      aria-label={title}
      className={cn('border-b border-linen py-6 last:border-b-0', changed && '-mx-4 rounded-xl border-b-0 bg-tealy/5 px-4 ring-1 ring-tealy/25')}
    >
      <div className="mb-2 flex items-center gap-2">
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        {changed && <Badge className="rounded-full bg-tealy font-semibold text-snow hover:bg-tealy">Geändert</Badge>}
      </div>
      <div className="text-[15px] leading-relaxed text-ink">{children}</div>
    </section>
  )
}

const timeFormat = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Berlin' })

function When({ at, version }: { at: string | null; version?: string | null }) {
  if (!at) return null
  return (
    <span className="block pl-5 text-sm text-pebble">
      am <time dateTime={at}>{timeFormat.format(new Date(at))} Uhr</time>
      {version && <> · Fassung {version}</>}
    </span>
  )
}

function Missing() {
  return <span className="text-pebble">Keine Angabe</span>
}

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  // Only web addresses become links (never javascript: or similar), even if the database already checks this.
  if (!/^https?:\/\//i.test(href)) return <span className="break-all">{children}</span>
  return (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="break-all font-medium underline underline-offset-4">
      {children}
    </a>
  )
}

export function ApplicationDetails({
  application: a,
  email,
  changes,
  confirmations,
}: {
  application: SellerApplication
  email: string
  changes: ChangeKey[]
  confirmations: Confirmations
}) {
  const changed = (key: ChangeKey) => changes.includes(key)
  const craft = (slug: string) => (slug === OTHER_CRAFT && a.otherCraft ? `Sonstiges: ${a.otherCraft}` : craftName(slug))
  const instagram = a.instagram.replace(/^@/, '')

  return (
    <div>
      {changes.length > 0 && (
        <p className="mb-2 rounded-xl bg-paper px-4 py-3 text-sm text-ink" role="note">
          <span className="font-semibold">Geändert seit der Rückfrage:</span> {changes.map((c) => CHANGE_LABELS[c]).join(', ')}
        </p>
      )}

      <Section title="Laden und Inhaber:in" changed={changed('businessName') || changed('owner')}>
        <p className="font-medium">{a.businessName || <Missing />}</p>
        <p>{`${a.ownerFirstName} ${a.ownerLastName}`.trim() || <Missing />}</p>
      </Section>

      <Section title="Kontakt und Adresse" changed={changed('address') || changed('phone')}>
        <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-[120px_1fr]">
          <dt className="text-pebble">Adresse</dt>
          <dd>
            {a.street ? (
              <>
                {a.street} {a.houseNumber}, {a.postalCode} {a.city}
              </>
            ) : (
              <Missing />
            )}
          </dd>
          <dt className="text-pebble">Telefon</dt>
          <dd>{a.phone ? <a href={`tel:${a.phone}`} className="underline underline-offset-4">{a.phone}</a> : <Missing />}</dd>
          <dt className="text-pebble">E-Mail</dt>
          <dd className="break-all">
            <a href={`mailto:${email}`} className="underline underline-offset-4">
              {email}
            </a>
          </dd>
        </dl>
      </Section>

      <Section title="Gewerk" changed={changed('crafts')}>
        {a.mainCraft ? (
          <p>
            <span className="font-medium">{craft(a.mainCraft)}</span>
            {a.extraCrafts.length > 0 && <span className="text-pebble"> · außerdem {a.extraCrafts.map(craft).join(', ')}</span>}
          </p>
        ) : (
          <Missing />
        )}
      </Section>

      <Section title="Herstellung" changed={changed('story')}>
        {a.story ? <p className="whitespace-pre-line">{a.story}</p> : <Missing />}
      </Section>

      <Section title="Highlights" changed={changed('highlights')}>
        {a.highlights.length ? (
          <ul className="flex flex-wrap gap-2">
            {a.highlights.map((h) => (
              <li key={h}>
                <Badge variant="secondary" className="rounded-full bg-cloud px-3 py-1 text-sm font-medium text-ink hover:bg-cloud">
                  {highlightName(h)}
                </Badge>
              </li>
            ))}
          </ul>
        ) : (
          <Missing />
        )}
      </Section>

      <Section title="Öffnungszeiten" changed={changed('openingHours')}>
        {a.openingHours ? (
          <>
            <dl className="grid max-w-sm grid-cols-[110px_1fr] gap-y-1">
              {WEEKDAYS.map((d) => {
                const day = a.openingHours![d]
                return (
                  <div key={d} className="contents">
                    <dt className="text-pebble">{WEEKDAY_NAMES[d]}</dt>
                    <dd>{day.open && day.ranges.length ? day.ranges.map((r) => `${r.from}–${r.to}`).join(', ') : 'Geschlossen'}</dd>
                  </div>
                )
              })}
            </dl>
            {a.openingHoursNote && <p className="mt-2 text-pebble">Hinweis: {a.openingHoursNote}</p>}
          </>
        ) : (
          <Missing />
        )}
      </Section>

      <Section title="Website und Instagram" changed={changed('links')}>
        {a.website || instagram ? (
          <ul className="space-y-1">
            {a.website && (
              <li>
                <ExternalLink href={a.website}>{a.website}</ExternalLink>
              </li>
            )}
            {instagram && (
              <li>
                <ExternalLink href={`https://www.instagram.com/${encodeURIComponent(instagram)}`}>@{instagram}</ExternalLink>
              </li>
            )}
          </ul>
        ) : (
          <Missing />
        )}
      </Section>

      <Section title="Bestätigungen">
        <ul className="space-y-1">
          <li>
            {a.confirmedOwnProduction ? '✓' : '✗'} Eigene Herstellung bestätigt
            {a.confirmedOwnProduction && <When at={confirmations.ownProductionAt} />}
          </li>
          <li>
            {a.acceptedTerms ? '✓' : '✗'} Bedingungen für Verkäufer:innen akzeptiert
            {a.acceptedTerms && <When at={confirmations.termsAcceptedAt} version={confirmations.termsVersion} />}
          </li>
        </ul>
      </Section>
    </div>
  )
}
