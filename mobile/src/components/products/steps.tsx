import { Image } from 'expo-image'
import { router } from 'expo-router'
import { Check, Minus, Plus, ShoppingBag, Sparkles } from 'lucide-react-native'
import * as React from 'react'
import { AccessibilityInfo, Pressable, View } from 'react-native'
import {
  AGE_LABEL,
  ALCOHOL_MAX,
  ALLERGENS,
  activeVariants,
  asksAlcohol,
  basePriceText,
  CATEGORIES,
  categoryName,
  decimalInput,
  DESCRIPTION_MAX,
  DESCRIPTION_MIN,
  INGREDIENTS_MAX,
  MATERIAL_MAX,
  missingForPublish,
  NAME_MAX,
  NAME_MIN,
  NO_ALLERGENS_LABEL,
  NO_PRICE_TEXT,
  needsFoodInfo,
  parseDecimal,
  parsePrice,
  PHOTOS_MAX,
  preselectedCategory,
  suggestedTags,
  tagText,
  hasTag,
  TAGS_MAX,
  productShipping,
  productStock,
  usesVariants,
  STOCK_DEFAULT,
  STOCK_MAX,
  tierText,
  TOO_BIG_NO_PICKUP_TEXT,
  TOO_BIG_TEXT,
  UNITS,
  type Product,
  type ProductShop,
  type Quantity,
  type StepSlug,
  type Unit,
} from '@shared/products/product'
import { stepProblems, type SavingStep } from '@shared/products/schemas'
import { fromPriceText, orderedVariants, priceInRange, rangeText, variantLabel, variantsWord } from '@shared/products/variants'
import { euroInput, formatEuro } from '@shared/shop-editor/shipping'
import { CharCount, Note } from '@/components/shop-editor/frame'
import { listIcon } from '@/components/shop-editor/pickers'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Text } from '@/components/ui/text'
import { online, products } from '@/lib/products'
import { cn } from '@/lib/utils'
import { flowHref, leaveFlow, useFlow } from './flow-context'
import { ChoiceTile, Heading, Problem, TextField } from './blocks'
import { HasVariantsStep, OptionsStep, VariantsTableStep } from './variant-steps'
import { PhotoGrid, PickButtons, usePhotoPicker } from './photos'
import { PreviewModal } from './preview'
import { useStep, type StepProps } from './step'

/** PROJ-10 (App): The questions of "Produkt einstellen" (also used by the product editor). */
export function StepContent({ slug, ...props }: StepProps & { slug: StepSlug }) {
  switch (slug) {
    case 'start':
      return <StartStep {...props} />
    case 'fotos':
      return <PhotosStep {...props} />
    case 'galerie':
      return <GalleryStep {...props} />
    case 'name':
      return <NameStep {...props} />
    case 'kategorie':
      return <CategoryStep {...props} />
    case 'alkohol':
      return <AlcoholStep {...props} />
    case 'lebensmittel':
      return <FoodStep {...props} />
    case 'fuellmenge':
      return <CosmeticQuantityStep {...props} />
    case 'material':
      return <MaterialStep {...props} />
    case 'preis':
      return <PriceStep {...props} />
    case 'tags':
      return <TagsStep {...props} />
    case 'ausfuehrungen':
      return <HasVariantsStep {...props} />
    case 'merkmale':
      return <OptionsStep {...props} />
    case 'varianten':
      return <VariantsTableStep {...props} />
    case 'versand':
      return <ShippingStep {...props} />
    case 'ueberpruefen':
      return <ReviewStep {...props} />
    case 'fertig':
      return <DoneStep {...props} />
  }
}

/** Problems of the values on this page (empty = ready). */
function useProblems(step: SavingStep, values: unknown) {
  const key = JSON.stringify(values)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return React.useMemo(() => stepProblems(step, values), [step, key])
}

/** Saves the values if they pass, else shows the problems. */
function useSubmit(register: StepProps['register'], complete: StepProps['complete'], values: unknown, problems: Record<string, string>, extra: { hasAnswer?: boolean } = {}) {
  const [tried, setTried] = React.useState(false)
  const ready = Object.keys(problems).length === 0
  useStep(register, {
    values,
    ready,
    hasAnswer: extra.hasAnswer,
    submit: () => {
      setTried(true)
      if (ready) void complete(values)
    },
  })
  return tried
}

// --- Building blocks ------------------------------------------------------------------------

function TextArea({ label, value, onChange, maxLength, placeholder, minHeight = 'min-h-[160px]' }: { label: string; value: string; onChange: (v: string) => void; maxLength: number; placeholder: string; minHeight?: string }) {
  return (
    <Input
      accessibilityLabel={label}
      value={value}
      onChangeText={onChange}
      maxLength={maxLength}
      placeholder={placeholder}
      placeholderTextColor="#6a6a6a"
      multiline
      textAlignVertical="top"
      className={cn('h-auto rounded-lg border-mist bg-snow px-4 py-3.5 text-base leading-relaxed text-ink', minHeight)}
    />
  )
}

/** Box to tick (allergens). */
function CheckRow({ label, checked, onToggle, boxed }: { label: string; checked: boolean; onToggle: () => void; boxed?: boolean }) {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      aria-checked={checked}
      className={cn('min-h-12 flex-row items-center gap-3 rounded-lg px-2 py-2 active:bg-paper', boxed && 'border border-linen px-3')}
    >
      <View className={cn('h-6 w-6 items-center justify-center rounded-md border', checked ? 'border-ink bg-ink' : 'border-mist bg-snow')}>
        {checked && <Icon as={Check} size={14} className="text-snow" />}
      </View>
      <Text className={cn('flex-1 text-[15px] text-ink', boxed && 'font-medium')}>{label}</Text>
    </Pressable>
  )
}

