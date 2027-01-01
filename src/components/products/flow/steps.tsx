'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Check, Minus, Package, Plus, ShoppingBag, Sparkles, X } from 'lucide-react'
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
  hasTag,
  NAME_MAX,
  NAME_MIN,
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
  suggestedTags,
  tagText,
  TAGS_MAX,
  tierText,
  activeVariants,
  productStock,
  usesVariants,
  TOO_BIG_NO_PICKUP_TEXT,
  TOO_BIG_TEXT,
  UNITS,
  type Product,
  type Quantity,
  type StepSlug,
  type Unit,
} from '@shared/products/product'
import { stepProblems, type SavingStep } from '@shared/products/schemas'
import { fromPriceText, orderedVariants, priceInRange, rangeText, variantLabel, variantsWord } from '@shared/products/variants'
import { euroInput, formatEuro } from '@shared/shop-editor/shipping'
import { CharCount } from '@/components/seller-application/fields'
import { FadeImage } from '@/components/fade-image'
import { listIcon } from '@/components/seller-application/icons'
import { floatingInput, floatingLabel } from '@/components/auth/styles'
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
import { useWheelCount } from '../product-list'
import { useFlow } from './flow-context'
import { FORM_ID, type StepProps } from './flow'
import { ParcelCube, parcelText, ShippingWizard, type Parcel } from './shipping-wizard'
import { ProductHeading, Split, TiltCard, useAutoGrow, useBubble } from './ui'
import { HasVariantsStep, OptionsStep, VariantsTableStep } from './variant-steps'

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

/** Reports to the frame whether the values pass the rules of this page. */
function useReady(step: SavingStep, values: unknown, setReady: (ready: boolean) => void) {
  const problems = React.useMemo(() => stepProblems(step, values), [step, values])
  const ready = Object.keys(problems).length === 0
  React.useEffect(() => setReady(ready), [ready, setReady])
  return problems
}

export function Problem({ text }: { text?: string }) {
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
      className="mx-auto flex w-full max-w-[1040px] flex-col-reverse items-center justify-center gap-10 md:flex-row md:justify-between md:gap-[clamp(40px,9vw,130px)]"
    >
      <div className="w-full max-w-[420px] text-left">
        <h1 tabIndex={-1} className="text-[clamp(40px,5vw,62px)] font-semibold leading-[1.08] tracking-[-0.04em] text-ink outline-none [text-wrap:balance]">
          Stelle dein Produkt ein
        </h1>
        <p className="mt-[26px] max-w-[400px] text-lg leading-[1.35] text-pebble">
          Mit Fotos, Produktdaten und Versand ist dein Produkt in wenigen Schritten auf LOKALY sichtbar. Fotos kannst du direkt mit der Kamera aufnehmen.
        </p>
      </div>
      <TiltCard lean={5} className="h-[288px] w-[236px] shrink-0 md:h-[372px] md:w-[300px]">
        <div className="flex h-full w-full flex-col items-center justify-center gap-4 rounded-2xl bg-snow px-4 text-center shadow-[0_6px_20px_rgba(0,0,0,0.15)]">
          <ShoppingBag className="h-20 w-20 text-ink md:h-24 md:w-24" strokeWidth={1} aria-hidden="true" />
          <span className="text-base font-semibold text-ink md:text-[22px]">Neues Produkt</span>
          <span className="-mt-2 text-base text-pebble md:text-xl">Lokal gefertigt, regional verkauft</span>
        </div>
      </TiltCard>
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
    <form
      id={FORM_ID}
      onSubmit={(e) => (e.preventDefault(), void complete(null))}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        uploads.start(Array.from(e.dataTransfer.files), 'dateien')
      }}
    >
      <Split title="Füge Fotos deines Produkts hinzu" text="Nimm Fotos mit der Kamera auf oder wähle Dateien aus. Das erste Foto wird dein Titelbild.">
        <PickerButtons picker={picker} disabled={full} size="stack" />
        <p className="mt-3 text-center text-sm font-medium text-ink" aria-live="polite">
          {Math.min(PHOTOS_MAX - uploads.room, PHOTOS_MAX)} von {PHOTOS_MAX} Fotos{full ? ' · Maximum erreicht' : ''}
        </p>
        <div
          className={cn(
            'mt-6 rounded-2xl border border-dashed p-4 transition-[border-color,background-color] [transition-duration:200ms]',
            over ? 'border-ink bg-paper' : 'border-mist',
          )}
        >
          <p className="text-[13px] font-semibold text-ink">Zwischenablage</p>
          {uploads.open.length > 0 ? (
            <div className="mt-3">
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
          ) : (
            <p className="mt-1 text-sm text-pebble">
              Mit der Kamera aufgenommene Fotos landen automatisch hier.<span className="hidden md:inline"> Oder Fotos hierher ziehen.</span>
            </p>
          )}
        </div>
        {uploads.note && (
          <p role="alert" className="mt-4 text-sm font-medium text-destructive motion-safe:animate-fade-in">
            {uploads.note}
          </p>
        )}
        <p className="mt-4 text-xs text-pebble">JPG, PNG, WebP oder HEIC, je bis 15 MB.</p>
      </Split>
      {closedWithPhotos && <p className="sr-only">Fotos hochgeladen</p>}
      {picker.element}
    </form>
  )
}

