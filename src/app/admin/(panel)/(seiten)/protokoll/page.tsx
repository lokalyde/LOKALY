import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ScrollText } from 'lucide-react'
import { EmptyState } from '@/components/admin/empty-state'
import { PageHeading } from '@/components/admin/page-heading'
import { AuditFiltersForm } from '@/components/admin/audit-filters'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { LOG_PAGE_SIZE, loadAuditLog, parseAuditFilters, type AuditFilters } from '@/lib/admin/audit'
import { LOG_AREAS } from '@/lib/admin/sections'

export const metadata: Metadata = { title: 'Protokoll' }
export const dynamic = 'force-dynamic'

const timeFormat = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Berlin' })

function pageHref(filters: AuditFilters, page: number) {
  const params = new URLSearchParams()
  if (filters.admin) params.set('admin', filters.admin)
  if (filters.area) params.set('bereich', filters.area)
  if (filters.from) params.set('von', filters.from)
  if (filters.to) params.set('bis', filters.to)
  if (page > 1) params.set('seite', String(page))
  return params.size ? `/protokoll?${params}` : '/protokoll'
}

/** PROJ-4: Admin log – who changed what and when. Entries can never be changed or deleted. */
export default async function AuditLogPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const filters = parseAuditFilters(await searchParams)
  const { entries, total, admins } = await loadAuditLog(filters)
  const pages = Math.max(1, Math.ceil(total / LOG_PAGE_SIZE))
  // Page number beyond the end (old link, entries filtered away): go to the last page.
  if (filters.page > pages) redirect(pageHref(filters, pages))
  const filtered = Boolean(filters.admin || filters.area || filters.from || filters.to)
  const areaTitle = (id: string) => LOG_AREAS.find((a) => a.id === id)?.title ?? id

  return (
    <div className="space-y-6">
      <PageHeading title="Protokoll">
        <AuditFiltersForm filters={filters} admins={admins} areas={LOG_AREAS} />
      </PageHeading>

      {entries.length === 0 ? (
        <EmptyState icon={ScrollText} title={filtered ? 'Keine Einträge für diese Filter' : 'Noch keine Einträge'}>
          {filtered ? (
            <Link href="/protokoll" className="font-semibold text-ink underline underline-offset-4">
              Filter zurücksetzen
            </Link>
          ) : (
            'Hier steht jede Änderung im Admin-Bereich – wer, wann, was. Einträge lassen sich nicht ändern oder löschen.'
          )}
        </EmptyState>
      ) : (
        <>
          <div className="overflow-x-auto motion-safe:animate-fade-in">
            <Table>
              <TableHeader>
                <TableRow className="border-linen hover:bg-transparent">
                  <TableHead className="whitespace-nowrap font-medium text-pebble">Zeitpunkt</TableHead>
                  <TableHead className="font-medium text-pebble">Admin</TableHead>
                  <TableHead className="font-medium text-pebble">Bereich</TableHead>
                  <TableHead className="font-medium text-pebble">Aktion</TableHead>
                  <TableHead className="font-medium text-pebble">Betroffen</TableHead>
                  <TableHead className="font-medium text-pebble">Begründung</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((e) => (
                  <TableRow key={e.id} className="border-linen">
                    <TableCell className="whitespace-nowrap text-pebble">{timeFormat.format(new Date(e.at))}</TableCell>
                    <TableCell>{e.adminName}</TableCell>
                    <TableCell>{areaTitle(e.area)}</TableCell>
                    <TableCell className="font-medium">{e.action}</TableCell>
                    <TableCell>
                      {e.objectHref ? (
                        <Link href={e.objectHref} className="underline underline-offset-4">
                          {e.objectLabel ?? 'Ansehen'}
                        </Link>
                      ) : (
                        (e.objectLabel ?? '–')
                      )}
                    </TableCell>
                    <TableCell className="max-w-[320px] text-pebble">{e.reason ?? '–'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-sm text-pebble">
              {total} {total === 1 ? 'Eintrag' : 'Einträge'} · Seite {Math.min(filters.page, pages)} von {pages}
            </p>
            {pages > 1 && (
              <Pagination className="mx-0 w-auto">
                <PaginationContent>
                  {filters.page > 1 && (
                    <PaginationItem>
                      <PaginationPrevious href={pageHref(filters, filters.page - 1)} />
                    </PaginationItem>
                  )}
                  {filters.page < pages && (
                    <PaginationItem>
                      <PaginationNext href={pageHref(filters, filters.page + 1)} />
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
