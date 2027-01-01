'use client'

import * as React from 'react'
import { ArrowDown, ArrowUp, ChevronDown, ImageIcon, MoreHorizontal, Trash2, X } from 'lucide-react'
import {
  asksCosmeticQuantity,
  basePriceText,
  decimalInput,
  needsFoodInfo,
  parseDecimal,
  parsePrice,
  STOCK_MAX,
  usesVariants,
  type Product,
  type Variant,
  type VariantOption,
  type VariantValue,
} from '@shared/products/product'
import { stepProblems } from '@shared/products/schemas'
import {
  comboCount,
  combos,
  hasName,
  MANY_VARIANTS,
  NEEDS_ACTIVE,
  OPTION_NAME_MAX,
  OPTIONS_MAX,
  optionSuggestions,
  optionText,
  orderedVariants,
  PREVIEW_COMBOS,
  priceInRange,
  PHOTOS_ONE_OPTION,
  recommendation,
  SKU_MAX,
  skuSuggestion,
  skuText,
  suggestedPrice,
  TOO_MANY_OPTIONS,
  TOO_MANY_VARIANTS,
  valueNames,
  valueSuggestions,
  VALUES_MAX,
  variantLabel,
  variantsWord,
  VARIANTS_MAX,
  VARIANTS_WARN,
  type OptionSuggestion,
} from '@shared/products/variants'
import { euroInput, formatEuro } from '@shared/shop-editor/shipping'
import { FadeImage } from '@/components/fade-image'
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
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { useWheelCount } from '../product-list'
import { useFlow } from './flow-context'
import { newVariants } from './new-variants'
import { FORM_ID, type StepProps } from './flow'
import { ChoiceTiles, Problem } from './steps'
import { ProductHeading, Split, useBubble } from './ui'

/**
 * PROJ-11: The pages of the section "Varianten" (founder's prototype): the question whether
 * there are several versions, the options with their values (with suggestions), and the
 * table with price, stock, article number and "aktiv" of every variant.
 */

// --- Helpers ------------------------------------------------------------------------------------

let seq = 0
/** Options and values not saved yet get a temporary id (sent as null). */
const tempId = () => `neu:${++seq}`
const isNew = (id: string) => id.startsWith('neu:')
const clone = (options: readonly VariantOption[]): VariantOption[] => options.map((o) => ({ ...o, values: o.values.map((v) => ({ ...v })) }))

const chip = 'inline-flex h-8 items-center rounded-full border border-[#dddddd] px-3 text-[13px] text-ink transition-[border-color,background-color,transform] [transition-duration:150ms] hover:border-ink hover:bg-paper active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
const chipOn = 'border-2 border-ink bg-paper px-[11px] font-medium'
const link = 'rounded-md px-2 py-2 text-[15px] font-semibold text-ink underline underline-offset-2 hover:text-[#000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

/** What the database gets for the options page. */
function optionsPayload(options: readonly VariantOption[]) {
  return {
    options: options.map((o) => ({
      id: isNew(o.id) ? null : o.id,
      name: o.name,
      photos: o.photos,
      values: o.values.map((v) => ({ id: isNew(v.id) ? null : v.id, name: v.name, imageId: o.photos ? v.imageId : null })),
    })),
  }
}

/** For a published product: what saving the options does to the variants (asked before), or null. */
function changeWarning(product: Product, options: readonly VariantOption[]): string | null {
  if (product.status === 'entwurf' || !product.variants.length) return null
  const structural = options.some((o) => isNew(o.id)) || product.options.some((o) => !options.some((n) => n.id === o.id))
  if (structural) return 'Alle Varianten werden neu gebildet. Preise und Bestände legst du danach neu fest. Bis dahin ist dein Produkt ein Entwurf.'
  const kept = new Set(options.flatMap((o) => o.values.map((v) => v.id)))
  const removed = new Set(product.options.flatMap((o) => o.values.map((v) => v.id)).filter((id) => !kept.has(id)))
  const affected = product.variants.filter((v) => v.valueIds.some((id) => removed.has(id))).length
  if (!affected) return null
  return `${variantsWord(affected)} ${affected === 1 ? 'wird' : 'werden'} entfernt. Alle anderen behalten Preis und Bestand.`
}

// --- "Gibt es dein Produkt in mehreren Ausführungen?" --------------------------------------------

