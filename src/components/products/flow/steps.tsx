'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Check, Minus, Plus, ShoppingBag, Sparkles } from 'lucide-react'
import {
  AGE_LABEL,
  ALCOHOL_MAX,
  ALLERGENS,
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
  NO_ALLERGENS_LABEL,
  NO_PRICE_TEXT,
  needsFoodInfo,
  parseDecimal,
  parsePrice,
  PHOTOS_MAX,
  preselectedCategory,
  productShipping,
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
import { euroInput, formatEuro } from '@shared/shop-editor/shipping'
import { CharCount, StepHeading } from '@/components/seller-application/fields'
import { listIcon } from '@/components/seller-application/icons'
import { floatingInput, floatingLabel } from '@/components/auth/styles'
import { FadeImage } from '@/components/fade-image'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Toggle } from '@/components/ui/toggle'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { removeProductImage, reorderProductImages } from '@/lib/products/actions'
import { cn } from '@/lib/utils'
import { PRODUCTS_PATH, stepHref } from '../paths'
import { PhotoGrid } from '../photo-grid'
import { PickerButtons, usePhotoPicker } from '../photo-picker'
import { PreviewDialog } from '../product-preview'
import { useFlow } from './flow-context'
import { FORM_ID, type StepProps } from './flow'

/** PROJ-10: The pages of "Produkt einstellen". Each page is a form; "Weiter" submits it. */
export function FlowStepContent({ slug, ...props }: StepProps & { slug: StepSlug }) {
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
    case 'versand':
      return <ShippingStep {...props} />
    case 'ueberpruefen':
      return <ReviewStep {...props} />
    case 'fertig':
      return <DoneStep {...props} />
  }
}

/** Reports to the frame whether the values pass the rules of this page. */
function useReady(step: SavingStep, values: unknown, setReady: (ready: boolean) => void) {
  const problems = React.useMemo(() => stepProblems(step, values), [step, values])
  const ready = Object.keys(problems).length === 0
  React.useEffect(() => setReady(ready), [ready, setReady])
  return problems
}

function Problem({ text }: { text?: string }) {
  if (!text) return null
  return (
    <p className="text-sm font-medium text-destructive motion-safe:animate-fade-in" role="alert">
      {text}
    </p>
  )
}

const textArea =
  'min-h-[160px] resize-y rounded-lg border-mist bg-snow px-5 py-4 text-base leading-relaxed md:text-base placeholder:text-pebble focus-visible:border-ink focus-visible:ring-1 focus-visible:ring-ink focus-visible:ring-offset-0'

/** Field with its label inside (as in the application), without react-hook-form. */
function Floating({
  label,
  value,
  onChange,
  problem,
  shown,
  suffix,
  className,
  ...input
}: {
  label: string
  value: string
  onChange: (value: string) => void
  problem?: string
  /** Show the problem only after the person typed something or tried to go on */
  shown?: boolean
  suffix?: string
} & Omit<React.ComponentProps<typeof Input>, 'value' | 'onChange'>) {
  const id = React.useId()
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="group relative">
        <Input
          id={id}
          placeholder=" "
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!(problem && shown)}
          className={cn(floatingInput, suffix && 'pr-12', problem && shown && 'border-destructive')}
          {...input}
        />
        <label htmlFor={id} className={floatingLabel}>
          {label}
        </label>
        {suffix && <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-base text-pebble">{suffix}</span>}
      </div>
      {shown && <Problem text={problem} />}
    </div>
  )
}

// --- Start -------------------------------------------------------------------------------------

function StartStep({ complete }: StepProps) {
  return (
    <form
      id={FORM_ID}
      onSubmit={(e) => (e.preventDefault(), void complete(null))}
      className="grid items-center gap-10 pt-4 md:grid-cols-[1.1fr_1fr] md:pt-16"
    >
      <div className="space-y-4">
        <h1 tabIndex={-1} className="text-[34px] font-medium leading-[1.1] tracking-[-0.03em] text-ink outline-none md:text-[48px]">
          Stelle dein Produkt ein
        </h1>
        <p className="max-w-[440px] text-lg leading-normal text-pebble">
          Mit Fotos, Produktdaten und Versand ist dein Produkt in wenigen Schritten auf LOKALY. Fotos kannst du direkt mit der Kamera aufnehmen.
        </p>
      </div>
      <div className="mx-auto flex aspect-[4/5] w-full max-w-[320px] flex-col items-center justify-center gap-4 rounded-3xl bg-paper p-8 text-center" aria-hidden="true">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-snow shadow-sm">
          <ShoppingBag className="h-10 w-10 text-tealy" strokeWidth={1.25} />
        </span>
        <span className="text-lg font-medium text-ink">Neues Produkt</span>
        <span className="text-sm text-pebble">Lokal gemacht, regional verkauft</span>
      </div>
    </form>
  )
}

