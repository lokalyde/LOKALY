'use client'

import * as React from 'react'
import { BIO_MAX, bioProblem, cleanBio } from '@shared/shop-editor/bio'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { DoneButton } from './choice-sections'
import { useEditor } from './editor-provider'
import { SidePanel } from './side-panel'
import { useTabStorage } from './use-tab-storage'

/** Shortest time the dots show on "Fertig", so saving feels the same every time. */
const MIN_DOTS_MS = 450

/** "Kurzbiografie" on "Über dich": the text and a button that opens the side panel. */
export function BioBlock() {
  const { shop, locked } = useEditor()
  const [bio, save] = useTabStorage<string>(`lokaly:kurzbio:${shop.id}`, '')
  const [open, setOpen] = React.useState(false)

  return (
    <section aria-labelledby="kurzbio-titel" className="space-y-5">
      <div>
        <h2 id="kurzbio-titel" className="text-xl font-medium tracking-[-0.01em] text-ink">
          Kurzbiografie
        </h2>
        <p className="mt-1 text-[15px] text-pebble">Ein paar Sätze über dich: Wie bist du zu deinem Handwerk gekommen, was treibt dich an?</p>
      </div>
      {bio && <p className="whitespace-pre-line break-words text-[15px] leading-relaxed text-ink motion-safe:animate-fade-in">{bio}</p>}
      <Button type="button" variant="secondary" disabled={locked} onClick={() => setOpen(true)} className="h-11 rounded-lg bg-paper px-5 text-[15px] font-semibold text-ink hover:bg-linen">
        {bio ? 'Kurzbiografie bearbeiten' : 'Kurzbiografie hinzufügen'}
      </Button>
      <BioPanel open={open} onOpenChange={setOpen} bio={bio} onSave={save} />
    </section>
  )
}

function BioPanel({ open, onOpenChange, bio, onSave }: { open: boolean; onOpenChange: (open: boolean) => void; bio: string; onSave: (bio: string) => void }) {
  const [draft, setDraft] = React.useState(bio)
  const [problem, setProblem] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  React.useEffect(() => {
    if (!open) return
    setDraft(bio)
    setProblem(null)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps -- fresh copy only when the panel opens

  async function done() {
    const clean = cleanBio(draft)
    if (clean === bio) return onOpenChange(false)
    const issue = bioProblem(clean)
    if (issue) return setProblem(issue)
    setBusy(true)
    await new Promise((resolve) => setTimeout(resolve, MIN_DOTS_MS))
    onSave(clean)
    setBusy(false)
    onOpenChange(false)
  }

  const length = draft.length
  return (
    <SidePanel
      open={open}
      onClose={() => void done()}
      title="Kurzbiografie"
      description={`Erzähl in deinen eigenen Worten, wer hinter dem Laden steht. Höchstens ${BIO_MAX} Zeichen.`}
      footer={<DoneButton busy={busy} onClick={() => void done()} />}
    >
      <Textarea
        aria-label="Kurzbiografie"
        aria-describedby="kurzbio-zaehler"
        value={draft}
        maxLength={BIO_MAX}
        rows={12}
        placeholder="Zum Beispiel: Ich bin Kim und töpfere seit 15 Jahren. Angefangen hat alles in einem Kurs an der Volkshochschule …"
        onChange={(event) => {
          setProblem(null)
          setDraft(event.target.value)
        }}
        className="min-h-[280px] resize-none text-[15px] leading-relaxed md:text-[15px]"
      />
      <p id="kurzbio-zaehler" className={cn('mt-2 text-right text-sm tabular-nums', length >= BIO_MAX ? 'font-medium text-ink' : 'text-pebble')}>
        {length} / {BIO_MAX}
      </p>
      {problem && (
        <p role="alert" className="mt-4 text-sm font-medium text-destructive motion-safe:animate-fade-in">
          {problem}
        </p>
      )}
    </SidePanel>
  )
}
