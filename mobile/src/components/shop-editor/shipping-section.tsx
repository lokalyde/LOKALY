import { ChevronRight, Info, Minus, Plus, Store, Truck, type LucideIcon } from 'lucide-react-native'
import * as React from 'react'
import { Pressable, View } from 'react-native'
import {
  deliveryText,
  formatEuro,
  GERMANY_ONLY,
  hasWarensendungPrice,
  PICKUP_HOLD_MAX,
  PICKUP_HOLD_MIN,
  PICKUP_NOTE_MAX,
  PICKUP_READY_MAX,
  pickupReadyText,
  READY_MAX,
  READY_MIN,
  shippingFromForm,
  shopTiers,
  tierLimits,
  WARENSENDUNG,
  type ShippingForm,
  type ShippingRates,
} from '@shared/shop-editor/shipping'
import { formatOpeningHours, type SectionId } from '@shared/shop-editor/shop'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'
import { useEditor } from '@/lib/shop-editor'
import { cn } from '@/lib/utils'
import { CharCount, Field } from './frame'
import { Shell, useSectionForm } from './form-sections'
import { openSection } from './overview'
import { OnOff } from './pickers'

/**
 * PROJ-8 (App): "Versand und Abholung", the same rules as on the website. Numbers are
 * chosen with − / + (the app has no drop-down list); amounts are typed in euros.
 */

const dateFormat = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Berlin' })

export function ShippingSection() {
  const form = useSectionForm('versand')
  const v = form.values
  const set = (patch: Partial<ShippingForm>) => form.change({ ...v, ...patch })
  const published = form.shop.visibility === 'veroeffentlicht'
  const converted = () => shippingFromForm(v, published)
  const wsPrice = hasWarensendungPrice(form.shop.rates)

  return (
    <Shell
      section="versand"
      form={form}
      input={() => converted().values}
      validate={() => {
        const { problems } = converted()
        return Object.keys(problems).length ? problems : null
      }}
    >
      <View className="gap-10">
        <View className="gap-6">
          <OptionHeader icon={Truck} title="Versand mit DHL" hint={GERMANY_ONLY} on={v.shipEnabled} onChange={(shipEnabled) => set({ shipEnabled })} />
          {v.shipEnabled && (
            <View className="gap-8">
              <View className="gap-3">
                <Text className="text-base font-medium text-ink">Versandfertig in … Werktagen</Text>
                <View className="flex-row flex-wrap items-center gap-x-4 gap-y-3">
                  <Stepper
                    label="Versandfertig frühestens in Werktagen"
                    prefix="von"
                    value={v.readyFrom}
                    min={READY_MIN}
                    max={READY_MAX}
                    onChange={(readyFrom) => set({ readyFrom })}
                    invalid={Boolean(form.fields.readyFrom)}
                  />
                  <Stepper
                    label="Versandfertig spätestens in Werktagen"
                    prefix="bis"
                    value={v.readyTo}
                    min={READY_MIN}
                    max={READY_MAX}
                    onChange={(readyTo) => set({ readyTo })}
                    invalid={Boolean(form.fields.readyTo)}
                  />
                </View>
                <FieldError text={form.fields.readyFrom ?? form.fields.readyTo} />
                {v.readyFrom !== null && v.readyTo !== null && v.readyTo >= v.readyFrom && (
                  <Text className="text-sm text-pebble">
                    Kund:innen sehen: <Text className="text-sm font-medium text-ink">{deliveryText(v.readyFrom, v.readyTo)}</Text> (inkl. 1–2 Werktage
                    DHL)
                  </Text>
                )}
              </View>

              <View className="gap-2">
                <Field
                  label="Jedes weitere Produkt (€)"
                  keyboardType="decimal-pad"
                  inputMode="decimal"
                  value={v.extraItem}
                  onChange={(extraItem) => set({ extraItem })}
                  error={form.fields.extraItemCents}
                  placeholder="0"
                  className="w-48"
                />
                <Text className="text-sm text-pebble">
                  Das teuerste Produkt kostet den DHL-Preis, jedes weitere aus deinem Laden nur diesen Betrag. 0 bis 5 €, leer bedeutet 0 €.
                </Text>
              </View>

              <View className="gap-3">
                <SwitchRow label="Versandkostenfrei ab einem Bestellwert" on={v.freeOn} onChange={(freeOn) => set({ freeOn })} />
                {v.freeOn && (
                  <View className="gap-2">
                    <Field
                      label="Versandkostenfrei ab (€)"
                      keyboardType="decimal-pad"
                      inputMode="decimal"
                      value={v.freeFrom}
                      onChange={(freeFrom) => set({ freeFrom })}
                      error={form.fields.freeFromCents}
                      className="w-48"
                    />
                    <Text className="text-sm text-pebble">10 bis 500 €. Gilt für den Warenwert aus deinem Laden, auch die Altersprüfung entfällt dann.</Text>
                  </View>
                )}
              </View>

              <View className="gap-2">
                <SwitchRow
                  label="Kleine Produkte als Warensendung verschicken"
                  on={v.warensendung}
                  onChange={(warensendung) => set({ warensendung })}
                  disabled={!wsPrice}
                />
                <Text className="text-sm text-pebble">
                  {wsPrice
                    ? 'Günstiger, aber ohne Sendungsverfolgung und ohne Haftung bei Verlust. Bis 1 kg und 35 × 25 × 5 cm, nie für Alkohol.'
                    : 'Noch nicht verfügbar: Der Preis der Deutschen Post für Warensendungen kommt bald dazu. Bis dahin gilt Päckchen S.'}
                </Text>
              </View>

              <RatesList rates={form.shop.rates} warensendung={v.warensendung} />
            </View>
          )}
        </View>

        <View className="gap-6 border-t border-linen pt-10">
          <OptionHeader
            icon={Store}
            title="Abholung im Laden"
            hint="Für Kund:innen kostenlos."
            on={v.pickupEnabled}
            onChange={(pickupEnabled) => set({ pickupEnabled })}
          />
          {v.pickupEnabled && (
            <View className="gap-8">
              <PickupPlace />
              <View className="gap-3">
                <Text className="text-base font-medium text-ink">Abholbereit meist</Text>
                <Stepper
                  label="Abholbereit meist"
                  value={v.pickupReadyDays}
                  min={0}
                  max={PICKUP_READY_MAX}
                  format={pickupReadyText}
                  wide
                  onChange={(pickupReadyDays) => set({ pickupReadyDays })}
                  invalid={Boolean(form.fields.pickupReadyDays)}
                />
                <FieldError text={form.fields.pickupReadyDays} />
              </View>
              <View className="gap-3">
                <Text className="text-base font-medium text-ink">Abholfrist</Text>
                <Stepper
                  label="Abholfrist in Tagen"
                  value={v.pickupHoldDays}
                  min={PICKUP_HOLD_MIN}
                  max={PICKUP_HOLD_MAX}
                  format={(n) => `${n} Tage`}
                  wide
                  onChange={(pickupHoldDays) => set({ pickupHoldDays })}
                />
                <Text className="text-sm text-pebble">So lange legst du die Bestellung zurück, ab „abholbereit“.</Text>
              </View>
              <View className="gap-2">
                <Field
                  label="Hinweis zur Abholung (optional)"
                  value={v.pickupNote}
                  onChange={(pickupNote) => set({ pickupNote })}
                  maxLength={PICKUP_NOTE_MAX}
                  multiline
                  textAlignVertical="top"
                  placeholder="z. B. Bitte an der Werkstatttür im Hof klingeln."
                  inputClassName="h-auto min-h-[72px] py-3"
                  error={form.fields.pickupNote}
                />
                <CharCount value={v.pickupNote} max={PICKUP_NOTE_MAX} />
              </View>
            </View>
          )}
        </View>

        {form.fields.form && (
          <Text accessibilityLiveRegion="polite" className="text-sm font-medium text-destructive">
            {form.fields.form}
          </Text>
        )}
      </View>
    </Shell>
  )
}

