'use client'

import * as React from 'react'
import { Accessibility, Armchair, Camera, Car, Dog, DoorOpen, Lightbulb, Pencil, Plus, Table, Toilet, X, type LucideIcon } from 'lucide-react'
import {
  ACCESSIBILITY_FEATURES,
  withAccessibility,
  type AccessibilityAnswers,
  type AccessibilityFeature,
} from '@shared/shop-editor/accessibility'
import { LoadingDots } from '@/components/loading-dots'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { cn } from '@/lib/utils'
import { withMotion } from '@/components/motion-icon'
import { useEditor } from './editor-provider'
import { DoneBar, SectionFrame } from './section-frame'
import { SidePanel } from './side-panel'
import { useTabStorage } from './use-tab-storage'

const ICONS: Record<string, LucideIcon> = { Accessibility, Armchair, Car, Dog, DoorOpen, Lightbulb, Table, Toilet }
/** With its own small motion on hover (src/components/motion-icon.tsx) */
export const accessibilityIcon = (name: string) => (ICONS[name] ? withMotion(name, ICONS[name]) : withMotion('Accessibility', Accessibility))

/** Key of the answers in this browser tab (also read by the card on the left) */
export const accessibilityKey = (shopId: string) => `lokaly:barrierefreiheit:${shopId}`

/** Shortest time the dots show on "Speichern", like every other save */
const MIN_DOTS_MS = 450
const PHOTOS_MAX = 5

interface Preview {
  url: string
  name: string
}

/**
 * PROJ-7 "Angaben zur Barrierefreiheit" (2026-12-23, after Airbnb): a list of features; each
 * opens the side panel with "hat es nicht / hat es" and, if present, photos.
 * Answers live in this browser tab and photos are only previews until /backend.
 */
