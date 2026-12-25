import { parsePhoneNumberWithError } from 'libphonenumber-js'
import { MapPin } from 'lucide-react-native'
import * as React from 'react'
import { View } from 'react-native'
import { OTHER_CRAFT } from '@shared/seller-application/lists'
import { emptyOpeningHours, HOURS_NOTE_MAX, NAME_MAX, openingHoursProblems, STORY_MIN, type OpeningHours } from '@shared/seller-application/schemas'
import type { FormSection } from '@shared/shop-editor/schemas'
import { shippingForm, type ShippingForm } from '@shared/shop-editor/shipping'
import { EMPTY_LOCATION } from '@shared/shop-editor/location'
import { CONFLICT_MESSAGE, regionLabel, SHOP_STORY_MAX, type SectionId, type Shop } from '@shared/shop-editor/shop'
import { sectionBase } from '@shared/shop-editor/state'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Text } from '@/components/ui/text'
import { editor, useEditor } from '@/lib/shop-editor'
import { cn } from '@/lib/utils'
import { CharCount, Field, Problem, SaveBar, SectionFrame } from './frame'
import { CraftPicker, HighlightPicker, OnOff, OpeningHoursEditor } from './pickers'

/**
 * PROJ-7 (App): The sections with a form, as on the website. Each one keeps its own values
 * until "Speichern"; the shop only changes with the answer of the database.
 */

interface Values {
  name: { name: string }
  adresse: { street: string; houseNumber: string; postalCode: string; city: string }
  geschichte: { story: string }
  gewerk: { mainCraft: string; extraCrafts: string[]; otherCraft: string }
  highlights: { highlights: string[] }
  oeffnungszeiten: { hours: OpeningHours; note: string }
  kontakt: { publicPhone: string; showPhone: boolean; publicEmail: string; showEmail: boolean }
  versand: ShippingForm
  // PROJ-7 "Ort" (2026-12-25): edited on the website for now; the app keeps the types in step
  standort: { latitude: number | null; longitude: number | null; anchorLatitude: number | null; anchorLongitude: number | null }
  umgebung: { surroundings: string[] }
  ausflugsziele: { sights: string[] }
  nachbarschaft: { neighbourhood: string }
  anfahrt: { directions: string }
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
  const loc = shop.location ?? EMPTY_LOCATION
  const all: Values = {
    name: { name: shop.name },
    adresse: { street: shop.street, houseNumber: shop.houseNumber, postalCode: shop.postalCode, city: shop.city },
    geschichte: { story: shop.story },
    gewerk: { mainCraft: shop.mainCraft, extraCrafts: shop.extraCrafts, otherCraft: shop.otherCraft },
    highlights: { highlights: shop.highlights },
    oeffnungszeiten: { hours: shop.openingHours ?? emptyOpeningHours(), note: shop.openingHoursNote },
    kontakt: { publicPhone: readablePhone(shop.publicPhone), showPhone: shop.showPhone, publicEmail: shop.publicEmail, showEmail: shop.showEmail },
    versand: shippingForm(shop.shipping),
    standort: sectionBase(shop, 'standort') as Values['standort'],
    umgebung: { surroundings: loc.surroundings },
    ausflugsziele: { sights: loc.sights },
    nachbarschaft: { neighbourhood: loc.neighbourhood },
    anfahrt: { directions: loc.directions },
  }
  return JSON.parse(JSON.stringify(all[section])) as Values[S]
}

export function useSectionForm<S extends FormSection>(section: S) {
  const { shop, run, show } = useEditor()
  const [saved, setSaved] = React.useState(() => valuesOf(section, shop))
  const [values, setValues] = React.useState(saved)
  const [base, setBase] = React.useState(() => sectionBase(shop, section))
  const [busy, setBusy] = React.useState(false)
  const [fields, setFields] = React.useState<Record<string, string>>({})
  const [problem, setProblem] = React.useState<string | null>(null)
  const [conflict, setConflict] = React.useState<Shop | null>(null)
  const [justSaved, setJustSaved] = React.useState(false)
  const dirty = JSON.stringify(values) !== JSON.stringify(saved)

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
    const result = await run(() => editor.saveSection(section, input, base, force))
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
    show(conflict)
    setConflict(null)
  }

  return { values, change, save, busy, fields, setFields, problem, setProblem, conflict, loadNewest, justSaved, dirty, shop }
}