// --- Photos -----------------------------------------------------------------------------------

function usePickerForFlow(onClosed?: () => void) {
  const { product, uploads, setProduct } = useFlow()
  return usePhotoPicker({
    uploads,
    photoCount: product?.images.length ?? 0,
    onCameraClosed: onClosed,
    onDiscardImage: async (imageId) => {
      if (!product) return
      const result = await removeProductImage(product.id, imageId)
      if (result.ok) setProduct(result.value)
    },
  })
}

function PhotosStep({ product, complete, setReady }: StepProps) {
  const { uploads, go } = useFlow()
  const count = product?.images.length ?? 0
  const [over, setOver] = React.useState(false)
  const picker = usePickerForFlow()
  const full = uploads.room <= 0

  React.useEffect(() => setReady(count > 0), [count, setReady])

  // As soon as a photo is up (and the camera is closed), on to "Deine Fotos". While the camera
  // is open the count is not remembered, so "Fertig" still moves on (QA BUG-2).
  const seen = React.useRef(count)
  React.useEffect(() => {
    if (picker.cameraOpen) return
    if (product && count > seen.current) go('galerie', 'fotos', product.id)
    seen.current = count
  }, [count, product, picker.cameraOpen, go])
  const closedWithPhotos = product && count > 0 && !picker.cameraOpen

  return (
    <form id={FORM_ID} onSubmit={(e) => (e.preventDefault(), void complete(null))}>
      <StepHeading title="Füge Fotos deines Produkts hinzu">Nimm Fotos mit der Kamera auf oder wähle Dateien aus. Das erste Foto wird dein Titelbild.</StepHeading>
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          uploads.start(Array.from(e.dataTransfer.files), 'dateien')
        }}
        className={cn(
          'flex flex-col items-center justify-center gap-6 rounded-2xl border border-dashed px-6 py-12 text-center transition-colors',
          over ? 'border-ink bg-paper' : 'border-mist',
        )}
      >
        <PickerButtons picker={picker} disabled={full} />
        <p className="hidden text-sm text-pebble md:block">oder Fotos hierher ziehen</p>
        <p className="text-sm font-medium text-ink" aria-live="polite">
          {Math.min(PHOTOS_MAX - uploads.room, PHOTOS_MAX)} von {PHOTOS_MAX} Fotos{full ? ' · Maximum erreicht' : ''}
        </p>
      </div>
      {uploads.note && (
        <p role="alert" className="mt-4 text-sm font-medium text-destructive motion-safe:animate-fade-in">
          {uploads.note}
        </p>
      )}
      {uploads.open.length > 0 && (
        <div className="mt-6">
          <PhotoGrid
            images={product?.images ?? []}
            pending={uploads.open}
            canAdd={false}
            onAdd={() => undefined}
            onReorder={() => undefined}
            onRemove={() => undefined}
            onRetry={uploads.retry}
            onDiscard={uploads.discard}
          />
        </div>
      )}
      {closedWithPhotos && <p className="sr-only">Fotos hochgeladen</p>}
      <p className="mt-6 text-xs text-pebble">JPG, PNG, WebP oder HEIC, je bis 15 MB. Tipp: Fotos bei Tageslicht und vor ruhigem Hintergrund wirken am besten.</p>
      {picker.element}
    </form>
  )
}