function GalleryStep({ product, complete, setReady }: StepProps) {
  const { uploads, go, setProduct, editing } = useFlow()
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
    <form id={FORM_ID} onSubmit={(e) => (e.preventDefault(), void complete(null))} className={cn(!editing && 'mx-auto w-full max-w-[860px]')}>
      <div className="mb-[18px] flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <ProductHeading title="Deine Fotos" text={`${images.length} von ${PHOTOS_MAX} Fotos. Ziehe ein Foto auf ein anderes, um die beiden zu tauschen. Das erste Foto ist dein Titelbild.`} />
        <div className="shrink-0">
          <PickerButtons picker={picker} disabled={full} size="small" />
        </div>
      </div>
      <PhotoGrid
        hero={!editing}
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
  const { editing } = useFlow()
  const [values, setValues] = React.useState({ name: product?.name ?? '', description: product?.description ?? '' })
  const [tried, setTried] = React.useState(false)
  const problems = useReady('name', values, setReady)
  const title = useAutoGrow(values.name)
  const description = React.useRef<HTMLTextAreaElement>(null)
  // The description opens as soon as the name is long enough (prototype: revealed below the title).
  const [opened, setOpened] = React.useState(editing || values.description.length > 0)
  if (!opened && values.name.trim().length >= NAME_MIN) setOpened(true)
  return (
    <form
      id={FORM_ID}
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (!Object.keys(problems).length) void complete(values)
        else if (!problems.name) description.current?.focus()
      }}
    >
      <Split title="Wie heißt dein Produkt?" text="Ein klarer Name und eine kurze Beschreibung helfen Kund:innen, dein Produkt zu verstehen.">
        <Textarea
          ref={title}
          aria-label="Produktname"
          rows={1}
          value={values.name}
          onChange={(e) => setValues((v) => ({ ...v, name: e.target.value.replace(/\n/g, ' ') }))}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return
            e.preventDefault()
            if (opened) description.current?.focus()
          }}
          maxLength={NAME_MAX}
          placeholder="Produktname"
          aria-invalid={!!(problems.name && (tried || values.name.length > 0))}
          autoFocus
          className="min-h-0 resize-none overflow-hidden rounded-none border-0 bg-transparent p-0 text-[22px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink shadow-none placeholder:text-mist focus-visible:ring-0 focus-visible:ring-offset-0 md:text-[26px]"
        />
        <div className="mt-2 flex items-start justify-between gap-4">
          <span>{(tried || values.name.length > 0) && <Problem text={problems.name} />}</span>
          <CharCount value={values.name} max={NAME_MAX} />
        </div>
        <div
          inert={!opened}
          className={cn(
            'grid transition-[grid-template-rows,opacity] [transition-duration:450ms] [transition-timing-function:cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none',
            opened ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="mt-5 border-t border-linen pt-4">
              <label htmlFor="produkt-beschreibung" className="sr-only">
                Beschreibung
              </label>
              <Textarea
                ref={description}
                id="produkt-beschreibung"
                value={values.description}
                onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))}
                maxLength={DESCRIPTION_MAX}
                placeholder="Beschreibe dein Produkt: Wie entsteht es und was macht es besonders?"
                className="min-h-[160px] resize-none rounded-none border-0 bg-transparent p-0 text-base leading-relaxed text-[#444] shadow-none placeholder:text-mist focus-visible:ring-0 focus-visible:ring-offset-0 md:text-[17px]"
              />
              <div className="mt-2 flex items-start justify-between gap-4">
                <span>{tried && <Problem text={problems.description} />}</span>
                <CharCount value={values.description} min={DESCRIPTION_MIN} max={DESCRIPTION_MAX} />
              </div>
            </div>
          </div>
        </div>
      </Split>
    </form>
  )
}

