'use client'

import * as React from 'react'
import { ChevronRight, MapPin } from 'lucide-react'
import {
  addressLine,
  DIRECTIONS_MAX,
  EMPTY_LOCATION,
  listLine,
  NEIGHBOURHOOD_MAX,
  pinInside,
  SIGHTS,
  SURROUNDINGS,
  textLine,
  type GeoPoint,
} from '@shared/shop-editor/location'
import { missingForPublish, regionLabel, type Shop } from '@shared/shop-editor/shop'
import { CharCount } from '@/components/seller-application/fields'
import { LoadingDots } from '@/components/loading-dots'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { useEditor } from './editor-provider'
import { fieldProblems, sectionSchemas } from '@shared/shop-editor/schemas'
import { useSectionForm } from './form-sections'
import { DoneBar, SectionFrame } from './section-frame'
import { ShopMap } from './shop-map'
import { SidePanel } from './side-panel'

/**
 * PROJ-7 "Ort" (founder's request 2026-12-25), after the Airbnb "Ort" screen adapted to LOKALY:
 * the map with the shop pin ("Anpassen" moves it within a circle around the found address), then
 * rows that open a panel on the right: Adresse · Rund um den Laden · Beschreibung der
 * Nachbarschaft · Anfahrt · Ausflugsziele in der Nähe. The shop is always shown exactly.
 */

type PanelId = 'adresse' | 'umgebung' | 'nachbarschaft' | 'anfahrt' | 'ausflugsziele'

const ROWS: { id: PanelId; title: string }[] = [
  { id: 'adresse', title: 'Adresse' },
  { id: 'umgebung', title: 'Rund um den Laden' },
  { id: 'nachbarschaft', title: 'Beschreibung der Nachbarschaft' },
  { id: 'anfahrt', title: 'Anfahrt' },
  { id: 'ausflugsziele', title: 'Ausflugsziele in der Nähe' },
]

const hasAddress = (shop: Shop) => !missingForPublish(shop).some((m) => m.section === 'adresse')

function rowLine(shop: Shop, id: PanelId): string {
  const loc = shop.location ?? EMPTY_LOCATION
  switch (id) {
    case 'adresse':
      return hasAddress(shop) ? addressLine(shop) : 'Füge deine Adresse hinzu'
    case 'umgebung':
      return listLine(loc.surroundings, SURROUNDINGS)
    case 'nachbarschaft':
      return textLine(loc.neighbourhood)
    case 'anfahrt':
      return textLine(loc.directions)
    case 'ausflugsziele':
      return listLine(loc.sights, SIGHTS)
  }
}