function GalleryStep({ product, complete, setReady }: StepProps) {
  const { uploads, go, setProduct } = useFlow()
  const [busyId, setBusyId] = React.useState<string | null>(null)
  const [problem, setProblem] = React.useState<string | null>(null)
  const [announce, setAnnounce] = React.useState('')
  const picker = usePickerForFlow()
  const images = product?.images ?? []
  const full = uploads.room <= 0

  React.useEffect(() => setReady(images.length > 0), [images.length, setReady])
  // Without photos (all removed, no upload running) back to "Fotos hinzufügen".
  React.useEffect(() => {
    if (product && images.length === 0 && uploads.open.length === 0) go('fotos', 'galerie', product.id)
  }, [product, images.length, uploads.open.length, go])

  if (!product) return null

  async function reorder(ids: string[], what: string) {
    setProblem(null)
    const result = await reorderProductImages(product!.id, ids)
    if (result.ok) {
      setProduct(result.value)
      setAnnounce(what)
    } else setProblem(result.message)
  }

  async function remove(imageId: string) {
    setBusyId(imageId)
    setProblem(null)
    const result = await removeProductImage(product!.id, imageId)
    setBusyId(null)
    if (result.ok) {
      setProduct(result.value)
      setAnnounce('Foto entfernt.')
    } else setProblem(result.message)
  }

  return (
    <form id={FORM_ID} onSubmit={(e) => (e.preventDefault(), void complete(null))}>
      <StepHeading title="Deine Fotos">
        {images.length} von {PHOTOS_MAX} Fotos. Ziehe die Fotos, um die Reihenfolge zu ändern. Das erste Foto ist dein Titelbild.
      </StepHeading>
      <div className="mb-6">
        <PickerButtons picker={picker} disabled={full} size="small" />
      </div>
      <PhotoGrid
        images={images}
        pending={uploads.open}
        busyId={busyId}
        canAdd={!full}
        onAdd={picker.openFiles}
        onReorder={reorder}
        onRemove={(image) => void remove(image.id)}
        onRetry={uploads.retry}
        onDiscard={uploads.discard}
      />
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
      {(problem || uploads.note) && (
        <p role="alert" className="mt-4 text-sm font-medium text-destructive motion-safe:animate-fade-in">
          {problem ?? uploads.note}
        </p>
      )}
      {picker.element}
    </form>
  )
}

// --- Product data ------------------------------------------------------------------------------

function NameStep({ product, complete, setReady }: StepProps) {
  const [values, setValues] = React.useState({ name: product?.name ?? '', description: product?.description ?? '' })
  const [tried, setTried] = React.useState(false)
  const problems = useReady('name', values, setReady)
  return (
    <form
      id={FORM_ID}
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (!Object.keys(problems).length) void complete(values)
      }}
      className="space-y-4"
    >
      <StepHeading title="Wie heißt dein Produkt?">Ein klarer Name und eine kurze Beschreibung helfen Kund:innen, dein Produkt zu verstehen.</StepHeading>
      <Floating
        label="Produktname"
        value={values.name}
        onChange={(name) => setValues((v) => ({ ...v, name }))}
        maxLength={NAME_MAX}
        problem={problems.name}
        shown={tried || values.name.length > 0}
        autoFocus
      />
      <div className="space-y-1.5">
        <label htmlFor="produkt-beschreibung" className="sr-only">
          Beschreibung
        </label>
        <Textarea
          id="produkt-beschreibung"
          value={values.description}
          onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))}
          maxLength={DESCRIPTION_MAX}
          placeholder="Beschreibe dein Produkt: Wie entsteht es und was macht es besonders?"
          className={textArea}
        />
        <div className="flex items-start justify-between gap-4">
          <span>{tried && <Problem text={problems.description} />}</span>
          <CharCount value={values.description} min={DESCRIPTION_MIN} max={DESCRIPTION_MAX} />
        </div>
      </div>
    </form>
  )
}

const tile =
  'relative h-auto min-h-[104px] flex-col items-start justify-between gap-3 whitespace-normal rounded-xl border border-linen bg-snow p-4 text-left text-[15px] font-medium text-ink shadow-none transition-[border-color,box-shadow,background-color] duration-150 hover:border-ink hover:bg-snow hover:text-ink data-[state=on]:border-ink data-[state=on]:bg-paper data-[state=on]:text-ink data-[state=on]:shadow-[inset_0_0_0_1px_#222222]'

function CategoryStep({ product, complete, setReady }: StepProps) {
  const { shop } = useFlow()
  const [category, setCategory] = React.useState<string | null>(product?.category ?? preselectedCategory(shop.mainCraft))
  const [confirm, setConfirm] = React.useState(false)
  useReady('kategorie', { category: category ?? '' }, setReady)

  // Moving away from food or drinks drops the food information and the alcohol mark.
  const hasFoodData = !!product && (product.alcohol !== null || !!product.quantity || !!product.ingredients.trim() || product.allergens.length > 0 || product.noAllergens)
  const drops = !!product && hasFoodData && !!category && category !== product.category && !needsFoodInfo(category) && !asksAlcohol(category)

  return (
    <form
      id={FORM_ID}
      onSubmit={(e) => {
        e.preventDefault()
        if (!category) return
        if (drops && !confirm) return setConfirm(true)
        void complete({ category })
      }}
    >
      <StepHeading title="In welche Kategorie gehört dein Produkt?">Danach finden Kund:innen es in der Suche. Wähle die passendste.</StepHeading>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Kategorie">
        {CATEGORIES.map((c) => {
          const Icon = listIcon(c.icon)
          const on = category === c.slug
          return (
            <Toggle
              key={c.slug}
              pressed={on}
              onPressedChange={() => {
                setCategory(c.slug)
                setConfirm(false)
              }}
              role="radio"
              aria-checked={on}
              className={tile}
            >
              <Icon className="h-7 w-7" strokeWidth={1.25} aria-hidden="true" />
              <span className="leading-snug">{c.name}</span>
              {on && (
                <span className="absolute right-3 top-3 inline-flex rounded-full bg-ink p-1 text-snow motion-safe:animate-fade-in">
                  <Check className="h-3 w-3" aria-label="gewählt" />
                </span>
              )}
            </Toggle>
          )
        })}
      </div>
      {confirm && (
        <div role="alert" className="mt-6 space-y-3 rounded-xl bg-paper p-4 text-[15px] text-ink motion-safe:animate-fade-in">
          <p>
            In der neuen Kategorie entfallen deine Angaben zu Lebensmitteln und Alkohol. Mit <strong>Weiter</strong> übernimmst du die neue Kategorie.
          </p>
        </div>
      )}
    </form>
  )
}

