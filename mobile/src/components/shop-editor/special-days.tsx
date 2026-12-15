import { CalendarDays, CalendarOff, ChevronLeft, ChevronRight, Pencil, Plane, Trash2, type LucideIcon } from 'lucide-react-native'
import * as React from 'react'
import { ActivityIndicator, Pressable, View } from 'react-native'
import {
  describeSpecialDay,
  formatDate,
  formatRanges,
  SPECIAL_MAX,
  SPECIAL_NOTE_MAX,
  specialDayProblem,
  upcomingSpecialDays,
  type SpecialDay,
  type SpecialDraft,
  type SpecialKind,
} from '@shared/shop-editor/shop'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Label } from '@/components/ui/label'
import { Text } from '@/components/ui/text'
import { editor, useEditor } from '@/lib/shop-editor'
import { cn } from '@/lib/utils'
import { CharCount, DoneBar, Field, Problem, SectionFrame } from './frame'
import { TimeRangesEditor } from './pickers'

/** PROJ-7 (App): Different single days and holidays. Each entry is saved on its own. */
export function SpecialDaysSection() {
  const { shop, today, run } = useEditor()
  const list = upcomingSpecialDays(shop.specialDays, today)
  const [editing, setEditing] = React.useState<SpecialDraft | null>(null)
  const [deleting, setDeleting] = React.useState<SpecialDay | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [problem, setProblem] = React.useState<string | null>(null)

  const fresh = (kind: SpecialKind): SpecialDraft => ({ kind, from: today, to: today, closed: true, ranges: [], note: '' })

  async function remove() {
    if (!deleting) return
    const entry = deleting
    setBusy(true)
    setProblem(null)
    const result = await run(() => editor.deleteSpecialDay(entry.id))
    setBusy(false)
    setDeleting(null)
    if (!result.ok && result.code !== 'gesperrt') setProblem(result.message)
  }

  if (editing) return <EntryForm key={editing.id ?? editing.kind} initial={editing} onClose={() => setEditing(null)} />

  return (
    <SectionFrame section="sonderzeiten" footer={<DoneBar note={`${list.length} von ${SPECIAL_MAX} kommenden Einträgen`} />}>
      <View className="gap-6">
        <View className="gap-3">
          <AddButton icon={CalendarDays} label="Einzeltag hinzufügen" onPress={() => setEditing(fresh('tag'))} />
          <AddButton icon={Plane} label="Urlaub hinzufügen" onPress={() => setEditing(fresh('urlaub'))} />
        </View>

        {list.length === 0 ? (
          <View className="items-center gap-3 py-10">
            <View className="h-20 w-20 items-center justify-center rounded-full bg-paper">
              <Icon as={CalendarOff} size={32} strokeWidth={1.25} className="text-ink" />
            </View>
            <Text className="text-xl font-medium text-ink">Keine Sonderzeiten geplant</Text>
            <Text className="max-w-[320px] text-center text-base text-pebble">Trag hier Feiertage, verkaufsoffene Sonntage oder deinen Urlaub ein.</Text>
          </View>
        ) : (
          <View accessibilityLabel="Kommende Sonderzeiten" className="border-y border-linen">
            {list.map((s, index) => {
              const running = s.kind === 'urlaub' && s.from < today
              return (
                <View key={s.id} className={cn('flex-row items-start gap-3 py-4', index > 0 && 'border-t border-linen')}>
                  <View className="mt-0.5 h-10 w-10 items-center justify-center rounded-full bg-paper">
                    <Icon as={s.kind === 'urlaub' ? Plane : CalendarDays} size={16} className="text-ink" />
                  </View>
                  <View className="min-w-0 flex-1">
                    <Text className="text-base font-semibold text-ink">
                      {s.kind === 'urlaub' ? 'Urlaub' : 'Einzeltag'}: {describeSpecialDay(s)}
                    </Text>
                    <Text className="text-sm text-pebble">
                      {running ? 'Läuft gerade · ' : ''}
                      {s.closed ? 'Geschlossen' : formatRanges(s.ranges)}
                      {s.note ? ` · ${s.note}` : ''}
                    </Text>
                  </View>
                  <IconButton icon={Pencil} label={`${describeSpecialDay(s)} bearbeiten`} onPress={() => setEditing({ ...s })} />
                  <IconButton icon={Trash2} label={`${describeSpecialDay(s)} löschen`} onPress={() => setDeleting(s)} />
                </View>
              )
            })}
          </View>
        )}
        {problem && <Problem>{problem}</Problem>}
      </View>

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && !busy && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eintrag löschen?</AlertDialogTitle>
            <AlertDialogDescription>{deleting ? `${deleting.kind === 'urlaub' ? 'Urlaub' : 'Einzeltag'}: ${describeSpecialDay(deleting)}` : ''}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>
              <Text>Abbrechen</Text>
            </AlertDialogCancel>
            <Button variant="destructive" disabled={busy} onPress={() => void remove()}>
              <Text>{busy ? 'Wird gelöscht …' : 'Löschen'}</Text>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SectionFrame>
  )
}