export function LocationSection() {
  const { shop } = useEditor()
  const [open, setOpen] = React.useState<PanelId | null>(null)
  // A fresh form each time a panel opens (cancel = nothing kept)
  const [round, setRound] = React.useState(0)
  const show = (id: PanelId) => {
    setRound((r) => r + 1)
    setOpen(id)
  }
  const close = () => setOpen(null)
  // "Speichern" closes the panel right away; the row says "Wird gespeichert …" until the answer
  const [saving, setSaving] = React.useState<PanelId | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)
  const run = (id: PanelId) => async (done: Promise<boolean>) => {
    setOpen(null)
    setNotice(null)
    setSaving(id)
    const ok = await done
    setSaving((s) => (s === id ? null : s))
    if (!ok) setNotice(`„${ROWS.find((r) => r.id === id)!.title}“ konnte nicht gespeichert werden. Bitte versuche es noch einmal.`)
  }

  return (
    <SectionFrame section="adresse" footer={<DoneBar />}>
      <LocationMap />
      {notice && (
        <Alert variant="destructive" role="alert" className="mt-6 motion-safe:animate-fade-in">
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      )}
      <ul className="mt-6">
        {ROWS.map((row) => (
          <li key={row.id}>
            <button
              type="button"
              onClick={() => show(row.id)}
              aria-haspopup="dialog"
              className={cn(
                '-mx-5 flex w-[calc(100%+40px)] items-center gap-6 rounded-2xl px-5 py-6 text-left transition-colors duration-150 hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                open === row.id && 'bg-paper',
              )}
            >
              <span className="min-w-0 flex-1">
                <span className="block text-base text-ink">{row.title}</span>
                <span className="mt-1 block truncate text-[15px] text-pebble">{saving === row.id ? 'Wird gespeichert …' : rowLine(shop, row.id)}</span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <AddressPanel key={`a${round}`} open={open === 'adresse'} onClose={close} onSave={run('adresse')} />
      <ListPanel key={`u${round}`} kind="umgebung" open={open === 'umgebung'} onClose={close} onSave={run('umgebung')} />
      <TextPanel key={`n${round}`} kind="nachbarschaft" open={open === 'nachbarschaft'} onClose={close} onSave={run('nachbarschaft')} />
      <TextPanel key={`f${round}`} kind="anfahrt" open={open === 'anfahrt'} onClose={close} onSave={run('anfahrt')} />
      <ListPanel key={`s${round}`} kind="ausflugsziele" open={open === 'ausflugsziele'} onClose={close} onSave={run('ausflugsziele')} />
    </SectionFrame>
  )
}

// --- Map ------------------------------------------------------------------------------------

type Finding = 'idle' | 'searching' | 'not-found' | 'failed'

type Lookup = GeoPoint | 'not-found' | 'failed'

/** One search per address per page view, shared by the "Ort" card on the left and the "Ort" page. */
const lookups = new Map<string, Promise<Lookup>>()
/** Addresses whose found point is being (or was) saved – so only one of the two saves it. */
const saving = new Set<string>()

function lookUp(shop: Shop, address: string): Promise<Lookup> {
  let pending = lookups.get(address)
  if (!pending) {
    const params = new URLSearchParams({ street: shop.street, houseNumber: shop.houseNumber, postalCode: shop.postalCode, city: shop.city })
    pending = fetch(`/api/geocode?${params}`)
      .then(async (response): Promise<Lookup> => {
        if (response.status === 404) return 'not-found'
        if (!response.ok) return 'failed'
        const data = (await response.json()) as GeoPoint
        return { latitude: data.latitude, longitude: data.longitude }
      })
      .catch((): Lookup => 'failed')
    lookups.set(address, pending)
    // A failed search may be tried again next time
    void pending.then((r) => r === 'failed' && lookups.delete(address))
  }
  return pending
}

/** Finds the address on the map (once per address) and saves the pin there. */
function useFoundPoint() {
  const { shop } = useEditor()
  const form = useSectionForm('standort')
  const loc = shop.location ?? EMPTY_LOCATION
  const [finding, setFinding] = React.useState<Finding>('idle')
  // The found point is shown right away, even before (or if) saving it works
  const [found, setFound] = React.useState<{ address: string; point: GeoPoint } | null>(null)
  const address = hasAddress(shop) ? addressLine(shop) : null
  const save = form.save

  React.useEffect(() => {
    if (loc.anchor || !address) return
    let live = true
    setFinding('searching')
    void lookUp(shop, address).then(async (result) => {
      if (!live) return
      if (typeof result === 'string') return setFinding(result)
      setFound({ address, point: result })
      setFinding('idle')
      if (saving.has(address)) return
      saving.add(address)
      const ok = await save({ latitude: result.latitude, longitude: result.longitude, anchorLatitude: result.latitude, anchorLongitude: result.longitude })
      if (!ok) saving.delete(address)
    })
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- searched again only when the address changes
  }, [loc.anchor, address])

  const shown = found && found.address === address ? found.point : null
  return { point: loc.point ?? shown, anchor: loc.anchor ?? shown, finding, form, address }
}

/** The small map on the "Ort" card on the left (also finds the address if nobody did yet). */
/** Small map in the "Ort" card; `fallback` shows instead while there is no point (collapsed column: map marker). */
export function CardMap({ className = 'mt-3 h-36 rounded-xl', fallback = null, tiny = false }: { className?: string; fallback?: React.ReactNode; tiny?: boolean }) {
  const { point } = useFoundPoint()
  if (!point) return <>{fallback}</>
  return <ShopMap preview tiny={tiny} point={point} className={cn('pointer-events-none overflow-hidden', className)} />
}

function LocationMap() {
  const { point, anchor, finding, form, address } = useFoundPoint()
  const [adjusting, setAdjusting] = React.useState(false)
  const [center, setCenter] = React.useState<GeoPoint | null>(null)
  // Only problems of the person's own "Speichern" show here (not of the quiet first save)
  const [tried, setTried] = React.useState(false)
  const inside = !center || !anchor || pinInside(center, anchor)

  async function savePin() {
    if (!center || !anchor) return setAdjusting(false)
    setTried(true)
    const ok = await form.save({ latitude: center.latitude, longitude: center.longitude, anchorLatitude: anchor.latitude, anchorLongitude: anchor.longitude })
    if (ok) setAdjusting(false)
  }

  if (!point || !anchor) {
    return (
      <div className="flex h-[300px] flex-col items-center justify-center gap-3 rounded-2xl bg-paper px-8 text-center sm:h-[340px]">
        <MapPin className="h-6 w-6 text-pebble" aria-hidden="true" />
        <p className="max-w-[340px] text-[15px] text-pebble" role="status">
          {!address
            ? 'Sobald deine Adresse vollständig ist, zeigen wir deinen Laden hier auf der Karte.'
            : finding === 'not-found'
              ? 'Wir haben deine Adresse auf der Karte nicht gefunden. Bitte prüfe Straße, Hausnummer und Postleitzahl.'
              : finding === 'failed'
                ? 'Die Karte konnte gerade nicht geladen werden. Bitte versuche es später noch einmal.'
                : 'Wir suchen deine Adresse auf der Karte …'}
        </p>
      </div>
    )
  }

  const overlayButton =
    'absolute right-4 top-4 z-10 h-11 rounded-xl bg-snow px-5 text-[15px] font-medium text-ink shadow-[0_2px_10px_rgba(0,0,0,0.15)] transition-[background-color,transform] hover:bg-paper active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 motion-reduce:active:scale-100'

  return (
    <div>
      <div className="relative">
        <ShopMap
          point={point}
          anchor={anchor}
          adjusting={adjusting}
          onMove={adjusting ? setCenter : undefined}
          className="h-[300px] overflow-hidden rounded-2xl sm:h-[340px]"
        />
        {adjusting ? (
          <button type="button" onClick={() => void savePin()} disabled={!inside || form.busy} className={overlayButton}>
            {form.busy ? <LoadingDots label="Wird gespeichert" /> : 'Speichern'}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setCenter(point)
              setAdjusting(true)
            }}
            disabled={form.locked}
            className={overlayButton}
          >
            Anpassen
          </button>
        )}
      </div>
      {adjusting && (
        <div className="mt-4 flex items-start justify-between gap-6 motion-safe:animate-fade-in">
          <p className={cn('text-base leading-snug', inside ? 'text-ink' : 'font-medium text-destructive')} role="status">
            {inside
              ? 'Damit Kund:innen dich sicher finden, sollte die Stecknadel innerhalb des Kreises bleiben.'
              : 'Die Stecknadel ist außerhalb des Kreises. Bitte schiebe die Karte zurück.'}
          </p>
          <button
            type="button"
            onClick={() => setAdjusting(false)}
            className="shrink-0 rounded-md px-1 text-base font-semibold text-ink underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Abbrechen
          </button>
        </div>
      )}
      {tried && form.problem && (
        <Alert variant="destructive" role="alert" className="mt-4">
          <AlertDescription>{form.problem}</AlertDescription>
        </Alert>
      )}
    </div>
  )
}