export const tile =
  'relative h-auto min-h-[92px] flex-col [&_svg]:size-7 items-start justify-between gap-3 whitespace-normal rounded-xl border border-linen bg-snow p-4 text-left text-[15px] font-medium text-ink shadow-none transition-[border-color,box-shadow,background-color,transform] [transition-duration:150ms] hover:border-ink hover:bg-snow hover:text-ink active:scale-[0.98] data-[state=on]:border-ink data-[state=on]:bg-paper data-[state=on]:text-ink data-[state=on]:shadow-[inset_0_0_0_1px_#222222]'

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
      <Split long title="In welche Kategorie gehört dein Produkt?" text="Danach finden Kund:innen es in der Suche. Wähle die passendste.">
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Kategorie">
          {CATEGORIES.map((c, i) => {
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
                className={cn(tile, CATEGORIES.length % 2 === 1 && i === CATEGORIES.length - 1 && 'col-span-2')}
              >
                <Icon className="h-7 w-7" strokeWidth={1.25} aria-hidden="true" />
                <span className="leading-snug">{c.name}</span>
                {on && (
                  <span className="absolute right-3 top-3 inline-flex rounded-full bg-ink p-1 text-snow motion-safe:animate-fade-in">
                    <Check className="!size-3" aria-label="gewählt" />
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
      </Split>
    </form>
  )
}

export function ChoiceTiles({ value, onChange, options, label }: { value: boolean | null; onChange: (v: boolean) => void; options: [string, boolean][]; label: string }) {
  return (
    <div className="grid gap-3" role="radiogroup" aria-label={label}>
      {options.map(([text, v]) => (
        <Toggle key={text} pressed={value === v} onPressedChange={() => onChange(v)} role="radio" aria-checked={value === v} className={cn(tile, 'min-h-[64px] justify-center text-base')}>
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
      <Split title="Enthält dein Produkt Alkohol?" text={`Zum Beispiel Wein, Likör, Bier oder Pralinen mit Alkohol. Dann bekommt es den Hinweis „${AGE_LABEL}“, und beim Kauf wird das Alter geprüft.`}>
        <ChoiceTiles
          label="Enthält Alkohol"
          value={alcohol}
          onChange={setAlcohol}
          options={[
            ['Nein', false],
            ['Ja, enthält Alkohol', true],
          ]}
        />
      </Split>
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
    >
      <Split long title="Angaben zu Lebensmitteln" text="Diese Angaben schreibt das Gesetz für Lebensmittel und Getränke vor. Kund:innen sehen sie auf der Produktseite.">
      <div className="space-y-8">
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
        <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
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
      </div>
      </Split>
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
    <form id={FORM_ID} noValidate onSubmit={(e) => (e.preventDefault(), !Object.keys(problems).length && void complete({ quantity }))}>
      <Split title="Wie viel ist drin?" text="Bei Cremes, Ölen oder Seifen nach Gewicht oder Inhalt bitte angeben. Daraus berechnen wir den Grundpreis.">
      <div className="space-y-2">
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
      </div>
      </Split>
    </form>
  )
}

const bigLine =
  'h-auto rounded-none border-0 border-b-2 border-linen bg-transparent px-0 pb-3 pt-1 font-semibold tracking-[-0.03em] text-ink shadow-none transition-[border-color] placeholder:text-mist focus-visible:border-ink focus-visible:ring-0 focus-visible:ring-offset-0'

function MaterialStep({ product, complete, setReady, setHasAnswer }: StepProps) {
  const [material, setMaterial] = React.useState(product?.material ?? '')
  const problems = useReady('material', { material }, setReady)
  React.useEffect(() => setHasAnswer(material.trim().length > 0), [material, setHasAnswer])
  return (
    <form id={FORM_ID} noValidate onSubmit={(e) => (e.preventDefault(), !Object.keys(problems).length && void complete({ material }))}>
      <Split title="Woraus besteht dein Produkt?" text="Zum Beispiel Steinzeug, Eiche oder Merinowolle. Freiwillig, aber hilfreich für Kund:innen.">
        <Input
          aria-label="Material"
          value={material}
          onChange={(e) => setMaterial(e.target.value)}
          maxLength={MATERIAL_MAX}
          placeholder="z. B. Steinzeug"
          autoFocus
          className={cn(bigLine, 'text-[20px] md:text-[22px]')}
        />
        <div className="mt-2 flex items-start justify-between gap-4">
          <Problem text={problems.material} />
          <CharCount value={material} max={MATERIAL_MAX} />
        </div>
      </Split>
    </form>
  )
}

/**
 * Number with − and + (stock). On computers the mouse wheel changes it too (Shift = 10);
 * a small "+3" floats up (prototype).
 */
export function StockStepper({ value, onChange, label = 'Bestand (Stück)', disabled }: { value: string; onChange: (value: string) => void; label?: string; disabled?: boolean }) {
  const n = Number.parseInt(value, 10)
  const set = (next: number) => onChange(String(Math.min(STOCK_MAX, Math.max(0, next))))
  const id = React.useId()
  const box = React.useRef<HTMLDivElement>(null)
  const bubble = useBubble()
  useWheelCount(box, !!disabled, (step) => {
    const from = Number.isNaN(n) ? 0 : n
    const to = Math.min(STOCK_MAX, Math.max(0, from + step))
    if (to === from) return
    set(to)
    bubble.show(to - from)
  })
  return (
    <div ref={box} className="flex items-center justify-between gap-4 rounded-xl border border-mist px-4 py-2.5 transition-colors hover:border-ink">
      <span className="min-w-0">
        <label htmlFor={id} className="block text-[15px] font-medium text-ink">
          {label}
        </label>
        <span className="hidden text-xs text-pebble [@media(hover:hover)]:block">Zum Ändern scrollen</span>
      </span>
      <div className="relative flex items-center gap-2">
        {bubble.element}
        <Button type="button" variant="outline" size="icon" disabled={disabled || !(n > 0)} onClick={() => set((Number.isNaN(n) ? 0 : n) - 1)} aria-label="Einen weniger" className="h-9 w-9 rounded-full border-mist">
          <Minus className="h-4 w-4" />
        </Button>
        <Input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 4))}
          inputMode="numeric"
          disabled={disabled}
          className="h-9 w-16 rounded-lg border-mist text-center text-[15px] font-semibold tabular-nums md:text-[15px]"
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
  // PROJ-11: with variants this is the base price; the stock belongs to each variant.
  const variants = !!product && usesVariants(product)
  const [tried, setTried] = React.useState(false)
  const priceCents = parsePrice(price)
  const values = { priceCents: priceCents ?? Number.NaN, stock: variants ? (product?.stock ?? STOCK_DEFAULT) : stock === '' ? Number.NaN : Number(stock) }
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
    >
      <Split
        title={variants ? 'Was ist der Basispreis?' : 'Was kostet dein Produkt?'}
        text={variants ? 'Aus dem Basispreis und den Aufpreisen ergibt sich der Preis jeder Variante. Preise sind Endpreise inklusive Umsatzsteuer.' : 'Der Preis ist der Endpreis inklusive Umsatzsteuer.'}
      >
        <div className="flex items-baseline gap-2 border-b-2 border-ink pb-1 focus-within:border-ink">
          <Input
            aria-label={variants ? 'Basispreis' : 'Preis'}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            inputMode="decimal"
            placeholder="0,00"
            autoFocus
            aria-invalid={!!(problems.priceCents && (tried || price.length > 0))}
            className="h-auto min-w-0 flex-1 rounded-none border-0 bg-transparent p-0 text-[44px] font-semibold leading-none tracking-[-0.03em] text-ink shadow-none tabular-nums placeholder:text-mist focus-visible:ring-0 focus-visible:ring-offset-0 md:text-[56px]"
          />
          <span className="text-[26px] font-semibold text-pebble md:text-[30px]" aria-hidden="true">
            €
          </span>
        </div>
        <div className="mt-2 min-h-5">
          {(tried || price.length > 0) && <Problem text={problems.priceCents} />}
          {base && !variants && <p className="text-sm text-pebble">Grundpreis: {base}</p>}
        </div>
        {!variants && (
          <div className="mt-6">
            <StockStepper value={stock} onChange={setStock} />
            {(tried || stock === '') && <Problem text={problems.stock} />}
          </div>
        )}
      </Split>
    </form>
  )
}

function TagsStep({ product, complete, setReady, setHasAnswer }: StepProps) {
  const { notify } = useFlow()
  const [tags, setTags] = React.useState<string[]>(product?.tags ?? [])
  const [draft, setDraft] = React.useState('')
  const input = React.useRef<HTMLInputElement>(null)
  const pending = tagText(draft)
  const values = { tags: pending && !hasTag(tags, pending) && tags.length < TAGS_MAX ? [...tags, pending] : tags }
  const problems = useReady('tags', values, setReady)
  React.useEffect(() => setHasAnswer(values.tags.length > 0), [values.tags.length, setHasAnswer])
  const suggestions = suggestedTags(product?.category ?? null, product?.material ?? '', tags)

  function add(raw: string) {
    const tag = tagText(raw)
    setDraft('')
    if (!tag) return raw.trim() && notify('Bitte ohne #, Komma und spitze Klammern, höchstens 24 Zeichen.')
    if (hasTag(tags, tag)) return notify('Diesen Tag gibt es schon.')
    if (tags.length >= TAGS_MAX) return notify(`Maximal ${TAGS_MAX} Tags pro Produkt.`)
    setTags((list) => [...list, tag])
  }

  return (
    <form id={FORM_ID} noValidate onSubmit={(e) => (e.preventDefault(), !Object.keys(problems).length && void complete(values))}>
      <Split title="Welche Tags passen zu deinem Produkt?" text={`Tags helfen Käufer:innen, dein Produkt zu finden. Du kannst bis zu ${TAGS_MAX} Tags vergeben.`}>
        <div
          onClick={() => input.current?.focus()}
          className="flex min-h-[56px] cursor-text flex-wrap items-center gap-1.5 rounded-xl border border-mist p-2.5 transition-colors focus-within:border-ink focus-within:shadow-[inset_0_0_0_1px_#222222]"
        >
          {tags.map((t) => (
            <span key={t} className="inline-flex items-center gap-1 rounded-full bg-ink py-0.5 pl-2.5 pr-0.5 text-[13px] font-medium text-snow motion-safe:animate-fade-in">
              #{t}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setTags((list) => list.filter((x) => x !== t))
                }}
                aria-label={`${t} entfernen`}
                className="grid h-6 w-6 place-items-center rounded-full transition-colors hover:bg-snow/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-snow"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </span>
          ))}
          <Input
            ref={input}
            aria-label="Tag eingeben"
            value={draft}
            onChange={(e) => (e.target.value.endsWith(',') ? add(e.target.value.slice(0, -1)) : setDraft(e.target.value))}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && draft.trim()) {
                e.preventDefault()
                add(draft)
              } else if (e.key === 'Backspace' && !draft && tags.length) {
                setTags((list) => list.slice(0, -1))
              }
            }}
            maxLength={30}
            placeholder={tags.length ? '' : 'Tag eingeben, mit Enter hinzufügen'}
            className="h-8 min-w-[160px] flex-1 border-0 bg-transparent px-1 text-[15px] shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 md:text-[15px]"
          />
        </div>
        <p className="mt-2 text-sm text-pebble" aria-live="polite">
          {tags.length} von {TAGS_MAX} Tags
        </p>
        {suggestions.length > 0 && tags.length < TAGS_MAX && (
          <div className="mt-6">
            <h2 className="text-sm font-semibold text-ink">Vorschläge</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {suggestions.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => add(t)}
                  aria-label={`${t} hinzufügen`}
                  className="h-8 rounded-full border border-linen px-3 text-[13px] text-ink transition-[border-color,transform] hover:border-ink active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  ＋ {t}
                </button>
              ))}
            </div>
          </div>
        )}
      </Split>
    </form>
  )
}

