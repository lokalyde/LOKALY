import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, FileQuestion, MailWarning } from 'lucide-react'
import { STATUS_LABELS } from '@shared/seller-application/application'
import { ADMIN_PAYOUT_LABELS, payoutStatus } from '@shared/shop-editor/payouts'
import { EmptyState } from '@/components/admin/empty-state'
import { ApplicationDetails } from '@/components/admin/seller-review/application-details'
import { ApplicationFiles } from '@/components/admin/seller-review/application-files'
import { DecisionPanel } from '@/components/admin/seller-review/decision-panel'
import { RegionSelect } from '@/components/admin/seller-review/region-select'
import { EarlierApplications, ReviewHistory } from '@/components/admin/seller-review/review-history'
import { ReviewNotes } from '@/components/admin/seller-review/review-notes'
import { Badge } from '@/components/ui/badge'
import { loadReviewDetail } from '@/lib/seller-review/data'
import { isOverdue, listHref, tabOf } from '@/lib/seller-review/review'

export const metadata: Metadata = { title: 'Antrag prüfen' }
export const dynamic = 'force-dynamic'

const dateFormat = new Intl.DateTimeFormat('de-DE', { dateStyle: 'long', timeZone: 'Europe/Berlin' })

/** PROJ-6: One application – answers and files on the left, decision on the right. */
export default async function SellerReviewDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const detail = await loadReviewDetail(id)

  if (!detail) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Diesen Antrag gibt es nicht mehr"
        action={
          <Link href="/verkaeuferinnen" className="font-semibold text-ink underline underline-offset-4">
            Zur Übersicht
          </Link>
        }
      >
        Vielleicht wurde das Konto gelöscht oder der Entwurf verworfen.
      </EmptyState>
    )
  }

  const a = detail.application
  const statusDate =
    a.status === 'in_pruefung' ? a.submittedAt : a.status === 'entwurf' || a.status === 'rueckfrage' ? a.updatedAt : (detail.decidedAt ?? a.updatedAt)
  const overdue = isOverdue(a.status, a.submittedAt)

  return (
    <div className="mx-auto max-w-[1180px] space-y-8">
      <div className="space-y-4">
        <Link
          href={listHref({ tab: tabOf(a.status) })}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink underline-offset-4 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Alle Verkäufer:innen
        </Link>
        <div className="space-y-2">
          <h1 className="break-words text-[32px] font-medium leading-tight tracking-[-0.03em] text-ink md:text-[40px]">{a.businessName || 'Ohne Namen'}</h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-pebble">
            <Badge variant="secondary" className="rounded-full bg-cloud font-semibold text-ink hover:bg-cloud">
              {detail.shop?.access === 'entzogen' ? 'Freigabe entzogen' : STATUS_LABELS[a.status]}
            </Badge>
            {statusDate && <span>seit {dateFormat.format(new Date(statusDate))}</span>}
            {overdue && <Badge className="rounded-full bg-destructive/10 font-semibold text-destructive hover:bg-destructive/10">Überfällig</Badge>}
            {detail.rejectionReason && <span>· Grund: {detail.rejectionReason}</span>}
          </div>
          {detail.shop && (
            <p className="text-sm text-pebble" data-testid="payout-status">
              Auszahlungen: <span className="font-semibold text-ink">{ADMIN_PAYOUT_LABELS[payoutStatus(detail.shop.payouts)]}</span>
            </p>
          )}
        </div>
        {detail.nameAddressChangedAt && (
          <p className="rounded-xl bg-paper p-3 text-sm text-ink" role="status">
            <span className="font-semibold">Name/Adresse geändert am {dateFormat.format(new Date(detail.nameAddressChangedAt))}.</span> Die
            Änderung steht im Verlauf (alt → neu).
          </p>
        )}
        {detail.mailFailed && (
          <p className="flex gap-2 rounded-xl border border-destructive/30 p-3 text-sm text-ink" role="status">
            <MailWarning className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
            <span>
              <span className="font-semibold">Mail nicht zugestellt.</span> Die letzte Mail an {detail.email} kam nicht an. Die Entscheidung gilt
              trotzdem; nimm am besten telefonisch Kontakt auf{a.phone ? ` (${a.phone})` : ''}.
            </span>
          </p>
        )}
        {a.status === 'rueckfrage' && a.reviewQuestion && (
          <div className="rounded-xl bg-paper p-4 text-[15px] text-ink">
            <p className="mb-1 text-sm font-semibold">Offene Rückfrage</p>
            <p className="whitespace-pre-line">{a.reviewQuestion}</p>
          </div>
        )}
        {a.status === 'abgelehnt' && a.rejectionReason && (
          <div className="rounded-xl bg-paper p-4 text-[15px] text-ink">
            <p className="mb-1 text-sm font-semibold">Text an die Verkäufer:in</p>
            <p className="whitespace-pre-line">{a.rejectionReason}</p>
          </div>
        )}
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14">
        <div className="min-w-0 space-y-8">
          <EarlierApplications items={detail.earlier} />
          <div>
            <ApplicationDetails application={a} email={detail.email} changes={detail.changes} confirmations={detail.confirmations} />
            <ApplicationFiles files={detail.files} changedPhotos={detail.changes.includes('fotos')} changedProofs={detail.changes.includes('nachweise')} />
          </div>
          <ReviewHistory events={detail.history} />
        </div>

        <aside aria-label="Entscheidung" className="lg:sticky lg:top-6 lg:self-start">
          <div className="space-y-7 rounded-2xl border border-linen p-6 shadow-[0_6px_16px_rgba(0,0,0,0.08)]">
            <DecisionPanel
              id={a.id}
              version={detail.version}
              status={a.status}
              businessName={a.businessName || 'Ohne Namen'}
              shopAccess={detail.shop?.access ?? null}
              ownApplication={detail.ownApplication}
              rejectionReasons={detail.rejectionReasons}
            />
            <div className="border-t border-linen pt-6">
              <RegionSelect id={a.id} version={detail.version} region={detail.region} />
            </div>
            <div className="border-t border-linen pt-6">
              <ReviewNotes id={a.id} notes={detail.notes} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
