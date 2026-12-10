'use client'

import * as React from 'react'
import Image from 'next/image'
import { parsePhoneNumberWithError } from 'libphonenumber-js'
import { AlertCircle, FileText } from 'lucide-react'
import { missingSteps, type SellerApplication } from '@shared/seller-application/application'
import { craftName, highlightName, OTHER_CRAFT } from '@shared/seller-application/lists'
import { WEEKDAY_NAMES, WEEKDAYS } from '@shared/seller-application/schemas'
import { SpotlightButton } from '@/components/auth/spotlight-button'
import { LoadingDots } from '@/components/loading-dots'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useApplication } from '../application-context'
import { StepHeading } from '../fields'
import type { StepProps } from '../wizard'

interface Row {
  slug: string
  label: string
  value: React.ReactNode
}

function phoneText(phone: string) {
  try {
    return parsePhoneNumberWithError(phone, 'DE').formatNational()
  } catch {
    return phone
  }
}

function hoursText(a: SellerApplication) {
  if (!a.openingHours) return null
  const lines = WEEKDAYS.filter((d) => a.openingHours?.[d].open).map(
    (d) => `${WEEKDAY_NAMES[d]}: ${a.openingHours![d].ranges.map((r) => `${r.from}–${r.to}`).join(', ')}`,
  )
  return lines.length ? lines : null
}

function craftsText(a: SellerApplication) {
  const name = (slug: string) => (slug === OTHER_CRAFT && a.otherCraft ? a.otherCraft : craftName(slug))
  if (!a.mainCraft) return null
  return [name(a.mainCraft), ...a.extraCrafts.map(name)].join(', ')
}

const Empty = ({ children = 'Noch nicht angegeben' }: { children?: React.ReactNode }) => <span className="text-pebble">{children}</span>

