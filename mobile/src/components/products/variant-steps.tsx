import { Image } from 'expo-image'
import { ArrowDown, ArrowUp, Check, ImageIcon, Pencil, Trash2, X } from 'lucide-react-native'
import * as React from 'react'
import { AccessibilityInfo, Pressable, View } from 'react-native'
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
  PHOTOS_ONE_OPTION,
  PREVIEW_COMBOS,
  priceInRange,
  recommendation,
  SKU_MAX,
  skuSuggestion,
  skuText,
  suggestedPrice,
  TOO_MANY_OPTIONS,
  valueNames,
  valueSuggestions,
  VALUES_MAX,
  variantLabel,
  variantQuantity,
  variantsWord,
  VARIANTS_MAX,
  VARIANTS_WARN,
  type OptionSuggestion,
} from '@shared/products/variants'
import { euroInput, formatEuro } from '@shared/shop-editor/shipping'
import { Note } from '@/components/shop-editor/frame'
import { OnOff } from '@/components/shop-editor/pickers'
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
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'
import { ChoiceTile, Heading, Problem, TextField } from './blocks'
import { newVariants } from './new-variants'
import { useStep, type StepProps } from './step'

/**
 * PROJ-11 (App): The pages of the section "Varianten", with the same rules as the website:
 * the question whether there are several versions, the attributes with their values, and
 * price, stock, article number and "aktiv" of every variant.
 */

// --- Helpers ------------------------------------------------------------------------------------

let seq = 0
/** Attributes and values not saved yet get a temporary id (sent as null). */
const tempId = () => `neu:${++seq}`
const isNew = (id: string) => id.startsWith('neu:')
const clone = (options: readonly VariantOption[]): VariantOption[] => options.map((o) => ({ ...o, values: o.values.map((v) => ({ ...v })) }))
const lower = (s: string) => s.toLocaleLowerCase('de-DE')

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

/** For a published product: what saving the attributes does to the variants (asked before), or null. */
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

function Chip({ label, on, onPress, a11y }: { label: string; on?: boolean; onPress: () => void; a11y?: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11y ?? label}
      accessibilityState={{ selected: on }}
      className={cn('min-h-9 justify-center rounded-full border px-3 active:scale-95', on ? 'border-2 border-ink bg-paper px-[11px]' : 'border-linen')}
    >
      <Text className={cn('text-sm text-ink', on && 'font-medium')}>{label}</Text>
    </Pressable>
  )
}

function SmallButton({ icon, label, onPress, disabled }: { icon: typeof Check; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      hitSlop={4}
      className={cn('h-10 w-10 items-center justify-center rounded-full active:bg-paper', disabled && 'opacity-30')}
    >
      <Icon as={icon} size={18} className="text-ink" />
    </Pressable>
  )
}