// --- Panels ---------------------------------------------------------------------------------

interface PanelProps {
  open: boolean
  onClose: () => void
  /** Closes the panel and waits for the answer of the database */
  onSave: (done: Promise<boolean>) => Promise<void>
}

/** Obvious mistakes (e.g. a 4-digit PLZ) keep the panel open with the hint at the field. */
function checked(form: { setFields: (f: Record<string, string>) => void }, section: keyof typeof sectionSchemas, values: unknown): boolean {
  const result = sectionSchemas[section].safeParse(values)
  if (result.success) return true
  form.setFields(fieldProblems(result.error))
  return false
}

function PanelFooter({ onCancel, onSave, busy, changed }: { onCancel: () => void; onSave: () => void; busy: boolean; changed: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <button
        type="button"
        onClick={onCancel}
        className="rounded-md px-1 text-base font-semibold text-ink underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Abbrechen
      </button>
      <Button type="button" variant="brand" disabled={!changed || busy} onClick={onSave} className="h-12 min-w-[120px] rounded-lg px-6 text-base font-semibold">
        {busy ? <LoadingDots label="Wird gespeichert" /> : 'Speichern'}
      </Button>
    </div>
  )
}

function Problem({ text }: { text: string | null }) {
  if (!text) return null
  return (
    <Alert variant="destructive" role="alert" className="mt-6">
      <AlertDescription>{text}</AlertDescription>
    </Alert>
  )
}