/** "Prüfe deinen Antrag": everything at a glance, "Ändern" per part, then send. */
export function OverviewStep({ application: a }: StepProps) {
  const { run, setApplication, go } = useApplication()
  const [sending, setSending] = React.useState(false)
  const [problem, setProblem] = React.useState<string | null>(null)
  const missing = missingSteps(a)
  const missingSlugs = new Set(missing.map((s) => s.slug))
  const photos = a.files.filter((f) => f.kind === 'foto')
  const proofs = a.files.filter((f) => f.kind === 'nachweis')
  const hours = hoursText(a)

  const sections: { title: string; rows: Row[] }[] = [
    {
      title: 'Dein Betrieb',
      rows: [
        { slug: 'name', label: 'Name des Ladens', value: a.businessName || <Empty /> },
        { slug: 'inhaber', label: 'Inhaber:in', value: `${a.ownerFirstName} ${a.ownerLastName}`.trim() || <Empty /> },
        {
          slug: 'adresse',
          label: 'Adresse',
          value: a.street ? (
            <>
              {a.street} {a.houseNumber}
              <br />
              {a.postalCode} {a.city}
            </>
          ) : (
            <Empty />
          ),
        },
        { slug: 'telefon', label: 'Telefon', value: a.phone ? phoneText(a.phone) : <Empty /> },
        {
          slug: 'highlights',
          label: 'Highlights',
          value: a.highlights.length ? a.highlights.map(highlightName).join(', ') : <Empty>Keine (optional)</Empty>,
        },
        {
          slug: 'oeffnungszeiten',
          label: 'Öffnungszeiten',
          value: (
            <>
              {hours ? hours.map((l) => <span key={l} className="block">{l}</span>) : <Empty>Später eintragen (optional)</Empty>}
              {a.openingHoursNote && <span className="mt-1 block text-pebble">{a.openingHoursNote}</span>}
            </>
          ),
        },
      ],
    },
    {
      title: 'Deine Herstellung',
      rows: [
        { slug: 'gewerk', label: 'Gewerk', value: craftsText(a) ?? <Empty /> },
        { slug: 'herstellung', label: 'Herstellung', value: a.story ? <span className="line-clamp-4 whitespace-pre-line">{a.story}</span> : <Empty /> },
        {
          slug: 'fotos',
          label: 'Fotos',
          value: photos.length ? (
            <span className="mt-1 flex flex-wrap gap-2">
              {photos.map((f) =>
                f.previewUrl ? (
                  <Image key={f.id} src={f.previewUrl} alt={f.name} width={72} height={72} unoptimized className="h-[72px] w-[72px] rounded-lg object-cover" />
                ) : (
                  <span key={f.id}>{f.name}</span>
                ),
              )}
            </span>
          ) : (
            <Empty />
          ),
        },
        {
          slug: 'links',
          label: 'Website und Instagram',
          value:
            a.website || a.instagram ? (
              <>
                {a.website && <span className="block break-all">{a.website.replace(/^https?:\/\//, '')}</span>}
                {a.instagram && <span className="block">@{a.instagram}</span>}
              </>
            ) : (
              <Empty>Keine (optional)</Empty>
            ),
        },
      ],
    },
    {
      title: 'Nachweis',
      rows: [
        {
          slug: 'nachweis',
          label: 'Gewerbeanmeldung',
          value: proofs.length ? (
            proofs.map((f) => (
              <span key={f.id} className="flex items-center gap-2">
                <FileText className="h-4 w-4 shrink-0 text-pebble" aria-hidden="true" />
                <span className="truncate">{f.name}</span>
              </span>
            ))
          ) : (
            <Empty />
          ),
        },
        {
          slug: 'bestaetigungen',
          label: 'Bestätigungen',
          value: a.confirmedOwnProduction && a.acceptedTerms ? 'Eigene Herstellung und Bedingungen bestätigt' : <Empty>Noch nicht bestätigt</Empty>,
        },
      ],
    },
  ]

  async function send() {
    setProblem(null)
    if (missing.length) return setProblem(`Es fehlt noch: ${missing.map((s) => s.label).join(', ')}.`)
    setSending(true)
    const result = await run((s) => s.submit())
    if (!result.ok) {
      setSending(false)
      return setProblem(result.error)
    }
    // The wizard sees the sent application and opens the thanks page.
    setApplication(result.value)
  }

  return (
    <>
      <StepHeading title="Prüfe deinen Antrag">
        {a.status === 'rueckfrage' ? 'Passe deine Angaben an und sende den Antrag erneut.' : 'Stimmt alles? Dann sende deinen Antrag ab.'}
      </StepHeading>
      {a.status === 'rueckfrage' && a.reviewQuestion && (
        <div className="mb-8 rounded-xl bg-paper p-5">
          <p className="text-sm font-semibold text-ink">Rückfrage von LOKALY</p>
          <p className="mt-1 whitespace-pre-line text-base leading-normal text-ink">{a.reviewQuestion}</p>
        </div>
      )}
      <div className="space-y-10">
        {sections.map((section) => (
          <section key={section.title} aria-labelledby={`ov-${section.title}`}>
            <h2 id={`ov-${section.title}`} className="mb-2 text-[22px] font-semibold text-ink">
              {section.title}
            </h2>
            <dl className="divide-y divide-linen">
              {section.rows.map((row) => {
                const isMissing = missingSlugs.has(row.slug)
                return (
                  <div key={row.slug} className="flex items-start justify-between gap-4 py-5">
                    <div className="min-w-0 space-y-1">
                      <dt className={cn('flex items-center gap-1.5 text-base font-semibold', isMissing ? 'text-destructive' : 'text-ink')}>
                        {isMissing && <AlertCircle className="h-4 w-4" aria-label="fehlt" />}
                        {row.label}
                      </dt>
                      <dd className="text-base leading-normal text-ink">{row.value}</dd>
                    </div>
                    <Button
                      variant="link"
                      onClick={() => go(row.slug, 'ueberblick', 'ueberblick')}
                      className="h-auto shrink-0 px-0 text-base font-semibold text-ink underline underline-offset-4"
                      aria-label={`${row.label} ${isMissing ? 'ergänzen' : 'ändern'}`}
                    >
                      {isMissing ? 'Ergänzen' : 'Ändern'}
                    </Button>
                  </div>
                )
              })}
            </dl>
          </section>
        ))}
      </div>
      <div className="mt-10 space-y-4 border-t border-linen pt-8">
        {problem && (
          <p className="text-sm font-medium text-destructive" role="alert">
            {problem}
          </p>
        )}
        <SpotlightButton type="button" size="lg" onClick={send} disabled={sending} className="h-14 w-full rounded-lg text-base sm:w-auto sm:px-10">
          {sending ? <LoadingDots label="Wird gesendet" /> : 'Antrag absenden'}
        </SpotlightButton>
        <p className="text-sm text-pebble">Nach dem Absenden kannst du deinen Antrag nicht mehr ändern, aber jederzeit zurückziehen.</p>
      </div>
    </>
  )
}