type Form<S extends FormSection> = ReturnType<typeof useSectionForm<S>>

export function Shell<S extends FormSection & SectionId>({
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
  function submit() {
    const problems = validate?.()
    if (problems && Object.keys(problems).length) return form.setFields(problems)
    void form.save(input())
  }
  return (
    <SectionFrame
      section={section}
      dirty={form.dirty}
      footer={<SaveBar dirty={form.dirty} busy={form.busy} saved={form.justSaved} onSave={submit} />}
    >
      {children}
      {form.conflict && (
        <View accessibilityLiveRegion="polite" className="mt-6 gap-3 rounded-xl border border-ink p-4">
          <Text className="text-base font-medium text-ink">{CONFLICT_MESSAGE}</Text>
          <Text className="text-sm text-pebble">Du kannst den neuen Stand laden (deine Änderung geht verloren) oder deine Änderung trotzdem speichern.</Text>
          <View className="flex-row flex-wrap gap-3">
            <Button variant="outline" className="rounded-lg border-ink" onPress={form.loadNewest}>
              <Text>Neuen Stand laden</Text>
            </Button>
            <Button className="rounded-lg bg-ink" disabled={form.busy} onPress={() => void form.save(input(), true)}>
              <Text className="text-snow">Trotzdem speichern</Text>
            </Button>
          </View>
        </View>
      )}
      {form.problem && <Problem>{form.problem}</Problem>}
    </SectionFrame>
  )
}

// --- Sections ---------------------------------------------------------------------------

export function NameSection() {
  const form = useSectionForm('name')
  return (
    <Shell section="name" form={form} input={() => form.values}>
      <Field label="Ladenname" value={form.values.name} maxLength={NAME_MAX} onChange={(name) => form.change({ name })} error={form.fields.name} />
      <View className="mt-2">
        <CharCount value={form.values.name} max={NAME_MAX} />
      </View>
    </Shell>
  )
}

export function AddressSection() {
  const form = useSectionForm('adresse')
  const v = form.values
  const set = (patch: Partial<typeof v>) => form.change({ ...v, ...patch })
  return (
    <Shell section="adresse" form={form} input={() => v}>
      <View className="gap-4">
        <View className="flex-row gap-3">
          <Field
            label="Straße"
            autoComplete="street-address"
            textContentType="streetAddressLine1"
            value={v.street}
            onChange={(street) => set({ street })}
            error={form.fields.street}
            className="flex-1"
          />
          <Field label="Nr." value={v.houseNumber} onChange={(houseNumber) => set({ houseNumber })} error={form.fields.houseNumber} className="w-24" />
        </View>
        <Field
          label="PLZ"
          keyboardType="number-pad"
          inputMode="numeric"
          autoComplete="postal-code"
          textContentType="postalCode"
          maxLength={5}
          value={v.postalCode}
          onChange={(postalCode) => set({ postalCode: postalCode.replace(/\D/g, '') })}
          error={form.fields.postalCode}
          className="w-40"
        />
        <Field label="Ort" textContentType="addressCity" value={v.city} onChange={(city) => set({ city })} error={form.fields.city} />
      </View>
      <View className="mt-6 flex-row flex-wrap items-center gap-x-2 gap-y-1">
        <Icon as={MapPin} size={16} className="text-pebble" />
        <Text className="text-sm text-pebble">
          Region: <Text className="text-sm font-medium text-ink">{regionLabel(form.shop.region)}</Text> · wird beim Speichern aus der PLZ bestimmt
        </Text>
      </View>
      <Text className="mt-2 text-sm text-pebble">Änderst du die Adresse, sieht das LOKALY-Team den Hinweis darauf.</Text>
    </Shell>
  )
}

export function StorySection() {
  const form = useSectionForm('geschichte')
  return (
    <Shell section="geschichte" form={form} input={() => form.values}>
      <Label className="sr-only">Deine Geschichte</Label>
      <Input
        accessibilityLabel="Deine Geschichte"
        value={form.values.story}
        onChangeText={(story) => form.change({ story })}
        maxLength={SHOP_STORY_MAX}
        multiline
        textAlignVertical="top"
        aria-invalid={Boolean(form.fields.story)}
        placeholder="z. B. In unserer Werkstatt in Eutin drehen wir jedes Stück von Hand …"
        placeholderTextColor="#6a6a6a"
        className={cn('min-h-[280px] rounded-md border-mist bg-snow px-4 py-3 text-base leading-relaxed text-ink', form.fields.story && 'border-destructive')}
      />
      <View className="mt-2 flex-row items-start justify-between gap-4">
        {form.fields.story ? <Text className="flex-1 text-sm font-medium text-destructive">{form.fields.story}</Text> : <View />}
        <CharCount value={form.values.story} min={STORY_MIN} max={SHOP_STORY_MAX} />
      </View>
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
      <View className="mt-6 gap-2">
        <Field
          label="Hinweis (optional)"
          value={v.note}
          onChange={(note) => form.change({ ...v, note })}
          maxLength={HOURS_NOTE_MAX}
          multiline
          textAlignVertical="top"
          placeholder="z. B. Im Winter nur Do–Sa oder Termine nach Vereinbarung"
          inputClassName="h-auto min-h-[72px] py-3"
        />
        <CharCount value={v.note} max={HOURS_NOTE_MAX} />
      </View>
      {form.fields.form && <Text className="mt-4 text-sm font-medium text-destructive">{form.fields.form}</Text>}
    </Shell>
  )
}

export function ContactSection() {
  const form = useSectionForm('kontakt')
  const v = form.values
  const set = (patch: Partial<typeof v>) => form.change({ ...v, ...patch })
  return (
    <Shell section="kontakt" form={form} input={() => v}>
      <View className="gap-8">
        <ContactRow
          title="Telefon"
          on={v.showPhone}
          onChange={(showPhone) => set({ showPhone })}
          hint="Vorschlag aus deinem Antrag. Trag gern eine andere Nummer ein, z. B. die vom Laden statt deiner privaten."
        >
          <Field
            label="Telefonnummer"
            keyboardType="phone-pad"
            inputMode="tel"
            autoComplete="tel"
            textContentType="telephoneNumber"
            value={v.publicPhone}
            onChange={(publicPhone) => set({ publicPhone })}
            error={form.fields.publicPhone}
          />
        </ContactRow>
        <ContactRow title="E-Mail" on={v.showEmail} onChange={(showEmail) => set({ showEmail })}>
          <Field
            label="E-Mail-Adresse"
            keyboardType="email-address"
            inputMode="email"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            value={v.publicEmail}
            onChange={(publicEmail) => set({ publicEmail })}
            error={form.fields.publicEmail}
          />
        </ContactRow>
        <View className="rounded-xl bg-paper p-4">
          <Text className="text-sm leading-normal text-pebble">
            Website und Instagram aus deinem Antrag erscheinen nicht auf der Ladenseite. So bleiben Kund:innen auf LOKALY. Das LOKALY-Team sieht sie
            weiterhin.
          </Text>
        </View>
      </View>
    </Shell>
  )
}

function ContactRow({
  title,
  on,
  onChange,
  hint,
  children,
}: {
  title: string
  on: boolean
  onChange: (on: boolean) => void
  hint?: string
  children: React.ReactNode
}) {
  return (
    <View className="gap-3">
      <Text role="heading" className="text-lg font-medium text-ink">
        {title}
      </Text>
      <View className="flex-row items-center justify-between gap-4">
        <Text className={cn('flex-1 text-sm font-medium', on ? 'text-ink' : 'text-pebble')}>Auf der Ladenseite zeigen</Text>
        <OnOff value={on} onValueChange={onChange} accessibilityLabel={`${title} auf der Ladenseite zeigen`} />
      </View>
      {children}
      {hint && <Text className="text-sm text-pebble">{hint}</Text>}
    </View>
  )
}