/** One row of the grouped address box (Airbnb: label small on top, value below) */
function BoxField({
  id,
  label,
  value,
  onChange,
  error,
  className,
  ...input
}: { id: string; label: string; value: string; onChange: (v: string) => void; error?: string; className?: string } & Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange' | 'id'
>) {
  return (
    <div
      className={cn(
        'relative px-5 pb-3 pt-3 focus-within:z-10 focus-within:rounded-[inherit] focus-within:shadow-[inset_0_0_0_2px_#222222]',
        error && 'shadow-[inset_0_0_0_2px_hsl(var(--destructive))]',
        className,
      )}
    >
      <label htmlFor={id} className="block text-xs text-pebble">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="mt-0.5 block w-full bg-transparent text-base text-ink outline-none placeholder:text-pebble"
        {...input}
      />
    </div>
  )
}

function AddressPanel({ open, onClose, onSave }: PanelProps) {
  const form = useSectionForm('adresse')
  const v = form.values
  const set = (patch: Partial<typeof v>) => form.change({ ...v, ...patch })
  const changed = JSON.stringify(v) !== JSON.stringify({ street: form.shop.street, houseNumber: form.shop.houseNumber, postalCode: form.shop.postalCode, city: form.shop.city })
  const errors = Object.entries(form.fields)
  function submit() {
    if (!checked(form, 'adresse', v)) return
    void onSave(form.save(v))
  }
  return (
    <SidePanel open={open} onClose={onClose} title="Adresse" footer={<PanelFooter onCancel={onClose} onSave={() => void submit()} busy={form.busy} changed={changed} />}>
      <fieldset disabled={form.locked} className="min-w-0">
        <legend className="sr-only">Adresse deines Ladens</legend>
        <div className="mt-2 rounded-xl border border-mist">
          <div className="grid grid-cols-[1fr_6.5rem] rounded-t-xl">
            <BoxField id="loc-street" label="Straße" autoComplete="address-line1" value={v.street} onChange={(street) => set({ street })} error={form.fields.street} className="rounded-tl-xl" />
            <BoxField id="loc-house" label="Hausnummer" value={v.houseNumber} onChange={(houseNumber) => set({ houseNumber })} error={form.fields.houseNumber} className="rounded-tr-xl border-l border-mist" />
          </div>
          <BoxField
            id="loc-postal"
            label="PLZ"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            value={v.postalCode}
            onChange={(postalCode) => set({ postalCode: postalCode.replace(/\D/g, '') })}
            error={form.fields.postalCode}
            className="border-t border-mist"
          />
          <BoxField id="loc-city" label="Ort" autoComplete="address-level2" value={v.city} onChange={(city) => set({ city })} error={form.fields.city} className="rounded-b-xl border-t border-mist" />
        </div>
      </fieldset>
      {errors.length > 0 && (
        <ul className="mt-3 space-y-1">
          {errors.map(([key, message]) => (
            <li key={key} id={`loc-${key === 'houseNumber' ? 'house' : key === 'postalCode' ? 'postal' : key}-error`} className="text-sm font-medium text-destructive">
              {message}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-6 flex items-start gap-2 text-sm leading-relaxed text-pebble">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          Region: <span className="font-medium text-ink">{regionLabel(form.shop.region)}</span> (ergibt sich aus der PLZ)
        </span>
      </p>
      <p className="mt-2 text-sm text-pebble">Änderst du die Adresse, suchen wir deinen Laden neu auf der Karte, und das LOKALY-Team sieht den Hinweis darauf.</p>
      <Problem text={form.problem} />
    </SidePanel>
  )
}

const TEXT_PANELS = {
  nachbarschaft: {
    title: 'Beschreibung der Nachbarschaft',
    intro: 'Nenne ein paar Highlights in deiner Gegend.',
    placeholder: 'z. B. Gleich um die Ecke liegt der Schlossgarten, samstags ist Wochenmarkt auf dem Marktplatz …',
    max: NEIGHBOURHOOD_MAX,
  },
  anfahrt: {
    title: 'Anfahrt',
    intro: 'Wie kommen Kund:innen am besten zu dir? Zum Beispiel Eingang, Parken oder die nächste Haltestelle.',
    placeholder: 'z. B. Der Eingang liegt im Hinterhof, durch die Tordurchfahrt. Parkplätze gibt es am Bahnhof, 3 Minuten zu Fuß …',
    max: DIRECTIONS_MAX,
  },
} as const

function TextPanel({ kind, open, onClose, onSave }: PanelProps & { kind: 'nachbarschaft' | 'anfahrt' }) {
  const form = useSectionForm(kind)
  const texts = TEXT_PANELS[kind]
  const loc = form.shop.location ?? EMPTY_LOCATION
  const value = kind === 'nachbarschaft' ? (form.values as { neighbourhood: string }).neighbourhood : (form.values as { directions: string }).directions
  const saved = kind === 'nachbarschaft' ? loc.neighbourhood : loc.directions
  const setValue = (text: string) =>
    form.change((kind === 'nachbarschaft' ? { neighbourhood: text } : { directions: text }) as typeof form.values)
  const error = Object.values(form.fields)[0]
  function submit() {
    if (!checked(form, kind, form.values)) return
    void onSave(form.save(form.values))
  }
  const id = `loc-${kind}`
  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title={texts.title}
      footer={<PanelFooter onCancel={onClose} onSave={() => void submit()} busy={form.busy} changed={value.trim() !== saved.trim()} />}
    >
      <p className="text-base text-pebble">{texts.intro}</p>
      <label htmlFor={id} className="sr-only">
        {texts.title}
      </label>
      <Textarea
        id={id}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        maxLength={texts.max}
        rows={8}
        disabled={form.locked}
        placeholder={texts.placeholder}
        aria-invalid={Boolean(error)}
        className="mt-6 min-h-[200px] border-mist text-base leading-relaxed focus-visible:border-ink focus-visible:ring-1 focus-visible:ring-ink focus-visible:ring-offset-0"
      />
      <div className="mt-2 flex items-start justify-between gap-4">
        {error ? <p className="text-sm font-medium text-destructive">{error}</p> : <span />}
        <CharCount value={value} max={texts.max} className="shrink-0" />
      </div>
      <Problem text={form.problem} />
    </SidePanel>
  )
}

function ListPanel({ kind, open, onClose, onSave }: PanelProps & { kind: 'umgebung' | 'ausflugsziele' }) {
  const form = useSectionForm(kind)
  const loc = form.shop.location ?? EMPTY_LOCATION
  const switches = kind === 'umgebung'
  const list = switches ? SURROUNDINGS : SIGHTS
  const chosen = switches ? (form.values as { surroundings: string[] }).surroundings : (form.values as { sights: string[] }).sights
  const saved = switches ? loc.surroundings : loc.sights
  const setChosen = (next: string[]) => form.change((switches ? { surroundings: next } : { sights: next }) as typeof form.values)
  const toggle = (slug: string, on: boolean) => setChosen(on ? [...chosen, slug] : chosen.filter((s) => s !== slug))
  const changed = [...chosen].sort().join() !== [...saved].sort().join()
  function submit() {
    if (!checked(form, kind, form.values)) return
    void onSave(form.save(form.values))
  }
  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title={switches ? 'Rund um den Laden' : 'Ausflugsziele in der Nähe'}
      description={switches ? undefined : 'Was können Kund:innen mit einem Besuch bei dir verbinden?'}
      footer={<PanelFooter onCancel={onClose} onSave={() => void submit()} busy={form.busy} changed={changed} />}
    >
      <ul className={cn(switches ? 'divide-y divide-linen' : 'space-y-1')}>
        {list.map((item) => {
          const id = `loc-${kind}-${item.slug}`
          const on = chosen.includes(item.slug)
          const text = 'text' in item ? (item as { text?: string }).text : undefined
          return (
            <li key={item.slug} className={cn('flex items-center justify-between gap-6', switches ? 'py-6' : 'py-4')}>
              <label htmlFor={id} className="min-w-0 flex-1 cursor-pointer">
                <span className="block text-base text-ink">{item.name}</span>
                {text && <span className="mt-1 block text-[15px] leading-snug text-pebble">{text}</span>}
              </label>
              {switches ? (
                <Switch id={id} checked={on} onCheckedChange={(next) => toggle(item.slug, next)} disabled={form.locked} />
              ) : (
                <Checkbox id={id} checked={on} onCheckedChange={(next) => toggle(item.slug, next === true)} disabled={form.locked} className="h-6 w-6 rounded-md border-mist data-[state=checked]:border-ink" />
              )}
            </li>
          )
        })}
      </ul>
      <Problem text={form.problem} />
    </SidePanel>
  )
}