/** Amount and unit (g, kg, ml, l). */
function QuantityInput({ amount, unit, onChange, problem, shown }: { amount: string; unit: Unit; onChange: (amount: string, unit: Unit) => void; problem?: string; shown?: boolean }) {
  return (
    <View className="gap-1.5">
      <View className="flex-row gap-3">
        <TextField label="Füllmenge" hideLabel value={amount} onChange={(a) => onChange(a, unit)} keyboardType="decimal-pad" placeholder="z. B. 250" className="flex-1" shown={false} />
        <View className="h-14 flex-row rounded-md border border-mist p-1" accessibilityRole="radiogroup" accessibilityLabel="Einheit">
          {UNITS.map((u) => (
            <Pressable
              key={u}
              onPress={() => onChange(amount, u)}
              accessibilityRole="radio"
              accessibilityState={{ checked: unit === u }}
              aria-checked={unit === u}
              className={cn('min-w-11 items-center justify-center rounded px-2', unit === u ? 'bg-ink' : 'active:bg-paper')}
            >
              <Text className={cn('text-base', unit === u ? 'text-snow' : 'text-ink')}>{u}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      {shown && <Problem text={problem} />}
    </View>
  )
}

function quantityValue(amount: string, unit: Unit): Quantity | null {
  const parsed = parseDecimal(amount, 3)
  return parsed === null ? null : { amount: parsed, unit }
}

/** Number with − and + (stock). */
export function StockStepper({ value, onChange, label = 'Bestand (Stück)', disabled }: { value: string; onChange: (value: string) => void; label?: string; disabled?: boolean }) {
  const n = Number.parseInt(value, 10)
  const set = (next: number) => onChange(String(Math.min(STOCK_MAX, Math.max(0, next))))
  return (
    <View className="flex-row items-center justify-between gap-4 rounded-md border border-mist px-4 py-2.5">
      <Text className="text-base text-ink">{label}</Text>
      <View className="flex-row items-center gap-2">
        <RoundButton icon={Minus} label="Einen weniger" disabled={disabled || !(n > 0)} onPress={() => set((Number.isNaN(n) ? 0 : n) - 1)} />
        <Input
          accessibilityLabel={label}
          value={value}
          onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, 4))}
          keyboardType="number-pad"
          editable={!disabled}
          className="h-10 w-16 rounded-md border-mist px-1 text-center text-base text-ink"
        />
        <RoundButton icon={Plus} label="Einen mehr" disabled={disabled || n >= STOCK_MAX} onPress={() => set((Number.isNaN(n) ? 0 : n) + 1)} />
      </View>
    </View>
  )
}

export function RoundButton({ icon, label, onPress, disabled }: { icon: typeof Plus; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      hitSlop={4}
      className={cn('h-9 w-9 items-center justify-center rounded-full border border-mist active:bg-paper', disabled && 'opacity-40')}
    >
      <Icon as={icon} size={16} className="text-ink" />
    </Pressable>
  )
}

// --- Start and photos ---------------------------------------------------------------------------

function StartStep({ register, complete }: StepProps) {
  useStep(register, { values: null, ready: true, submit: () => void complete(null) })
  return (
    <View className="gap-8 pt-4">
      <View className="gap-3">
        <Text role="heading" className="text-[34px] font-medium leading-[1.1] tracking-tight text-ink">
          Stelle dein Produkt ein
        </Text>
        <Text className="text-lg leading-normal text-pebble">
          Mit Fotos, Produktdaten und Versand ist dein Produkt in wenigen Schritten auf LOKALY. Fotos kannst du direkt mit der Kamera aufnehmen.
        </Text>
      </View>
      <View className="aspect-[4/5] w-full max-w-[320px] items-center justify-center gap-4 self-center rounded-3xl bg-paper p-8" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View className="h-24 w-24 items-center justify-center rounded-full bg-snow">
          <Icon as={ShoppingBag} size={40} strokeWidth={1.25} className="text-tealy" />
        </View>
        <Text className="text-lg font-medium text-ink">Neues Produkt</Text>
        <Text className="text-sm text-pebble">Lokal gemacht, regional verkauft</Text>
      </View>
    </View>
  )
}

function useFlowPicker(onProblem: (message: string) => void) {
  const { product, uploads, setProduct } = useFlow()
  return usePhotoPicker({
    uploads,
    photoCount: product?.images.length ?? 0,
    onProblem,
    onDiscardImage: async (imageId) => {
      if (!product) return
      const result = await online(() => products.removeImage(product.id, imageId))
      if (result.ok) setProduct(result.value)
    },
  })
}

function PhotosStep({ product, register, complete, setError }: StepProps) {
  const { uploads, go } = useFlow()
  const count = product?.images.length ?? 0
  const picker = useFlowPicker(setError)
  const full = uploads.room <= 0
  useStep(register, { values: null, ready: count > 0, submit: () => void complete(null) })

  // As soon as a photo is up (and the camera is closed), on to "Deine Fotos". While the camera
  // is open the count is not remembered, so "Fertig" still moves on (QA BUG-2).
  const seen = React.useRef(count)
  React.useEffect(() => {
    if (picker.cameraOpen) return
    if (product && count > seen.current) go('galerie', 'fotos', product.id)
    seen.current = count
  }, [count, product, picker.cameraOpen, go])

  return (
    <View>
      <Heading title="Füge Fotos deines Produkts hinzu">Nimm Fotos mit der Kamera auf oder wähle sie aus deiner Galerie. Das erste Foto wird dein Titelbild.</Heading>
      <PickButtons picker={picker} disabled={full} />
      <Text accessibilityLiveRegion="polite" className="mt-4 text-center text-sm font-medium text-ink">
        {Math.min(PHOTOS_MAX - uploads.room, PHOTOS_MAX)} von {PHOTOS_MAX} Fotos{full ? ' · Maximum erreicht' : ''}
      </Text>
      {uploads.note && (
        <View className="mt-4">
          <Problem text={uploads.note} />
        </View>
      )}
      {uploads.open.length > 0 && (
        <View className="mt-6">
          <PhotoGrid images={[]} pending={uploads.open} onReorder={() => undefined} onRemove={() => undefined} onRetry={uploads.retry} onDiscard={uploads.discard} />
        </View>
      )}
      <Text className="mt-6 text-xs text-pebble">JPG, PNG, WebP oder HEIC, je bis 15 MB. Tipp: Fotos bei Tageslicht und vor ruhigem Hintergrund wirken am besten.</Text>
      {picker.element}
    </View>
  )
}

