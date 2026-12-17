'use client'

import * as React from 'react'
import { parsePhoneNumberWithError } from 'libphonenumber-js'
import { MapPin } from 'lucide-react'
import { OTHER_CRAFT } from '@shared/seller-application/lists'
import { emptyOpeningHours, HOURS_NOTE_MAX, NAME_MAX, openingHoursProblems, STORY_MIN, type OpeningHours } from '@shared/seller-application/schemas'
import { shippingForm, type ShippingForm } from '@shared/shop-editor/shipping'
import { regionLabel, SHOP_STORY_MAX, type Shop } from '@shared/shop-editor/shop'
import { sectionBase } from '@shared/shop-editor/state'
import type { FormSection } from '@shared/shop-editor/schemas'
import { floatingInput, floatingLabel } from '@/components/auth/styles'
import { CraftPicker, HighlightPicker, OpeningHoursEditor } from '@/components/seller-application/editors'
import { CharCount } from '@/components/seller-application/fields'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { saveSection } from '@/lib/shop-editor/actions'
import { cn } from '@/lib/utils'
import { useEditor } from './editor-provider'
import { SaveBar, SectionFrame } from './section-frame'

/**
 * PROJ-7: The sections with a form. Each one keeps its own values until "Speichern";
 * the shop is only changed by the server's answer.
 */

const FORM_ID = 'laden-bereich'

interface Values {
  name: { name: string }
  adresse: { street: string; houseNumber: string; postalCode: string; city: string }
  geschichte: { story: string }
  gewerk: { mainCraft: string; extraCrafts: string[]; otherCraft: string }
  highlights: { highlights: string[] }
  oeffnungszeiten: { hours: OpeningHours; note: string }
  kontakt: { publicPhone: string; showPhone: boolean; publicEmail: string; showEmail: boolean }
  versand: ShippingForm
}

/** "+494521123456" → "04521 123456" (saved again as +49… after checking). */
function readablePhone(phone: string): string {
  try {
    return phone ? parsePhoneNumberWithError(phone, 'DE').formatNational() : ''
  } catch {
    return phone
  }
}

function valuesOf<S extends FormSection>(section: S, shop: Shop): Values[S] {
  const all: Values = {
    name: { name: shop.name },
    adresse: { street: shop.street, houseNumber: shop.houseNumber, postalCode: shop.postalCode, city: shop.city },
    geschichte: { story: shop.story },
    gewerk: { mainCraft: shop.mainCraft, extraCrafts: shop.extraCrafts, otherCraft: shop.otherCraft },
    highlights: { highlights: shop.highlights },
    oeffnungszeiten: { hours: shop.openingHours ?? emptyOpeningHours(), note: shop.openingHoursNote },
    kontakt: { publicPhone: readablePhone(shop.publicPhone), showPhone: shop.showPhone, publicEmail: shop.publicEmail, showEmail: shop.showEmail },
    versand: shippingForm(shop.shipping),
  }
  return structuredClone(all[section])
}

export function useSectionForm<S extends FormSection>(section: S) {
  const { shop, apply, setDirty, locked } = useEditor()
  const [saved, setSaved] = React.useState(() => valuesOf(section, shop))
  const [values, setValues] = React.useState(saved)
  const [base, setBase] = React.useState(() => sectionBase(shop, section))
  const [busy, setBusy] = React.useState(false)
  const [fields, setFields] = React.useState<Record<string, string>>({})
  const [problem, setProblem] = React.useState<string | null>(null)
  const [conflict, setConflict] = React.useState<Shop | null>(null)
  const [justSaved, setJustSaved] = React.useState(false)
  const dirty = JSON.stringify(values) !== JSON.stringify(saved)

  React.useEffect(() => setDirty(dirty), [dirty, setDirty])
  React.useEffect(() => () => setDirty(false), [setDirty])
  React.useEffect(() => {
    if (!justSaved) return
    const timer = setTimeout(() => setJustSaved(false), 2500)
    return () => clearTimeout(timer)
  }, [justSaved])

  function change(next: Values[S]) {
    setValues(next)
    setFields({})
    setProblem(null)
    setJustSaved(false)
  }

  async function save(input: unknown, force = false) {
    setBusy(true)
    setProblem(null)
    setFields({})
    const result = apply(await saveSection(section, input, base, force))
    setBusy(false)
    if (result.ok) {
      const next = valuesOf(section, result.shop)
      setSaved(next)
      setValues(next)
      setBase(sectionBase(result.shop, section))
      setConflict(null)
      setJustSaved(true)
      return
    }
    if (result.code === 'conflict' && result.shop) return setConflict(result.shop)
    if (result.code === 'invalid' && result.fields) return setFields(result.fields)
    if (result.code !== 'gesperrt') setProblem(result.message)
  }

  function loadNewest() {
    if (!conflict) return
    const next = valuesOf(section, conflict)
    setSaved(next)
    setValues(next)
    setBase(sectionBase(conflict, section))
    apply({ ok: true, shop: conflict })
    setConflict(null)
  }

  return { values, change, save, busy, fields, setFields, problem, setProblem, conflict, loadNewest, justSaved, locked, shop }
}