function AddButton({ icon, label, onPress }: { icon: LucideIcon; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" className="flex-row items-center gap-3 rounded-xl border border-linen px-4 py-4 active:border-ink">
      <Icon as={icon} size={20} strokeWidth={1.5} className="text-ink" />
      <Text className="text-base font-semibold text-ink">{label}</Text>
    </Pressable>
  )
}

function IconButton({ icon, label, onPress }: { icon: LucideIcon; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={4} className="h-10 w-10 items-center justify-center rounded-full active:bg-paper">
      <Icon as={icon} size={18} className="text-ink" />
    </Pressable>
  )
}

// --- New or changed entry ----------------------------------------------------------------------

function EntryForm({ initial, onClose }: { initial: SpecialDraft; onClose: () => void }) {
  const { shop, today, run } = useEditor()
  const [entry, setEntry] = React.useState<SpecialDraft>(initial)
  const [busy, setBusy] = React.useState(false)
  const [problem, setProblem] = React.useState<string | null>(null)
  const set = (patch: Partial<SpecialDraft>) => {
    setProblem(null)
    setEntry((e) => ({ ...e, ...patch }))
  }
  const isHoliday = entry.kind === 'urlaub'
  const running = Boolean(initial.id && isHoliday && initial.from < today)
  const dirty = JSON.stringify(entry) !== JSON.stringify(initial)

  async function submit() {
    const value = { ...entry, to: isHoliday ? entry.to : entry.from, ranges: entry.closed ? [] : entry.ranges, note: entry.note.trim() }
    const local = specialDayProblem(value, shop.specialDays, today)
    if (local) return setProblem(local)
    setBusy(true)
    const result = await run(() => editor.saveSpecialDay(value))
    setBusy(false)
    if (result.ok || result.code === 'gesperrt') return onClose()
    setProblem(result.message)
  }

  const title = initial.id ? 'Eintrag bearbeiten' : isHoliday ? 'Urlaub hinzufügen' : 'Einzeltag hinzufügen'

  return (
    <SectionFrame
      section="sonderzeiten"
      dirty={dirty}
      footer={
        <>
          <Pressable onPress={onClose} accessibilityRole="button" className="rounded-md px-1 py-2 active:bg-paper">
            <Text className="text-base font-semibold text-ink underline">Abbrechen</Text>
          </Pressable>
          <Button variant="brand" disabled={busy} onPress={() => void submit()} className="h-12 min-w-[132px] rounded-lg px-6">
            {busy ? <ActivityIndicator color="#ffffff" accessibilityLabel="Wird gespeichert" /> : <Text className="text-base font-semibold">Speichern</Text>}
          </Button>
        </>
      }
    >
      <View className="gap-5">
        <View className="gap-1">
          <Text role="heading" className="text-xl font-medium text-ink">
            {title}
          </Text>
          <Text className="text-base text-pebble">
            {isHoliday ? 'Dein Laden ist in dieser Zeit geschlossen.' : 'Ein Tag mit anderen Zeiten als sonst, oder geschlossen.'}
          </Text>
        </View>

        {isHoliday ? (
          <>
            <DateField
              label="Von"
              value={entry.from}
              min={today}
              disabled={running}
              onChange={(from) => set({ from, to: entry.to < from ? from : entry.to })}
            />
            <DateField label="Bis" value={entry.to} min={entry.from > today ? entry.from : today} onChange={(to) => set({ to })} />
            {running && (
              <Pressable onPress={() => set({ to: today })} accessibilityRole="button" className="self-start py-1">
                <Text className="text-base font-semibold text-ink underline">Urlaub heute beenden</Text>
              </Pressable>
            )}
          </>
        ) : (
          <>
            <DateField label="Datum" value={entry.from} min={today} onChange={(from) => set({ from, to: from })} />
            <View className="gap-3" accessibilityRole="radiogroup" accessibilityLabel="Geöffnet an diesem Tag?">
              <Choice label="Geschlossen" on={entry.closed} onPress={() => set({ closed: true, ranges: [] })} />
              <Choice
                label="Andere Öffnungszeiten"
                on={!entry.closed}
                onPress={() => set({ closed: false, ranges: entry.ranges.length ? entry.ranges : [{ from: '10:00', to: '18:00' }] })}
              />
            </View>
            {!entry.closed && <TimeRangesEditor label="Sonderzeit" ranges={entry.ranges} onChange={(ranges) => set({ ranges })} />}
          </>
        )}

        <View className="gap-2">
          <Field
            label="Hinweis (optional)"
            maxLength={SPECIAL_NOTE_MAX}
            placeholder={isHoliday ? 'z. B. Betriebsferien' : 'z. B. Feiertag oder Verkaufsoffener Sonntag'}
            value={entry.note}
            onChange={(note) => set({ note })}
          />
          <CharCount value={entry.note} max={SPECIAL_NOTE_MAX} />
        </View>
        {problem && <Problem>{problem}</Problem>}
      </View>
    </SectionFrame>
  )
}