function GalleryStep({ product, register, complete, setError }: StepProps) {
  const { uploads, go, setProduct } = useFlow()
  const [busyId, setBusyId] = React.useState<string | null>(null)
  const picker = useFlowPicker(setError)
  const images = product?.images ?? []
  const full = uploads.room <= 0
  useStep(register, { values: null, ready: images.length > 0 && !(uploads.busy && images.length === 0), submit: () => void complete(null) })

  // Without photos (all removed, no upload running) back to "Fotos hinzufügen".
  React.useEffect(() => {
    if (product && images.length === 0 && uploads.open.length === 0) go('fotos', 'galerie', product.id)
  }, [product, images.length, uploads.open.length, go])

  if (!product) return null
  const id = product.id

  async function reorder(ids: string[], what: string) {
    setError(null)
    const result = await online(() => products.reorderImages(id, ids))
    if (result.ok) {
      setProduct(result.value)
      AccessibilityInfo.announceForAccessibility(what)
    } else setError(result.message)
  }

  async function remove(imageId: string) {
    setBusyId(imageId)
    setError(null)
    const result = await online(() => products.removeImage(id, imageId))
    setBusyId(null)
    if (result.ok) {
      setProduct(result.value)
      AccessibilityInfo.announceForAccessibility('Foto entfernt.')
    } else {
      if (result.product) setProduct(result.product)
      setError(result.message)
    }
  }

  return (
    <View>
      <Heading title="Deine Fotos">
        {images.length} von {PHOTOS_MAX} Fotos. Halte ein Foto gedrückt und ziehe es, um die Reihenfolge zu ändern. Das erste Foto ist dein Titelbild.
      </Heading>
      <PhotoGrid images={images} pending={uploads.open} busyId={busyId} onReorder={(ids, what) => void reorder(ids, what)} onRemove={(i) => void remove(i.id)} onRetry={uploads.retry} onDiscard={uploads.discard} />
      {!full && (
        <View className="mt-6">
          <PickButtons picker={picker} />
        </View>
      )}
      {uploads.note && (
        <View className="mt-4">
          <Problem text={uploads.note} />
        </View>
      )}
      {picker.element}
    </View>
  )
}

// --- Product data ----------------------------------------------------------------------------------

function NameStep({ product, register, complete }: StepProps) {
  const [values, setValues] = React.useState({ name: product?.name ?? '', description: product?.description ?? '' })
  const problems = useProblems('name', values)
  const tried = useSubmit(register, complete, values, problems)
  return (
    <View className="gap-4">
      <Heading title="Wie heißt dein Produkt?">Ein klarer Name und eine kurze Beschreibung helfen Kund:innen, dein Produkt zu verstehen.</Heading>
      <TextField
        label="Produktname"
        value={values.name}
        onChange={(name) => setValues((v) => ({ ...v, name }))}
        maxLength={NAME_MAX}
        problem={problems.name}
        shown={tried || values.name.length > 0}
      />
      <View className="gap-1.5">
        <Label>Beschreibung</Label>
        <TextArea
          label="Beschreibung"
          value={values.description}
          onChange={(description) => setValues((v) => ({ ...v, description }))}
          maxLength={DESCRIPTION_MAX}
          placeholder="Beschreibe dein Produkt: Wie entsteht es und was macht es besonders?"
        />
        <View className="flex-row items-start justify-between gap-4">
          <View className="flex-1">{tried && <Problem text={problems.description} />}</View>
          <CharCount value={values.description} min={DESCRIPTION_MIN} max={DESCRIPTION_MAX} />
        </View>
      </View>
    </View>
  )
}

function CategoryStep({ product, register, complete }: StepProps) {
  const { shop } = useFlow()
  const [category, setCategory] = React.useState<string | null>(product?.category ?? preselectedCategory(shop.mainCraft))
  const [confirm, setConfirm] = React.useState(false)

  // Moving away from food or drinks drops the food information and the alcohol mark.
  const hasFoodData = !!product && (product.alcohol !== null || !!product.quantity || !!product.ingredients.trim() || product.allergens.length > 0 || product.noAllergens)
  const drops = !!product && hasFoodData && !!category && category !== product.category && !needsFoodInfo(category) && !asksAlcohol(category)

  useStep(register, {
    values: { category },
    ready: Boolean(category),
    submit: () => {
      if (!category) return
      if (drops && !confirm) return setConfirm(true)
      void complete({ category })
    },
  })

  return (
    <View>
      <Heading title="In welche Kategorie gehört dein Produkt?">Danach finden Kund:innen es in der Suche. Wähle die passendste.</Heading>
      <View className="flex-row flex-wrap justify-between gap-y-3" accessibilityRole="radiogroup" accessibilityLabel="Kategorie">
        {CATEGORIES.map((c) => (
          <View key={c.slug} className="w-[48.5%]">
            <ChoiceTile
              label={c.name}
              on={category === c.slug}
              className="min-h-[112px]"
              onPress={() => {
                setCategory(c.slug)
                setConfirm(false)
              }}
            >
              <Icon as={listIcon(c.icon)} size={28} strokeWidth={1.25} className="text-ink" />
            </ChoiceTile>
          </View>
        ))}
      </View>
      {confirm && (
        <View className="mt-6" accessibilityLiveRegion="polite">
          <Note>In der neuen Kategorie entfallen deine Angaben zu Lebensmitteln und Alkohol. Mit „Weiter“ übernimmst du die neue Kategorie.</Note>
        </View>
      )}
    </View>
  )
}

