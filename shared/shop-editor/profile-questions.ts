/**
 * "Mein Profil" on "Über dich" (founder's request 2026-12-23, after Airbnb's host profile):
 * short, voluntary questions. Each one is answered in its own window.
 * Shared by web and app. Stored per browser tab until /backend adds a column.
 */

export type ProfileQuestionKind = 'text' | 'jahre' | 'jahrzehnt'

export interface ProfileQuestion {
  id: string
  kind: ProfileQuestionKind
  /** Row text before the answer, e.g. "Mein Lieblingsessen" */
  label: string
  /** Title of the window */
  title: string
  /** One sentence below the title */
  hint: string
  /** lucide icon name */
  icon: string
  placeholder?: string
}

/** Longest answer for text questions (Airbnb also keeps them short) */
export const PROFILE_ANSWER_MAX = 40
export const BUSINESS_YEARS_MAX = 150
/** Plus/minus and every scroll notch change the years by half a year */
export const BUSINESS_YEARS_STEP = 0.5

/** Decades for "Geboren in den …" */
export const DECADES = ['1940', '1950', '1960', '1970', '1980', '1990', '2000'] as const

/** Order as in the founder's sketch: left column first, then the right one */
export const PROFILE_QUESTIONS: ProfileQuestion[] = [
  { id: 'geschaeft', kind: 'jahre', label: 'So lange besitze ich mein Geschäft', title: 'Wie lange besitzt du dein Geschäft schon?', hint: 'Mit Plus und Minus in halben Jahren – oder über der Zahl scrollen.', icon: 'CalendarHeart' },
  { id: 'geboren', kind: 'jahrzehnt', label: 'Geburtsjahrzehnt', title: 'In welchem Jahrzehnt bist du geboren?', hint: 'Wir zeigen nur das Jahrzehnt, nie dein genaues Alter.', icon: 'Cake' },
  { id: 'lieblingsort', kind: 'text', label: 'Mein Lieblingsort, um lokal einzukaufen', title: 'Wo kaufst du am liebsten lokal ein?', hint: 'Ein Ort, eine Straße oder ein Markt.', icon: 'MapPin', placeholder: 'z. B. Eutin' },
  { id: 'insel', kind: 'text', label: 'Auf eine einsame Insel nehme ich mit', title: 'Was nimmst du mit auf eine einsame Insel?', hint: 'Nur eine Sache. Gut überlegen!', icon: 'TreePalm', placeholder: 'z. B. eine Angel' },
  { id: 'lieblingsessen', kind: 'text', label: 'Mein Lieblingsessen', title: 'Was ist dein Lieblingsessen?', hint: 'Das Gericht, für das du alles stehen lässt.', icon: 'Salad', placeholder: 'z. B. Spaghetti Bolognese' },
  { id: 'freizeit', kind: 'text', label: 'Damit verbringe ich meine Freizeit', title: 'Womit verbringst du deine Freizeit?', hint: 'Ein paar Stichworte reichen.', icon: 'Footprints', placeholder: 'z. B. Wandern, Malen' },
  { id: 'lieblingssong', kind: 'text', label: 'Mein absoluter Lieblingssong', title: 'Was ist dein absoluter Lieblingssong?', hint: 'Der Song, bei dem du sofort lauter drehst.', icon: 'Music', placeholder: 'z. B. Billie Jean' },
  { id: 'haustiere', kind: 'text', label: 'Haustiere', title: 'Hast du Haustiere?', hint: 'Erzähl, wer bei dir wohnt – mit Namen, wenn du magst.', icon: 'PawPrint', placeholder: 'z. B. Meine Katze Miezi' },
  { id: 'fakten', kind: 'text', label: 'Unnütze Fakten über mich', title: 'Welchen unnützen Fakt gibt es über dich?', hint: 'Etwas Überraschendes oder Lustiges.', icon: 'Lightbulb', placeholder: 'z. B. ZDF-Traumschiff-Fan' },
  { id: 'wunsch', kind: 'text', label: 'Was ich mir wünsche', title: 'Was wünschst du dir?', hint: 'Groß oder klein, alles ist erlaubt.', icon: 'HandHeart', placeholder: 'z. B. Weltfrieden' },
  { id: 'nicht-genug', kind: 'text', label: 'Davon kann ich nicht genug haben', title: 'Wovon kannst du nicht genug haben?', hint: 'Das, wovon es nie zu viel geben kann.', icon: 'Heart', placeholder: 'z. B. Chips' },
]

export type ProfileAnswers = Record<string, string>

/** "1960" → "Geboren in den 60ern", "2000" → "Geboren in den 2000ern" */
export function decadeLabel(decade: string) {
  const year = Number(decade)
  const short = year >= 2000 ? String(year) : String(year % 100).padStart(2, '0')
  return `Geboren in den ${short}ern`
}

/** 1.5 → "1,5", 13 → "13" (German decimal comma) */
export const formatYears = (years: number) => String(years).replace('.', ',')

/** Steps half a year up or down and stays between 0 and the maximum. */
export function stepYears(years: number, direction: 1 | -1) {
  const next = Math.round((years + direction * BUSINESS_YEARS_STEP) * 2) / 2
  return Math.min(BUSINESS_YEARS_MAX, Math.max(0, next))
}

/** "0" → "Weniger als ein halbes Jahr", "0.5" → "Ein halbes Jahr", "1" → "1 Jahr", "1.5" → "1,5 Jahre" */
export function yearsLabel(value: string) {
  const years = Number(value)
  if (years === 0) return 'Weniger als ein halbes Jahr'
  if (years === 0.5) return 'Ein halbes Jahr'
  return years === 1 ? '1 Jahr' : `${formatYears(years)} Jahre`
}

/** The row: the question alone while empty, otherwise "Label:" and the answer below. */
export function profileRow(question: ProfileQuestion, answer: string | undefined): { label: string; answer: string | null } {
  if (!answer) return { label: question.label, answer: null }
  if (question.kind === 'jahrzehnt') return { label: decadeLabel(answer), answer: null }
  return { label: `${question.label}:`, answer: question.kind === 'jahre' ? yearsLabel(answer) : answer }
}

/** Trims and checks an answer. Empty means "remove the answer". */
export function cleanProfileAnswer(question: ProfileQuestion, raw: string): { value: string } | { problem: string } {
  const value = raw.replace(/\s+/g, ' ').trim()
  if (!value) return { value: '' }
  if (question.kind === 'jahre') {
    const years = Number(value.replace(',', '.'))
    if (!/^\d+([.,]5)?$/.test(value) || years > BUSINESS_YEARS_MAX) return { problem: `Bitte wähle einen Wert zwischen 0 und ${BUSINESS_YEARS_MAX} Jahren in halben Jahren.` }
    return { value: String(years) }
  }
  if (question.kind === 'jahrzehnt') {
    if (!(DECADES as readonly string[]).includes(value)) return { problem: 'Bitte wähle ein Jahrzehnt aus.' }
    return { value }
  }
  if (value.length > PROFILE_ANSWER_MAX) return { problem: `Höchstens ${PROFILE_ANSWER_MAX} Zeichen.` }
  return { value }
}

/** Sets or removes one answer without touching the others. */
export function withAnswer(answers: ProfileAnswers, id: string, value: string): ProfileAnswers {
  const next = { ...answers }
  if (value) next[id] = value
  else delete next[id]
  return next
}
