import type { SectionId } from '@shared/shop-editor/shop'

/** PROJ-7: The section texts are shared with the app. */
export { SECTION_TEXTS } from '@shared/shop-editor/texts'

export const EDITOR_PATH = '/konto/laden'
export const sectionHref = (id: SectionId) => `${EDITOR_PATH}/${id}`