function Choice({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      className={cn('flex-row items-center gap-3 rounded-xl border p-4', on ? 'border-2 border-ink' : 'border-linen')}
    >
      <View className={cn('h-5 w-5 items-center justify-center rounded-full border-2', on ? 'border-ink' : 'border-mist')}>
        {on && <View className="h-2.5 w-2.5 rounded-full bg-ink" />}
      </View>
      <Text className="text-base font-medium text-ink">{label}</Text>
    </Pressable>
  )
}

// --- Date field with a small calendar -------------------------------------------------------------

const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
const DAY_HEADS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']

const pad = (n: number) => String(n).padStart(2, '0')
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`

/** Days of a month as YYYY-MM-DD, with empty places before the 1st (weeks start on Monday). */
function monthGrid(year: number, month: number): (string | null)[] {
  const first = new Date(Date.UTC(year, month, 1)).getUTCDay() // 0 = Sunday
  const lead = (first + 6) % 7
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  return [...Array<null>(lead).fill(null), ...Array.from({ length: days }, (_, i) => iso(year, month, i + 1))]
}

function DateField({
  label,
  value,
  min,
  onChange,
  disabled,
}: {
  label: string
  value: string
  min: string
  onChange: (value: string) => void
  disabled?: boolean
}) {
  const [open, setOpen] = React.useState(false)
  const [y, m] = (value || min).split('-').map(Number)
  const [view, setView] = React.useState({ year: y, month: m - 1 })
  const minMonth = Number(min.slice(0, 4)) * 12 + Number(min.slice(5, 7)) - 1
  const canGoBack = view.year * 12 + view.month > minMonth

  const shift = (by: number) =>
    setView((v) => {
      const total = v.year * 12 + v.month + by
      return { year: Math.floor(total / 12), month: total % 12 }
    })

  return (
    <View className="gap-1.5">
      <Label>{label}</Label>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? formatDate(value) : 'kein Datum'}. Kalender ${open ? 'schließen' : 'öffnen'}`}
        accessibilityState={{ expanded: open, disabled }}
        className={cn('h-14 flex-row items-center justify-between rounded-md border border-mist bg-snow px-4', open && 'border-ink', disabled && 'opacity-50')}
      >
        <Text className="text-base text-ink">{value ? formatDate(value) : 'Datum wählen'}</Text>
        <Icon as={CalendarDays} size={18} className="text-pebble" />
      </Pressable>
      {open && (
        <View className="mt-2 rounded-xl border border-linen p-3">
          <View className="mb-2 flex-row items-center justify-between">
            <MonthButton icon={ChevronLeft} label="Vorheriger Monat" disabled={!canGoBack} onPress={() => shift(-1)} />
            <Text className="text-base font-semibold text-ink">
              {MONTHS[view.month]} {view.year}
            </Text>
            <MonthButton icon={ChevronRight} label="Nächster Monat" onPress={() => shift(1)} />
          </View>
          <View className="flex-row">
            {DAY_HEADS.map((d) => (
              <Text key={d} className="w-[14.28%] text-center text-xs font-semibold text-pebble">
                {d}
              </Text>
            ))}
          </View>
          <View className="mt-1 flex-row flex-wrap">
            {monthGrid(view.year, view.month).map((day, i) => {
              if (!day) return <View key={`e${i}`} className="h-11 w-[14.28%]" />
              const off = day < min
              const chosen = day === value
              return (
                <Pressable
                  key={day}
                  disabled={off}
                  onPress={() => {
                    onChange(day)
                    setOpen(false)
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={formatDate(day)}
                  accessibilityState={{ selected: chosen, disabled: off }}
                  className="h-11 w-[14.28%] items-center justify-center"
                >
                  <View className={cn('h-10 w-10 items-center justify-center rounded-full', chosen && 'bg-ink')}>
                    <Text className={cn('text-base', chosen ? 'font-semibold text-snow' : off ? 'text-mist line-through' : 'text-ink')}>
                      {Number(day.slice(8))}
                    </Text>
                  </View>
                </Pressable>
              )
            })}
          </View>
        </View>
      )}
    </View>
  )
}

function MonthButton({ icon, label, onPress, disabled }: { icon: LucideIcon; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      className={cn('h-10 w-10 items-center justify-center rounded-full active:bg-paper', disabled && 'opacity-30')}
    >
      <Icon as={icon} size={20} className="text-ink" />
    </Pressable>
  )
}