function AlcoholStep({ product, register, complete }: StepProps) {
  const [alcohol, setAlcohol] = React.useState<boolean | null>(product?.alcohol ?? null)
  useStep(register, { values: { alcohol }, ready: alcohol !== null, submit: () => alcohol !== null && void complete({ alcohol }) })
  return (
    <View>
      <Heading title="Enthält dein Produkt Alkohol?">
        Zum Beispiel Wein, Likör, Bier oder Pralinen mit Alkohol. Dann bekommt es den Hinweis „{AGE_LABEL}“, und beim Kauf wird das Alter geprüft.
      </Heading>
      <View className="gap-3" accessibilityRole="radiogroup" accessibilityLabel="Enthält Alkohol">
        <ChoiceTile label="Nein" on={alcohol === false} onPress={() => setAlcohol(false)} className="justify-center" />
        <ChoiceTile label="Ja, enthält Alkohol" on={alcohol === true} onPress={() => setAlcohol(true)} className="justify-center" />
      </View>
    </View>
  )
}

function FoodStep({ product, register, complete }: StepProps) {
  const [amount, setAmount] = React.useState(decimalInput(product?.quantity?.amount ?? null))
  const [unit, setUnit] = React.useState<Unit>(product?.quantity?.unit ?? (product?.category === 'getraenke' ? 'ml' : 'g'))
  const [ingredients, setIngredients] = React.useState(product?.ingredients ?? '')
  const [allergens, setAllergens] = React.useState<string[]>(product?.allergens ?? [])
  const [none, setNone] = React.useState(product?.noAllergens ?? false)
  const [volume, setVolume] = React.useState(decimalInput(product?.alcoholVolume ?? null))
  const alcohol = product?.alcohol ?? null
  const values = {
    quantity: quantityValue(amount, unit) ?? { amount: Number.NaN, unit },
    ingredients,
    allergens,
    noAllergens: none,
    alcoholVolume: alcohol ? parseDecimal(volume, 1) : null,
    alcohol,
  }
  const problems = useProblems('lebensmittel', values)
  const tried = useSubmit(register, complete, values, problems)
  const priceBase = basePriceText(product?.priceCents ?? null, quantityValue(amount, unit))

  function toggle(slug: string) {
    setNone(false)
    setAllergens((list) => (list.includes(slug) ? list.filter((a) => a !== slug) : [...list, slug]))
  }

  return (
    <View className="gap-8">
      <Heading title="Angaben zu Lebensmitteln">Diese Angaben schreibt das Gesetz für Lebensmittel und Getränke vor. Kund:innen sehen sie auf der Produktseite.</Heading>
      <View className="gap-2">
        <Text role="heading" className="text-lg font-medium text-ink">
          Füllmenge
        </Text>
        <QuantityInput
          amount={amount}
          unit={unit}
          onChange={(a, u) => {
            setAmount(a)
            setUnit(u)
          }}
          problem={problems['quantity.amount'] ?? problems.quantity}
          shown={tried || amount.length > 0}
        />
        {priceBase && <Text className="text-sm text-pebble">Grundpreis: {priceBase}</Text>}
      </View>
      <View className="gap-2">
        <Text role="heading" className="text-lg font-medium text-ink">
          Zutaten
        </Text>
        <TextArea label="Zutaten" value={ingredients} onChange={setIngredients} maxLength={INGREDIENTS_MAX} placeholder="z. B. Weizenmehl, Butter, Zucker, Eier, Salz" minHeight="min-h-[120px]" />
        {tried && <Problem text={problems.ingredients} />}
      </View>
      <View className="gap-2">
        <Text role="heading" className="text-lg font-medium text-ink">
          Allergene
        </Text>
        <Text className="text-sm text-pebble">Kreuze an, was enthalten ist.</Text>
        <View>
          {ALLERGENS.map((a) => (
            <CheckRow key={a.slug} label={a.name} checked={allergens.includes(a.slug)} onToggle={() => toggle(a.slug)} />
          ))}
        </View>
        <CheckRow
          label={NO_ALLERGENS_LABEL}
          boxed
          checked={none}
          onToggle={() => {
            setNone(!none)
            if (!none) setAllergens([])
          }}
        />
        {tried && <Problem text={problems.allergens} />}
      </View>
      {alcohol && (
        <View className="gap-2">
          <Text role="heading" className="text-lg font-medium text-ink">
            Alkoholgehalt
          </Text>
          <TextField label="Alkoholgehalt" hideLabel value={volume} onChange={setVolume} keyboardType="decimal-pad" suffix="% vol" problem={problems.alcoholVolume} shown={tried || volume.length > 0} />
          <Text className="text-sm text-pebble">Von 0,1 bis {ALCOHOL_MAX} % vol, z. B. 12,5.</Text>
        </View>
      )}
    </View>
  )
}

function CosmeticQuantityStep({ product, register, complete }: StepProps) {
  const [amount, setAmount] = React.useState(decimalInput(product?.quantity?.amount ?? null))
  const [unit, setUnit] = React.useState<Unit>(product?.quantity?.unit ?? 'ml')
  const quantity = amount.trim() ? (quantityValue(amount, unit) ?? { amount: Number.NaN, unit }) : null
  const problems = useProblems('fuellmenge', { quantity })
  useSubmit(register, complete, { quantity }, problems, { hasAnswer: amount.trim().length > 0 })
  const priceBase = basePriceText(product?.priceCents ?? null, quantity && Number.isFinite(quantity.amount) ? quantity : null)
  return (
    <View className="gap-2">
      <Heading title="Wie viel ist drin?">Bei Cremes, Ölen oder Seifen nach Gewicht oder Inhalt bitte angeben. Daraus berechnen wir den Grundpreis.</Heading>
      <QuantityInput
        amount={amount}
        unit={unit}
        onChange={(a, u) => {
          setAmount(a)
          setUnit(u)
        }}
        problem={problems['quantity.amount'] ?? problems.quantity}
        shown={amount.length > 0}
      />
      {priceBase && <Text className="text-sm text-pebble">Grundpreis: {priceBase}</Text>}
    </View>
  )
}

function MaterialStep({ product, register, complete }: StepProps) {
  const [material, setMaterial] = React.useState(product?.material ?? '')
  const problems = useProblems('material', { material })
  useSubmit(register, complete, { material }, problems, { hasAnswer: material.trim().length > 0 })
  return (
    <View>
      <Heading title="Woraus besteht dein Produkt?">Zum Beispiel Steinzeug, Eiche oder Merinowolle. Freiwillig, aber hilfreich für Kund:innen.</Heading>
      <TextField label="Material" value={material} onChange={setMaterial} maxLength={MATERIAL_MAX} problem={problems.material} />
    </View>
  )
}