// --- Shipping --------------------------------------------------------------------------------------

const parcelOf = (product: Product | null): Parcel | null =>
  product?.weightG && product.sizeCm ? { weightG: product.weightG, sizeCm: product.sizeCm } : null

function ShippingStep({ product, complete, setReady }: StepProps) {
  const { shop, editing } = useFlow()
  const [parcel, setParcel] = React.useState<Parcel | null>(() => parcelOf(product))
  const [open, setOpen] = React.useState(false)
  // PROJ-11: variants that need their own parcel (all others use the standard parcel)
  const variants = product && usesVariants(product) ? orderedVariants(product) : []
  const [own, setOwn] = React.useState<Record<string, Parcel>>(() =>
    Object.fromEntries(variants.filter((v) => v.weightG && v.sizeCm).map((v) => [v.id, { weightG: v.weightG as number, sizeCm: v.sizeCm as [number, number, number] }])),
  )
  const [openFor, setOpenFor] = React.useState<string | null>(null)
  const alcohol = product?.alcohol ?? null
  const result = parcel ? productShipping({ weightG: parcel.weightG, sizeCm: parcel.sizeCm, alcohol }, shop) : null
  const tooBig = result?.kind === 'zu-gross'
  const ownTooBig = Object.entries(own).some(([id, p]) => variants.find((v) => v.id === id)?.active && productShipping({ ...p, alcohol }, shop).kind === 'zu-gross')
  const ready = !!parcel && !(tooBig && !shop.pickupEnabled) && !(ownTooBig && !shop.pickupEnabled)
  React.useEffect(() => setReady(ready), [ready, setReady])

  // The first time, the questions open by themselves (prototype).
  const asked = React.useRef(false)
  React.useEffect(() => {
    if (asked.current || editing || parcelOf(product)) return
    asked.current = true
    const t = setTimeout(() => setOpen(true), 400)
    return () => clearTimeout(t)
  }, [editing, product])

  if (!product) return null
  const values = {
    ...(parcel ?? {}),
    ...(variants.length ? { variantParcels: Object.entries(own).map(([id, p]) => ({ id, weightG: p.weightG, sizeCm: p.sizeCm })) } : {}),
  }
  const shippingLine = (p: Parcel) => {
    const r = productShipping({ ...p, alcohol }, shop)
    if (r.kind === 'stufe') return tierText(r.tier)
    if (r.kind === 'zu-gross') return shop.pickupEnabled ? 'Zu groß für DHL · nur zur Abholung bestellbar' : 'Zu groß für DHL'
    return NO_PRICE_TEXT
  }
  const editedVariant = openFor ? variants.find((v) => v.id === openFor) : undefined
  return (
    <form id={FORM_ID} noValidate onSubmit={(e) => (e.preventDefault(), ready && parcel && void complete(values))}>
      <Split
        long={variants.length > 0}
        title="Wie wird es verschickt?"
        text={
          variants.length
            ? 'Gib Maße und Gewicht des fertig verpackten Standard-Pakets an. Braucht eine Variante ein anderes Paket, gibst du es darunter an.'
            : 'Gib Maße und Gewicht des fertig verpackten Pakets an. Daraus ergibt sich die DHL-Versandgröße.'
        }
      >
        {parcel ? (
          <div className="overflow-hidden rounded-2xl border border-linen motion-safe:animate-fade-in">
            <ParcelCube cm={parcel.sizeCm} size={84} className="h-[130px] bg-paper" />
            <div className="space-y-3 p-4" aria-live="polite">
              {variants.length > 0 && <p className="text-xs font-semibold uppercase tracking-[0.06em] text-pebble">Standard-Paket</p>}
              <p className="text-base font-semibold tabular-nums text-ink">{parcelText(parcel)}</p>
              {result?.kind === 'stufe' && (
                <div>
                  <p className="text-base font-medium text-ink">{tierText(result.tier)}</p>
                  <p className="text-sm text-pebble">Das zahlen Kund:innen für den Versand.</p>
                </div>
              )}
              {result?.kind === 'ohne-preis' && <p className="text-sm text-pebble">{NO_PRICE_TEXT}</p>}
              {tooBig && (
                <p className="text-[15px] font-medium text-ink" role="alert">
                  {shop.pickupEnabled ? TOO_BIG_TEXT : TOO_BIG_NO_PICKUP_TEXT}
                </p>
              )}
              <Button type="button" variant="outline" onClick={() => setOpen(true)} className="h-10 rounded-lg border-ink px-4 font-semibold">
                Ändern
              </Button>
            </div>
          </div>
        ) : (
          <Button type="button" onClick={() => setOpen(true)} className="h-12 w-full rounded-lg text-[15px] font-semibold">
            <Package className="h-5 w-5" aria-hidden="true" /> Maße und DHL-Größe wählen
          </Button>
        )}
        {parcel && variants.length > 0 && (
          <div className="mt-8">
            <h2 className="text-base font-semibold text-ink">Alle Varianten nutzen dieses Paket. Weicht eine Variante ab?</h2>
            <ul className="mt-2">
              {variants.map((v) => {
                const mine = own[v.id]
                return (
                  <li key={v.id} className={cn('flex items-center gap-3 border-b border-[#ebebeb] py-3.5', !v.active && 'opacity-50')}>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-medium text-ink">{variantLabel(product.options, v.valueIds)}</span>
                      <span className="block truncate text-sm text-pebble">{mine ? `Eigenes Paket · ${parcelText(mine)} · ${shippingLine(mine)}` : `Standard-Paket · ${shippingLine(parcel)}`}</span>
                    </span>
                    {mine && (
                      <button
                        type="button"
                        data-changes
                        aria-label="Standard-Paket verwenden"
                        onClick={() => setOwn((m) => Object.fromEntries(Object.entries(m).filter(([id]) => id !== v.id)))}
                        className="shrink-0 rounded-md px-1 py-2 text-sm text-pebble underline underline-offset-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="sm:hidden">Standard</span>
                        <span className="hidden sm:inline">Standard-Paket verwenden</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setOpenFor(v.id)}
                      className="shrink-0 rounded-md px-2 py-2 text-sm font-semibold text-ink underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {mine ? 'Ändern' : 'Eigenes Paket'}
                    </button>
                  </li>
                )
              })}
            </ul>
            {ownTooBig && !shop.pickupEnabled && <Problem text={TOO_BIG_NO_PICKUP_TEXT} />}
          </div>
        )}
      </Split>
      <ShippingWizard open={open} onOpenChange={setOpen} product={product} shop={shop} initial={parcel} onDone={setParcel} />
      {editedVariant && (
        <ShippingWizard
          key={editedVariant.id}
          open
          onOpenChange={(o) => !o && setOpenFor(null)}
          product={product}
          shop={shop}
          initial={own[editedVariant.id] ?? parcel}
          onDone={(p) => {
            setOwn((m) => ({ ...m, [editedVariant.id]: p }))
            setOpenFor(null)
          }}
        />
      )}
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
    { ok: true, text: product.tags.length ? `Tags: ${product.tags.map((t) => `#${t}`).join(' ')}` : 'Tags: keine (freiwillig)', step: 'tags' },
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
    <form id={FORM_ID} onSubmit={(e) => (e.preventDefault(), missing.length === 0 && void complete(null))} className="mx-auto grid w-full max-w-[1040px] items-center gap-10 md:grid-cols-[minmax(0,1fr)_300px] md:gap-[clamp(40px,9vw,130px)]">
      <div>
        <ProductHeading title="Alles bereit zum Veröffentlichen?" text="Prüfe die Angaben. Mit einem Klick auf einen Punkt kannst du ihn ändern." className="mb-4" />
        <ul>
          {rows.map((row) => (
            <li key={row.text}>
              <button
                type="button"
                onClick={() => go(row.step, 'ueberpruefen')}
                className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left text-[15px] transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className={cn('flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-[1.5px]', row.ok ? 'border-tealy bg-tealy text-snow' : 'border-destructive text-destructive')}>
                  {row.ok ? <Check className="h-3 w-3" strokeWidth={3} aria-label="erledigt" /> : <span className="sr-only">fehlt:</span>}
                </span>
                <span className={cn('min-w-0 flex-1 truncate', row.ok ? 'text-ink' : 'font-medium text-destructive')}>{row.text}</span>
                {!row.ok && <span className="text-sm font-medium text-destructive">fehlt</span>}
              </button>
            </li>
          ))}
        </ul>
        <Button type="button" variant="outline" onClick={() => setPreview(true)} className="mt-6 h-10 rounded-lg border-[#b0b0b0] px-[18px] text-sm font-medium">
          Vorschau ansehen
        </Button>
        <p className="mt-2 text-sm text-pebble">Prüfe deine Produktseite auf Computer, Tablet und Handy.</p>
      </div>
      <div className="flex justify-center md:sticky md:top-0 md:py-6">
        <TiltCard lean={5} className="w-[260px] md:w-[300px]">
          <ProductCard product={product} />
        </TiltCard>
      </div>
      <PreviewDialog open={preview} onOpenChange={setPreview} product={product} shop={shop} />
    </form>
  )
}

/** The product as a card (prototype "Dein Produkt"): white frame around the photo, name, category, price. */
export function ProductCard({ product }: { product: Product }) {
  const cover = product.images[0]
  return (
    <div className="flex flex-col gap-1.5 rounded-2xl bg-snow px-3.5 pb-5 pt-3.5 text-left shadow-[0_6px_20px_rgba(0,0,0,0.15)]">
      <div className="relative mb-2 aspect-square overflow-hidden rounded-xl bg-paper">
        {cover && <FadeImage src={cover.url} alt="" fill unoptimized sizes="300px" className="object-cover" />}
        {product.alcohol && <span className="absolute left-2.5 top-2.5 rounded-full bg-snow px-2.5 py-1 text-xs font-semibold text-ink">{AGE_LABEL}</span>}
      </div>
      <p className="truncate text-base font-semibold text-ink">{product.name || 'Dein Produkt'}</p>
      {product.category && (
        <p className="-mt-1 truncate text-sm text-pebble">
          {categoryName(product.category)}
          {usesVariants(product) && product.variants.length > 0 && ` · ${variantsWord(product.variants.length)}`}
        </p>
      )}
      {fromPriceText(product) && <p className="text-base font-semibold text-ink">{fromPriceText(product)}</p>}
    </div>
  )
}

function DoneStep({ product }: StepProps) {
  const router = useRouter()
  const { shop, reset } = useFlow()
  const heading = shop.published ? 'Dein Produkt ist online' : 'Dein Produkt ist bereit'
  const count = product ? activeVariants(product).length : 0
  const text = shop.published
    ? `${product?.name ?? 'Dein Produkt'} ist jetzt auf LOKALY sichtbar${count ? ` und in ${variantsWord(count)} bestellbar` : ''}. Wie geht es weiter?`
    : `Sichtbar${count ? ` und in ${variantsWord(count)} bestellbar` : ''} wird es, sobald dein Laden veröffentlicht ist. Wie geht es weiter?`
  return (
    <div className="mx-auto max-w-[520px] pt-8 text-center md:pt-20">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-paper text-ink motion-safe:animate-icon-pop">
        <Sparkles className="h-7 w-7" strokeWidth={1.4} aria-hidden="true" />
      </span>
      <h1 tabIndex={-1} className="mt-5 text-[26px] font-semibold leading-tight tracking-[-0.02em] text-ink outline-none md:text-[32px]">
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
