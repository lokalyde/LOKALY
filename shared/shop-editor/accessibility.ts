/**
 * PROJ-7 "Angaben zur Barrierefreiheit" (founder's request 2026-12-23, after Airbnb's
 * accessibility features): LOKALY wants workshops and shopping to be possible for people
 * with disabilities too. Per feature the seller says whether the shop has it and can add
 * photos. Shared by web and app. Stored per browser tab until /backend adds a column;
 * photos are only previews for now (LOKALY is to check them later, like Airbnb).
 */

export interface AccessibilityFeature {
  id: string
  name: string
  /** What exactly counts, shown in the side panel */
  description: string
  /** Tips for the photos, shown once "vorhanden" is chosen */
  photoTips: string[]
  /** lucide icon name */
  icon: string
}

export const ACCESSIBILITY_FEATURES: AccessibilityFeature[] = [
  {
    id: 'parkplatz',
    name: 'Behindertenparkplatz',
    description:
      'Es gibt einen eigenen Parkplatz, der mindestens 3,50 Meter breit ist. Oder es gibt in der Nähe einen öffentlichen Parkplatz, der für Menschen mit Behinderung bestimmt und klar ausgeschildert oder markiert ist.',
    photoTips: ['Zeige den Parkplatz mit Schild oder Markierung.', 'Zeige, wie weit es vom Parkplatz bis zum Eingang ist.'],
    icon: 'Car',
  },
  {
    id: 'stufenfrei',
    name: 'Stufenfreier Zugang',
    description: 'Vom Gehweg bis in den Laden gibt es keine Stufen. Eine Rampe zählt, wenn sie nur leicht ansteigt.',
    photoTips: ['Zeige den ganzen Weg bis zur Tür.', 'Gibt es eine Rampe, zeige sie von der Seite.'],
    icon: 'Accessibility',
  },
  {
    id: 'eingang',
    name: 'Eingang ist breiter als 90 cm',
    description: 'Die Eingangstür ist mindestens 90 Zentimeter breit, so passt ein Rollstuhl gut hindurch.',
    photoTips: ['Zeige die geöffnete Tür.', 'Halte gern einen Zollstock in die Tür, damit die Breite zu sehen ist.'],
    icon: 'DoorOpen',
  },
  {
    id: 'beleuchtung',
    name: 'Beleuchteter Weg bis zum Eingang',
    description: 'Der Weg vom Gehweg oder Parkplatz bis zum Eingang ist gut beleuchtet, auch wenn es dunkel ist.',
    photoTips: ['Zeige die Beleuchtung am Weg und am Eingang.'],
    icon: 'Lightbulb',
  },
  {
    id: 'wc',
    name: 'Barrierefreies WC',
    description: 'Kund:innen und Workshop-Gäste können ein WC nutzen, das stufenlos erreichbar ist, genug Platz für einen Rollstuhl bietet und Haltegriffe hat.',
    photoTips: ['Zeige das WC mit den Haltegriffen.', 'Zeige die Tür und den Platz davor.'],
    icon: 'Toilet',
  },
  {
    id: 'arbeitsplatz',
    name: 'Unterfahrbare Arbeitsplätze im Workshop',
    description: 'Mindestens ein Arbeitsplatz im Workshop ist ein Tisch, an den man mit dem Rollstuhl heranfahren kann.',
    photoTips: ['Zeige den Tisch von der Seite, damit der Platz darunter zu sehen ist.'],
    icon: 'Table',
  },
  {
    id: 'sitzen',
    name: 'Sitzgelegenheiten im Laden',
    description: 'Im Laden gibt es Stühle oder eine Bank, auf denen man sich ausruhen kann.',
    photoTips: ['Zeige die Sitzgelegenheiten im Laden.'],
    icon: 'Armchair',
  },
  {
    id: 'assistenzhunde',
    name: 'Assistenzhunde willkommen',
    description: 'Assistenzhunde, zum Beispiel Blindenführhunde, dürfen mit in den Laden und in den Workshop.',
    photoTips: [],
    icon: 'Dog',
  },
]

/** Answer per feature: true = vorhanden, false = nicht vorhanden; missing = not answered */
export type AccessibilityAnswers = Record<string, boolean>

export const accessibilityFeature = (id: string) => ACCESSIBILITY_FEATURES.find((f) => f.id === id)

/** Line on the card in the list on the left */
export function accessibilitySummary(answers: AccessibilityAnswers): string | null {
  const present = ACCESSIBILITY_FEATURES.filter((f) => answers[f.id] === true).length
  if (present) return present === 1 ? '1 Merkmal vorhanden' : `${present} Merkmale vorhanden`
  return Object.keys(answers).some((id) => accessibilityFeature(id)) ? 'Keine Merkmale vorhanden' : null
}

/** Sets one answer without touching the others. */
export const withAccessibility = (answers: AccessibilityAnswers, id: string, present: boolean): AccessibilityAnswers => ({ ...answers, [id]: present })