function ChoiceTiles({ value, onChange, options, label }: { value: boolean | null; onChange: (v: boolean) => void; options: [string, boolean][]; label: string }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label={label}>
      {options.map(([text, v]) => (
        <Toggle key={text} pressed={value === v} onPressedChange={() => onChange(v)} role="radio" aria-checked={value === v} className={cn(tile, 'min-h-[72px] justify-center')}>
          {text}
        </Toggle>
      ))}
    </div>
  )
}

function AlcoholStep({ product, complete, setReady }: StepProps) {
  const [alcohol, setAlcohol] = React.useState<boolean | null>(product?.alcohol ?? null)
  React.useEffect(() => setReady(alcohol !== null), [alcohol, setReady])
  return (
    <form id={FORM_ID} onSubmit={(e) => (e.preventDefault(), alcohol !== null && void complete({ alcohol }))}>
      <StepHeading title="Enthält dein Produkt Alkohol?">
        Zum Beispiel Wein, Likör, Bier oder Pralinen mit Alkohol. Dann bekommt es den Hinweis „{AGE_LABEL}“, und beim Kauf wird das Alter geprüft.
      </StepHeading>
      <ChoiceTiles
        label="Enthält Alkohol"
        value={alcohol}
        onChange={setAlcohol}
        options={[
          ['Nein', false],
          ['Ja, enthält Alkohol', true],
        ]}
      />
    </form>
  )
}