function OptionHeader({ icon, title, hint, on, onChange }: { icon: LucideIcon; title: string; hint: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <View className="flex-row items-start justify-between gap-4">
      <View className="flex-1 flex-row items-start gap-3">
        <Icon as={icon} size={24} className="mt-0.5 text-ink" />
        <View className="flex-1 gap-1">
          <Text role="heading" className="text-lg font-medium text-ink">
            {title}
          </Text>
          <Text className="text-sm text-pebble">{hint}</Text>
        </View>
      </View>
      <OnOff value={on} onValueChange={onChange} accessibilityLabel={title} />
    </View>
  )
}

function SwitchRow({ label, on, onChange, disabled }: { label: string; on: boolean; onChange: (on: boolean) => void; disabled?: boolean }) {
  return (
    <View className="flex-row items-center justify-between gap-4">
      <Text className={cn('flex-1 text-base font-medium', disabled ? 'text-pebble' : 'text-ink')}>{label}</Text>
      <OnOff value={on} onValueChange={onChange} accessibilityLabel={label} disabled={disabled} />
    </View>
  )
}

/** "− 2 +": a whole number between min and max; empty ("–") until the first tap. */
function Stepper({
  label,
  prefix,
  value,
  min,
  max,
  format = String,
  wide,
  onChange,
  invalid,
}: {
  label: string
  prefix?: string
  value: number | null
  min: number
  max: number
  format?: (n: number) => string
  wide?: boolean
  onChange: (value: number) => void
  invalid?: boolean
}) {
  const step = (by: number) => onChange(value === null ? min : Math.min(max, Math.max(min, value + by)))
  const text = value === null ? '–' : format(value)
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: value === null ? 'nicht gewählt' : text }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => step(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
      className="flex-row items-center gap-2"
    >
      {prefix && <Text className="text-base text-pebble">{prefix}</Text>}
      <View className={cn('h-12 flex-row items-center rounded-md border border-mist bg-snow', invalid && 'border-destructive')}>
        <StepButton icon={Minus} disabled={value === null || value <= min} onPress={() => step(-1)} />
        <Text className={cn('text-center text-base text-ink', wide ? 'min-w-[150px]' : 'min-w-[40px]', value === null && 'text-pebble')}>{text}</Text>
        <StepButton icon={Plus} disabled={value !== null && value >= max} onPress={() => step(1)} />
      </View>
    </View>
  )
}

