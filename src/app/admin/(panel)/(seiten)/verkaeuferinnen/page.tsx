import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { CheckCircle2, SearchX, Store } from 'lucide-react'
import { craftName, OTHER_CRAFT } from '@shared/seller-application/lists'
import { EmptyState } from '@/components/admin/empty-state'
import { PageHeading } from '@/components/admin/page-heading'
import { ReviewNav } from '@/components/admin/seller-review/review-nav'
import { ReviewSearch } from '@/components/admin/seller-review/review-search'
import { Badge } from '@/components/ui/badge'
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from '@/components/ui/pagination'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { loadReviewList, normalizeQuery } from '@/lib/seller-review/data'
import { LIST_PAGE_SIZE, listHref, parseTab, regionLabel, REVIEW_TABS, type ReviewListItem, type ReviewTab } from '@/lib/seller-review/review'

export const metadata: Metadata = { title: 'Verkäufer:innen' }
export const dynamic = 'force-dynamic'

const dateFormat = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Berlin' })

const DATE_COLUMN: Record<ReviewTab, string> = {
  'zu-pruefen': 'Abgesendet',
  rueckfrage: 'Rückfrage seit',
  entwuerfe: 'Zuletzt geändert',
  freigegeben: 'Freigegeben am',
  abgelehnt: 'Abgelehnt am',
  zurueckgezogen: 'Zurückgezogen am',
}

function craftOf(item: ReviewListItem) {
  if (!item.mainCraft) return '–'
  return item.mainCraft === OTHER_CRAFT && item.otherCraft ? item.otherCraft : craftName(item.mainCraft)
}

/** PROJ-6: Overview of all seller applications, oldest open ones first. */
export default async function SellerReviewListPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams
  const query = normalizeQuery(params.suche)
  const chosenTab = typeof params.reiter === 'string' ? parseTab(params.reiter) : null
  const pageParam = Number(params.seite)
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1

  const list = await loadReviewList({ tab: chosenTab, query, page })
  const pages = Math.max(1, Math.ceil(list.total / LIST_PAGE_SIZE))
  if (page > pages) redirect(listHref({ tab: list.tab, query, page: pages }))

  const tab = REVIEW_TABS.find((t) => t.id === list.tab)!
  const totalHits = Object.values(list.counts).reduce((a, b) => a + b, 0)

  return (
    <div className="space-y-6">
      <PageHeading title="Verkäufer:innen">
        <ReviewSearch query={query} />
      </PageHeading>

      <ReviewNav current={list.tab} counts={list.counts} query={query} />

      {query && (
        <p className="text-sm text-pebble" role="status">
          {totalHits === 0 ? 'Keine Treffer' : `${totalHits} Treffer`} für „{query}“ ·{' '}
          <Link href={listHref({ tab: list.tab })} className="font-semibold text-ink underline underline-offset-4">
            Suche zurücksetzen
          </Link>
        </p>
      )}

      {list.items.length === 0 ? (
        query ? (
          <EmptyState icon={SearchX} title="Nichts gefunden">
            {totalHits === 0
              ? 'Kein Antrag passt zu deiner Suche. Gesucht wird in Ladenname, Ort, Name und E-Mail-Adresse.'
              : `In „${tab.title}“ gibt es keine Treffer. Schau in den anderen Reitern nach.`}
          </EmptyState>
        ) : (
          <EmptyState icon={list.tab === 'zu-pruefen' ? CheckCircle2 : Store} title={tab.empty.title}>
            {tab.empty.text}
          </EmptyState>
        )
      ) : (
        <>
          <div className="overflow-x-auto motion-safe:animate-fade-in">
            <Table>
              <TableHeader>
                <TableRow className="border-linen hover:bg-transparent">
                  <TableHead className="font-medium text-pebble">Laden</TableHead>
                  <TableHead className="font-medium text-pebble">Ort</TableHead>
                  <TableHead className="font-medium text-pebble">Gewerk</TableHead>
                  <TableHead className="font-medium text-pebble">Region</TableHead>
                  <TableHead className="whitespace-nowrap font-medium text-pebble">{DATE_COLUMN[list.tab]}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.items.map((item) => (
                  <TableRow key={item.id} className="group relative border-linen">
                    <TableCell className="min-w-[220px] py-4">
                      <Link
                        href={`/verkaeuferinnen/${item.id}`}
                        className="font-semibold text-ink after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-hover:underline group-hover:underline-offset-4"
                      >
                        {item.businessName}
                      </Link>
                      <p className="text-sm text-pebble">{item.ownerName || item.email}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5 empty:hidden">
                        {item.overdue && <Badge className="rounded-full bg-destructive/10 font-semibold text-destructive hover:bg-destructive/10">Überfällig</Badge>}
                        {item.revoked && <Badge className="rounded-full bg-ink font-semibold text-snow hover:bg-ink">Freigabe entzogen</Badge>}
                        {item.mailFailed && <Badge variant="outline" className="rounded-full border-destructive/40 text-destructive">Mail nicht zugestellt</Badge>}
                        {item.nameAddressChangedAt && (
                          <Badge variant="secondary" className="rounded-full bg-cloud font-medium text-ink hover:bg-cloud">
                            Name/Adresse geändert am {dateFormat.format(new Date(item.nameAddressChangedAt))}
                          </Badge>
                        )}
                        {item.hasEarlier && <Badge variant="secondary" className="rounded-full bg-cloud font-medium text-ink hover:bg-cloud">Früherer Antrag</Badge>}
                      </div>
                    </TableCell>
                    <TableCell>{item.city || '–'}</TableCell>
                    <TableCell>{craftOf(item)}</TableCell>
                    <TableCell className={item.region ? '' : 'text-pebble'}>{regionLabel(item.region)}</TableCell>
                    <TableCell className="whitespace-nowrap text-pebble">{dateFormat.format(new Date(item.date))}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-sm text-pebble">
              {list.total} {list.total === 1 ? 'Antrag' : 'Anträge'}
              {pages > 1 && ` · Seite ${page} von ${pages}`}
            </p>
            {pages > 1 && (
              <Pagination className="mx-0 w-auto">
                <PaginationContent>
                  {page > 1 && (
                    <PaginationItem>
                      <PaginationPrevious href={listHref({ tab: list.tab, query, page: page - 1 })} />
                    </PaginationItem>
                  )}
                  {page < pages && (
                    <PaginationItem>
                      <PaginationNext href={listHref({ tab: list.tab, query, page: page + 1 })} />
                    </PaginationItem>
                  )}
                </PaginationContent>
              </Pagination>
            )}
          </div>
        </>
      )}
    </div>
  )
}