/** Amount and unit (g, kg, ml, l). */
function QuantityInput({
  amount,
  unit,
  onChange,
  problem,
  shown,
}: {
  amount: string
  unit: Unit
  onChange: (amount: string, unit: Unit) => void
  problem?: string
  shown?: boolean
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex gap-3">
        <Floating label="Füllmenge" value={amount} onChange={(a) => onChange(a, unit)} inputMode="decimal" className="flex-1" />
        <ToggleGroup type="single" value={unit} onValueChange={(u) => u && onChange(amount, u as Unit)} aria-label="Einheit" className="h-[60px] rounded-lg border border-mist p-1">
          {UNITS.map((u) => (
            <ToggleGroupItem key={u} value={u} className="h-full min-w-11 rounded-md text-base data-[state=on]:bg-ink data-[state=on]:text-snow">
              {u}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      {shown && <Problem text={problem} />}
    </div>
  )
}

function quantityValue(amount: string, unit: Unit): Quantity | null {
  const parsed = parseDecimal(amount, 3)
  return parsed === null ? null : { amount: parsed, unit }
}

function FoodStep({ product, complete, setReady }: StepProps) {
  const [amount, setAmount] = React.useState(decimalInput(product?.quantity?.amount ?? null))
  const [unit, setUnit] = React.useState<Unit>(product?.quantity?.unit ?? (product?.category === 'getraenke' ? 'ml' : 'g'))
  const [ingredients, setIngredients] = React.useState(product?.ingredients ?? '')
  const [allergens, setAllergens] = React.useState<string[]>(product?.allergens ?? [])
  const [none, setNone] = React.useState(product?.noAllergens ?? false)
  const [volume, setVolume] = React.useState(decimalInput(product?.alcoholVolume ?? null))
  const [tried, setTried] = React.useState(false)
  const alcohol = product?.alcohol ?? null
  const parsedVolume = parseDecimal(volume, 1)
  const values = {
    quantity: quantityValue(amount, unit) ?? { amount: Number.NaN, unit },
    ingredients,
    allergens,
    noAllergens: none,
    alcoholVolume: alcohol ? (parsedVolume === null ? null : parsedVolume) : null,
    alcohol,
  }
  const problems = useReady('lebensmittel', values, setReady)
  const priceBase = basePriceText(product?.priceCents ?? null, quantityValue(amount, unit))

  function toggle(slug: string) {
    setNone(false)
    setAllergens((list) => (list.includes(slug) ? list.filter((a) => a !== slug) : [...list, slug]))
  }

  return (
    <form
      id={FORM_ID}
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (!Object.keys(problems).length) void complete(values)
      }}
      className="space-y-8"
    >
      <StepHeading title="Angaben zu Lebensmitteln">Diese Angaben schreibt das Gesetz für Lebensmittel und Getränke vor. Kund:innen sehen sie auf der Produktseite.</StepHeading>
      <section className="space-y-2">
        <h2 className="text-lg font-medium text-ink">Füllmenge</h2>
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
        {priceBase && <p className="text-sm text-pebble">Grundpreis: {priceBase}</p>}
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-medium text-ink">
          <label htmlFor="produkt-zutaten">Zutaten</label>
        </h2>
        <Textarea
          id="produkt-zutaten"
          value={ingredients}
          onChange={(e) => setIngredients(e.target.value)}
          maxLength={INGREDIENTS_MAX}
          placeholder="z. B. Weizenmehl, Butter, Zucker, Eier, Salz"
          className={cn(textArea, 'min-h-[120px]')}
        />
        {tried && <Problem text={problems.ingredients} />}
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-medium text-ink">Allergene</h2>
        <p className="text-sm text-pebble">Kreuze an, was enthalten ist.</p>
        <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
          {ALLERGENS.map((a) => (
            <label key={a.slug} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-[15px] text-ink hover:bg-paper">
              <Checkbox checked={allergens.includes(a.slug)} onCheckedChange={() => toggle(a.slug)} />
              {a.name}
            </label>
          ))}
        </div>
        <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-linen px-3 py-3 text-[15px] font-medium text-ink hover:bg-paper">
          <Checkbox
            checked={none}
            onCheckedChange={(v) => {
              setNone(v === true)
              if (v === true) setAllergens([])
            }}
          />
          {NO_ALLERGENS_LABEL}
        </label>
        {tried && <Problem text={problems.allergens} />}
      </section>
      {alcohol && (
        <section className="space-y-2">
          <h2 className="text-lg font-medium text-ink">Alkoholgehalt</h2>
          <Floating
            label="Alkoholgehalt"
            value={volume}
            onChange={setVolume}
            inputMode="decimal"
            suffix="% vol"
            problem={problems.alcoholVolume}
            shown={tried || volume.length > 0}
            aria-describedby="alkohol-hinweis"
          />
          <p id="alkohol-hinweis" className="text-sm text-pebble">
            Von 0,1 bis {ALCOHOL_MAX} % vol, z. B. 12,5.
          </p>
        </section>
      )}
    </form>
  )
}

function CosmeticQuantityStep({ product, complete, setReady, setHasAnswer }: StepProps) {
  const [amount, setAmount] = React.useState(decimalInput(product?.quantity?.amount ?? null))
  const [unit, setUnit] = React.useState<Unit>(product?.quantity?.unit ?? 'ml')
  const quantity = amount.trim() ? (quantityValue(amount, unit) ?? { amount: Number.NaN, unit }) : null
  const problems = useReady('fuellmenge', { quantity }, setReady)
  React.useEffect(() => setHasAnswer(amount.trim().length > 0), [amount, setHasAnswer])
  const priceBase = basePriceText(product?.priceCents ?? null, quantity && Number.isFinite(quantity.amount) ? quantity : null)
  return (
    <form id={FORM_ID} noValidate onSubmit={(e) => (e.preventDefault(), !Object.keys(problems).length && void complete({ quantity }))} className="space-y-2">
      <StepHeading title="Wie viel ist drin?">Bei Cremes, Ölen oder Seifen nach Gewicht oder Inhalt bitte angeben. Daraus berechnen wir den Grundpreis.</StepHeading>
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
      {priceBase && <p className="text-sm text-pebble">Grundpreis: {priceBase}</p>}
    </form>
  )
}

function MaterialStep({ product, complete, setReady, setHasAnswer }: StepProps) {
  const [material, setMaterial] = React.useState(product?.material ?? '')
  const problems = useReady('material', { material }, setReady)
  React.useEffect(() => setHasAnswer(material.trim().length > 0), [material, setHasAnswer])
  return (
    <form id={FORM_ID} noValidate onSubmit={(e) => (e.preventDefault(), !Object.keys(problems).length && void complete({ material }))}>
      <StepHeading title="Woraus besteht dein Produkt?">Zum Beispiel Steinzeug, Eiche oder Merinowolle. Freiwillig, aber hilfreich für Kund:innen.</StepHeading>
      <Floating label="Material" value={material} onChange={setMaterial} maxLength={MATERIAL_MAX} problem={problems.material} shown autoFocus />
    </form>
  )
}

/** Number with − and + (stock). */
export function StockStepper({ value, onChange, label = 'Bestand (Stück)', disabled }: { value: string; onChange: (value: string) => void; label?: string; disabled?: boolean }) {
  const n = Number.parseInt(value, 10)
  const set = (next: number) => onChange(String(Math.min(STOCK_MAX, Math.max(0, next))))
  const id = React.useId()
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-mist px-5 py-3">
      <label htmlFor={id} className="text-base text-ink">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <Button type="button" variant="outline" size="icon" disabled={disabled || !(n > 0)} onClick={() => set((Number.isNaN(n) ? 0 : n) - 1)} aria-label="Einen weniger" className="h-9 w-9 rounded-full border-mist">
          <Minus className="h-4 w-4" />
        </Button>
        <Input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 4))}
          inputMode="numeric"
          disabled={disabled}
          className="h-10 w-20 rounded-lg border-mist text-center text-base tabular-nums md:text-base"
        />
        <Button type="button" variant="outline" size="icon" disabled={disabled || n >= STOCK_MAX} onClick={() => set((Number.isNaN(n) ? 0 : n) + 1)} aria-label="Einen mehr" className="h-9 w-9 rounded-full border-mist">
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

