'use client'

import * as React from 'react'
import Image from 'next/image'
import { Camera, FileText, ImagePlus, RotateCw, ShieldCheck, X } from 'lucide-react'
import { FILES_MAX, FILES_MIN, type FileKind } from '@shared/seller-application/schemas'
import type { ApplicationFile } from '@shared/seller-application/application'
import { LoadingDots } from '@/components/loading-dots'
import { Button } from '@/components/ui/button'
import { FileProblem, prepareFile } from '@/lib/seller-application/image'
import { cn } from '@/lib/utils'
import { useApplication } from '../application-context'
import { StepHeading } from '../fields'
import { FORM_ID, type StepProps } from '../wizard'

interface Pending {
  key: string
  file: File
  name: string
  error: string | null
}

const TEXT: Record<FileKind, { title: string; intro: string; accept: string; pick: string }> = {
  foto: {
    title: 'Zeig uns deine Werkstatt oder deinen Laden',
    intro: `Lade ${FILES_MIN} bis ${FILES_MAX} Fotos hoch, auf denen man sieht, wo deine Produkte entstehen oder verkauft werden.`,
    accept: 'image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif',
    pick: 'Aus Galerie wählen',
  },
  nachweis: {
    title: 'Lade deine Gewerbeanmeldung hoch',
    intro: `Als PDF oder Foto, ${FILES_MIN} bis ${FILES_MAX} Dateien (z. B. Vorder- und Rückseite).`,
    accept: 'application/pdf,image/jpeg,image/png,image/heic,image/heif,.heic,.heif',
    pick: 'Datei wählen',
  },
}

