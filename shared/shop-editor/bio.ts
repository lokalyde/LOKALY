/**
 * PROJ-7 "Über dich": a short biography of the seller (founder's request 2026-12-22).
 * Plain text, shown as written (no links, no formatting). Shared by web and app.
 */
export const BIO_MAX = 900

/** Tidy the text before saving: no spaces at line ends, at most one empty line in a row, trimmed. */
export function cleanBio(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** Problem with the text, or null when it can be saved. Empty is fine (the bio is optional). */
export function bioProblem(text: string): string | null {
  const length = cleanBio(text).length
  if (length > BIO_MAX) return `Bitte höchstens ${BIO_MAX} Zeichen (jetzt ${length}).`
  return null
}