function PriceStep({ product, complete, setReady }: StepProps) {
  const [price, setPrice] = React.useState(euroInput(product?.priceCents ?? null))
  const [stock, setStock] = React.useState(String(product?.stock ?? STOCK_DEFAULT))
  const [tried, setTried] = React.useState(false)
  const priceCents = parsePrice(price)
  const values = { priceCents: priceCents ?? Number.NaN, stock: stock === '' ? Number.NaN : Number(stock) }
  const problems = useReady('preis', values, setReady)
  const base = basePriceText(Number.isFinite(values.priceCents) ? values.priceCents : null, product?.quantity ?? null)
  return (
    <form
      id={FORM_ID}
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (!Object.keys(problems).length) void complete(values)
      }}
      className="space-y-4"
    >
      <StepHeading title="Was kostet dein Produkt?">Der Preis ist der Endpreis inklusive Umsatzsteuer.</StepHeading>
      <Floating label="Preis" value={price} onChange={setPrice} inputMode="decimal" suffix="€" problem={problems.priceCents} shown={tried || price.length > 0} autoFocus />
      {base && <p className="text-sm text-pebble">Grundpreis: {base}</p>}
      <StockStepper value={stock} onChange={setStock} />
      {(tried || stock === '') && <Problem text={problems.stock} />}
    </form>
  )
}

// --- Shipping --------------------------------------------------------------------------------------

export function ShippingFields({
  shop,
  product,
  values,
  onChange,
  tried,
  problems,
}: {
  shop: ProductShop
  product: Product
  values: { weight: string; l: string; b: string; h: string }
  onChange: (values: { weight: string; l: string; b: string; h: string }) => void
  tried: boolean
  problems: Record<string, string>
}) {
  const num = (v: string) => (v === '' ? null : Number(v))
  const sizes = [num(values.l), num(values.b), num(values.h)]
  const result = productShipping(
    { weightG: num(values.weight), sizeCm: sizes.every((s): s is number => s !== null) ? (sizes as [number, number, number]) : null, alcohol: product.alcohol },
    shop,
  )
  const digits = (v: string) => v.replace(/\D/g, '').slice(0, 6)
  return (
    <div className="space-y-4">
      <Floating label="Gewicht (verpackt)" value={values.weight} onChange={(weight) => onChange({ ...values, weight: digits(weight) })} inputMode="numeric" suffix="g" problem={problems.weightG} shown={tried} />
      <fieldset className="space-y-1.5">
        <legend className="mb-2 text-sm text-pebble">Maße des Pakets in cm (verpackt)</legend>
        <div className="grid grid-cols-3 gap-3">
          <Floating label="Länge" value={values.l} onChange={(l) => onChange({ ...values, l: digits(l) })} inputMode="numeric" suffix="cm" />
          <Floating label="Breite" value={values.b} onChange={(b) => onChange({ ...values, b: digits(b) })} inputMode="numeric" suffix="cm" />
          <Floating label="Höhe" value={values.h} onChange={(h) => onChange({ ...values, h: digits(h) })} inputMode="numeric" suffix="cm" />
        </div>
        {tried && <Problem text={problems['sizeCm.0'] ?? problems['sizeCm.1'] ?? problems['sizeCm.2'] ?? problems.sizeCm} />}
      </fieldset>
      <div aria-live="polite">
        {result.kind === 'stufe' && (
          <div className="rounded-xl bg-paper px-4 py-3.5 motion-safe:animate-fade-in">
            <p className="text-base font-medium text-ink">{tierText(result.tier)}</p>
            <p className="text-sm text-pebble">Das zahlen Kund:innen für den Versand.</p>
          </div>
        )}
        {result.kind === 'ohne-preis' && <p className="rounded-xl bg-paper px-4 py-3.5 text-sm text-pebble">{NO_PRICE_TEXT}</p>}
        {result.kind === 'zu-gross' && (
          <p className="rounded-xl bg-paper px-4 py-3.5 text-[15px] font-medium text-ink" role="alert">
            {shop.pickupEnabled ? TOO_BIG_TEXT : TOO_BIG_NO_PICKUP_TEXT}
          </p>
        )}
      </div>
    </div>
  )
}

