'use client'

import * as React from 'react'
import { Download, ExternalLink, FileText, ImageOff } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { ReviewFile } from '@/lib/seller-review/review'
import { cn } from '@/lib/utils'

/**
 * PROJ-6: Photos (grid, click for full size) and trade licences (preview in the browser,
 * no download needed). Links are short-lived and personal; if a file cannot be shown,
 * the admin can still download it or ask the applicant for a new one.
 */

const sizeFormat = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 })
const size = (bytes: number) => (bytes >= 1024 * 1024 ? `${sizeFormat.format(bytes / 1024 / 1024)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`)
const isPdf = (f: ReviewFile) => f.type === 'application/pdf'

function Unavailable() {
  return (
    <div className="flex h-full min-h-48 flex-col items-center justify-center gap-2 rounded-xl bg-paper p-6 text-center text-sm text-pebble" role="status">
      <ImageOff className="h-6 w-6" aria-hidden="true" />
      Datei kann nicht angezeigt werden. Lade sie herunter oder stell eine Rückfrage.
    </div>
  )
}

function Picture({ file, className }: { file: ReviewFile; className?: string }) {
  const [broken, setBroken] = React.useState(!file.url)
  if (broken) return <Unavailable />
  // eslint-disable-next-line @next/next/no-img-element -- short-lived private links, not optimisable
  return <img src={file.url!} alt={file.name} onError={() => setBroken(true)} className={className} />
}

function FileActions({ file }: { file: ReviewFile }) {
  if (!file.url) return null
  return (
    <div className="flex flex-wrap gap-2">
      <Button asChild variant="ghost" className="h-10 rounded-sm bg-cloud px-4 font-semibold hover:bg-linen">
        <a href={file.url} target="_blank" rel="noopener noreferrer">
          <ExternalLink className="h-4 w-4" aria-hidden="true" /> In neuem Tab öffnen
        </a>
      </Button>
      <Button asChild variant="ghost" className="h-10 rounded-sm bg-cloud px-4 font-semibold hover:bg-linen">
        <a href={file.url} download={file.name}>
          <Download className="h-4 w-4" aria-hidden="true" /> Herunterladen
        </a>
      </Button>
    </div>
  )
}

function Changed() {
  return <Badge className="rounded-full bg-tealy font-semibold text-snow hover:bg-tealy">Geändert</Badge>
}

export function ApplicationFiles({ files, changedPhotos = false, changedProofs = false }: { files: ReviewFile[]; changedPhotos?: boolean; changedProofs?: boolean }) {
  const [open, setOpen] = React.useState<ReviewFile | null>(null)
  const photos = files.filter((f) => f.kind === 'foto')
  const proofs = files.filter((f) => f.kind === 'nachweis')

  return (
    <>
      <section aria-label="Fotos" className="border-b border-linen py-6">
        <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-ink">
          Fotos ({photos.length}) {changedPhotos && <Changed />}
        </h2>
        {photos.length ? (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photos.map((f) => (
              <li key={f.id}>
                <button
                  type="button"
                  onClick={() => setOpen(f)}
                  aria-label={`Foto ${f.name} groß ansehen`}
                  className="block aspect-[4/3] w-full overflow-hidden rounded-xl bg-paper transition-transform duration-150 hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
                >
                  <Picture file={f} className="h-full w-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-pebble">Keine Fotos</p>
        )}
      </section>

      <section aria-label="Gewerbenachweis" className="border-b border-linen py-6">
        <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-ink">
          Gewerbenachweis ({proofs.length}) {changedProofs && <Changed />}
        </h2>
        {proofs.length ? (
          <ul className="space-y-2">
            {proofs.map((f) => (
              <li key={f.id}>
                <button
                  type="button"
                  onClick={() => setOpen(f)}
                  className="flex w-full items-center gap-3 rounded-xl border border-linen p-3 text-left transition-colors duration-150 hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-paper">
                    <FileText className="h-5 w-5 text-ink" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-ink">{f.name}</span>
                    <span className="text-sm text-pebble">
                      {isPdf(f) ? 'PDF' : 'Bild'} · {size(f.size)} · ansehen
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-pebble">Kein Nachweis</p>
        )}
        <p className="mt-3 text-xs text-pebble">Vertraulich. Links gelten nur wenige Minuten; lade die Seite neu, falls eine Datei nicht mehr öffnet.</p>
      </section>

      <Dialog open={open !== null} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent className={cn('max-h-[92vh] max-w-[min(1000px,94vw)] gap-4 overflow-y-auto rounded-2xl')}>
          {open && (
            <>
              <DialogHeader>
                <DialogTitle className="truncate pr-6 font-medium">{open.name}</DialogTitle>
                <DialogDescription>{open.kind === 'foto' ? 'Foto aus dem Antrag' : 'Gewerbenachweis'} · {size(open.size)}</DialogDescription>
              </DialogHeader>
              {isPdf(open) && open.url ? (
                <iframe src={open.url} title={`Vorschau ${open.name}`} className="h-[70vh] w-full rounded-xl border border-linen bg-paper" />
              ) : (
                <Picture key={open.id} file={open} className="max-h-[70vh] w-full rounded-xl object-contain" />
              )}
              <FileActions file={open} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
