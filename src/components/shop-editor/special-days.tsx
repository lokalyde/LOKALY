'use client'

import * as React from 'react'
import { CalendarDays, CalendarOff, Pencil, Plane, Trash2 } from 'lucide-react'
import {
  describeSpecialDay,
  formatRanges,
  SPECIAL_MAX,
  SPECIAL_NOTE_MAX,
  specialDayProblem,
  upcomingSpecialDays,
  type SpecialDay,
  type SpecialDraft,
  type SpecialKind,
} from '@shared/shop-editor/shop'
import { TimeRangesEditor } from '@/components/seller-application/editors'
import { CharCount } from '@/components/seller-application/fields'
import { LoadingDots } from '@/components/loading-dots'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { deleteSpecialDay, saveSpecialDay } from '@/lib/shop-editor/actions'
import { useEditor } from './editor-provider'
import { DoneBar, SectionFrame } from './section-frame'

/** PROJ-7: Different single days and holidays. Each entry is saved on its own. */
export function SpecialDaysSection() {
  const { shop, today, locked, apply } = useEditor()
  const list = upcomingSpecialDays(shop.specialDays, today)
  const [editing, setEditing] = React.useState<SpecialDraft | null>(null)
  const [deleting, setDeleting] = React.useState<SpecialDay | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [problem, setProblem] = React.useState<string | null>(null)

  const fresh = (kind: SpecialKind): SpecialDraft => ({ kind, from: today, to: today, closed: true, ranges: [], note: '' })

  async function remove() {
    if (!deleting) return
    setBusy(true)
    setProblem(null)
    const result = apply(await deleteSpecialDay(deleting.id))
    setBusy(false)
    setDeleting(null)
    if (!result.ok && result.code !== 'gesperrt') setProblem(result.message)
  }

  return (
    <SectionFrame section="sonderzeiten" footer={<DoneBar note={`${list.length} von ${SPECIAL_MAX} kommenden Einträgen`} />}>
      <div className="space-y-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <Button type="button" variant="outline" disabled={locked} onClick={() => setEditing(fresh('tag'))} className="h-auto justify-start gap-3 rounded-xl border-linen px-4 py-4 text-left text-base font-semibold hover:border-ink hover:bg-snow">
            <CalendarDays className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            Einzeltag hinzufügen
          </Button>
          <Button type="button" variant="outline" disabled={locked} onClick={() => setEditing(fresh('urlaub'))} className="h-auto justify-start gap-3 rounded-xl border-linen px-4 py-4 text-left text-base font-semibold hover:border-ink hover:bg-snow">
            <Plane className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            Urlaub hinzufügen
          </Button>
        </div>

        {list.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-paper">
              <CalendarOff className="h-8 w-8 text-ink" strokeWidth={1.25} aria-hidden="true" />
            </span>
            <p className="text-xl font-medium text-ink">Keine Sonderzeiten geplant</p>
            <p className="max-w-[370px] text-base text-pebble">Trag hier Feiertage, verkaufsoffene Sonntage oder deinen Urlaub ein.</p>
          </div>
        ) : (
          <ul className="divide-y divide-linen border-y border-linen" aria-label="Kommende Sonderzeiten">
            {list.map((s) => {
              const running = s.kind === 'urlaub' && s.from < today
              return (
                <li key={s.id} className="flex items-start gap-4 py-4 motion-safe:animate-fade-in">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper">
                    {s.kind === 'urlaub' ? <Plane className="h-4 w-4" aria-hidden="true" /> : <CalendarDays className="h-4 w-4" aria-hidden="true" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-semibold text-ink">
                      {s.kind === 'urlaub' ? 'Urlaub' : 'Einzeltag'}: {describeSpecialDay(s)}
                    </p>
                    <p className="text-sm text-pebble">
                      {running ? 'Läuft gerade · ' : ''}
                      {s.closed ? 'Geschlossen' : formatRanges(s.ranges)}
                      {s.note ? ` · ${s.note}` : ''}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button type="button" variant="ghost" size="icon" disabled={locked} className="rounded-full" aria-label={`${describeSpecialDay(s)} bearbeiten`} onClick={() => setEditing({ ...s })}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" disabled={locked} className="rounded-full" aria-label={`${describeSpecialDay(s)} löschen`} onClick={() => setDeleting(s)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
        {problem && (
          <Alert variant="destructive" role="alert">
            <AlertDescription>{problem}</AlertDescription>
          </Alert>
        )}
      </div>

      {editing && <EntryDialog key={editing.id ?? editing.kind} initial={editing} onClose={() => setEditing(null)} />}

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eintrag löschen?</AlertDialogTitle>
            <AlertDialogDescription>{deleting && `${deleting.kind === 'urlaub' ? 'Urlaub' : 'Einzeltag'}: ${describeSpecialDay(deleting)}`}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction onClick={remove} disabled={busy}>
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SectionFrame>
  )
}

const dateInput = 'h-12 border-mist text-base focus-visible:border-ink focus-visible:ring-1 focus-visible:ring-ink focus-visible:ring-offset-0'

function EntryDialog({ initial, onClose }: { initial: SpecialDraft; onClose: () => void }) {
  const { shop, today, apply } = useEditor()
  const [entry, setEntry] = React.useState<SpecialDraft>(initial)
  const [busy, setBusy] = React.useState(false)
  const [problem, setProblem] = React.useState<string | null>(null)
  const set = (patch: Partial<SpecialDraft>) => {
    setProblem(null)
    setEntry((e) => ({ ...e, ...patch }))
  }
  const isHoliday = entry.kind === 'urlaub'
  const running = Boolean(initial.id && isHoliday && initial.from < today)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const value = { ...entry, to: isHoliday ? entry.to : entry.from, ranges: entry.closed ? [] : entry.ranges, note: entry.note.trim() }
    const local = specialDayProblem(value, shop.specialDays, today)
    if (local) return setProblem(local)
    setBusy(true)
    const result = apply(await saveSpecialDay(value))
    setBusy(false)
    if (result.ok || result.code === 'gesperrt') return onClose()
    setProblem(result.message)
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-medium">
            {initial.id ? 'Eintrag bearbeiten' : isHoliday ? 'Urlaub hinzufügen' : 'Einzeltag hinzufügen'}
          </DialogTitle>
          <DialogDescription>{isHoliday ? 'Dein Laden ist in dieser Zeit geschlossen.' : 'Ein Tag mit anderen Zeiten als sonst, oder geschlossen.'}</DialogDescription>
        </DialogHeader>
        <form id="special-day" onSubmit={submit} noValidate className="space-y-5">
          {isHoliday ? (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="special-from">Von</Label>
                <Input id="special-from" type="date" className={dateInput} min={running ? undefined : today} disabled={running} value={entry.from} onChange={(e) => set({ from: e.target.value, to: entry.to < e.target.value ? e.target.value : entry.to })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="special-to">Bis</Label>
                <Input id="special-to" type="date" className={dateInput} min={entry.from > today ? entry.from : today} value={entry.to} onChange={(e) => set({ to: e.target.value })} />
              </div>
              {running && (
                <Button type="button" variant="link" className="col-span-2 h-auto justify-start px-0 text-base font-semibold text-ink underline underline-offset-4" onClick={() => set({ to: today })}>
                  Urlaub heute beenden
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="special-date">Datum</Label>
                <Input id="special-date" type="date" className={dateInput} min={today} value={entry.from} onChange={(e) => set({ from: e.target.value, to: e.target.value })} />
              </div>
              <RadioGroup
                value={entry.closed ? 'zu' : 'offen'}
                onValueChange={(v) => set({ closed: v === 'zu', ranges: v === 'zu' ? [] : entry.ranges.length ? entry.ranges : [{ from: '10:00', to: '18:00' }] })}
                className="gap-3"
                aria-label="Geöffnet an diesem Tag?"
              >
                <Label htmlFor="special-closed" className="flex cursor-pointer items-center gap-3 rounded-xl border border-linen p-4 text-base font-medium has-[:checked]:border-ink">
                  <RadioGroupItem id="special-closed" value="zu" /> Geschlossen
                </Label>
                <Label htmlFor="special-open" className="flex cursor-pointer items-center gap-3 rounded-xl border border-linen p-4 text-base font-medium has-[:checked]:border-ink">
                  <RadioGroupItem id="special-open" value="offen" /> Andere Öffnungszeiten
                </Label>
              </RadioGroup>
              {!entry.closed && <TimeRangesEditor label="Sonderzeit" ranges={entry.ranges} onChange={(ranges) => set({ ranges })} />}
            </>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="special-note">Hinweis (optional)</Label>
            <Input
              id="special-note"
              className={dateInput}
              maxLength={SPECIAL_NOTE_MAX}
              placeholder={isHoliday ? 'z. B. Betriebsferien' : 'z. B. Feiertag oder Verkaufsoffener Sonntag'}
              value={entry.note}
              onChange={(e) => set({ note: e.target.value })}
            />
            <CharCount value={entry.note} max={SPECIAL_NOTE_MAX} />
          </div>
          {problem && (
            <Alert variant="destructive" role="alert" className="motion-safe:animate-fade-in">
              <AlertDescription>{problem}</AlertDescription>
            </Alert>
          )}
        </form>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="ghost" onClick={onClose} className="rounded-lg">
            Abbrechen
          </Button>
          <Button type="submit" form="special-day" disabled={busy} className="h-11 min-w-[120px] rounded-lg">
            {busy ? <LoadingDots label="Wird gespeichert" /> : 'Speichern'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