export function shippingValues(product: Product | null) {
  return {
    weight: product?.weightG ? String(product.weightG) : '',
    l: product?.sizeCm ? String(product.sizeCm[0]) : '',
    b: product?.sizeCm ? String(product.sizeCm[1]) : '',
    h: product?.sizeCm ? String(product.sizeCm[2]) : '',
  }
}

export function shippingInput(values: { weight: string; l: string; b: string; h: string }) {
  const n = (v: string) => (v === '' ? Number.NaN : Number(v))
  return { weightG: n(values.weight), sizeCm: [n(values.l), n(values.b), n(values.h)] as [number, number, number] }
}

function ShippingStep({ product, complete, setReady }: StepProps) {
  const { shop } = useFlow()
  const [values, setValues] = React.useState(() => shippingValues(product))
  const [tried, setTried] = React.useState(false)
  const input = shippingInput(values)
  const problems = stepProblems('versand', input)
  const tooBig = productShipping({ weightG: input.weightG, sizeCm: input.sizeCm, alcohol: product?.alcohol ?? null }, shop).kind === 'zu-gross'
  const ready = Object.keys(problems).length === 0 && !(tooBig && !shop.pickupEnabled)
  React.useEffect(() => setReady(ready), [ready, setReady])
  if (!product) return null
  return (
      <form
        id={FORM_ID}
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          setTried(true)
          if (ready) void complete(input)
        }}
      >
        <StepHeading title="Wie wird es verschickt?">Gib Gewicht und Größe so an, wie das Paket verpackt ist. Daraus ergibt sich die DHL-Versandgröße.</StepHeading>
        <ShippingFields shop={shop} product={product} values={values} onChange={setValues} tried={tried} problems={problems} />
      </form>
  )
}

// --- Review and done -------------------------------------------------------------------------------