/** Photos of the workshop ("fotos") or the trade registration ("nachweis"): camera or gallery. */
export function FilesStep({ application, complete, kind }: StepProps & { kind: FileKind }) {
  const { run, setApplication } = useApplication()
  const text = TEXT[kind]
  const files = application.files.filter((f) => f.kind === kind)
  const [pending, setPending] = React.useState<Pending[]>([])
  const [problem, setProblem] = React.useState<string | null>(null)
  const [removing, setRemoving] = React.useState<string | null>(null)
  const camera = React.useRef<HTMLInputElement>(null)
  const picker = React.useRef<HTMLInputElement>(null)
  const room = FILES_MAX - files.length - pending.filter((p) => !p.error).length
  const uploading = pending.some((p) => !p.error)

  async function upload(item: Pending) {
    setPending((list) => list.map((p) => (p.key === item.key ? { ...p, error: null } : p)))
    let error: string | null = null
    try {
      const prepared = await prepareFile(kind, item.file)
      // Reload after adding, so uploads finishing one after another all stay in the list.
      const result = await run(async (s) => {
        await s.addFile(kind, prepared)
        return s.load()
      })
      if (result.ok) {
        if (result.value) setApplication(result.value)
        setPending((list) => list.filter((p) => p.key !== item.key))
        return
      }
      error = result.error
    } catch (e) {
      error = e instanceof FileProblem ? e.message : 'Hochladen hat nicht geklappt. Bitte versuche es erneut.'
    }
    setPending((list) => list.map((p) => (p.key === item.key ? { ...p, error } : p)))
  }

  function choose(list: FileList | null) {
    setProblem(null)
    if (!list?.length) return
    const chosen = Array.from(list)
    if (chosen.length > room) setProblem(`Du kannst höchstens ${FILES_MAX} Dateien hochladen.`)
    const items = chosen.slice(0, Math.max(room, 0)).map((file) => ({ key: `${Date.now()}-${Math.random()}`, file, name: file.name, error: null }))
    setPending((p) => [...p, ...items])
    items.forEach((item) => void upload(item))
  }

  async function remove(file: ApplicationFile) {
    setRemoving(file.id)
    const result = await run((s) => s.removeFile(file.id))
    setRemoving(null)
    if (!result.ok) return setProblem(result.error)
    setApplication(result.value)
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (uploading) return setProblem('Bitte warte, bis alle Dateien hochgeladen sind.')
    if (files.length < FILES_MIN) {
      return setProblem(kind === 'foto' ? 'Bitte lade mindestens ein Foto hoch.' : 'Bitte lade deine Gewerbeanmeldung hoch.')
    }
    complete({})
  }

  return (
    <>
      <StepHeading title={text.title}>{text.intro}</StepHeading>
      <form id={FORM_ID} onSubmit={submit} noValidate className="space-y-6">
        {kind === 'nachweis' && (
          <div className="flex gap-3 rounded-xl bg-paper p-4 text-base leading-normal text-ink">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p>
              Sensible Angaben kannst du schwärzen. Den Nachweis sehen nur du und das LOKALY-Team.
              <br />
              <span className="text-pebble">Für den Verkauf auf LOKALY brauchst du derzeit eine Gewerbeanmeldung.</span>
            </p>
          </div>
        )}

        {(files.length > 0 || pending.length > 0) && (
          <ul className={cn('grid gap-3', kind === 'foto' ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1')} aria-label="Hochgeladene Dateien">
            {files.map((file) => (
              <li key={file.id} className="motion-safe:animate-fade-in">
                <FileTile name={file.name} previewUrl={file.previewUrl} wide={kind === 'nachweis'}>
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    disabled={removing === file.id}
                    onClick={() => remove(file)}
                    className="absolute right-2 top-2 h-8 w-8 rounded-full bg-snow/95 shadow-sm hover:bg-snow"
                    aria-label={`${file.name} entfernen`}
                  >
                    {removing === file.id ? <LoadingDots label="Wird entfernt" /> : <X className="h-4 w-4" />}
                  </Button>
                </FileTile>
              </li>
            ))}
            {pending.map((item) => (
              <li key={item.key}>
                <FileTile name={item.name} previewUrl={null} wide={kind === 'nachweis'} muted>
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-snow/80 p-3 text-center">
                    {item.error ? (
                      <>
                        <p className="text-sm font-medium text-destructive" role="alert">{item.error}</p>
                        <div className="flex gap-2">
                          <Button type="button" size="sm" variant="outline" onClick={() => upload(item)}>
                            <RotateCw className="mr-1.5 h-3.5 w-3.5" /> Erneut versuchen
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setPending((list) => list.filter((p) => p.key !== item.key))}
                            aria-label={`${item.name} verwerfen`}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </>
                    ) : (
                      <LoadingDots label="Wird hochgeladen" />
                    )}
                  </div>
                </FileTile>
              </li>
            ))}
          </ul>
        )}

        {room > 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Button type="button" variant="outline" onClick={() => camera.current?.click()} className="h-auto flex-col gap-2 rounded-xl border-dashed border-mist py-6 text-base font-semibold hover:border-ink hover:bg-snow">
              <Camera className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
              Foto aufnehmen
            </Button>
            <Button type="button" variant="outline" onClick={() => picker.current?.click()} className="h-auto flex-col gap-2 rounded-xl border-dashed border-mist py-6 text-base font-semibold hover:border-ink hover:bg-snow">
              <ImagePlus className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
              {text.pick}
            </Button>
          </div>
        )}
        <input
          ref={camera}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => {
            choose(e.target.files)
            e.target.value = ''
          }}
        />
        <input
          ref={picker}
          type="file"
          accept={text.accept}
          multiple
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => {
            choose(e.target.files)
            e.target.value = ''
          }}
        />
        <p className="text-sm text-pebble">
          {files.length} von {FILES_MAX} · {kind === 'foto' ? 'JPG, PNG, WebP oder HEIC' : 'PDF, JPG oder PNG'}, je bis 10 MB
        </p>
        {problem && <p className="text-sm font-medium text-destructive" role="alert">{problem}</p>}
      </form>
    </>
  )
}

function FileTile({
  name,
  previewUrl,
  wide,
  muted,
  children,
}: {
  name: string
  previewUrl: string | null
  wide: boolean
  muted?: boolean
  children?: React.ReactNode
}) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border border-linen bg-paper',
        wide ? 'flex min-h-[88px] items-center gap-4 p-3 pr-14' : 'aspect-square',
        muted && 'border-dashed',
      )}
    >
      {previewUrl ? (
        <Image
          src={previewUrl}
          alt={name}
          width={480}
          height={480}
          unoptimized
          className={wide ? 'h-16 w-16 rounded-lg object-cover' : 'h-full w-full object-cover'}
        />
      ) : (
        <div className={cn('flex items-center justify-center text-pebble', wide ? 'h-16 w-16 rounded-lg bg-snow' : 'h-full w-full')}>
          <FileText className="h-7 w-7" strokeWidth={1.25} aria-hidden="true" />
        </div>
      )}
      {wide && <span className="min-w-0 truncate text-base text-ink">{name}</span>}
      {children}
    </div>
  )
}