export function AccessibilitySection() {
  const { shop, locked } = useEditor()
  const [answers, save] = useTabStorage<AccessibilityAnswers>(accessibilityKey(shop.id), {})
  const [openId, setOpenId] = React.useState<string | null>(null)
  // Keep the last feature while the panel closes, so its content does not vanish mid-animation
  const [shown, setShown] = React.useState<AccessibilityFeature>(ACCESSIBILITY_FEATURES[0])
  const [photos, setPhotos] = React.useState<Record<string, Preview[]>>({})

  // Free the previews when the section closes
  const latestPhotos = React.useRef(photos)
  React.useEffect(() => {
    latestPhotos.current = photos
  }, [photos])
  React.useEffect(() => () => Object.values(latestPhotos.current).flat().forEach((p) => URL.revokeObjectURL(p.url)), [])

  return (
    <SectionFrame section="barrierefreiheit" footer={<DoneBar />}>
      <ul className="space-y-1">
        {ACCESSIBILITY_FEATURES.map((feature) => {
          const Icon = accessibilityIcon(feature.icon)
          const answer = answers[feature.id]
          const active = openId === feature.id
          return (
            <li key={feature.id}>
              <button
                type="button"
                disabled={locked}
                onClick={() => {
                  setShown(feature)
                  setOpenId(feature.id)
                }}
                aria-label={`${feature.name}${answer === undefined ? '' : answer ? ', vorhanden' : ', nicht vorhanden'} – ${answer === undefined ? 'angeben' : 'ändern'}`}
                className={cn(
                  '-mx-4 flex w-[calc(100%+32px)] items-center gap-4 rounded-2xl px-4 py-4 text-left transition-[background-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
                  // Like Airbnb: the feature open in the panel lifts as a white card
                  active ? 'bg-snow shadow-[0_2px_6px_rgba(0,0,0,0.06),0_10px_28px_rgba(0,0,0,0.10)]' : 'hover:bg-paper',
                )}
              >
                <Icon className="h-6 w-6 shrink-0 text-ink" strokeWidth={1.5} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] text-ink">{feature.name}</span>
                  {answer !== undefined && (
                    <span className={cn('mt-0.5 block text-sm motion-safe:animate-fade-in', answer ? 'font-medium text-tealy' : 'text-pebble')}>
                      {answer ? 'Vorhanden' : 'Nicht vorhanden'}
                      {answer && photos[feature.id]?.length ? ` · ${photos[feature.id].length} ${photos[feature.id].length === 1 ? 'Foto' : 'Fotos'}` : ''}
                    </span>
                  )}
                </span>
                <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper text-ink">
                  {answer === undefined ? <Plus className="h-[18px] w-[18px]" /> : <Pencil className="h-4 w-4" />}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <FeaturePanel
        feature={shown}
        open={openId !== null}
        onClose={() => setOpenId(null)}
        answer={answers[shown.id]}
        photos={photos[shown.id] ?? []}
        onSave={(present, next) => {
          save(withAccessibility(answers, shown.id, present))
          setPhotos((all) => ({ ...all, [shown.id]: present ? next : [] }))
        }}
      />
    </SectionFrame>
  )
}

function FeaturePanel({
  feature,
  open,
  onClose,
  answer,
  photos,
  onSave,
}: {
  feature: AccessibilityFeature
  open: boolean
  onClose: () => void
  answer: boolean | undefined
  photos: Preview[]
  onSave: (present: boolean, photos: Preview[]) => void
}) {
  const [draft, setDraft] = React.useState<boolean | undefined>(answer)
  const [draftPhotos, setDraftPhotos] = React.useState<Preview[]>(photos)
  const [busy, setBusy] = React.useState(false)
  const fileInput = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (!open) return
    setDraft(answer)
    setDraftPhotos(photos)
  }, [open, feature.id]) // eslint-disable-line react-hooks/exhaustive-deps -- fresh copy only when the panel opens

  const changed = draft !== undefined && (draft !== answer || draftPhotos !== photos)

  function cancel() {
    // Previews added in this round and not saved are freed again
    draftPhotos.filter((p) => !photos.includes(p)).forEach((p) => URL.revokeObjectURL(p.url))
    onClose()
  }

  async function submit() {
    if (draft === undefined) return
    setBusy(true)
    await new Promise((resolve) => setTimeout(resolve, MIN_DOTS_MS))
    if (!draft) draftPhotos.forEach((p) => URL.revokeObjectURL(p.url))
    else photos.filter((p) => !draftPhotos.includes(p)).forEach((p) => URL.revokeObjectURL(p.url))
    onSave(draft, draft ? draftPhotos : [])
    setBusy(false)
    onClose()
  }

  function addFiles(files: FileList | null) {
    if (!files) return
    const room = PHOTOS_MAX - draftPhotos.length
    const added = [...files]
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, room)
      .map((f) => ({ url: URL.createObjectURL(f), name: f.name }))
    if (added.length) setDraftPhotos((list) => [...list, ...added])
  }

  const footer = (
    <div className="flex items-center justify-between gap-4">
      <button
        type="button"
        onClick={cancel}
        className="rounded-md px-1 text-base font-semibold text-ink underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Abbrechen
      </button>
      <Button type="button" variant="brand" disabled={!changed || busy} onClick={() => void submit()} className="h-12 min-w-[120px] rounded-lg px-6 text-base font-semibold">
        {busy ? <LoadingDots label="Wird gespeichert" /> : 'Speichern'}
      </Button>
    </div>
  )

  const option = (present: boolean, label: string) => {
    const id = `merkmal-${feature.id}-${present ? 'ja' : 'nein'}`
    const on = draft === present
    return (
      <label
        htmlFor={id}
        className={cn(
          'flex cursor-pointer items-center gap-4 rounded-2xl border px-5 py-5 transition-[border-color,background-color,box-shadow] duration-150',
          on ? 'border-ink bg-paper shadow-[inset_0_0_0_1px_#222222]' : 'border-linen hover:border-ink',
        )}
      >
        <span className="min-w-0 flex-1 text-base font-medium text-ink">{label}</span>
        <RadioGroupItem id={id} value={present ? 'ja' : 'nein'} className="h-6 w-6 border-ink text-ink [&_svg]:h-3 [&_svg]:w-3" />
      </label>
    )
  }

  return (
    <SidePanel open={open} onClose={cancel} title={feature.name} footer={footer}>
      <p className="text-[15px] leading-relaxed text-pebble">{feature.description}</p>
      <RadioGroup
        value={draft === undefined ? '' : draft ? 'ja' : 'nein'}
        onValueChange={(value) => setDraft(value === 'ja')}
        aria-label={feature.name}
        className="mt-8 gap-4"
      >
        {option(false, 'Mein Laden hat dieses Merkmal nicht')}
        {option(true, 'Mein Laden hat dieses Merkmal')}
      </RadioGroup>

      {draft === true && (
        <section aria-labelledby={`merkmal-${feature.id}-fotos`} className="mt-10 motion-safe:animate-fade-in">
          <h3 id={`merkmal-${feature.id}-fotos`} className="text-lg font-medium text-ink">
            Füge Fotos dieses Merkmals hinzu
          </h3>
          {feature.photoTips.length > 0 && (
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] text-pebble">
              {feature.photoTips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          )}
          <div className="mt-5 grid grid-cols-2 gap-3">
            {draftPhotos.map((p, index) => (
              <div key={p.url} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-paper motion-safe:animate-fade-in">
                {/* eslint-disable-next-line @next/next/no-img-element -- local preview (blob URL) */}
                <img src={p.url} alt={`Foto ${index + 1}: ${p.name}`} className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setDraftPhotos((list) => list.filter((x) => x !== p))}
                  aria-label={`Foto ${index + 1} entfernen`}
                  className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-snow/90 text-ink shadow-sm transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
            {draftPhotos.length < PHOTOS_MAX && (
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-mist bg-paper text-[15px] font-semibold text-ink transition-colors hover:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Camera className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
                Fotos hinzufügen
              </button>
            )}
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(event) => {
              addFiles(event.target.files)
              event.target.value = ''
            }}
          />
          <p className="mt-5 text-sm text-pebble">Bis zu {PHOTOS_MAX} Fotos. LOKALY schaut sich deine Fotos an, bevor die Angabe auf deiner Ladenseite erscheint.</p>
        </section>
      )}
    </SidePanel>
  )
}