function ReviewStep({ product, complete, setReady }: StepProps) {
  const { shop, go } = useFlow()
  const [preview, setPreview] = React.useState(false)
  const missing = product ? missingForPublish(product, shop) : []
  React.useEffect(() => setReady(!!product && missing.length === 0), [product, missing.length, setReady])
  if (!product) return null

  const shipping = shop.shipEnabled ? productShipping(product, shop) : null
  const base = basePriceText(product.priceCents, product.quantity)
  const missingSteps = new Set(missing.map((m) => m.step))
  const rows: { ok: boolean; text: string; step: StepSlug }[] = [
    { ok: !missingSteps.has('fotos'), text: `${product.images.length} ${product.images.length === 1 ? 'Foto' : 'Fotos'}`, step: 'galerie' },
    { ok: product.name.trim().length >= 3, text: `Name: ${product.name.trim() || 'fehlt'}`, step: 'name' },
    { ok: !missing.some((m) => m.text.startsWith('Beschreibung')), text: 'Beschreibung', step: 'name' },
    { ok: !missingSteps.has('kategorie'), text: `Kategorie: ${categoryName(product.category) || 'fehlt'}`, step: 'kategorie' },
    ...(asksAlcohol(product.category) ? [{ ok: !missingSteps.has('alkohol'), text: product.alcohol ? `Enthält Alkohol (${AGE_LABEL})` : product.alcohol === false ? 'Ohne Alkohol' : 'Angabe zu Alkohol fehlt', step: 'alkohol' as StepSlug }] : []),
    ...(needsFoodInfo(product.category) ? [{ ok: !missingSteps.has('lebensmittel'), text: 'Angaben zu Lebensmitteln', step: 'lebensmittel' as StepSlug }] : []),
    {
      ok: product.priceCents !== null && !missing.some((m) => m.text === 'Preis'),
      text: `Preis: ${product.priceCents !== null ? formatEuro(product.priceCents) : 'fehlt'}${base ? ` · ${base}` : ''}`,
      step: 'preis',
    },
    { ok: product.stock !== null, text: `Bestand: ${product.stock ?? 'fehlt'}`, step: 'preis' },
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

  return (
    <form id={FORM_ID} onSubmit={(e) => (e.preventDefault(), missing.length === 0 && void complete(null))} className="grid gap-10 md:grid-cols-[1fr_320px]">
      <div>
        <StepHeading title="Alles bereit zum Veröffentlichen?">Prüfe die Angaben. Mit einem Klick auf einen Punkt kannst du ihn ändern.</StepHeading>
        <ul className="divide-y divide-linen border-y border-linen">
          {rows.map((row) => (
            <li key={row.text}>
              <button
                type="button"
                onClick={() => go(row.step, 'ueberpruefen')}
                className="flex w-full items-center gap-3 py-3.5 text-left text-[15px] transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-full', row.ok ? 'bg-ink text-snow' : 'bg-destructive text-snow')}>
                  {row.ok ? <Check className="h-3.5 w-3.5" aria-label="erledigt" /> : <span className="text-xs font-bold" aria-label="fehlt">!</span>}
                </span>
                <span className={cn('min-w-0 flex-1 truncate', row.ok ? 'text-ink' : 'font-medium text-destructive')}>{row.text}</span>
                {!row.ok && <span className="text-sm font-medium text-destructive">fehlt</span>}
              </button>
            </li>
          ))}
        </ul>
        <Button type="button" variant="outline" onClick={() => setPreview(true)} className="mt-6 h-11 rounded-lg border-ink px-5 text-base font-semibold">
          Vorschau ansehen
        </Button>
        <p className="mt-2 text-sm text-pebble">So sieht deine Produktseite auf Computer, Tablet und Handy aus.</p>
      </div>
      <ProductCard product={product} />
      <PreviewDialog open={preview} onOpenChange={setPreview} product={product} shop={shop} />
    </form>
  )
}

/** The small card with title photo, name, category and price (review, list). */
export function ProductCard({ product }: { product: Product }) {
  const cover = product.images[0]
  return (
    <div className="self-start overflow-hidden rounded-2xl border border-linen bg-snow shadow-[0_6px_20px_rgba(0,0,0,0.08)]">
      <div className="relative aspect-square bg-paper">
        {cover && <FadeImage src={cover.url} alt="" fill unoptimized sizes="320px" className="object-cover" />}
        {product.alcohol && <span className="absolute left-3 top-3 rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-snow">{AGE_LABEL}</span>}
      </div>
      <div className="space-y-1 p-4">
        <p className="truncate text-base font-medium text-ink">{product.name || 'Dein Produkt'}</p>
        <p className="truncate text-sm text-pebble">{categoryName(product.category)}</p>
        {product.priceCents !== null && <p className="text-base font-semibold text-ink">{formatEuro(product.priceCents)}</p>}
      </div>
    </div>
  )
}

function DoneStep({ product }: StepProps) {
  const router = useRouter()
  const { shop, reset } = useFlow()
  const heading = shop.published ? 'Dein Produkt ist online' : 'Dein Produkt ist bereit'
  const text = shop.published
    ? `${product?.name ?? 'Dein Produkt'} ist jetzt auf LOKALY sichtbar. Wie geht es weiter?`
    : 'Sichtbar wird es, sobald dein Laden veröffentlicht ist. Wie geht es weiter?'
  return (
    <div className="mx-auto max-w-[520px] pt-8 text-center md:pt-20">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-paper text-tealy">
        <Sparkles className="h-7 w-7" strokeWidth={1.5} aria-hidden="true" />
      </span>
      <h1 tabIndex={-1} className="mt-6 text-[30px] font-medium leading-tight tracking-[-0.02em] text-ink outline-none md:text-[36px]">
        {heading}
      </h1>
      <p className="mt-3 text-lg text-pebble">{text}</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button onClick={() => router.push(PRODUCTS_PATH)} className="h-12 rounded-lg px-6 text-base font-semibold">
          Zu meinen Produkten
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            reset()
            router.push(stepHref('start'))
          }}
          className="h-12 rounded-lg border-ink px-6 text-base font-semibold"
        >
          Weiteres Produkt einstellen
        </Button>
      </div>
    </div>
  )
}
