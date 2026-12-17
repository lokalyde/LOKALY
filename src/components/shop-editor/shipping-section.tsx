'use client'

import * as React from 'react'
import { ChevronRight, Info, Truck, Store } from 'lucide-react'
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
import { formatOpeningHours } from '@shared/shop-editor/shop'
import { CharCount } from '@/components/seller-application/fields'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { EditorLink, useEditor } from './editor-provider'
import { Field, Shell, useSectionForm } from './form-sections'
import { sectionHref } from './texts'

/**
 * PROJ-8: "Versand und Abholung". Shipping with DHL (prices only shown, from the central
 * price list) and/or pickup in the shop. Amounts are typed in euros and saved in cents.
 */

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
const dateFormat = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Berlin' })

export function ShippingSection() {
  const form = useSectionForm('versand')
  const v = form.values
  const set = (patch: Partial<ShippingForm>) => form.change({ ...v, ...patch })
  const published = form.shop.visibility === 'veroeffentlicht'
  const converted = () => shippingFromForm(v, published)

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
      <div className="space-y-10">
        <section aria-labelledby="ship-title" className="space-y-6">
          <OptionHeader
            id="ship"
            icon={Truck}
            title="Versand mit DHL"
            checked={v.shipEnabled}
            onCheckedChange={(shipEnabled) => set({ shipEnabled })}
            hint={GERMANY_ONLY}
          />
          {v.shipEnabled && (
            <div className="space-y-8 motion-safe:animate-fade-in">
              <div className="space-y-3">
                <p className="text-base font-medium text-ink" id="ready-label">
                  Versandfertig in
                </p>
                <div className="flex flex-wrap items-center gap-3" role="group" aria-labelledby="ready-label">
                  <NumberSelect
                    id="ready-from"
                    label="von"
                    value={v.readyFrom}
                    options={range(READY_MIN, READY_MAX)}
                    onChange={(readyFrom) => set({ readyFrom })}
                    invalid={Boolean(form.fields.readyFrom)}
                  />
                  <span className="text-base text-pebble">bis</span>
                  <NumberSelect
                    id="ready-to"
                    label="bis"
                    value={v.readyTo}
                    options={range(READY_MIN, READY_MAX)}
                    onChange={(readyTo) => set({ readyTo })}
                    invalid={Boolean(form.fields.readyTo)}
                  />
                  <span className="text-base text-pebble">Werktagen</span>
                </div>
                <FieldError id="ready-error" text={form.fields.readyFrom ?? form.fields.readyTo} />
                {v.readyFrom !== null && v.readyTo !== null && v.readyTo >= v.readyFrom && (
                  <p className="text-sm text-pebble">
                    Kund:innen sehen: <span className="font-medium text-ink">{deliveryText(v.readyFrom, v.readyTo)}</span> (inkl. 1–2 Werktage DHL)
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Field
                  id="extra-item"
                  label="Jedes weitere Produkt (€)"
                  inputMode="decimal"
                  value={v.extraItem}
                  onChange={(extraItem) => set({ extraItem })}
                  error={form.fields.extraItemCents}
                  className="max-w-[16rem]"
                />
                <p className="text-sm text-pebble">
                  Das teuerste Produkt kostet den DHL-Preis, jedes weitere aus deinem Laden nur diesen Betrag. 0 bis 5 €, leer bedeutet 0 €.
                </p>
              </div>

              <div className="space-y-3">
                <SwitchRow
                  id="free-on"
                  label="Versandkostenfrei ab einem Bestellwert"
                  checked={v.freeOn}
                  onCheckedChange={(freeOn) => set({ freeOn })}
                />
                {v.freeOn && (
                  <div className="space-y-2 motion-safe:animate-fade-in">
                    <Field
                      id="free-from"
                      label="Versandkostenfrei ab (€)"
                      inputMode="decimal"
                      value={v.freeFrom}
                      onChange={(freeFrom) => set({ freeFrom })}
                      error={form.fields.freeFromCents}
                      className="max-w-[16rem]"
                    />
                    <p className="text-sm text-pebble">10 bis 500 €. Gilt für den Warenwert aus deinem Laden, auch die Altersprüfung entfällt dann.</p>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <SwitchRow
                  id="warensendung"
                  label="Kleine Produkte als Warensendung verschicken"
                  checked={v.warensendung}
                  onCheckedChange={(warensendung) => set({ warensendung })}
                  disabled={!hasWarensendungPrice(form.shop.rates)}
                />
                <p className="text-sm text-pebble">
                  {hasWarensendungPrice(form.shop.rates)
                    ? 'Günstiger, aber ohne Sendungsverfolgung und ohne Haftung bei Verlust. Bis 1 kg und 35 × 25 × 5 cm, nie für Alkohol.'
                    : 'Noch nicht verfügbar: Der Preis der Deutschen Post für Warensendungen kommt bald dazu. Bis dahin gilt Päckchen S.'}
                </p>
              </div>

              <RatesTable rates={form.shop.rates} warensendung={v.warensendung} />
            </div>
          )}
        </section>

        <section aria-labelledby="pickup-title" className="space-y-6 border-t border-linen pt-10">
          <OptionHeader
            id="pickup"
            icon={Store}
            title="Abholung im Laden"
            checked={v.pickupEnabled}
            onCheckedChange={(pickupEnabled) => set({ pickupEnabled })}
            hint="Für Kund:innen kostenlos."
          />
          {v.pickupEnabled && (
            <div className="space-y-8 motion-safe:animate-fade-in">
              <PickupPlace />

              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="pickup-ready" className="text-base font-medium text-ink">
                    Abholbereit meist
                  </label>
                  <Select
                    value={v.pickupReadyDays === null ? undefined : String(v.pickupReadyDays)}
                    onValueChange={(value) => set({ pickupReadyDays: Number(value) })}
                  >
                    <SelectTrigger
                      id="pickup-ready"
                      aria-invalid={Boolean(form.fields.pickupReadyDays)}
                      aria-describedby={form.fields.pickupReadyDays ? 'pickup-ready-error' : undefined}
                      className={cn(selectClass, form.fields.pickupReadyDays && 'border-destructive')}
                    >
                      <SelectValue placeholder="Bitte wählen" />
                    </SelectTrigger>
                    <SelectContent>
                      {range(0, PICKUP_READY_MAX).map((n) => (
                        <SelectItem key={n} value={String(n)}>
                          {pickupReadyText(n)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError id="pickup-ready-error" text={form.fields.pickupReadyDays} />
                </div>
                <div className="space-y-2">
                  <label htmlFor="pickup-hold" className="text-base font-medium text-ink">
                    Abholfrist
                  </label>
                  <Select value={String(v.pickupHoldDays)} onValueChange={(value) => set({ pickupHoldDays: Number(value) })}>
                    <SelectTrigger id="pickup-hold" className={selectClass} aria-describedby="pickup-hold-hint">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {range(PICKUP_HOLD_MIN, PICKUP_HOLD_MAX).map((n) => (
                        <SelectItem key={n} value={String(n)}>
                          {n} Tage
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p id="pickup-hold-hint" className="text-sm text-pebble">
                    So lange legst du die Bestellung zurück, ab „abholbereit“.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="pickup-note" className="text-base font-medium text-ink">
                  Hinweis zur Abholung (optional)
                </label>
                <Textarea
                  id="pickup-note"
                  value={v.pickupNote}
                  onChange={(e) => set({ pickupNote: e.target.value })}
                  maxLength={PICKUP_NOTE_MAX}
                  rows={2}
                  aria-invalid={Boolean(form.fields.pickupNote)}
                  placeholder="z. B. Bitte an der Werkstatttür im Hof klingeln."
                  className="resize-none border-mist text-base focus-visible:border-ink focus-visible:ring-1 focus-visible:ring-ink focus-visible:ring-offset-0"
                />
                <CharCount value={v.pickupNote} max={PICKUP_NOTE_MAX} />
                <FieldError id="pickup-note-error" text={form.fields.pickupNote} />
              </div>
            </div>
          )}
        </section>

        {form.fields.form && (
          <p className="text-sm font-medium text-destructive" role="alert">
            {form.fields.form}
          </p>
        )}
      </div>
    </Shell>
  )
}

const selectClass = 'h-12 border-mist text-base focus:ring-1 focus:ring-ink focus:ring-offset-0'

function OptionHeader({
  id,
  icon: Icon,
  title,
  checked,
  onCheckedChange,
  hint,
}: {
  id: string
  icon: React.ComponentType<{ className?: string; strokeWidth?: number; 'aria-hidden'?: boolean }>
  title: string
  checked: boolean
  onCheckedChange: (on: boolean) => void
  hint: string
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex min-w-0 items-start gap-3">
        <Icon className="mt-0.5 h-6 w-6 shrink-0 text-ink" strokeWidth={1.5} aria-hidden={true} />
        <div className="space-y-1">
          <h2 id={`${id}-title`} className="text-lg font-medium text-ink">
            <label htmlFor={`${id}-switch`}>{title}</label>
          </h2>
          <p className="text-sm text-pebble">{hint}</p>
        </div>
      </div>
      <Switch id={`${id}-switch`} checked={checked} onCheckedChange={onCheckedChange} className="mt-1 shrink-0" />
    </div>
  )
}

function SwitchRow({
  id,
  label,
  checked,
  onCheckedChange,
  disabled,
}: {
  id: string
  label: string
  checked: boolean
  onCheckedChange: (on: boolean) => void
  disabled?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <label htmlFor={id} className={cn('text-base font-medium', disabled ? 'text-pebble' : 'text-ink')}>
        {label}
      </label>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} className="shrink-0" />
    </div>
  )
}

function NumberSelect({
  id,
  label,
  value,
  options,
  onChange,
  invalid,
}: {
  id: string
  label: string
  value: number | null
  options: number[]
  onChange: (value: number) => void
  invalid?: boolean
}) {
  return (
    <Select value={value === null ? undefined : String(value)} onValueChange={(next) => onChange(Number(next))}>
      <SelectTrigger
        id={id}
        aria-label={`Versandfertig ${label} Werktagen`}
        aria-invalid={invalid}
        aria-describedby={invalid ? 'ready-error' : undefined}
        className={cn(selectClass, 'w-20', invalid && 'border-destructive')}
      >
        <SelectValue placeholder="–" />
      </SelectTrigger>
      <SelectContent>
        {options.map((n) => (
          <SelectItem key={n} value={String(n)}>
            {n}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function FieldError({ id, text }: { id: string; text?: string }) {
  if (!text) return null
  return (
    <p id={id} className="text-sm font-medium text-destructive">
      {text}
    </p>
  )
}

/** The current DHL prices, read only. */
function RatesTable({ rates, warensendung }: { rates: ShippingRates; warensendung: boolean }) {
  const tiers = shopTiers(rates, warensendung)
  return (
    <div className="space-y-3 rounded-xl bg-paper p-5">
      <div className="space-y-1">
        <h3 className="text-base font-semibold text-ink">Aktuelle DHL-Preise</h3>
        <p className="text-sm text-pebble">
          Du legst bei jedem Produkt fest, in welcher Größe es verschickt wird. Kund:innen zahlen genau den DHL-Preis pro Produkt.
        </p>
      </div>
      {tiers.length === 0 ? (
        <p className="flex items-start gap-2 text-sm text-ink">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Die DHL-Preise werden gerade abgerufen und erscheinen hier, sobald sie da sind. Speichern kannst du trotzdem.
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow className="border-linen hover:bg-transparent">
              <TableHead className="h-10 px-0 text-pebble">Stufe</TableHead>
              <TableHead className="hidden h-10 text-pebble sm:table-cell">Größe</TableHead>
              <TableHead className="h-10 px-0 text-right text-pebble">Preis</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tiers.map((t) => (
              <TableRow key={t.code} className="border-linen hover:bg-transparent">
                <TableCell className="px-0 py-3 align-top">
                  <span className="font-medium text-ink">{t.name}</span>
                  <span className="block text-xs text-pebble sm:hidden">{tierLimits(t)}</span>
                  {t.code === WARENSENDUNG && <span className="block text-xs text-pebble">ohne Sendungsverfolgung</span>}
                </TableCell>
                <TableCell className="hidden py-3 align-top text-pebble sm:table-cell">{tierLimits(t)}</TableCell>
                <TableCell className="px-0 py-3 text-right align-top font-medium tabular-nums text-ink">{formatEuro(t.priceCents)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {rates.ageCheckCents !== null && (
        <p className="text-sm text-pebble">Altersprüfung bei Alkohol: {formatEuro(rates.ageCheckCents)} einmal pro Bestellung aus deinem Laden.</p>
      )}
      {rates.updatedAt && <p className="text-xs text-pebble">Stand: {dateFormat.format(new Date(rates.updatedAt))}</p>}
    </div>
  )
}

/** Address and opening hours from the shop page, read only. */
function PickupPlace() {
  const { shop } = useEditor()
  const hours = formatOpeningHours(shop.openingHours)
  return (
    <div className="space-y-4 rounded-xl bg-paper p-5">
      <PlaceRow label="Adresse" href={sectionHref('adresse')}>
        {shop.street} {shop.houseNumber}, {shop.postalCode} {shop.city}
      </PlaceRow>
      <PlaceRow label="Öffnungszeiten" href={sectionHref('oeffnungszeiten')}>
        {hours || shop.openingHoursNote.trim() || (
          <span className="text-pebble">Trag deine Öffnungszeiten ein, damit Kund:innen wissen, wann sie abholen können.</span>
        )}
      </PlaceRow>
    </div>
  )
}

function PlaceRow({ label, href, children }: { label: string; href: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0 space-y-0.5">
        <p className="text-sm font-semibold text-ink">{label}</p>
        <p className="text-sm text-ink">{children}</p>
      </div>
      <EditorLink
        href={href}
        className="inline-flex shrink-0 items-center gap-0.5 rounded-md text-sm font-semibold text-ink underline underline-offset-4 hover:text-pebble focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Ändern <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </EditorLink>
    </div>
  )
}