type Form<S extends FormSection> = ReturnType<typeof useSectionForm<S>>

export function Shell<S extends FormSection>({
  section,
  form,
  input,
  validate,
  children,
}: {
  section: S
  form: Form<S>
  /** What is sent when saving */
  input: () => unknown
  /** Check on the device before sending; returns field messages */
  validate?: () => Record<string, string> | null
  children: React.ReactNode
}) {
  function submit(event: React.FormEvent) {
    event.preventDefault()
    const problems = validate?.()
    if (problems && Object.keys(problems).length) return form.setFields(problems)
    void form.save(input())
  }
  return (
    <SectionFrame section={section} footer={<SaveBar formId={FORM_ID} busy={form.busy} saved={form.justSaved} />}>
      <form id={FORM_ID} onSubmit={submit} noValidate>
        <fieldset disabled={form.locked} className="min-w-0">
          {children}
        </fieldset>
      </form>
      {form.conflict && (
        <Alert role="alert" className="mt-6 border-ink motion-safe:animate-fade-in">
          <AlertDescription className="space-y-3">
            <p className="text-base font-medium text-ink">Dieser Bereich wurde inzwischen geändert, zum Beispiel auf einem anderen Gerät.</p>
            <p className="text-sm text-pebble">Du kannst den neuen Stand laden (deine Änderung geht verloren) oder deine Änderung trotzdem speichern.</p>
            <div className="flex flex-wrap gap-3">
              <Button type="button" variant="outline" className="rounded-lg border-ink" onClick={form.loadNewest}>
                Neuen Stand laden
              </Button>
              <Button type="button" className="rounded-lg" disabled={form.busy} onClick={() => void form.save(input(), true)}>
                Trotzdem speichern
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}
      {form.problem && (
        <Alert variant="destructive" role="alert" className="mt-6 motion-safe:animate-fade-in">
          <AlertDescription>{form.problem}</AlertDescription>
        </Alert>
      )}
    </SectionFrame>
  )
}

export function Field({
  id,
  label,
  value,
  onChange,
  error,
  className,
  ...input
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  className?: string
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'id'>) {
  return (
    <div className={className}>
      <div className="group relative">
        <Input
          id={id}
          placeholder=" "
          className={floatingInput}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          {...input}
        />
        <label htmlFor={id} className={floatingLabel}>
          {label}
        </label>
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

// --- Sections ---------------------------------------------------------------------------

export function NameSection() {
  const form = useSectionForm('name')
  return (
    <Shell section="name" form={form} input={() => form.values}>
      <Field id="shop-name" label="Ladenname" value={form.values.name} maxLength={NAME_MAX} onChange={(name) => form.change({ name })} error={form.fields.name} />
      <CharCount value={form.values.name} max={NAME_MAX} className="mt-2" />
    </Shell>
  )
}

export function AddressSection() {
  const form = useSectionForm('adresse')
  const v = form.values
  const set = (patch: Partial<typeof v>) => form.change({ ...v, ...patch })
  return (
    <Shell section="adresse" form={form} input={() => v}>
      <div className="grid grid-cols-[1fr_7.5rem] gap-3">
        <Field id="street" label="Straße" autoComplete="address-line1" value={v.street} onChange={(street) => set({ street })} error={form.fields.street} />
        <Field id="house-number" label="Nr." value={v.houseNumber} onChange={(houseNumber) => set({ houseNumber })} error={form.fields.houseNumber} />
        <Field
          id="postal-code"
          label="PLZ"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={5}
          value={v.postalCode}
          onChange={(postalCode) => set({ postalCode: postalCode.replace(/\D/g, '') })}
          error={form.fields.postalCode}
          className="col-span-2 sm:col-span-1 sm:max-w-[10rem]"
        />
        <Field id="city" label="Ort" autoComplete="address-level2" value={v.city} onChange={(city) => set({ city })} error={form.fields.city} className="col-span-2" />
      </div>
      <p className="mt-6 flex items-center gap-2 text-sm text-pebble">
        <MapPin className="h-4 w-4" aria-hidden="true" />
        Region: <span className="font-medium text-ink">{regionLabel(form.shop.region)}</span>
        <span>· wird beim Speichern aus der PLZ bestimmt</span>
      </p>
      <p className="mt-2 text-sm text-pebble">Änderst du die Adresse, sieht das LOKALY-Team den Hinweis darauf.</p>
    </Shell>
  )
}

export function StorySection() {
  const form = useSectionForm('geschichte')
  return (
    <Shell section="geschichte" form={form} input={() => form.values}>
      <label htmlFor="story" className="sr-only">
        Deine Geschichte
      </label>
      <Textarea
        id="story"
        value={form.values.story}
        onChange={(e) => form.change({ story: e.target.value })}
        maxLength={SHOP_STORY_MAX}
        rows={12}
        aria-invalid={Boolean(form.fields.story)}
        aria-describedby={form.fields.story ? 'story-error' : undefined}
        placeholder="z. B. In unserer Werkstatt in Eutin drehen wir jedes Stück von Hand …"
        className="min-h-[280px] border-mist text-base leading-relaxed focus-visible:border-ink focus-visible:ring-1 focus-visible:ring-ink focus-visible:ring-offset-0"
      />
      <div className="mt-2 flex items-start justify-between gap-4">
        {form.fields.story ? (
          <p id="story-error" className="text-sm font-medium text-destructive">
            {form.fields.story}
          </p>
        ) : (
          <span />
        )}
        <CharCount value={form.values.story} min={STORY_MIN} max={SHOP_STORY_MAX} className="shrink-0" />
      </div>
    </Shell>
  )
}

export function CraftsSection() {
  const form = useSectionForm('gewerk')
  const v = form.values
  const usesOther = v.mainCraft === OTHER_CRAFT || v.extraCrafts.includes(OTHER_CRAFT)
  return (
    <Shell section="gewerk" form={form} input={() => ({ ...v, otherCraft: usesOther ? v.otherCraft : '' })}>
      <CraftPicker value={v} onChange={form.change} onLimit={form.setProblem} problems={form.fields} />
    </Shell>
  )
}

export function HighlightsSection() {
  const form = useSectionForm('highlights')
  return (
    <Shell section="highlights" form={form} input={() => form.values}>
      <HighlightPicker chosen={form.values.highlights} onChange={(highlights) => form.change({ highlights })} />
    </Shell>
  )
}

export function HoursSection() {
  const form = useSectionForm('oeffnungszeiten')
  const v = form.values
  const [showProblems, setShowProblems] = React.useState(false)
  const problems = openingHoursProblems(v.hours)
  return (
    <Shell
      section="oeffnungszeiten"
      form={form}
      input={() => v}
      validate={() => {
        setShowProblems(true)
        return Object.keys(problems).length ? { form: 'Bitte prüfe die markierten Tage.' } : null
      }}
    >
      <OpeningHoursEditor hours={v.hours} onChange={(hours) => form.change({ ...v, hours })} problems={showProblems ? problems : undefined} />
      <div className="mt-6 space-y-2">
        <label htmlFor="hours-note" className="text-base font-medium text-ink">
          Hinweis (optional)
        </label>
        <Textarea
          id="hours-note"
          value={v.note}
          onChange={(e) => form.change({ ...v, note: e.target.value })}
          maxLength={HOURS_NOTE_MAX}
          rows={2}
          placeholder="z. B. Im Winter nur Do–Sa oder Termine nach Vereinbarung"
          className="resize-none border-mist text-base focus-visible:border-ink focus-visible:ring-1 focus-visible:ring-ink focus-visible:ring-offset-0"
        />
        <CharCount value={v.note} max={HOURS_NOTE_MAX} />
      </div>
      {form.fields.form && (
        <p className="mt-4 text-sm font-medium text-destructive" role="alert">
          {form.fields.form}
        </p>
      )}
    </Shell>
  )
}

export function ContactSection() {
  const form = useSectionForm('kontakt')
  const v = form.values
  const set = (patch: Partial<typeof v>) => form.change({ ...v, ...patch })
  return (
    <Shell section="kontakt" form={form} input={() => v}>
      <div className="space-y-8">
        <ContactRow
          title="Telefon"
          checked={v.showPhone}
          onCheckedChange={(showPhone) => set({ showPhone })}
          hint="Vorschlag aus deinem Antrag. Trag gern eine andere Nummer ein, z. B. die vom Laden statt deiner privaten."
        >
          <Field id="public-phone" label="Telefonnummer" type="tel" inputMode="tel" autoComplete="tel" value={v.publicPhone} onChange={(publicPhone) => set({ publicPhone })} error={form.fields.publicPhone} />
        </ContactRow>
        <ContactRow title="E-Mail" checked={v.showEmail} onCheckedChange={(showEmail) => set({ showEmail })}>
          <Field id="public-email" label="E-Mail-Adresse" type="email" inputMode="email" autoComplete="email" value={v.publicEmail} onChange={(publicEmail) => set({ publicEmail })} error={form.fields.publicEmail} />
        </ContactRow>
        <p className="rounded-xl bg-paper p-4 text-sm leading-normal text-pebble">
          Website und Instagram aus deinem Antrag erscheinen nicht auf der Ladenseite. So bleiben Kund:innen auf LOKALY. Das LOKALY-Team sieht
          sie weiterhin.
        </p>
      </div>
    </Shell>
  )
}

function ContactRow({
  title,
  checked,
  onCheckedChange,
  hint,
  children,
}: {
  title: string
  checked: boolean
  onCheckedChange: (on: boolean) => void
  hint?: string
  children: React.ReactNode
}) {
  const id = `show-${title.toLowerCase().replace(/[^a-z]/g, '')}`
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-medium text-ink">{title}</h2>
        <label htmlFor={id} className={cn('flex items-center gap-3 text-sm font-medium', checked ? 'text-ink' : 'text-pebble')}>
          Auf der Ladenseite zeigen
          <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
        </label>
      </div>
      {children}
      {hint && <p className="text-sm text-pebble">{hint}</p>}
    </div>
  )
}