function StepButton({ icon, disabled, onPress }: { icon: LucideIcon; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      importantForAccessibility="no"
      accessibilityElementsHidden
      hitSlop={4}
      className={cn('h-12 w-12 items-center justify-center active:bg-paper', disabled && 'opacity-30')}
    >
      <Icon as={icon} size={18} className="text-ink" />
    </Pressable>
  )
}

function FieldError({ text }: { text?: string }) {
  if (!text) return null
  return (
    <Text accessibilityLiveRegion="polite" className="text-sm font-medium text-destructive">
      {text}
    </Text>
  )
}

/** The current DHL prices, read only. */
function RatesList({ rates, warensendung }: { rates: ShippingRates; warensendung: boolean }) {
  const tiers = shopTiers(rates, warensendung)
  return (
    <View className="gap-3 rounded-xl bg-paper p-5">
      <View className="gap-1">
        <Text role="heading" className="text-base font-semibold text-ink">
          Aktuelle DHL-Preise
        </Text>
        <Text className="text-sm text-pebble">
          Du legst bei jedem Produkt fest, in welcher Größe es verschickt wird. Kund:innen zahlen genau den DHL-Preis pro Produkt.
        </Text>
      </View>
      {tiers.length === 0 ? (
        <View className="flex-row items-start gap-2">
          <Icon as={Info} size={16} className="mt-0.5 text-ink" />
          <Text className="flex-1 text-sm text-ink">Die DHL-Preise werden gerade abgerufen und erscheinen hier, sobald sie da sind. Speichern kannst du trotzdem.</Text>
        </View>
      ) : (
        <View>
          {tiers.map((t, i) => (
            <View key={t.code} accessible className={cn('flex-row items-start justify-between gap-4 py-3', i > 0 && 'border-t border-linen')}>
              <View className="flex-1 gap-0.5">
                <Text className="text-base font-medium text-ink">{t.name}</Text>
                <Text className="text-xs text-pebble">
                  {tierLimits(t)}
                  {t.code === WARENSENDUNG ? ' · ohne Sendungsverfolgung' : ''}
                </Text>
              </View>
              <Text className="text-base font-medium tabular-nums text-ink">{formatEuro(t.priceCents)}</Text>
            </View>
          ))}
        </View>
      )}
      {rates.ageCheckCents !== null && (
        <Text className="text-sm text-pebble">Altersprüfung bei Alkohol: {formatEuro(rates.ageCheckCents)} einmal pro Bestellung aus deinem Laden.</Text>
      )}
      {rates.updatedAt && <Text className="text-xs text-pebble">Stand: {dateFormat.format(new Date(rates.updatedAt))}</Text>}
    </View>
  )
}

/** Address and opening hours from the shop page, read only. */
function PickupPlace() {
  const { shop } = useEditor()
  const hours = formatOpeningHours(shop.openingHours) || shop.openingHoursNote.trim()
  return (
    <View className="gap-4 rounded-xl bg-paper p-5">
      <PlaceRow label="Adresse" section="adresse" text={`${shop.street} ${shop.houseNumber}, ${shop.postalCode} ${shop.city}`} />
      <PlaceRow
        label="Öffnungszeiten"
        section="oeffnungszeiten"
        text={hours || 'Trag deine Öffnungszeiten ein, damit Kund:innen wissen, wann sie abholen können.'}
        muted={!hours}
      />
    </View>
  )
}

function PlaceRow({ label, section, text, muted }: { label: string; section: SectionId; text: string; muted?: boolean }) {
  return (
    <View className="flex-row items-start justify-between gap-4">
      <View className="flex-1 gap-0.5">
        <Text className="text-sm font-semibold text-ink">{label}</Text>
        <Text className={cn('text-sm', muted ? 'text-pebble' : 'text-ink')}>{text}</Text>
      </View>
      <Pressable
        onPress={() => openSection(section)}
        accessibilityRole="link"
        accessibilityLabel={`${label} ändern`}
        hitSlop={8}
        className="flex-row items-center rounded-md active:bg-linen"
      >
        <Text className="text-sm font-semibold text-ink underline">Ändern</Text>
        <Icon as={ChevronRight} size={16} className="text-ink" />
      </Pressable>
    </View>
  )
}
