import {
  Accessibility,
  Amphora,
  Axe,
  Bike,
  BookOpen,
  Briefcase,
  BusFront,
  Check,
  CreditCard,
  Dog,
  Eye,
  Flame,
  Gem,
  GlassWater,
  Globe,
  GraduationCap,
  Hammer,
  HeartHandshake,
  Lamp,
  Leaf,
  MapPin,
  Package,
  Palette,
  Plus,
  Presentation,
  Puzzle,
  Shirt,
  SquareParking,
  Sprout,
  Users,
  Venus,
  Wheat,
  Wine,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react-native'
import * as React from 'react'
import { Pressable, Switch, View } from 'react-native'
import { CRAFTS, HIGHLIGHT_GROUPS, OTHER_CRAFT } from '@shared/seller-application/lists'
import {
  EXTRA_CRAFTS_MAX,
  OTHER_CRAFT_MAX,
  WEEKDAY_NAMES,
  WEEKDAYS,
  WORKDAYS,
  type OpeningHours,
  type TimeRange,
  type Weekday,
} from '@shared/seller-application/schemas'
import { normalizeTime } from '@shared/shop-editor/shop'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'
import { Field } from './frame'

/**
 * PROJ-7 (App): Editing blocks as on the website (opening hours, time spans, crafts and
 * highlights). They only show and change values; checking and saving is up to the section.
 */

const ICONS: Record<string, LucideIcon> = {
  Accessibility, Amphora, Axe, Bike, BookOpen, Briefcase, BusFront, CreditCard, Dog, Eye, Flame, Gem, GlassWater, Globe,
  GraduationCap, Hammer, HeartHandshake, Lamp, Leaf, MapPin, Package, Palette, Presentation, Puzzle, Shirt, SquareParking,
  Sprout, Users, Venus, Wheat, Wine, Wrench,
}
export const listIcon = (name: string): LucideIcon => ICONS[name] ?? Hammer

const SWITCH_COLORS = { trackColor: { false: '#c1c1c1', true: '#222222' }, thumbColor: '#ffffff', activeThumbColor: '#ffffff' } as const

/** Switch in the design system colours (Ink when on). */
export function OnOff(props: { value: boolean; onValueChange: (on: boolean) => void; accessibilityLabel: string; disabled?: boolean }) {
  return <Switch {...SWITCH_COLORS} {...props} />
}

// --- Times ---------------------------------------------------------------------------------

/** Time field: digits (with or without colon); the value is "hh:mm" while typing already. */
export function TimeInput({ value, onChange, label, invalid }: { value: string; onChange: (value: string) => void; label: string; invalid?: boolean }) {
  const [typing, setTyping] = React.useState<string | null>(null)
  return (
    <Input
      accessibilityLabel={label}
      value={typing ?? value}
      onFocus={() => setTyping(value)}
      onBlur={() => setTyping(null)}
      onChangeText={(text) => {
        const clean = text.replace(/[^\d:]/g, '').slice(0, 5)
        setTyping(clean)
        onChange(normalizeTime(clean))
      }}
      keyboardType="numbers-and-punctuation"
      maxLength={5}
      placeholder="hh:mm"
      placeholderTextColor="#6a6a6a"
      aria-invalid={invalid}
      className={cn('h-11 w-[84px] rounded-md border-mist bg-snow px-3 text-center text-base text-ink', invalid && 'border-destructive')}
    />
  )
}

/** One or two time spans ("10:00 – 13:00", "14:00 – 18:00") with add/remove. */
export function TimeRangesEditor({
  label,
  ranges,
  onChange,
  problem,
}: {
  label: string
  ranges: TimeRange[]
  onChange: (ranges: TimeRange[]) => void
  problem?: string
}) {
  const set = (i: number, patch: Partial<TimeRange>) => onChange(ranges.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  return (
    <View className="gap-2">
      {ranges.map((range, i) => (
        <View key={i} className="flex-row items-center gap-2">
          <TimeInput label={`${label} ${i + 1}. Zeitspanne von`} value={range.from} onChange={(from) => set(i, { from })} invalid={Boolean(problem)} />
          <Text className="text-pebble">–</Text>
          <TimeInput label={`${label} ${i + 1}. Zeitspanne bis`} value={range.to} onChange={(to) => set(i, { to })} invalid={Boolean(problem)} />
          {i === 1 ? (
            <RoundButton icon={X} label={`${label}: zweite Zeitspanne entfernen`} onPress={() => onChange(ranges.slice(0, 1))} />
          ) : (
            ranges.length === 1 && (
              <RoundButton
                icon={Plus}
                label={`${label}: zweite Zeitspanne hinzufügen (z. B. nach der Mittagspause)`}
                onPress={() => onChange([...ranges, { from: '14:00', to: '18:00' }])}
              />
            )
          )}
        </View>
      ))}
      {problem && (
        <Text accessibilityLiveRegion="polite" className="text-sm font-medium text-destructive">
          {problem}
        </Text>
      )}
    </View>
  )
}

function RoundButton({ icon, label, onPress }: { icon: LucideIcon; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      className="h-10 w-10 items-center justify-center rounded-full active:bg-paper"
    >
      <Icon as={icon} size={18} className="text-ink" />
    </Pressable>
  )
}

/** Opening hours like in Google Maps: per weekday open/closed, up to two time spans. */
export function OpeningHoursEditor({
  hours,
  onChange,
  problems,
}: {
  hours: OpeningHours
  onChange: (hours: OpeningHours) => void
  problems?: Partial<Record<Weekday, string>>
}) {
  const update = (day: Weekday, next: OpeningHours[Weekday]) => onChange({ ...hours, [day]: next })

  function copyToWorkdays(from: Weekday) {
    const next = { ...hours }
    for (const d of WORKDAYS) next[d] = { open: hours[from].open, ranges: hours[from].ranges.map((r) => ({ ...r })) }
    onChange(next)
  }

  const firstOpen = WEEKDAYS.find((d) => hours[d].open)
  return (
    <View>
      {WEEKDAYS.map((day, index) => {
        const { open, ranges } = hours[day]
        return (
          <View key={day} className={cn('gap-3 py-4', index > 0 && 'border-t border-linen')}>
            <View className="flex-row items-center justify-between">
              <Text className="text-base font-medium text-ink">{WEEKDAY_NAMES[day]}</Text>
              <View className="flex-row items-center gap-3">
                {!open && <Text className="text-base text-pebble">Geschlossen</Text>}
                <OnOff
                  value={open}
                  onValueChange={(on) => update(day, { open: on, ranges: on ? [{ from: '10:00', to: '18:00' }] : [] })}
                  accessibilityLabel={`${WEEKDAY_NAMES[day]} geöffnet`}
                />
              </View>
            </View>
            {open && (
              <TimeRangesEditor label={WEEKDAY_NAMES[day]} ranges={ranges} onChange={(next) => update(day, { open: true, ranges: next })} problem={problems?.[day]} />
            )}
          </View>
        )
      })}
      {firstOpen && (
        <Pressable onPress={() => copyToWorkdays(firstOpen)} accessibilityRole="button" className="mt-2 py-2">
          <Text className="text-base font-semibold text-ink underline">Zeiten von {WEEKDAY_NAMES[firstOpen]} für alle Werktage übernehmen</Text>
        </Pressable>
      )}
    </View>
  )
}

// --- Highlights and crafts ---------------------------------------------------------------------

export function HighlightPicker({ chosen, onChange }: { chosen: string[]; onChange: (chosen: string[]) => void }) {
  const toggle = (slug: string) => onChange(chosen.includes(slug) ? chosen.filter((s) => s !== slug) : [...chosen, slug])
  return (
    <View className="gap-8">
      {HIGHLIGHT_GROUPS.map((group) => (
        <View key={group.title} className="gap-3">
          <Text role="heading" className="text-lg font-medium text-ink">
            {group.title}
          </Text>
          <View className="gap-2.5">
            {group.items.map((h) => {
              const on = chosen.includes(h.slug)
              return (
                <Pressable
                  key={h.slug}
                  onPress={() => toggle(h.slug)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  className={cn(
                    'min-h-12 flex-row items-center gap-2.5 rounded-xl border px-4 py-2.5',
                    on ? 'border-2 border-ink bg-paper' : 'border-linen bg-snow active:border-ink',
                  )}
                >
                  <Icon as={listIcon(h.icon)} size={20} className="text-ink" />
                  <Text className="flex-1 text-[15px] font-medium text-ink">{h.name}</Text>
                </Pressable>
              )
            })}
          </View>
        </View>
      ))}
    </View>
  )
}

export interface CraftChoice {
  mainCraft: string
  extraCrafts: string[]
  otherCraft: string
}

/**
 * Main craft first, then up to two more. Tapping the main craft again lets the first
 * extra one move up. `onLimit` is called when a fourth craft is tapped.
 */
export function CraftPicker({
  value,
  onChange,
  onLimit,
  problems,
}: {
  value: CraftChoice
  onChange: (value: CraftChoice) => void
  onLimit: (message: string) => void
  problems?: Record<string, string>
}) {
  const { mainCraft: main, extraCrafts: extra, otherCraft: other } = value
  const usesOther = main === OTHER_CRAFT || extra.includes(OTHER_CRAFT)

  function pick(slug: string) {
    if (!main) return onChange({ ...value, mainCraft: slug })
    if (slug === main) return onChange({ ...value, mainCraft: extra[0] ?? '', extraCrafts: extra.slice(1) })
    if (extra.includes(slug)) return onChange({ ...value, extraCrafts: extra.filter((s) => s !== slug) })
    if (extra.length >= EXTRA_CRAFTS_MAX) return onLimit(`Du kannst höchstens ${EXTRA_CRAFTS_MAX} weitere Gewerke wählen.`)
    onChange({ ...value, extraCrafts: [...extra, slug] })
  }

  return (
    <View className="gap-4">
      <View className="flex-row flex-wrap justify-between gap-y-3">
        {CRAFTS.map((c) => {
          const isMain = c.slug === main
          const on = isMain || extra.includes(c.slug)
          return (
            <Pressable
              key={c.slug}
              onPress={() => pick(c.slug)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${c.name}${isMain ? ', Haupt-Gewerk' : ''}`}
              className={cn(
                'min-h-[104px] w-[48.5%] justify-between gap-3 rounded-xl border p-4',
                on ? 'border-2 border-ink bg-paper' : 'border-linen bg-snow active:border-ink',
              )}
            >
              <Icon as={listIcon(c.icon)} size={28} strokeWidth={1.25} className="text-ink" />
              <Text className="text-[15px] font-medium leading-snug text-ink">{c.name}</Text>
              {on && (
                <View className="absolute right-3 top-3 flex-row items-center rounded-full bg-ink px-2 py-0.5">
                  {isMain ? <Text className="text-[11px] font-semibold text-snow">Haupt</Text> : <Icon as={Check} size={12} className="text-snow" />}
                </View>
              )}
            </Pressable>
          )
        })}
      </View>
      {problems?.mainCraft && <Text className="text-sm font-medium text-destructive">{problems.mainCraft}</Text>}
      {problems?.extraCrafts && <Text className="text-sm font-medium text-destructive">{problems.extraCrafts}</Text>}
      {usesOther && (
        <Field
          label="Welches Handwerk? (z. B. Korbflechterei)"
          value={other}
          maxLength={OTHER_CRAFT_MAX}
          onChange={(otherCraft) => onChange({ ...value, otherCraft })}
          error={problems?.otherCraft}
        />
      )}
    </View>
  )
}