/** Tags (simple version; the prototype design follows with the app port). */
function TagsStep({ product, register, complete }: StepProps) {
  const [tags, setTags] = React.useState<string[]>(product?.tags ?? [])
  const [draft, setDraft] = React.useState('')
  const [note, setNote] = React.useState<string | null>(null)
  const problems = useProblems('tags', { tags })
  useSubmit(register, complete, { tags }, problems, { hasAnswer: tags.length > 0 })
  function add(raw: string) {
    const tag = tagText(raw)
    setDraft('')
    if (!tag) return
    if (hasTag(tags, tag)) return setNote('Diesen Tag gibt es schon.')
    if (tags.length >= TAGS_MAX) return setNote(`Maximal ${TAGS_MAX} Tags pro Produkt.`)
    setNote(null)
    setTags([...tags, tag])
  }
  return (
    <View className="gap-4">
      <Heading title="Welche Tags passen zu deinem Produkt?">Tags helfen Käufer:innen, dein Produkt zu finden. Du kannst bis zu {TAGS_MAX} Tags vergeben.</Heading>
      <View className="flex-row flex-wrap gap-2">
        {tags.map((t) => (
          <Pressable key={t} onPress={() => setTags(tags.filter((x) => x !== t))} accessibilityRole="button" accessibilityLabel={`${t} entfernen`} className="rounded-full bg-ink px-3 py-1.5">
            <Text className="text-sm font-medium text-snow">#{t} ×</Text>
          </Pressable>
        ))}
      </View>
      <TextField label="Tag eingeben" value={draft} onChange={(v) => (v.endsWith(',') ? add(v.slice(0, -1)) : setDraft(v))} onSubmitEditing={() => add(draft)} returnKeyType="done" maxLength={30} />
      {note && <Text className="text-sm text-pebble">{note}</Text>}
      <Text className="text-sm text-pebble">{tags.length} von {TAGS_MAX} Tags</Text>
      <View className="flex-row flex-wrap gap-2">
        {suggestedTags(product?.category ?? null, product?.material ?? '', tags).map((t) => (
          <Pressable key={t} onPress={() => add(t)} accessibilityRole="button" accessibilityLabel={`${t} hinzufügen`} className="rounded-full border border-linen px-3 py-1.5">
            <Text className="text-sm text-ink">＋ {t}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}

function PriceStep({ product, register, complete }: StepProps) {
  const [price, setPrice] = React.useState(euroInput(product?.priceCents ?? null))
  const [stock, setStock] = React.useState(String(product?.stock ?? STOCK_DEFAULT))
  // PROJ-11: with variants this is the base price; the stock belongs to each variant.
  const variants = !!product && usesVariants(product)
  const priceCents = parsePrice(price)
  const values = { priceCents: priceCents ?? Number.NaN, stock: variants ? (product?.stock ?? STOCK_DEFAULT) : stock === '' ? Number.NaN : Number(stock) }
  const problems = useProblems('preis', values)
  const tried = useSubmit(register, complete, values, problems)
  const base = basePriceText(Number.isFinite(values.priceCents) ? values.priceCents : null, product?.quantity ?? null)
  return (
    <View className="gap-4">
      <Heading title={variants ? 'Was ist der Basispreis?' : 'Was kostet dein Produkt?'}>
        {variants ? 'Aus dem Basispreis und den Aufpreisen ergibt sich der Preis jeder Variante. Preise sind Endpreise inklusive Umsatzsteuer.' : 'Der Preis ist der Endpreis inklusive Umsatzsteuer.'}
      </Heading>
      <TextField label={variants ? 'Basispreis' : 'Preis'} value={price} onChange={setPrice} keyboardType="decimal-pad" placeholder="z. B. 24,90" suffix="€" problem={problems.priceCents} shown={tried || price.length > 0} />
      {base && !variants && <Text className="text-sm text-pebble">Grundpreis: {base}</Text>}
      {!variants && <StockStepper value={stock} onChange={setStock} />}
      {!variants && (tried || stock === '') && <Problem text={problems.stock} />}
    </View>
  )
}

// --- Shipping -----------------------------------------------------------------------------------

type SizeValues = { weight: string; l: string; b: string; h: string }

function shippingValues(product: Product | null): SizeValues {
  return {
    weight: product?.weightG ? String(product.weightG) : '',
    l: product?.sizeCm ? String(product.sizeCm[0]) : '',
    b: product?.sizeCm ? String(product.sizeCm[1]) : '',
    h: product?.sizeCm ? String(product.sizeCm[2]) : '',
  }
}

function shippingInput(values: SizeValues) {
  const n = (v: string) => (v === '' ? Number.NaN : Number(v))
  return { weightG: n(values.weight), sizeCm: [n(values.l), n(values.b), n(values.h)] as [number, number, number] }
}

type Parcel = { weightG: number; sizeCm: [number, number, number] }
const parcelOf = (v: SizeValues): Parcel | null => {
  const input = shippingInput(v)
  return Number.isFinite(input.weightG) && input.sizeCm.every(Number.isFinite) && input.weightG > 0 && input.sizeCm.every((n) => n > 0) ? input : null
}
const parcelText = (p: Parcel) => `${p.sizeCm.join(' × ')} cm · ${(p.weightG / 1000).toLocaleString('de-DE', { maximumFractionDigits: 3 })} kg`
const digits6 = (v: string) => v.replace(/\D/g, '').slice(0, 6)

function ShippingStep({ product, register, complete }: StepProps) {
  const { shop } = useFlow()
  const [values, setValues] = React.useState(() => shippingValues(product))
  const [tried, setTried] = React.useState(false)
  // PROJ-11: variants that need their own parcel (all others use the standard parcel)
  const variants = product && usesVariants(product) ? orderedVariants(product) : []
  const [own, setOwn] = React.useState<Record<string, Parcel>>(() =>
    Object.fromEntries(variants.filter((v) => v.weightG !== null && v.sizeCm).map((v) => [v.id, { weightG: v.weightG!, sizeCm: v.sizeCm! }])),
  )
  const [openFor, setOpenFor] = React.useState<string | null>(null)
  const input = shippingInput(values)
  const problems = useProblems('versand', input)
  const alcohol = product?.alcohol ?? null
  const result = productShipping({ weightG: Number.isFinite(input.weightG) ? input.weightG : null, sizeCm: input.sizeCm.every(Number.isFinite) ? input.sizeCm : null, alcohol }, shop)
  const ownTooBig = Object.entries(own).some(([id, p]) => variants.find((v) => v.id === id)?.active && productShipping({ ...p, alcohol }, shop).kind === 'zu-gross')
  const ready = Object.keys(problems).length === 0 && !(result.kind === 'zu-gross' && !shop.pickupEnabled) && !(ownTooBig && !shop.pickupEnabled) && openFor === null
  const payload = variants.length ? { ...input, variantParcels: Object.entries(own).map(([id, p]) => ({ id, weightG: p.weightG, sizeCm: p.sizeCm })) } : input
  useStep(register, {
    values: payload,
    ready,
    submit: () => {
      setTried(true)
      if (ready) void complete(payload)
    },
  })
  const digits = digits6
  const line = (p: Parcel) => {
    const r = productShipping({ ...p, alcohol }, shop)
    if (r.kind === 'stufe') return tierText(r.tier)
    if (r.kind === 'zu-gross') return shop.pickupEnabled ? 'Zu groß für DHL · nur zur Abholung bestellbar' : 'Zu groß für DHL'
    return NO_PRICE_TEXT
  }
  const standard = parcelOf(values)
  if (!product) return null
  return (
    <View className="gap-4">
      <Heading title="Wie wird es verschickt?">
        {variants.length
          ? 'Gib Gewicht und Größe des fertig verpackten Standard-Pakets an. Braucht eine Variante ein anderes Paket, gibst du es darunter an.'
          : 'Gib Gewicht und Größe so an, wie das Paket verpackt ist. Daraus ergibt sich die DHL-Versandgröße.'}
      </Heading>
      {variants.length > 0 && <Text className="text-xs font-semibold uppercase tracking-wider text-pebble">Standard-Paket</Text>}
      <TextField label="Gewicht (verpackt)" value={values.weight} onChange={(weight) => setValues({ ...values, weight: digits(weight) })} keyboardType="number-pad" suffix="g" problem={problems.weightG} shown={tried} />
      <View className="gap-1.5">
        <Text className="text-sm text-pebble">Maße des Pakets in cm (verpackt)</Text>
        <View className="flex-row gap-3">
          <TextField label="Länge" value={values.l} onChange={(l) => setValues({ ...values, l: digits(l) })} keyboardType="number-pad" suffix="cm" className="flex-1" shown={false} />
          <TextField label="Breite" value={values.b} onChange={(b) => setValues({ ...values, b: digits(b) })} keyboardType="number-pad" suffix="cm" className="flex-1" shown={false} />
          <TextField label="Höhe" value={values.h} onChange={(h) => setValues({ ...values, h: digits(h) })} keyboardType="number-pad" suffix="cm" className="flex-1" shown={false} />
        </View>
        {tried && <Problem text={problems['sizeCm.0'] ?? problems['sizeCm.1'] ?? problems['sizeCm.2'] ?? problems.sizeCm} />}
      </View>
      <View accessibilityLiveRegion="polite">
        {result.kind === 'stufe' && (
          <View className="rounded-xl bg-paper px-4 py-3.5">
            <Text className="text-base font-medium text-ink">{tierText(result.tier)}</Text>
            <Text className="text-sm text-pebble">Das zahlen Kund:innen für den Versand.</Text>
          </View>
        )}
        {result.kind === 'ohne-preis' && <Note>{NO_PRICE_TEXT}</Note>}
        {result.kind === 'zu-gross' && (
          <View className="rounded-xl bg-paper px-4 py-3.5">
            <Text className="text-[15px] font-medium text-ink">{shop.pickupEnabled ? TOO_BIG_TEXT : TOO_BIG_NO_PICKUP_TEXT}</Text>
          </View>
        )}
      </View>
      {variants.length > 0 && standard && (
        <View className="mt-4 gap-2">
          <Text role="heading" className="text-base font-semibold text-ink">
            Alle Varianten nutzen dieses Paket. Weicht eine Variante ab?
          </Text>
          <View className="border-t border-linen">
            {variants.map((v) => {
              const mine = own[v.id]
              const label = variantLabel(product.options, v.valueIds)
              return (
                <View key={v.id} className={cn('gap-3 border-b border-linen py-3.5', !v.active && 'opacity-50')}>
                  <View className="flex-row items-center gap-2">
                    <View className="min-w-0 flex-1">
                      <Text numberOfLines={1} className="text-[15px] font-medium text-ink">
                        {label}
                      </Text>
                      <Text numberOfLines={2} className="text-sm text-pebble">
                        {mine ? `Eigenes Paket · ${parcelText(mine)} · ${line(mine)}` : `Standard-Paket · ${line(standard)}`}
                      </Text>
                    </View>
                    {mine && openFor !== v.id && (
                      <Pressable
                        onPress={() => setOwn((m) => Object.fromEntries(Object.entries(m).filter(([id]) => id !== v.id)))}
                        accessibilityRole="button"
                        accessibilityLabel={`Standard-Paket verwenden für ${label}`}
                        className="rounded-md px-1 py-2 active:bg-paper"
                      >
                        <Text className="text-sm text-pebble underline">Standard</Text>
                      </Pressable>
                    )}
                    {openFor !== v.id && (
                      <Pressable onPress={() => setOpenFor(v.id)} accessibilityRole="button" accessibilityLabel={`${mine ? 'Paket ändern' : 'Eigenes Paket'} für ${label}`} className="rounded-md px-2 py-2 active:bg-paper">
                        <Text className="text-sm font-semibold text-ink underline">{mine ? 'Ändern' : 'Eigenes Paket'}</Text>
                      </Pressable>
                    )}
                  </View>
                  {openFor === v.id && (
                    <OwnParcel
                      label={label}
                      initial={mine ?? standard}
                      onDone={(p) => {
                        setOwn((m) => ({ ...m, [v.id]: p }))
                        setOpenFor(null)
                      }}
                      onCancel={() => setOpenFor(null)}
                    />
                  )}
                </View>
              )
            })}
          </View>
          {ownTooBig && !shop.pickupEnabled && <Problem text={TOO_BIG_NO_PICKUP_TEXT} />}
        </View>
      )}
    </View>
  )
}

/** The own parcel of one variant: weight and size, taken over with "Übernehmen". */
function OwnParcel({ label, initial, onDone, onCancel }: { label: string; initial: Parcel; onDone: (p: Parcel) => void; onCancel: () => void }) {
  const [v, setV] = React.useState<SizeValues>({ weight: String(initial.weightG), l: String(initial.sizeCm[0]), b: String(initial.sizeCm[1]), h: String(initial.sizeCm[2]) })
  const problems = useProblems('versand', shippingInput(v))
  const parcel = parcelOf(v)
  const ok = !!parcel && Object.keys(problems).length === 0
  return (
    <View className="gap-3 rounded-xl bg-paper p-4">
      <TextField label={`Gewicht (verpackt) ${label}`} value={v.weight} onChange={(weight) => setV({ ...v, weight: digits6(weight) })} keyboardType="number-pad" suffix="g" shown={false} />
      <View className="flex-row gap-2">
        <TextField label={`Länge ${label}`} hideLabel placeholder="Länge" value={v.l} onChange={(l) => setV({ ...v, l: digits6(l) })} keyboardType="number-pad" suffix="cm" className="flex-1" shown={false} />
        <TextField label={`Breite ${label}`} hideLabel placeholder="Breite" value={v.b} onChange={(b) => setV({ ...v, b: digits6(b) })} keyboardType="number-pad" suffix="cm" className="flex-1" shown={false} />
        <TextField label={`Höhe ${label}`} hideLabel placeholder="Höhe" value={v.h} onChange={(h) => setV({ ...v, h: digits6(h) })} keyboardType="number-pad" suffix="cm" className="flex-1" shown={false} />
      </View>
      {!ok && <Problem text={problems.weightG ?? problems['sizeCm.0'] ?? problems['sizeCm.1'] ?? problems['sizeCm.2'] ?? 'Bitte Gewicht und alle Maße angeben.'} />}
      <View className="flex-row justify-end gap-3">
        <Button variant="outline" onPress={onCancel} className="h-11 rounded-lg border-linen px-4">
          <Text className="text-sm font-semibold text-ink">Abbrechen</Text>
        </Button>
        <Button variant="brand" disabled={!ok} onPress={() => parcel && onDone(parcel)} className="h-11 rounded-lg px-4">
          <Text className="text-sm font-semibold">Übernehmen</Text>
        </Button>
      </View>
    </View>
  )
}

// --- Review and done -------------------------------------------------------------------------------

function reviewRows(product: Product, shop: ProductShop) {
  const missing = missingForPublish(product, shop)
  const missingSteps = new Set(missing.map((m) => m.step))
  const shipping = shop.shipEnabled ? productShipping(product, shop) : null
  const base = basePriceText(product.priceCents, product.quantity)
  const rows: { ok: boolean; text: string; step: StepSlug }[] = [
    { ok: !missingSteps.has('fotos'), text: `${product.images.length} ${product.images.length === 1 ? 'Foto' : 'Fotos'}`, step: 'galerie' },
    { ok: product.name.trim().length >= NAME_MIN, text: `Name: ${product.name.trim() || 'fehlt'}`, step: 'name' },
    { ok: !missing.some((m) => m.text.startsWith('Beschreibung')), text: 'Beschreibung', step: 'name' },
    { ok: !missingSteps.has('kategorie'), text: `Kategorie: ${categoryName(product.category) || 'fehlt'}`, step: 'kategorie' },
    ...(asksAlcohol(product.category)
      ? [{ ok: !missingSteps.has('alkohol'), text: product.alcohol ? `Enthält Alkohol (${AGE_LABEL})` : product.alcohol === false ? 'Ohne Alkohol' : 'Angabe zu Alkohol fehlt', step: 'alkohol' as StepSlug }]
      : []),
    ...(needsFoodInfo(product.category) ? [{ ok: !missingSteps.has('lebensmittel'), text: 'Angaben zu Lebensmitteln', step: 'lebensmittel' as StepSlug }] : []),
    ...(usesVariants(product)
      ? [
          {
            ok: !missingSteps.has('merkmale') && !missingSteps.has('varianten'),
            text: product.variants.length ? `${variantsWord(product.variants.length)} (${activeVariants(product).length} aktiv)` : 'Varianten fehlen',
            step: (missingSteps.has('merkmale') || !product.variants.length ? 'merkmale' : 'varianten') as StepSlug,
          },
          // Each row on its own: a missing stock does not mark the price (and the other way round)
          { ok: activeVariants(product).length > 0 && activeVariants(product).every((v) => priceInRange(v.priceCents)), text: `Preis: ${rangeText(product) ?? 'fehlt'}`, step: 'varianten' as StepSlug },
          { ok: activeVariants(product).length > 0 && activeVariants(product).every((v) => v.stock !== null), text: `Bestand gesamt: ${productStock(product) ?? 0}`, step: 'varianten' as StepSlug },
        ]
      : [
          {
            ok: product.priceCents !== null && !missing.some((m) => m.text === 'Preis'),
            text: `Preis: ${product.priceCents !== null ? formatEuro(product.priceCents) : 'fehlt'}${base ? ` · ${base}` : ''}`,
            step: 'preis' as StepSlug,
          },
          { ok: product.stock !== null, text: `Bestand: ${product.stock ?? 'fehlt'}`, step: 'preis' as StepSlug },
          ...(product.hasVariants === false ? [{ ok: true, text: 'Keine Varianten', step: 'ausfuehrungen' as StepSlug }] : []),
        ]),
    ...(shop.shipEnabled
      ? [
          {
            ok: !missingSteps.has('versand'),
            text:
              shipping?.kind === 'stufe'
                ? `Versand: ${tierText(shipping.tier)}`
                : shipping?.kind === 'zu-gross'
                  ? 'Versand: zu groß für DHL, nur Abholung'
                  : shipping?.kind === 'ohne-preis'
                    ? 'Versand: Größe angegeben'
                    : 'Versand: Gewicht und Maße fehlen',
            step: 'versand' as StepSlug,
          },
        ]
      : []),
  ]
  return { rows, missing }
}

function ReviewStep({ product, register, complete }: StepProps) {
  const { shop, go } = useFlow()
  const [preview, setPreview] = React.useState(false)
  const missing = product ? missingForPublish(product, shop) : []
  useStep(register, { values: null, ready: !!product && missing.length === 0, submit: () => missing.length === 0 && void complete(null) })
  if (!product) return null
  const { rows } = reviewRows(product, shop)

  return (
    <View>
      <Heading title="Alles bereit zum Veröffentlichen?">Prüfe die Angaben. Tippe auf einen Punkt, um ihn zu ändern.</Heading>
      <ProductCard product={product} />
      <View className="mt-6 border-y border-linen">
        {rows.map((row, i) => (
          <Pressable
            key={row.text}
            onPress={() => go(row.step, 'ueberpruefen')}
            accessibilityRole="button"
            accessibilityLabel={`${row.text}${row.ok ? '' : ', fehlt'}. Ändern`}
            className={cn('min-h-12 flex-row items-center gap-3 py-3.5 active:bg-paper', i > 0 && 'border-t border-linen')}
          >
            <View className={cn('h-6 w-6 items-center justify-center rounded-full', row.ok ? 'bg-ink' : 'bg-destructive')}>
              {row.ok ? <Icon as={Check} size={14} className="text-snow" /> : <Text className="text-xs font-bold text-snow">!</Text>}
            </View>
            <Text numberOfLines={1} className={cn('flex-1 text-[15px]', row.ok ? 'text-ink' : 'font-medium text-destructive')}>
              {row.text}
            </Text>
            {!row.ok && <Text className="text-sm font-medium text-destructive">fehlt</Text>}
          </Pressable>
        ))}
      </View>
      <Button variant="outline" onPress={() => setPreview(true)} className="mt-6 h-12 self-start rounded-lg border-ink px-5">
        <Text className="text-base font-semibold text-ink">Vorschau ansehen</Text>
      </Button>
      <Text className="mt-2 text-sm text-pebble">So sieht deine Produktseite für Kund:innen aus.</Text>
      <PreviewModal open={preview} onClose={() => setPreview(false)} product={product} shop={shop} />
    </View>
  )
}

/** The small card with title photo, name, category and price (review). */
export function ProductCard({ product }: { product: Product }) {
  const cover = product.images[0]
  return (
    <View className="flex-row items-center gap-4 rounded-2xl border border-linen bg-snow p-3">
      <View className="h-20 w-20 overflow-hidden rounded-xl bg-paper">
        {cover && <Image source={{ uri: cover.url, cacheKey: cover.id }} style={{ width: '100%', height: '100%' }} contentFit="cover" accessible={false} />}
      </View>
      <View className="min-w-0 flex-1 gap-0.5">
        {product.alcohol && (
          <View className="mb-1 self-start rounded-full bg-ink px-2 py-0.5">
            <Text className="text-xs font-semibold text-snow">{AGE_LABEL}</Text>
          </View>
        )}
        <Text numberOfLines={1} className="text-base font-medium text-ink">
          {product.name || 'Dein Produkt'}
        </Text>
        <Text numberOfLines={1} className="text-sm text-pebble">
          {categoryName(product.category)}
        </Text>
        {fromPriceText(product) !== null && (
          <Text className="text-base font-semibold text-ink">
            {fromPriceText(product)}
            {usesVariants(product) ? <Text className="text-sm font-normal text-pebble"> · {variantsWord(product.variants.length)}</Text> : null}
          </Text>
        )}
      </View>
    </View>
  )
}

function DoneStep({ product, register }: StepProps) {
  const { shop, reset } = useFlow()
  useStep(register, { values: null, ready: true, submit: leaveFlow })
  const heading = shop.published ? 'Dein Produkt ist online' : 'Dein Produkt ist bereit'
  const text = shop.published
    ? `${product?.name ?? 'Dein Produkt'} ist jetzt auf LOKALY sichtbar${product && usesVariants(product) ? ` und in ${variantsWord(activeVariants(product).length)} bestellbar` : ''}. Wie geht es weiter?`
    : 'Sichtbar wird es, sobald dein Laden veröffentlicht ist. Wie geht es weiter?'
  return (
    <View className="items-center pt-12">
      <View className="h-16 w-16 items-center justify-center rounded-full bg-paper">
        <Icon as={Sparkles} size={28} strokeWidth={1.5} className="text-tealy" />
      </View>
      <Text role="heading" className="mt-6 text-center text-[30px] font-medium leading-tight tracking-tight text-ink">
        {heading}
      </Text>
      <Text className="mt-3 text-center text-lg text-pebble">{text}</Text>
      <View className="mt-8 w-full gap-3">
        <Button variant="brand" size="form" onPress={leaveFlow} className="rounded-lg">
          <Text className="text-base font-semibold">Zu meinen Produkten</Text>
        </Button>
        <Button
          variant="outline"
          size="form"
          onPress={() => {
            reset()
            if (router.canDismiss()) router.dismissAll()
            router.replace(flowHref('start'))
          }}
          className="rounded-lg border-ink"
        >
          <Text className="text-base font-semibold text-ink">Weiteres Produkt einstellen</Text>
        </Button>
      </View>
    </View>
  )
}