function Ask({ open, title, text, action, onAction, onClose }: { open: boolean; title: string; text: string; action: string; onAction: () => void; onClose: () => void }) {
  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{text}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>
            <Text>Abbrechen</Text>
          </AlertDialogCancel>
          <AlertDialogAction
            onPress={() => {
              onClose()
              onAction()
            }}
          >
            <Text>{action}</Text>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

// --- "Gibt es dein Produkt in mehreren Ausführungen?" --------------------------------------------

export function HasVariantsStep({ product, register, complete }: StepProps) {
  const [value, setValue] = React.useState<boolean | null>(product?.hasVariants ?? null)
  const [asking, setAsking] = React.useState<null | 'weg' | 'neu'>(null)
  const had = !!product && usesVariants(product) && product.variants.length > 0
  const published = !!product && product.status !== 'entwurf'
  useStep(register, {
    values: { hasVariants: value },
    ready: value !== null,
    submit: () => {
      if (value === null) return
      if (value === false && had) return setAsking('weg')
      if (value === true && published && !usesVariants(product!)) return setAsking('neu')
      void complete({ hasVariants: value })
    },
  })
  return (
    <View>
      <Heading title="Gibt es dein Produkt in mehreren Ausführungen?">Zum Beispiel in verschiedenen Farben, Größen oder Düften.</Heading>
      <View className="gap-3" accessibilityRole="radiogroup" accessibilityLabel="Ausführungen">
        <ChoiceTile label="Nein, nur eine Ausführung" on={value === false} onPress={() => setValue(false)} className="justify-center" />
        <ChoiceTile label="Ja, mit Varianten" on={value === true} onPress={() => setValue(true)} className="justify-center" />
      </View>
      <Ask
        open={asking !== null}
        title={asking === 'weg' ? 'Varianten entfernen?' : 'Auf Varianten umstellen?'}
        text={
          asking === 'weg'
            ? `Alle ${product?.variants.length ?? 0} Varianten werden entfernt. Preis und Bestand legst du danach für das ganze Produkt fest.`
            : 'Dein bisheriger Preis wird zum Basispreis. Den Bestand legst du danach je Variante fest. Bis dahin ist dein Produkt ein Entwurf.'
        }
        action={asking === 'weg' ? 'Varianten entfernen' : 'Umstellen'}
        onAction={() => void complete({ hasVariants: value })}
        onClose={() => setAsking(null)}
      />
    </View>
  )
}

// --- "Welche Ausführungen gibt es?" ---------------------------------------------------------------

export function OptionsStep({ product, register, complete }: StepProps) {
  const [options, setOptions] = React.useState<VariantOption[]>(() => clone(product?.options ?? []))
  const [editing, setEditing] = React.useState<{ id: string | null; preset?: string } | null>(null)
  const [photosFor, setPhotosFor] = React.useState<string | null>(null)
  const [note, setNote] = React.useState<string | null>(null)
  const [warning, setWarning] = React.useState<string | null>(null)

  const suggestions = React.useMemo(() => (product ? optionSuggestions(product) : []), [product])
  const values = optionsPayload(options)
  const key = JSON.stringify(values)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const problems = React.useMemo(() => stepProblems('merkmale', values), [key])
  const count = comboCount(options)
  const list = combos(options)
  const reco = options.length < 2 ? recommendation(suggestions, options) : []
  const quick = suggestions.filter((s) => !hasName(options, s.name)).slice(0, 6)

  useStep(register, {
    values,
    ready: Object.keys(problems).length === 0 && editing === null && photosFor === null,
    submit: () => {
      const text = product ? changeWarning(product, options) : null
      if (text) return setWarning(text)
      void complete(values)
    },
  })

  function openNew(preset?: string) {
    if (options.length >= OPTIONS_MAX) return setNote(TOO_MANY_OPTIONS)
    setNote(null)
    setEditing({ id: null, preset })
  }

  function applyRecommendation() {
    const room = OPTIONS_MAX - options.length
    const added = reco.slice(0, room).map((r) => ({ id: tempId(), name: r.name, photos: false, values: r.values.map((v) => ({ id: tempId(), name: v, surchargeCents: null, imageId: null })) }))
    setOptions((l) => [...l, ...added])
    AccessibilityInfo.announceForAccessibility('Empfehlung übernommen. Du kannst jedes Attribut noch anpassen.')
  }

  function move(id: string, by: -1 | 1) {
    setOptions((l) => {
      const i = l.findIndex((o) => o.id === id)
      const j = i + by
      if (i < 0 || j < 0 || j >= l.length) return l
      const next = [...l]
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })
  }

  function applyPhotos(optionId: string, map: Record<string, string | null>) {
    setOptions((l) =>
      l.map((o) =>
        o.id === optionId
          ? { ...o, photos: Object.values(map).some(Boolean), values: o.values.map((v) => ({ ...v, imageId: map[v.id] ?? null })) }
          : Object.values(map).some(Boolean)
            ? { ...o, photos: false, values: o.values.map((v) => ({ ...v, imageId: null })) }
            : o,
      ),
    )
    setPhotosFor(null)
  }

  const edited = editing?.id ? options.find((o) => o.id === editing.id) : undefined
  const photoOption = photosFor ? options.find((o) => o.id === photosFor) : undefined

  return (
    <View className="gap-5">
      <Heading title="Welche Ausführungen gibt es?">
        Wähle Attribute wie Farbe oder Größe. Daraus entstehen deine Varianten. {suggestions.length ? 'Die Vorschläge basieren auf deinen Produktdaten.' : 'Zu deinen Angaben gibt es keine Vorschläge. Lege eigene an.'}
      </Heading>

      {reco.length > 0 && !editing && (
        <View className="gap-3 rounded-2xl border border-linen bg-snow p-5">
          <Text role="heading" className="text-lg font-semibold text-ink">
            Empfehlung für dein Produkt
          </Text>
          {reco.map((r) => (
            <View key={r.name} className="gap-0.5">
              <Text className="text-base font-semibold text-ink">{r.name}</Text>
              <Text className="text-[15px] text-pebble">{r.values.join(' · ')}</Text>
              <Text className="text-xs text-pebble">Passt, weil: {r.why.join(' · ')}</Text>
            </View>
          ))}
          <Button variant="brand" onPress={applyRecommendation} className="mt-1 h-11 self-start rounded-lg px-4">
            <Text className="text-sm font-semibold">Empfehlung übernehmen</Text>
          </Button>
          <Text className="text-xs text-pebble">Danach kannst du alles anpassen.</Text>
        </View>
      )}

      {editing ? (
        <OptionEditor
          key={editing.id ?? `neu-${editing.preset ?? ''}`}
          initial={edited}
          preset={editing.preset}
          others={options.filter((o) => o.id !== editing.id)}
          suggestions={suggestions}
          onSave={(option) => {
            setOptions((l) => (l.some((o) => o.id === option.id) ? l.map((o) => (o.id === option.id ? option : o)) : [...l, option]))
            setEditing(null)
          }}
          onClose={() => setEditing(null)}
        />
      ) : photoOption && product ? (
        <PhotoPicker key={photoOption.id} option={photoOption} product={product} other={options.find((o) => o.id !== photoOption.id && o.photos)} onSave={(map) => applyPhotos(photoOption.id, map)} onClose={() => setPhotosFor(null)} />
      ) : (
        <>
          {options.length > 0 && (
            <View accessibilityLabel="Deine Attribute" className="border-t border-linen">
              {options.map((o, i) => (
                <View key={o.id} className="gap-2 border-b border-linen py-4">
                  <View className="flex-row items-start gap-2">
                    <View className="min-w-0 flex-1">
                      <Text className="text-lg font-semibold text-ink">{o.name}</Text>
                      <Text className="mt-1 text-[15px] text-pebble">
                        <Text className="text-[15px] font-medium text-ink">{o.values.length === 1 ? '1 Wert' : `${o.values.length} Werte`}</Text> · {o.values.map((v) => v.name).join(' · ')}
                      </Text>
                    </View>
                    <SmallButton icon={Pencil} label={`${o.name} bearbeiten`} onPress={() => setEditing({ id: o.id })} />
                  </View>
                  {o.photos && product && (
                    <View className="flex-row gap-1.5" accessibilityLabel="Fotos der Werte">
                      {o.values
                        .filter((v) => v.imageId)
                        .map((v) => {
                          const image = product.images.find((img) => img.id === v.imageId)
                          return image ? (
                            <View key={v.id} className="h-8 w-8 overflow-hidden rounded-md bg-paper">
                              <Image source={{ uri: image.url, cacheKey: image.id }} style={{ width: '100%', height: '100%' }} contentFit="cover" accessibilityLabel={v.name} />
                            </View>
                          ) : null
                        })}
                    </View>
                  )}
                  <View className="flex-row items-center">
                    {!!product?.images.length && <SmallButton icon={ImageIcon} label={`Fotos zuordnen für ${o.name}`} onPress={() => setPhotosFor(o.id)} />}
                    <SmallButton icon={ArrowUp} label={`${o.name} nach oben`} disabled={i === 0} onPress={() => move(o.id, -1)} />
                    <SmallButton icon={ArrowDown} label={`${o.name} nach unten`} disabled={i === options.length - 1} onPress={() => move(o.id, 1)} />
                    <SmallButton icon={Trash2} label={`${o.name} entfernen`} onPress={() => setOptions((l) => l.filter((x) => x.id !== o.id))} />
                  </View>
                </View>
              ))}
            </View>
          )}

          {quick.length > 0 && options.length < OPTIONS_MAX && (
            <View className="flex-row flex-wrap gap-2">
              {quick.map((s) => (
                <Chip key={s.name} label={`＋ ${s.name}`} a11y={`${s.name} hinzufügen`} onPress={() => openNew(s.name)} />
              ))}
            </View>
          )}
          <Button variant="outline" onPress={() => openNew()} className="h-11 self-start rounded-lg border-ink px-4">
            <Text className="text-sm font-semibold text-ink">＋ Attribut hinzufügen</Text>
          </Button>
          {note && <Problem text={note} />}

          {list.length > 0 && (
            <View className="gap-2 rounded-2xl bg-paper p-4" accessibilityLiveRegion="polite">
              <Text className="text-base font-semibold text-ink">{count > VARIANTS_MAX ? `Das wären ${count} Varianten` : `Ergibt ${variantsWord(count)}`}</Text>
              <View className="flex-row flex-wrap gap-1.5">
                {list.slice(0, PREVIEW_COMBOS).map((c) => (
                  <View key={c.join('|')} className="rounded-full bg-snow px-2.5 py-1">
                    <Text className="text-[13px] text-ink">{variantLabel(options, c)}</Text>
                  </View>
                ))}
                {count > PREVIEW_COMBOS && <Text className="px-1 py-1 text-[13px] text-pebble">+{Math.min(count, VARIANTS_MAX) - PREVIEW_COMBOS} weitere</Text>}
              </View>
              {count > VARIANTS_WARN && count <= VARIANTS_MAX && <Text className="text-sm font-medium text-ink">{MANY_VARIANTS}</Text>}
              {count > VARIANTS_MAX && <Problem text={`Höchstens ${VARIANTS_MAX} Varianten. Bitte wähle weniger Werte.`} />}
              {count > 0 && count < 2 && <Text className="text-sm text-pebble">Gib einem Attribut mindestens 2 Werte, damit Varianten entstehen.</Text>}
            </View>
          )}
        </>
      )}

      <Ask open={warning !== null} title="Varianten ändern?" text={warning ?? ''} action="Ändern" onAction={() => void complete(values)} onClose={() => setWarning(null)} />
    </View>
  )
}

/** "Attribut hinzufügen / bearbeiten" on the page itself: name, values (suggestions and own) and their order. */
function OptionEditor({
  initial,
  preset,
  others,
  suggestions,
  onSave,
  onClose,
}: {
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
  /** Values removed while editing come back with their id (price, stock and photo stay) */
  const removed = React.useRef(new Map<string, VariantValue>())

  const cleanName = optionText(name, OPTION_NAME_MAX)
  const duplicate = !!cleanName && hasName(others, cleanName)
  const names = suggestions.filter((s) => !hasName(others, s.name)).slice(0, 8)
  const suggested = cleanName ? valueSuggestions(suggestions, cleanName).slice(0, 12) : []
  const chosen = (v: string) => hasName(values, v)
  const canSave = !!cleanName && !duplicate && (values.length > 0 || !!optionText(own))

  function add(raw: string): boolean {
    const text = optionText(raw)
    if (!text) {
      if (raw.trim()) setProblem('Bitte höchstens 30 Zeichen, ohne # und spitze Klammern.')
      return false
    }
    if (chosen(text)) {
      setProblem(`„${text}“ gibt es schon.`)
      return false
    }
    if (values.length >= VALUES_MAX) {
      setProblem(`Höchstens ${VALUES_MAX} Werte pro Attribut.`)
      return false
    }
    setProblem(null)
    const back = removed.current.get(lower(text))
    setValues((l) => [...l, back ?? { id: tempId(), name: text, surchargeCents: null, imageId: null }])
    return true
  }

  function remove(value: VariantValue) {
    if (!isNew(value.id)) removed.current.set(lower(value.name), value)
    setValues((l) => l.filter((v) => v.id !== value.id))
  }

  function moveValue(i: number, by: -1 | 1) {
    setValues((l) => {
      const j = i + by
      if (j < 0 || j >= l.length) return l
      const next = [...l]
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })
  }

  function save() {
    if (!cleanName || duplicate) return
    const extra = own.trim() ? [own] : []
    const all = [...values]
    for (const raw of extra) {
      const text = optionText(raw)
      if (text && !hasName(all, text)) all.push(removed.current.get(lower(text)) ?? { id: tempId(), name: text, surchargeCents: null, imageId: null })
    }
    if (!all.length) return
    onSave({ id: initial?.id ?? tempId(), name: cleanName, photos: initial?.photos ?? false, values: all.slice(0, VALUES_MAX) })
  }

  return (
    <View className="gap-4 rounded-2xl border border-ink p-4">
      <Text role="heading" className="text-lg font-semibold text-ink">
        {initial ? 'Attribut bearbeiten' : 'Attribut hinzufügen'}
      </Text>
      <TextField label="Name des Attributs" value={name} onChange={setName} placeholder="z. B. Farbe oder Größe" maxLength={OPTION_NAME_MAX + 5} problem={duplicate ? 'Dieses Attribut gibt es schon.' : undefined} />
      {names.length > 0 && (
        <View className="flex-row flex-wrap gap-2">
          {names.map((s) => (
            <Chip key={s.name} label={s.name} on={!!cleanName && lower(s.name) === lower(cleanName)} onPress={() => setName(s.name)} />
          ))}
        </View>
      )}
      {cleanName && (
        <View className="gap-3">
          <Text className="text-base font-semibold text-ink">Welche Werte gibt es?</Text>
          {suggested.length > 0 && (
            <View className="flex-row flex-wrap gap-2">
              {suggested.map((v) => (
                <Chip
                  key={v}
                  label={chosen(v) ? `✓ ${v}` : v}
                  a11y={v}
                  on={chosen(v)}
                  onPress={() => {
                    const found = values.find((x) => lower(x.name) === lower(v))
                    if (found) remove(found)
                    else add(v)
                  }}
                />
              ))}
            </View>
          )}
          <TextField
            label="Eigener Wert"
            value={own}
            onChange={(text) => {
              if (text.endsWith(',')) {
                if (add(text.slice(0, -1))) setOwn('')
              } else setOwn(text)
            }}
            onSubmitEditing={() => add(own) && setOwn('')}
            submitBehavior="submit"
            returnKeyType="done"
            placeholder="Eingeben und mit Fertig oder Komma hinzufügen"
            maxLength={40}
          />
          {problem && <Problem text={problem} />}
          {values.length > 0 && (
            <View className="border-t border-linen">
              {values.map((v, i) => (
                <View key={v.id} className="min-h-12 flex-row items-center gap-1 border-b border-linen">
                  <Text className="flex-1 text-[15px] text-ink">{v.name}</Text>
                  <SmallButton icon={ArrowUp} label={`${v.name} nach vorn`} disabled={i === 0} onPress={() => moveValue(i, -1)} />
                  <SmallButton icon={ArrowDown} label={`${v.name} nach hinten`} disabled={i === values.length - 1} onPress={() => moveValue(i, 1)} />
                  <SmallButton icon={X} label={`${v.name} entfernen`} onPress={() => remove(v)} />
                </View>
              ))}
            </View>
          )}
          <Text className="text-sm text-pebble">
            {values.length} von {VALUES_MAX} Werten
          </Text>
        </View>
      )}
      <View className="flex-row justify-end gap-3">
        <Button variant="outline" onPress={onClose} className="h-11 rounded-lg border-linen px-4">
          <Text className="text-sm font-semibold text-ink">Abbrechen</Text>
        </Button>
        <Button variant="brand" disabled={!canSave} onPress={save} className="h-11 rounded-lg px-4">
          <Text className="text-sm font-semibold">Übernehmen</Text>
        </Button>
      </View>
    </View>
  )
}

/** "Fotos zuordnen": one of the product's photos per value (no new upload). */
function PhotoPicker({ option, product, other, onSave, onClose }: { option: VariantOption; product: Product; other?: VariantOption; onSave: (map: Record<string, string | null>) => void; onClose: () => void }) {
  const [map, setMap] = React.useState<Record<string, string | null>>(() => Object.fromEntries(option.values.map((v) => [v.id, v.imageId])))
  const [confirm, setConfirm] = React.useState(false)
  const any = Object.values(map).some(Boolean)
  return (
    <View className="gap-4 rounded-2xl border border-ink p-4">
      <Text role="heading" className="text-lg font-semibold text-ink">
        Fotos für {option.name}
      </Text>
      <Text className="text-sm text-pebble">Wähle für jeden Wert eines deiner Produktfotos. Freiwillig.</Text>
      {other && <Note>{`${PHOTOS_ONE_OPTION} Die Fotos bei „${other.name}“ werden dabei entfernt.`}</Note>}
      {option.values.map((v) => (
        <View key={v.id} className="gap-2">
          <Text className="text-[15px] font-medium text-ink">{v.name}</Text>
          <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup" accessibilityLabel={`Foto für ${v.name}`}>
            {product.images.map((img, i) => {
              const on = map[v.id] === img.id
              return (
                <Pressable
                  key={img.id}
                  onPress={() => setMap((m) => ({ ...m, [v.id]: on ? null : img.id }))}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  aria-checked={on}
                  accessibilityLabel={`Foto ${i + 1} für ${v.name}`}
                  className={cn('h-14 w-14 overflow-hidden rounded-lg border-2', on ? 'border-ink' : 'border-transparent')}
                >
                  <Image source={{ uri: img.url, cacheKey: img.id }} style={{ width: '100%', height: '100%' }} contentFit="cover" accessible={false} />
                </Pressable>
              )
            })}
          </View>
        </View>
      ))}
      <View className="flex-row justify-end gap-3">
        <Button variant="outline" onPress={onClose} className="h-11 rounded-lg border-linen px-4">
          <Text className="text-sm font-semibold text-ink">Abbrechen</Text>
        </Button>
        <Button variant="brand" onPress={() => (other && any ? setConfirm(true) : onSave(map))} className="h-11 rounded-lg px-4">
          <Text className="text-sm font-semibold">Übernehmen</Text>
        </Button>
      </View>
      <Ask open={confirm} title="Fotos zu einem anderen Attribut?" text={`${PHOTOS_ONE_OPTION} Die Fotos bei „${other?.name ?? ''}“ werden dabei entfernt.`} action="Wechseln" onAction={() => onSave(map)} onClose={() => setConfirm(false)} />
    </View>
  )
}

// --- "Lege Preis und Bestand fest" ------------------------------------------------------------------

interface RowDraft {
  price: string
  stock: string
  sku: string
  active: boolean
  quantity: string
}

const parseSigned = (text: string): number | null => {
  const t = text.trim().replace(/^\+/, '')
  if (!t) return null
  const minus = t.startsWith('-') || t.startsWith('−')
  const cents = parsePrice(t.replace(/^[-−]/, ''))
  return cents === null ? Number.NaN : minus ? -cents : cents
}
const signedInput = (cents: number | null) => (cents === null ? '' : `${cents < 0 ? '−' : ''}${euroInput(Math.abs(cents))}`)
const digits = (t: string) => t.replace(/\D/g, '').slice(0, 4)

export function VariantsTableStep(props: StepProps) {
  return props.product ? <VariantsTable {...props} product={props.product} /> : null
}

function VariantsTable({ product, register, complete }: StepProps & { product: Product }) {
  const rows = React.useMemo(() => orderedVariants(product), [product])
  const allValues = product.options.flatMap((o) => o.values)
  const withQuantity = !!product.quantity && (needsFoodInfo(product.category) || asksCosmeticQuantity(product.category))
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
  const [quick, setQuick] = React.useState(false)
  const [bulkPrice, setBulkPrice] = React.useState('')
  const [bulkStock, setBulkStock] = React.useState('')
  const [bulkNote, setBulkNote] = React.useState<string | null>(null)
  const [tried, setTried] = React.useState(false)
  const fresh = newVariants(product.id)

  const liveOptions = product.options.map((o) => ({ ...o, values: o.values.map((v) => ({ ...v, surchargeCents: parseSigned(surcharges[v.id] ?? '') })) }))
  const suggested = (valueIds: string[]) => suggestedPrice(product.priceCents, liveOptions, valueIds)
  const priceOf = (id: string, valueIds: string[]) => (draft[id]?.price ? parsePrice(draft[id].price) : suggested(valueIds))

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
  const key = JSON.stringify(values)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const problems = React.useMemo(() => stepProblems('varianten', values), [key])
  const active = rows.filter((v) => draft[v.id].active)
  const priceProblem = active.some((v) => !priceInRange(priceOf(v.id, v.valueIds)))
  const surchargeProblem = values.surcharges.some((s) => Number.isNaN(s.cents))
  const ready = Object.keys(problems).length === 0 && !priceProblem && !surchargeProblem

  useStep(register, {
    values,
    ready,
    submit: () => {
      setTried(true)
      if (ready) void complete(values)
    },
  })

  const prices = active.map((v) => priceOf(v.id, v.valueIds)).filter((p): p is number => p !== null && Number.isFinite(p))
  const stockTotal = active.reduce((n, v) => n + (Number(draft[v.id].stock) || 0), 0)
  const withoutStock = active.filter((v) => draft[v.id].stock === '').length
  const set = (id: string, patch: Partial<RowDraft>) => setDraft((d) => ({ ...d, [id]: { ...d[id], ...patch } }))

  function applyAll() {
    const price = parsePrice(bulkPrice)
    const stock = bulkStock === '' ? null : Number(bulkStock)
    if (bulkPrice && (price === null || !priceInRange(price))) return setBulkNote('Bitte gib einen Preis von 0,50 bis 10.000 € ein.')
    if (stock !== null && !(Number.isInteger(stock) && stock >= 0 && stock <= STOCK_MAX)) return setBulkNote(`Bitte gib einen Bestand von 0 bis ${STOCK_MAX.toLocaleString('de-DE')} ein.`)
    if (!bulkPrice && stock === null) return
    setDraft((d) => Object.fromEntries(Object.entries(d).map(([id, r]) => [id, { ...r, ...(bulkPrice ? { price: euroInput(price) } : {}), ...(stock !== null ? { stock: String(stock) } : {}) }])))
    setBulkPrice('')
    setBulkStock('')
    setBulkNote('Werte auf alle Varianten angewendet.')
    AccessibilityInfo.announceForAccessibility('Werte auf alle Varianten angewendet.')
  }

  function rowProblem(id: string, valueIds: string[]): string | null {
    const d = draft[id]
    if (!d.active) return null
    const p = priceOf(id, valueIds)
    if (d.price && (p === null || !priceInRange(p))) return 'Preis von 0,50 bis 10.000 €'
    if (!d.price && p === null) return 'Preis fehlt'
    if (!d.price && p !== null && !priceInRange(p)) return 'Vorschlag außerhalb 0,50 bis 10.000 €, bitte Preis eintragen'
    if (d.stock === '') return 'Bestand fehlt'
    const i = rows.findIndex((r) => r.id === id)
    return problems[`variants.${i}.sku`] ?? problems[`variants.${i}.quantityAmount`] ?? problems[`variants.${i}.stock`] ?? null
  }

  const groups = product.options.length > 1 ? product.options[0].values.map((v) => ({ value: v, list: rows.filter((r) => r.valueIds[0] === v.id) })) : [{ value: null, list: rows }]

  return (
    <View className="gap-5">
      <Heading title="Lege Preis und Bestand fest">Preise sind Endpreise inklusive Umsatzsteuer. Ohne eigenen Preis gilt der Basispreis plus Aufpreis.</Heading>

      <View className="rounded-2xl bg-paper p-4" accessibilityLiveRegion="polite">
        <Text className="text-[15px] font-medium text-ink">
          {variantsWord(rows.length)} · {active.length} aktiv{prices.length ? ` · ${formatEuro(Math.min(...prices))}${Math.min(...prices) !== Math.max(...prices) ? ` – ${formatEuro(Math.max(...prices))}` : ''}` : ''}
        </Text>
        <Text className="mt-0.5 text-sm text-pebble">
          Bestand gesamt: {stockTotal.toLocaleString('de-DE')}
          {withoutStock ? ` · ⚠ ${withoutStock} ohne Bestand` : ''}
        </Text>
        {active.length === 0 && <Problem text={NEEDS_ACTIVE} />}
      </View>

      <View className="border-y border-linen">
        <Pressable onPress={() => setQuick(!quick)} accessibilityRole="button" accessibilityState={{ expanded: quick }} className="min-h-14 flex-row items-center justify-between gap-3 py-3">
          <View className="flex-1">
            <Text className="text-base font-semibold text-ink">Preise und Bestand schneller festlegen</Text>
            <Text className="text-sm text-pebble">Aufpreise, Werte für alle</Text>
          </View>
          <Text className="text-xl text-ink">{quick ? '−' : '+'}</Text>
        </Pressable>
        {quick && (
          <View className="gap-5 pb-5">
            {product.options.map((o) => (
              <View key={o.id} className="gap-2">
                <Text className="text-[15px] font-semibold text-ink">Aufpreis je {o.name}</Text>
                {o.values.map((v) => (
                  <View key={v.id} className="flex-row items-center gap-3">
                    <Text className="flex-1 text-[15px] text-ink">{v.name}</Text>
                    <Input
                      accessibilityLabel={`Aufpreis ${v.name}`}
                      value={surcharges[v.id] ?? ''}
                      onChangeText={(t) => setSurcharges((s) => ({ ...s, [v.id]: t }))}
                      keyboardType="numbers-and-punctuation"
                      placeholder="+0,00"
                      placeholderTextColor="#6a6a6a"
                      className={cn('h-11 w-28 rounded-md border-mist px-3 text-right text-base text-ink', Number.isNaN(parseSigned(surcharges[v.id] ?? '')) && 'border-destructive')}
                    />
                    <Text className="text-base text-pebble">€</Text>
                  </View>
                ))}
              </View>
            ))}
            <View className="gap-2">
              <Text className="text-[15px] font-semibold text-ink">Für alle setzen</Text>
              <View className="flex-row gap-3">
                <TextField label="Preis für alle" value={bulkPrice} onChange={setBulkPrice} keyboardType="decimal-pad" suffix="€" className="flex-1" />
                <TextField label="Bestand für alle" value={bulkStock} onChange={(t) => setBulkStock(digits(t))} keyboardType="number-pad" className="flex-1" />
              </View>
              <Button variant="outline" onPress={applyAll} className="h-11 self-start rounded-lg border-ink px-4">
                <Text className="text-sm font-semibold text-ink">Anwenden</Text>
              </Button>
              {bulkNote && <Text className="text-sm text-pebble">{bulkNote}</Text>}
            </View>
          </View>
        )}
      </View>

      {groups.map((g) => (
        <View key={g.value?.id ?? 'alle'} className="gap-3">
          {g.value && (
            <View className="flex-row items-center justify-between">
              <Text className="text-base font-semibold text-ink">
                {product.options[0].name}: {g.value.name} · {variantsWord(g.list.length)}
              </Text>
              <Pressable
                onPress={() => {
                  const on = !g.list.every((v) => draft[v.id].active)
                  setDraft((d) => ({ ...d, ...Object.fromEntries(g.list.map((v) => [v.id, { ...d[v.id], active: on }])) }))
                }}
                accessibilityRole="button"
                accessibilityLabel={`Alle von ${g.value.name} an oder aus`}
                className="rounded-md px-2 py-2 active:bg-paper"
              >
                <Text className="text-sm font-semibold text-ink underline">Alle an/aus</Text>
              </Pressable>
            </View>
          )}
          {g.list.map((v) => {
            const d = draft[v.id]
            const label = variantLabel(product.options, v.valueIds)
            const short = g.value ? valueNames(product.options, v.valueIds).slice(1).join(' · ') : label
            const problem = tried || d.price || d.sku ? rowProblem(v.id, v.valueIds) : null
            const price = priceOf(v.id, v.valueIds)
            const base = withQuantity && price !== null ? basePriceText(price, variantQuantity(product, { quantityAmount: d.quantity ? parseDecimal(d.quantity, 3) : null })) : null
            const hint = suggested(v.valueIds)
            return (
              <View key={v.id} className={cn('gap-3 rounded-2xl border border-linen p-4', !d.active && 'opacity-60')}>
                <View className="flex-row items-center gap-3">
                  <Text numberOfLines={1} className="min-w-0 flex-1 text-[15px] font-semibold text-ink">
                    {short}
                  </Text>
                  {fresh.has(v.id) && (
                    <View className="rounded-full bg-paper px-2 py-0.5">
                      <Text className="text-xs font-semibold text-ink">neu</Text>
                    </View>
                  )}
                  <OnOff value={d.active} onValueChange={(on) => set(v.id, { active: on })} accessibilityLabel={`${label} aktiv`} />
                </View>
                <View className="flex-row gap-3">
                  <TextField
                    label={`Preis ${label}`}
                    hideLabel
                    value={d.price}
                    onChange={(price) => set(v.id, { price })}
                    keyboardType="decimal-pad"
                    placeholder={hint !== null ? euroInput(hint) : 'Preis'}
                    suffix="€"
                    className="flex-1"
                    shown={false}
                  />
                  <TextField
                    label={`Bestand ${label}`}
                    hideLabel
                    value={d.stock}
                    onChange={(stock) => set(v.id, { stock: digits(stock) })}
                    keyboardType="number-pad"
                    placeholder="Bestand"
                    className="w-28"
                    problem={d.active && d.stock === '' ? 'Bestand fehlt' : undefined}
                    shown={false}
                  />
                </View>
                <View className="flex-row gap-3">
                  {withQuantity && (
                    <TextField
                      label={`Füllmenge ${label}`}
                      hideLabel
                      value={d.quantity}
                      onChange={(quantity) => set(v.id, { quantity })}
                      keyboardType="decimal-pad"
                      placeholder={product.quantity ? decimalInput(product.quantity.amount) : ''}
                      suffix={product.quantity?.unit}
                      className="flex-1"
                      shown={false}
                    />
                  )}
                  <TextField
                    label={`Artikelnummer ${label}`}
                    hideLabel
                    value={d.sku}
                    onChange={(sku) => set(v.id, { sku })}
                    placeholder={skuSuggestion(product.name, valueNames(product.options, v.valueIds))}
                    autoCapitalize="characters"
                    maxLength={SKU_MAX}
                    className="flex-1"
                    shown={false}
                  />
                </View>
                {base && <Text className="text-sm text-pebble">{base}</Text>}
                {problem && <Problem text={problem} />}
              </View>
            )
          })}
        </View>
      ))}
    </View>
  )
}
