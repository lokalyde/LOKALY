import type { MissingTarget } from '@shared/shop-editor/shop'
import type { TaskTarget } from '@shared/seller/tasks'

/** PROJ-7: The section texts are shared with the app. */
export { SECTION_TEXTS } from '@shared/shop-editor/texts'

/** PROJ-7 redesign: "Shop bearbeiten" lives in the seller area (PROJ-52). */
export const EDITOR_PATH = '/mein-laden/shop'
/** List behind the gear: Sichtbarkeit (Versand & Abholung moved to the tab "Services" on 2026-12-22) */
export const SETTINGS_PATH = `${EDITOR_PATH}/einstellungen`
/** PROJ-53: the payouts moved into the account settings */
export const PAYOUTS_PATH = '/konto/einstellungen/zahlungen-und-auszahlungen'

/** PROJ-10: the product list of the seller area */
export const PRODUCTS_LIST_PATH = '/mein-laden/produkte'

export const sectionHref = (id: MissingTarget) => {
  if (id === 'produkte') return PRODUCTS_LIST_PATH
  if (id === 'auszahlungen') return PAYOUTS_PATH
  if (id === 'sichtbarkeit') return `${SETTINGS_PATH}/${id}`
  return `${EDITOR_PATH}/${id}`
}

/** Address of a task target (PROJ-52); null = no own page (contact comes with PROJ-24). */
export function targetHref(target: TaskTarget | undefined): string | null {
  if (!target) return null
  if (target.kind === 'shop') return sectionHref(target.section)
  if (target.kind === 'auszahlungen') return PAYOUTS_PATH
  if (target.kind === 'produkte') return PRODUCTS_LIST_PATH
  return null
}