export function HasVariantsStep({ product, complete, setReady }: StepProps) {
  const [value, setValue] = React.useState<boolean | null>(product?.hasVariants ?? null)
  const [asking, setAsking] = React.useState<null | 'weg' | 'neu'>(null)
  React.useEffect(() => setReady(value !== null), [value, setReady])
  const had = !!product && usesVariants(product) && product.variants.length > 0
  const published = !!product && product.status !== 'entwurf'

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (value === null) return
    if (value === false && had) return setAsking('weg')
    if (value === true && published && !usesVariants(product!)) return setAsking('neu')
    void complete({ hasVariants: value })
  }

  return (
    <form id={FORM_ID} onSubmit={submit}>
      <Split title="Gibt es dein Produkt in mehreren Ausführungen?" text="Zum Beispiel in verschiedenen Farben, Größen oder Düften.">
        <ChoiceTiles
          label="Ausführungen"
          value={value}
          onChange={setValue}
          options={[
            ['Nein, nur eine Ausführung', false],
            ['Ja, mit Varianten', true],
          ]}
        />
      </Split>
      <AlertDialog open={asking !== null} onOpenChange={(open) => !open && setAsking(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{asking === 'weg' ? 'Varianten entfernen?' : 'Auf Varianten umstellen?'}</AlertDialogTitle>
            <AlertDialogDescription>
              {asking === 'weg'
                ? `Alle ${product?.variants.length ?? 0} Varianten werden entfernt. Preis und Bestand legst du danach für das ganze Produkt fest.`
                : 'Dein bisheriger Preis wird zum Basispreis. Den Bestand legst du danach je Variante fest. Bis dahin ist dein Produkt ein Entwurf.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction onClick={() => void complete({ hasVariants: value })}>{asking === 'weg' ? 'Varianten entfernen' : 'Umstellen'}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  )
}

// --- "Welche Ausführungen gibt es?" ---------------------------------------------------------------

export function OptionsStep({ product, complete, setReady }: StepProps) {
  const { notify } = useFlow()
  const [options, setOptions] = React.useState<VariantOption[]>(() => clone(product?.options ?? []))
  const [editing, setEditing] = React.useState<{ id: string | null; preset?: string } | null>(null)
  const [photosFor, setPhotosFor] = React.useState<string | null>(null)
  const [pendingPhotos, setPendingPhotos] = React.useState<{ optionId: string; map: Record<string, string | null> } | null>(null)
  const [warning, setWarning] = React.useState<string | null>(null)

  const suggestions = React.useMemo(() => (product ? optionSuggestions(product) : []), [product])
  const values = React.useMemo(() => optionsPayload(options), [options])
  const problems = React.useMemo(() => stepProblems('merkmale', values), [values])
  const ready = Object.keys(problems).length === 0
  React.useEffect(() => setReady(ready), [ready, setReady])

  const count = comboCount(options)
  const list = combos(options)
  const reco = options.length < 2 ? recommendation(suggestions, options) : []
  const recoCount = reco.reduce((n, r) => n * r.values.length, 1)
  const quick = suggestions.filter((s) => !hasName(options, s.name)).slice(0, 6)

  function openNew(preset?: string) {
    if (options.length >= OPTIONS_MAX) return notify(TOO_MANY_OPTIONS)
    setEditing({ id: null, preset })
  }

  function applyRecommendation() {
    const room = OPTIONS_MAX - options.length
    const added = reco.slice(0, room).map((r) => ({
      id: tempId(),
      name: r.name,
      photos: false,
      values: r.values.map((v) => ({ id: tempId(), name: v, surchargeCents: null, imageId: null })),
    }))
    setOptions((list) => [...list, ...added])
    notify('Empfehlung übernommen. Du kannst jede Karte noch anpassen.')
  }

  function saveOption(option: VariantOption) {
    setOptions((list) => (list.some((o) => o.id === option.id) ? list.map((o) => (o.id === option.id ? option : o)) : [...list, option]))
    setEditing(null)
  }

  function move(id: string, by: -1 | 1) {
    setOptions((list) => {
      const i = list.findIndex((o) => o.id === id)
      const j = i + by
      if (i < 0 || j < 0 || j >= list.length) return list
      const next = [...list]
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })
  }

  function applyPhotos(optionId: string, map: Record<string, string | null>) {
    setOptions((list) =>
      list.map((o) =>
        o.id === optionId
          ? { ...o, photos: Object.values(map).some(Boolean), values: o.values.map((v) => ({ ...v, imageId: map[v.id] ?? null })) }
          : { ...o, photos: false, values: o.values.map((v) => ({ ...v, imageId: null })) },
      ),
    )
    setPhotosFor(null)
    setPendingPhotos(null)
  }

  function choosePhotos(optionId: string, map: Record<string, string | null>) {
    const other = options.find((o) => o.id !== optionId && o.photos && o.values.some((v) => v.imageId))
    if (other && Object.values(map).some(Boolean)) return setPendingPhotos({ optionId, map })
    applyPhotos(optionId, map)
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!ready) return
    const text = product ? changeWarning(product, options) : null
    if (text) return setWarning(text)
    void complete(values)
  }

  const editedOption = editing?.id ? options.find((o) => o.id === editing.id) : undefined
  const photoOption = photosFor ? options.find((o) => o.id === photosFor) : undefined
  const otherPhotoOption = pendingPhotos ? options.find((o) => o.id !== pendingPhotos.optionId && o.photos) : undefined

  return (
    <form id={FORM_ID} noValidate onSubmit={submit}>
      <Split
        long
        title="Welche Ausführungen gibt es?"
        text={
          <>
            Wähle Attribute wie Farbe oder Größe. Daraus entstehen deine Varianten.
            <span className="mt-2 block text-sm">{suggestions.length ? 'Die Vorschläge basieren auf deinen Produktdaten.' : 'Zu deinen Angaben gibt es keine Vorschläge. Lege eigene an.'}</span>
          </>
        }
      >
        {reco.length > 0 && (
          <div className="rounded-2xl border border-[#dddddd] bg-snow p-6 shadow-[0_6px_16px_rgba(0,0,0,0.08)] motion-safe:animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-ink">Empfehlung für dein Produkt</h2>
              {!options.length && <span className="rounded-full bg-[#f2f2f2] px-2.5 py-1 text-[13px] text-ink">{variantsWord(recoCount)}</span>}
            </div>
            {reco.map((r) => (
              <div key={r.name} className="mt-[18px]">
                <p className="text-base font-semibold text-ink">{r.name}</p>
                <p className="mt-0.5 text-[15px] text-pebble">{r.values.join(' · ')}</p>
                <p className="mt-1 text-xs text-pebble">Passt, weil: {r.why.join(' · ')}</p>
              </div>
            ))}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button type="button" onClick={applyRecommendation} className="h-10 rounded-lg px-4 text-sm font-semibold">
                Empfehlung übernehmen
              </Button>
              <span className="text-xs text-pebble">Danach kannst du alles anpassen.</span>
            </div>
          </div>
        )}

        {options.length > 0 && (
          <ul aria-label="Deine Attribute" className={cn(reco.length > 0 && 'mt-4')}>
            {options.map((o, i) => (
              <li key={o.id} className="flex items-center gap-3 border-b border-[#ebebeb] py-[22px] motion-safe:animate-fade-in">
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-semibold text-ink">{o.name}</p>
                  <p className="mt-1.5 text-[15px] text-pebble">
                    <span className="font-medium text-ink">{o.values.length === 1 ? '1 Wert' : `${o.values.length} Werte`}</span> · {o.values.map((v) => v.name).join(' · ')}
                  </p>
                  {o.photos && (
                    <div className="mt-2 flex gap-1.5" aria-label="Fotos der Werte">
                      {o.values
                        .filter((v) => v.imageId)
                        .map((v) => {
                          const image = product?.images.find((img) => img.id === v.imageId)
                          return image ? (
                            <span key={v.id} title={v.name} className="relative h-8 w-8 overflow-hidden rounded-md bg-paper">
                              <FadeImage src={image.url} alt={v.name} fill unoptimized sizes="32px" className="object-cover" />
                            </span>
                          ) : null
                        })}
                    </div>
                  )}
                </div>
                <button type="button" onClick={() => setEditing({ id: o.id })} className={link}>
                  Bearbeiten
                </button>
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label={`Weitere Aktionen für ${o.name}`}
                      className="grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="min-w-[200px]">
                    {!!product?.images.length && (
                      <DropdownMenuItem onSelect={() => setPhotosFor(o.id)}>
                        <ImageIcon className="mr-2 h-4 w-4" aria-hidden="true" /> Fotos zuordnen
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem disabled={i === 0} onSelect={() => move(o.id, -1)}>
                      <ArrowUp className="mr-2 h-4 w-4" aria-hidden="true" /> Nach oben
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled={i === options.length - 1} onSelect={() => move(o.id, 1)}>
                      <ArrowDown className="mr-2 h-4 w-4" aria-hidden="true" /> Nach unten
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setOptions((list) => list.filter((x) => x.id !== o.id))}>
                      <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" /> Entfernen
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            ))}
          </ul>
        )}

        {quick.length > 0 && options.length < OPTIONS_MAX && (
          <div className="mt-[18px] flex flex-wrap items-center gap-2">
            <span className="text-sm text-pebble">Schnell hinzufügen:</span>
            {quick.map((s) => (
              <button key={s.name} type="button" onClick={() => openNew(s.name)} className={chip}>
                ＋ {s.name}
              </button>
            ))}
          </div>
        )}
        <Button type="button" variant="outline" onClick={() => openNew()} className="mt-3.5 h-10 rounded-lg border-ink px-4 text-sm font-semibold">
          ＋ Attribut hinzufügen
        </Button>

        {list.length > 0 && (
          <div className="mt-6 border-t border-[#ebebeb] pt-5" aria-live="polite">
            <p className="text-base font-semibold text-ink">{count > VARIANTS_MAX ? TOO_MANY_VARIANTS : `${variantsWord(count)} entstehen`}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {list.slice(0, PREVIEW_COMBOS).map((c) => (
                <span key={c.join('|')} className="rounded-full bg-paper px-3 py-1 text-[13px] text-ink">
                  {variantLabel(options, c)}
                </span>
              ))}
              {count > PREVIEW_COMBOS && <span className="px-1 py-1 text-[13px] text-pebble">+{Math.min(count, VARIANTS_MAX) - PREVIEW_COMBOS} weitere</span>}
            </div>
            {count > VARIANTS_WARN && count <= VARIANTS_MAX && <p className="mt-3 text-sm font-medium text-ink">{MANY_VARIANTS}</p>}
            {count > VARIANTS_MAX && <Problem text={`Das wären ${count} Varianten. Bitte wähle weniger Werte.`} />}
            {count > 0 && count < 2 && <p className="mt-3 text-sm text-pebble">Gib einem Attribut mindestens 2 Werte, damit Varianten entstehen.</p>}
          </div>
        )}
      </Split>

      <OptionDialog
        key={editing ? (editing.id ?? `neu-${editing.preset ?? ''}`) : 'zu'}
        open={editing !== null}
        initial={editedOption}
        preset={editing?.preset}
        others={options.filter((o) => o.id !== editing?.id)}
        suggestions={suggestions}
        onSave={saveOption}
        onClose={() => setEditing(null)}
      />
      {photoOption && product && (
        <PhotosDialog key={photoOption.id} option={photoOption} product={product} onSave={(map) => choosePhotos(photoOption.id, map)} onClose={() => setPhotosFor(null)} />
      )}
      <AlertDialog open={!!pendingPhotos} onOpenChange={(open) => !open && setPendingPhotos(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Fotos zu einem anderen Attribut?</AlertDialogTitle>
            <AlertDialogDescription>
              {PHOTOS_ONE_OPTION} Die Fotos bei „{otherPhotoOption?.name ?? 'einem anderen Attribut'}“ werden dabei entfernt.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction onClick={() => pendingPhotos && applyPhotos(pendingPhotos.optionId, pendingPhotos.map)}>Wechseln</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={warning !== null} onOpenChange={(open) => !open && setWarning(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Varianten ändern?</AlertDialogTitle>
            <AlertDialogDescription>{warning}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction onClick={() => void complete(values)}>Ändern</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  )
}

/** "Attribut hinzufügen / bearbeiten": name, values (suggestions and own), order and names of the chosen values. */
function OptionDialog({
  open,
  initial,
  preset,
  others,
  suggestions,
  onSave,
  onClose,
}: {
  open: boolean
  initial?: VariantOption
  preset?: string
  others: VariantOption[]
  suggestions: OptionSuggestion[]
  onSave: (option: VariantOption) => void
  onClose: () => void
}) {
  const [name, setName] = React.useState(initial?.name ?? preset ?? '')
  const [values, setValues] = React.useState<VariantValue[]>(() => initial?.values.map((v) => ({ ...v })) ?? [])
  const [own, setOwn] = React.useState('')
  const [problem, setProblem] = React.useState<string | null>(null)
  /** Values removed while the dialog is open come back with their id (price, stock and photo stay) */
  const removed = React.useRef(new Map<string, VariantValue>())

  const cleanName = optionText(name, OPTION_NAME_MAX)
  const duplicate = !!cleanName && hasName(others, cleanName)
  const names = suggestions.filter((s) => !hasName(others, s.name)).slice(0, 8)
  const suggested = cleanName ? valueSuggestions(suggestions, cleanName).slice(0, 12) : []
  const why = suggestions.find((s) => cleanName && s.name.toLocaleLowerCase('de-DE') === cleanName.toLocaleLowerCase('de-DE'))?.why ?? []
  const chosen = (v: string) => hasName(values, v)
  const pendingOwn = own
    .split(',')
    .map((v) => optionText(v))
    .filter((v): v is string => !!v && !chosen(v))
  const total = values.length + pendingOwn.length
  const otherCount = Math.max(1, comboCount(others))
  const canSave = !!cleanName && !duplicate && total > 0

  function add(raw: string): boolean {
    const text = optionText(raw)
    if (!text) {
      if (raw.trim()) setProblem('Bitte höchstens 30 Zeichen, ohne # und spitze Klammern.')
      return false
    }
    if (chosen(text)) return false
    if (values.length >= VALUES_MAX) {
      setProblem(`Höchstens ${VALUES_MAX} Werte pro Attribut.`)
      return false
    }
    setProblem(null)
    const back = removed.current.get(text.toLocaleLowerCase('de-DE'))
    setValues((list) => [...list, back ?? { id: tempId(), name: text, surchargeCents: null, imageId: null }])
    return true
  }

  function remove(value: VariantValue) {
    if (!isNew(value.id)) removed.current.set(value.name.toLocaleLowerCase('de-DE'), value)
    setValues((list) => list.filter((v) => v.id !== value.id))
  }

  function toggle(v: string) {
    const found = values.find((x) => x.name.toLocaleLowerCase('de-DE') === v.toLocaleLowerCase('de-DE'))
    if (found) remove(found)
    else add(v)
  }

  function rename(id: string, text: string) {
    setValues((list) => list.map((v) => (v.id === id ? { ...v, name: text } : v)))
  }

  function move(i: number, by: -1 | 1) {
    setValues((list) => {
      const j = i + by
      if (j < 0 || j >= list.length) return list
      const next = [...list]
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })
  }

  function save() {
    if (!cleanName || duplicate) return
    const extra = pendingOwn.map((n) => removed.current.get(n.toLocaleLowerCase('de-DE')) ?? { id: tempId(), name: n, surchargeCents: null, imageId: null })
    const all = [...values, ...extra].slice(0, VALUES_MAX)
    const cleaned: VariantValue[] = []
    for (const v of all) {
      const text = optionText(v.name)
      if (!text) return setProblem(`„${v.name || '(leer)'}“ geht so nicht: höchstens 30 Zeichen, ohne # und spitze Klammern.`)
      if (hasName(cleaned, text)) return setProblem(`„${text}“ steht doppelt in der Liste.`)
      cleaned.push({ ...v, name: text })
    }
    if (!cleaned.length) return
    onSave({ id: initial?.id ?? tempId(), name: cleanName, photos: initial?.photos ?? false, values: cleaned })
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-[560px]">
        <DialogHeader className="border-b border-[#ebebeb] px-14 py-[18px]">
          <DialogTitle className="text-center text-base font-semibold">{initial ? 'Attribut bearbeiten' : 'Attribut hinzufügen'}</DialogTitle>
          <DialogDescription className="sr-only">Name des Attributs und seine Werte, z. B. Farbe mit Blau und Grün.</DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-ink">Welches Attribut?</h3>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="z. B. Farbe oder Größe"
            aria-label="Name des Attributs"
            maxLength={OPTION_NAME_MAX + 5}
            autoFocus={!initial && !preset}
            aria-invalid={duplicate}
            className="mt-3 h-12 rounded-xl border-mist px-4 text-base font-medium md:text-base"
          />
          {names.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {names.map((s) => {
                const on = !!cleanName && s.name.toLocaleLowerCase('de-DE') === cleanName.toLocaleLowerCase('de-DE')
                return (
                  <button key={s.name} type="button" aria-pressed={on} onClick={() => setName(s.name)} className={cn(chip, on && chipOn)}>
                    {s.name}
                  </button>
                )
              })}
            </div>
          )}
          {duplicate && <Problem text="Dieses Attribut gibt es schon." />}

          {cleanName ? (
            <>
              <h3 className="mt-7 text-[22px] font-semibold tracking-[-0.02em] text-ink">Welche Werte gibt es?</h3>
              {why.length > 0 && <p className="mt-1 text-[13px] text-pebble">Passt, weil: {why.join(' · ')}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {suggested.map((v) => (
                  <button key={v} type="button" aria-pressed={chosen(v)} onClick={() => toggle(v)} className={cn(chip, chosen(v) && chipOn)}>
                    {chosen(v) ? '✓ ' : ''}
                    {v}
                  </button>
                ))}
                <Input
                  value={own}
                  onChange={(e) => {
                    const text = e.target.value
                    if (text.endsWith(',')) {
                      if (add(text.slice(0, -1))) setOwn('')
                    } else setOwn(text)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      if (own.trim() && add(own)) setOwn('')
                    }
                  }}
                  placeholder="＋ Eigener Wert"
                  aria-label="Eigener Wert, mit Enter hinzufügen"
                  className="h-8 w-[150px] rounded-full border-dashed border-[#b0b0b0] px-3 text-[13px] md:text-[13px]"
                />
              </div>
              {suggested.length > 1 && suggested.some((v) => !chosen(v)) && (
                <button type="button" onClick={() => suggested.forEach((v) => !chosen(v) && add(v))} className={cn(link, 'mt-2 px-0 text-sm')}>
                  Alle auswählen
                </button>
              )}
              {problem && <Problem text={problem} />}

              {values.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-sm font-semibold text-ink">Deine Werte</h4>
                  <p className="text-xs text-pebble">In dieser Reihenfolge sehen Kund:innen sie. Namen kannst du hier ändern.</p>
                  <ol className="mt-2 space-y-1.5">
                    {values.map((v, i) => (
                      <li key={v.id} className="flex items-center gap-1.5">
                        <Input
                          value={v.name}
                          onChange={(e) => rename(v.id, e.target.value)}
                          aria-label={`Wert ${i + 1}`}
                          maxLength={40}
                          className="h-10 min-w-0 flex-1 rounded-lg border-mist text-[15px] md:text-[15px]"
                        />
                        <Button type="button" variant="ghost" size="icon" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`${v.name} nach oben`} className="h-9 w-9 rounded-full">
                          <ArrowUp className="h-4 w-4" />
                        </Button>
                        <Button type="button" variant="ghost" size="icon" disabled={i === values.length - 1} onClick={() => move(i, 1)} aria-label={`${v.name} nach unten`} className="h-9 w-9 rounded-full">
                          <ArrowDown className="h-4 w-4" />
                        </Button>
                        <Button type="button" variant="ghost" size="icon" onClick={() => remove(v)} aria-label={`${v.name} entfernen`} className="h-9 w-9 rounded-full">
                          <X className="h-4 w-4" />
                        </Button>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </>
          ) : (
            <p className="mt-6 text-sm text-pebble">Wähle oben ein Attribut oder tippe einen eigenen Namen.</p>
          )}
          <p className="mt-6 text-[15px] font-semibold text-ink" aria-live="polite">
            {total > 0 && !duplicate ? `Ergibt ${variantsWord(otherCount * total)}` : ''}
          </p>
        </div>
        <DialogFooter className="flex-row items-center justify-between border-t border-[#ebebeb] px-6 py-4 sm:justify-between">
          <button type="button" onClick={onClose} className={cn(link, 'px-1')}>
            Abbrechen
          </button>
          <Button type="button" onClick={save} disabled={!canSave} className="h-12 rounded-lg px-6 text-base font-semibold">
            Speichern
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** "Fotos zuordnen": one of the product's photos per value of this option (or none). */
function PhotosDialog({ option, product, onSave, onClose }: { option: VariantOption; product: Product; onSave: (map: Record<string, string | null>) => void; onClose: () => void }) {
  const [map, setMap] = React.useState<Record<string, string | null>>(() => Object.fromEntries(option.values.map((v) => [v.id, v.imageId])))
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-[560px]">
        <DialogHeader className="border-b border-[#ebebeb] px-14 py-[18px]">
          <DialogTitle className="text-center text-base font-semibold">Fotos zu „{option.name}“</DialogTitle>
          <DialogDescription className="sr-only">Wähle für jeden Wert eines deiner Produktfotos.</DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-6">
          <p className="text-sm text-pebble">Kund:innen sehen das Foto, wenn sie diesen Wert wählen. Fotos sind freiwillig.</p>
          {option.values.map((v) => (
            <div key={v.id}>
              <p className="text-[15px] font-semibold text-ink">{v.name}</p>
              <div className="mt-2 flex gap-2 overflow-x-auto pb-1" role="radiogroup" aria-label={`Foto für ${v.name}`}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={!map[v.id]}
                  onClick={() => setMap((m) => ({ ...m, [v.id]: null }))}
                  className={cn(
                    'grid h-14 w-14 shrink-0 place-items-center rounded-lg border text-xs text-pebble transition-[border-color,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    !map[v.id] ? 'border-ink shadow-[inset_0_0_0_1px_#222222]' : 'border-linen hover:border-ink',
                  )}
                >
                  Ohne
                </button>
                {product.images.map((img, k) => (
                  <button
                    key={img.id}
                    type="button"
                    role="radio"
                    aria-checked={map[v.id] === img.id}
                    aria-label={`Foto ${k + 1}`}
                    onClick={() => setMap((m) => ({ ...m, [v.id]: img.id }))}
                    className={cn(
                      'relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 transition-[border-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      map[v.id] === img.id ? 'border-ink' : 'border-transparent hover:border-mist',
                    )}
                  >
                    <FadeImage src={img.url} alt="" fill unoptimized sizes="56px" className="object-cover" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <DialogFooter className="flex-row items-center justify-between border-t border-[#ebebeb] px-6 py-4 sm:justify-between">
          <button type="button" onClick={onClose} className={cn(link, 'px-1')}>
            Abbrechen
          </button>
          <Button type="button" onClick={() => onSave(map)} className="h-12 rounded-lg px-6 text-base font-semibold">
            Übernehmen
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// --- "Lege Preis und Bestand fest" ----------------------------------------------------------------

interface RowDraft {
  price: string
  stock: string
  sku: string
  active: boolean
  quantity: string
}

/** "−2", "+1,50", "3" → cents (may be negative); empty → null; anything else → NaN. */
function parseSigned(text: string): number | null {
  const t = text.replace(/\s/g, '').replace('−', '-')
  if (!t || t === '+' || t === '-') return null
  const negative = t.startsWith('-')
  const cents = parsePrice(t.replace(/^[+-]/, ''))
  return cents === null ? null : negative ? -cents : cents
}

const signedInput = (cents: number | null) => (cents === null || cents === 0 ? '' : `${cents < 0 ? '−' : ''}${euroInput(Math.abs(cents))}`)
const field = 'h-[46px] rounded-xl border-mist px-3.5 text-[15px] tabular-nums md:text-[15px]'

export function VariantsTableStep(props: StepProps) {
  return props.product ? <VariantsTable {...props} product={props.product} /> : null
}

function VariantsTable({ product, complete, setReady }: StepProps & { product: Product }) {
  const { notify } = useFlow()
  const rows = React.useMemo(() => orderedVariants(product), [product])
  const allValues = product.options.flatMap((o) => o.values)
  const withQuantity = !!product.quantity && (needsFoodInfo(product.category) || asksCosmeticQuantity(product.category))
  const grouped = product.options.length > 1

  const [surcharges, setSurcharges] = React.useState<Record<string, string>>(() => Object.fromEntries(allValues.map((v) => [v.id, signedInput(v.surchargeCents)])))
  const [draft, setDraft] = React.useState<Record<string, RowDraft>>(() =>
    Object.fromEntries(
      rows.map((v) => [
        v.id,
        {
          price: v.priceCustom && v.priceCents !== null ? euroInput(v.priceCents) : '',
          stock: v.stock === null ? '' : String(v.stock),
          sku: v.sku,
          active: v.active,
          quantity: v.quantityAmount === null ? '' : decimalInput(v.quantityAmount),
        },
      ]),
    ),
  )
  const [bulkPrice, setBulkPrice] = React.useState('')
  const [bulkStock, setBulkStock] = React.useState('')
  const [tried, setTried] = React.useState(false)
  // Read after the first render: the server does not know the browser's session
  const [fresh, setFresh] = React.useState<Set<string>>(() => new Set())
  React.useEffect(() => setFresh(newVariants(product.id)), [product.id])
  const newMark = (id: string) => (fresh.has(id) ? <Badge variant="secondary" className="ml-2 shrink-0 rounded-full px-2 py-0 text-xs font-semibold">neu</Badge> : null)

  const liveOptions = React.useMemo(
    () => product.options.map((o) => ({ ...o, values: o.values.map((v) => ({ ...v, surchargeCents: parseSigned(surcharges[v.id] ?? '') })) })),
    [product.options, surcharges],
  )
  const suggested = (v: Variant) => suggestedPrice(product.priceCents, liveOptions, v.valueIds)
  const priceOf = (v: Variant) => (draft[v.id]?.price ? parsePrice(draft[v.id].price) : suggested(v))

  const values = {
    surcharges: allValues.map((v) => {
      const cents = parseSigned(surcharges[v.id] ?? '')
      return { valueId: v.id, cents: cents === 0 ? null : cents }
    }),
    variants: rows.map((v) => {
      const d = draft[v.id]
      return {
        id: v.id,
        priceCents: d.price ? (parsePrice(d.price) ?? Number.NaN) : null,
        stock: d.stock === '' ? null : Number(d.stock),
        sku: skuText(d.sku),
        active: d.active,
        quantityAmount: withQuantity && d.quantity ? (parseDecimal(d.quantity, 3) ?? Number.NaN) : null,
      }
    }),
  }
  const problems = stepProblems('varianten', values)
  const priceProblem = rows.some((v) => draft[v.id].active && !priceInRange(priceOf(v)))
  const surchargeProblem = values.surcharges.some((s) => Number.isNaN(s.cents))
  const ready = Object.keys(problems).length === 0 && !priceProblem && !surchargeProblem
  React.useEffect(() => setReady(ready), [ready, setReady])

  const active = rows.filter((v) => draft[v.id].active)
  const prices = active.map(priceOf).filter((p): p is number => p !== null && Number.isFinite(p))
  const stockTotal = active.reduce((n, v) => n + (Number(draft[v.id].stock) || 0), 0)
  const withoutStock = active.filter((v) => draft[v.id].stock === '').length

  const set = (id: string, patch: Partial<RowDraft>) => setDraft((d) => ({ ...d, [id]: { ...d[id], ...patch } }))

  function applyAll() {
    const price = parsePrice(bulkPrice)
    const stock = bulkStock === '' ? null : Number(bulkStock)
    if (bulkPrice && (price === null || !priceInRange(price))) return notify('Bitte gib einen Preis von 0,50 bis 10.000 € ein.')
    if (stock !== null && !(Number.isInteger(stock) && stock >= 0 && stock <= STOCK_MAX)) return notify(`Bitte gib einen Bestand von 0 bis ${STOCK_MAX.toLocaleString('de-DE')} ein.`)
    if (!bulkPrice && stock === null) return
    setDraft((d) => Object.fromEntries(Object.entries(d).map(([id, r]) => [id, { ...r, ...(bulkPrice ? { price: euroInput(price) } : {}), ...(stock !== null ? { stock: String(stock) } : {}) }])))
    setBulkPrice('')
    setBulkStock('')
    notify('Werte auf alle Varianten angewendet.')
  }

  function toggleGroup(list: Variant[]) {
    const anyOff = list.some((v) => !draft[v.id].active)
    setDraft((d) => ({ ...d, ...Object.fromEntries(list.map((v) => [v.id, { ...d[v.id], active: anyOff }])) }))
  }

  const groups: { key: string; title: string | null; list: Variant[] }[] = grouped
    ? product.options[0].values
        .map((value) => ({ key: value.id, title: `${product.options[0].name}: ${value.name}`, list: rows.filter((v) => v.valueIds[0] === value.id) }))
        .filter((g) => g.list.length)
    : [{ key: 'alle', title: null, list: rows }]
  const labelOf = (v: Variant) => valueNames(product.options, grouped ? v.valueIds.slice(1) : v.valueIds).join(' · ')
  const skuPlaceholder = (v: Variant) => skuSuggestion(product.name, valueNames(product.options, v.valueIds))
  const rowProblem = (v: Variant) => {
    const i = rows.indexOf(v)
    return problems[`variants.${i}.sku`] ?? problems[`variants.${i}.quantityAmount`] ?? problems[`variants.${i}.priceCents`] ?? null
  }

  return (
    <form
      id={FORM_ID}
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (ready) void complete(values)
      }}
      className="mx-auto w-full max-w-[900px]"
    >
      <ProductHeading title="Lege Preis und Bestand fest" />

      <div className="mt-6 flex flex-wrap gap-2 text-[15px]" aria-live="polite">
        {[
          variantsWord(rows.length),
          `${active.length} aktiv`,
          ...(prices.length ? [Math.min(...prices) === Math.max(...prices) ? formatEuro(prices[0]) : `${formatEuro(Math.min(...prices))} – ${formatEuro(Math.max(...prices))}`] : []),
          `Bestand gesamt: ${stockTotal}`,
        ].map((text) => (
          <span key={text} className="rounded-xl border border-[#dddddd] bg-snow px-[18px] py-3 font-semibold text-ink">
            {text}
          </span>
        ))}
        {withoutStock > 0 && <span className="rounded-xl border border-[#e0932a] bg-[#fff8ec] px-[18px] py-3 font-semibold text-ink">⚠ {withoutStock} ohne Bestand</span>}
      </div>
      <p className="mt-2.5 hidden text-sm text-pebble [@media(hover:hover)]:block">Tipp: Über einem Bestandsfeld scrollen ändert die Zahl (mit Shift in 10er-Schritten).</p>

      <Collapsible className="mt-[22px] border-y border-[#ebebeb] py-[18px]">
        {/* A fixed id (the area exists once per page): generated ids differed between server and browser */}
        <CollapsibleTrigger aria-controls="varianten-schneller" className="group flex w-full items-center gap-2 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="text-base font-semibold text-ink">Preise und Bestand schneller festlegen</span>
          <span className="text-sm text-pebble">Aufpreise, Werte für alle</span>
          <ChevronDown className="ml-auto h-5 w-5 text-ink transition-transform [transition-duration:200ms] group-data-[state=open]:rotate-180" aria-hidden="true" />
        </CollapsibleTrigger>
        <CollapsibleContent id="varianten-schneller" className="space-y-5 pt-5">
          {product.options.map((o) => (
            <div key={o.id}>
              <p className="text-[15px] font-semibold text-ink">Aufpreis je {o.name}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {o.values.map((v) => (
                  <label key={v.id} className="flex h-[46px] items-center gap-2 rounded-xl border border-[#b0b0b0] pl-3.5 pr-2 text-[15px] text-ink focus-within:border-ink">
                    {v.name}
                    <span className="text-pebble">+</span>
                    <Input
                      value={surcharges[v.id] ?? ''}
                      onChange={(e) => setSurcharges((s) => ({ ...s, [v.id]: e.target.value }))}
                      inputMode="decimal"
                      placeholder="0"
                      aria-label={`Aufpreis ${v.name}`}
                      aria-invalid={Number.isNaN(parseSigned(surcharges[v.id] ?? ''))}
                      className="h-8 w-[72px] rounded-lg border-mist px-2 text-right text-[15px] tabular-nums md:text-[15px]"
                    />
                    <span className="text-pebble">€</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
          {surchargeProblem && <Problem text="Bitte gib Aufpreise als Betrag an, z. B. 2,50 oder −1." />}
          <p className="max-w-[640px] text-sm text-pebble">
            Der Preis jeder Variante ergibt sich aus dem Basispreis{product.priceCents !== null ? ` (${formatEuro(product.priceCents)})` : ''} plus Aufpreisen. In der Tabelle kannst du ihn pro Variante überschreiben.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[15px] font-medium text-ink">Für alle setzen:</span>
            <Input value={bulkPrice} onChange={(e) => setBulkPrice(e.target.value)} inputMode="decimal" placeholder="Preis €" aria-label="Preis für alle" className={cn(field, 'w-[110px]')} />
            <Input value={bulkStock} onChange={(e) => setBulkStock(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="Bestand" aria-label="Bestand für alle" className={cn(field, 'w-[110px]')} />
            <Button type="button" variant="outline" onClick={applyAll} className="h-[46px] rounded-xl border-ink px-4 text-sm font-semibold">
              Anwenden
            </Button>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Computers and tablets: table */}
      <Table className="mt-[18px] hidden md:table">
        <TableHeader>
          <TableRow className="border-0 hover:bg-transparent">
            <TableHead className="h-auto px-0 py-2.5 text-xs font-semibold text-ink">Variante</TableHead>
            <TableHead className="h-auto py-2.5 pl-0 pr-2 text-xs font-semibold text-ink">Preis (€)</TableHead>
            <TableHead className="h-auto py-2.5 pl-0 pr-2 text-xs font-semibold text-ink">Bestand</TableHead>
            {withQuantity && <TableHead className="h-auto py-2.5 pl-0 pr-2 text-xs font-semibold text-ink">Füllmenge ({product.quantity?.unit})</TableHead>}
            <TableHead className="h-auto py-2.5 pl-0 pr-2 text-xs font-semibold text-ink">Artikelnummer</TableHead>
            <TableHead className="h-auto py-2.5 pl-0 pr-0 text-right text-xs font-semibold text-ink">Aktiv</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {groups.map((g) => (
            <React.Fragment key={g.key}>
              {g.title && (
                <TableRow className="border-0 hover:bg-transparent">
                  <TableCell colSpan={withQuantity ? 6 : 5} className="px-0 pb-2.5 pt-7">
                    <span className="text-lg font-semibold text-ink">{g.title}</span>
                    <span className="ml-3 text-sm text-pebble">{variantsWord(g.list.length)}</span>
                    <button type="button" onClick={() => toggleGroup(g.list)} className={cn(link, 'ml-2 text-sm')}>
                      Alle an/aus
                    </button>
                  </TableCell>
                </TableRow>
              )}
              {g.list.map((v) => {
                const d = draft[v.id]
                const problem = tried || d.price || d.sku ? rowProblem(v) : null
                return (
                  <TableRow key={v.id} className={cn('border-t border-[#ebebeb] hover:bg-transparent', !d.active && 'opacity-50')}>
                    <TableCell className="max-w-[220px] py-3.5 pl-0 pr-2 text-[15px] font-medium text-ink">
                      <span className="flex items-center">
                        <span className="truncate" title={variantLabel(product.options, v.valueIds)}>
                          {labelOf(v)}
                        </span>
                        {newMark(v.id)}
                      </span>
                      {problem && <span className="mt-1 block text-xs font-medium text-destructive">{problem}</span>}
                    </TableCell>
                    <TableCell className="py-3.5 pl-0 pr-2 align-top">
                      <PriceField variant={v} draft={d} suggested={suggested(v)} tried={tried} product={product} onChange={(price) => set(v.id, { price })} />
                    </TableCell>
                    <TableCell className="py-3.5 pl-0 pr-2 align-top">
                      <StockField value={d.stock} missing={d.active && d.stock === ''} onChange={(stock) => set(v.id, { stock })} label={`Bestand ${variantLabel(product.options, v.valueIds)}`} />
                    </TableCell>
                    {withQuantity && (
                      <TableCell className="py-3.5 pl-0 pr-2 align-top">
                        <Input
                          value={d.quantity}
                          onChange={(e) => set(v.id, { quantity: e.target.value })}
                          inputMode="decimal"
                          placeholder={product.quantity ? decimalInput(product.quantity.amount) : ''}
                          aria-label={`Füllmenge ${variantLabel(product.options, v.valueIds)}`}
                          className={cn(field, 'w-[96px]')}
                        />
                      </TableCell>
                    )}
                    <TableCell className="py-3.5 pl-0 pr-2 align-top">
                      <Input
                        value={d.sku}
                        onChange={(e) => set(v.id, { sku: e.target.value })}
                        placeholder={skuPlaceholder(v)}
                        aria-label={`Artikelnummer ${variantLabel(product.options, v.valueIds)}`}
                        maxLength={SKU_MAX}
                        className={cn(field, 'w-[150px] uppercase placeholder:normal-case placeholder:text-mist')}
                      />
                    </TableCell>
                    <TableCell className="py-3.5 pl-0 pr-0 text-right align-middle">
                      <Switch checked={d.active} onCheckedChange={(on) => set(v.id, { active: on })} aria-label={`${variantLabel(product.options, v.valueIds)} aktiv`} className="data-[state=checked]:bg-ink" />
                    </TableCell>
                  </TableRow>
                )
              })}
            </React.Fragment>
          ))}
        </TableBody>
      </Table>

      {/* Phones: one card per variant */}
      <div className="mt-4 md:hidden">
        {groups.map((g) => (
          <section key={g.key} aria-label={g.title ?? 'Varianten'}>
            {g.title && (
              <div className="flex flex-wrap items-baseline gap-x-3 pb-2 pt-6">
                <h2 className="text-lg font-semibold text-ink">{g.title}</h2>
                <span className="text-sm text-pebble">{variantsWord(g.list.length)}</span>
                <button type="button" onClick={() => toggleGroup(g.list)} className={cn(link, 'ml-auto text-sm')}>
                  Alle an/aus
                </button>
              </div>
            )}
            <ul className="space-y-3">
              {g.list.map((v) => {
                const d = draft[v.id]
                const problem = tried || d.price || d.sku ? rowProblem(v) : null
                return (
                  <li key={v.id} className={cn('rounded-2xl border border-[#ebebeb] p-4 transition-opacity', !d.active && 'opacity-60')}>
                    <div className="flex items-center gap-3">
                      <p className="flex min-w-0 flex-1 items-center text-[15px] font-semibold text-ink">
                        <span className="truncate">{labelOf(v)}</span>
                        {newMark(v.id)}
                      </p>
                      <Switch checked={d.active} onCheckedChange={(on) => set(v.id, { active: on })} aria-label={`${variantLabel(product.options, v.valueIds)} aktiv`} className="data-[state=checked]:bg-ink" />
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <label className="text-xs font-semibold text-ink">
                        Preis (€)
                        <PriceField variant={v} draft={d} suggested={suggested(v)} tried={tried} product={product} onChange={(price) => set(v.id, { price })} wide />
                      </label>
                      <label className="text-xs font-semibold text-ink">
                        Bestand
                        <StockField value={d.stock} missing={d.active && d.stock === ''} onChange={(stock) => set(v.id, { stock })} label={`Bestand ${variantLabel(product.options, v.valueIds)}`} wide />
                      </label>
                      {withQuantity && (
                        <label className="text-xs font-semibold text-ink">
                          Füllmenge ({product.quantity?.unit})
                          <Input
                            value={d.quantity}
                            onChange={(e) => set(v.id, { quantity: e.target.value })}
                            inputMode="decimal"
                            placeholder={product.quantity ? decimalInput(product.quantity.amount) : ''}
                            aria-label={`Füllmenge ${variantLabel(product.options, v.valueIds)}`}
                            className={cn(field, 'mt-1 w-full')}
                          />
                        </label>
                      )}
                      <label className={cn('text-xs font-semibold text-ink', !withQuantity && 'col-span-2')}>
                        Artikelnummer
                        <Input value={d.sku} onChange={(e) => set(v.id, { sku: e.target.value })} placeholder={skuPlaceholder(v)} maxLength={SKU_MAX} aria-label={`Artikelnummer ${variantLabel(product.options, v.valueIds)}`} className={cn(field, 'mt-1 w-full uppercase placeholder:normal-case placeholder:text-mist')} />
                      </label>
                    </div>
                    {problem && <p className="mt-2 text-xs font-medium text-destructive">{problem}</p>}
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>

      {!active.length && <Problem text={NEEDS_ACTIVE} />}
      {tried && !ready && active.length > 0 && <Problem text={withoutStock ? 'Bitte gib für jede aktive Variante einen Bestand an.' : 'Bitte prüfe die markierten Angaben.'} />}
    </form>
  )
}

/** Price of a variant: empty follows base price + surcharges (shown grey), typed in overrides it. */
function PriceField({
  variant,
  draft,
  suggested,
  tried,
  product,
  onChange,
  wide,
}: {
  variant: Variant
  draft: RowDraft
  suggested: number | null
  tried: boolean
  product: Product
  onChange: (price: string) => void
  wide?: boolean
}) {
  const label = `Preis ${variantLabel(product.options, variant.valueIds)}`
  const typed = draft.price ? parsePrice(draft.price) : null
  const price = draft.price ? typed : suggested
  const bad = draft.active && (draft.price ? !priceInRange(typed) : tried && !priceInRange(suggested))
  const amount = product.quantity ? (draft.quantity ? parseDecimal(draft.quantity, 3) : null) ?? product.quantity.amount : null
  const base = product.quantity && price !== null && Number.isFinite(price) && amount ? basePriceText(price, { amount, unit: product.quantity.unit }) : null
  return (
    <>
      <Input
        value={draft.price}
        onChange={(e) => onChange(e.target.value)}
        inputMode="decimal"
        placeholder={suggested !== null ? euroInput(suggested) : '0,00'}
        aria-label={label}
        aria-invalid={bad}
        className={cn(field, wide ? 'mt-1 w-full' : 'w-[110px]', 'placeholder:text-pebble', bad && 'border-destructive')}
      />
      {base && <span className="mt-1 block text-xs font-normal text-pebble">{base}</span>}
    </>
  )
}

/** Stock of a variant; the mouse wheel changes it too (prototype), with a small "+3". */
function StockField({ value, missing, onChange, label, wide }: { value: string; missing: boolean; onChange: (value: string) => void; label: string; wide?: boolean }) {
  const box = React.useRef<HTMLDivElement>(null)
  const bubble = useBubble()
  useWheelCount(box, false, (step) => {
    const from = Number.parseInt(value, 10) || 0
    const to = Math.min(STOCK_MAX, Math.max(0, from + step))
    if (to === from && value !== '') return
    onChange(String(to))
    bubble.show(to - from || step)
  })
  return (
    <div ref={box} className={cn('relative', wide ? 'mt-1' : 'w-[110px]')}>
      {bubble.element}
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 4))}
        inputMode="numeric"
        placeholder="Stück"
        aria-label={label}
        aria-invalid={missing}
        className={cn(field, 'w-full cursor-ns-resize', missing && 'border-[#e0932a] bg-[#fff8ec]')}
      />
    </div>
  )
}
