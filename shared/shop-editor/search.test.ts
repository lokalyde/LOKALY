import { describe, expect, it } from 'vitest'
import { markMatches, SEARCH_ENTRIES, searchEditor, suggestedEntries } from './search'
import { isSectionId } from './shop'

describe('searchEditor', () => {
  it('finds a title, ignoring case', () => {
    expect(searchEditor('öffnung')[0].entry.key).toBe('oeffnungszeiten')
    expect(searchEditor('LOGO')[0].entry.key).toBe('logo')
  })
  it('finds everyday words and says which one matched', () => {
    const [hit] = searchEditor('urlaub')
    expect(hit.entry.key).toBe('sonderzeiten')
    expect(hit.word).toBe('Urlaub')
    expect(searchEditor('parkplatz')[0].entry.key).toBe('anfahrt')
  })
  it('puts title matches before word matches', () => {
    const keys = searchEditor('foto').map((h) => h.entry.key)
    expect(keys.slice(0, 2)).toEqual(['fotos', 'titelfoto'])
    expect(keys).toContain('portraet') // "Profilfoto"
  })
  it('puts word starts before matches inside a word', () => {
    expect(searchEditor('ur').map((h) => h.entry.key).slice(0, 2)).toEqual(['sonderzeiten', 'barrierefreiheit'])
  })
  it('returns nothing for empty or unknown searches', () => {
    expect(searchEditor('  ')).toEqual([])
    expect(searchEditor('xyzq')).toEqual([])
  })
  it('treats special characters literally', () => {
    expect(() => searchEditor('(')).not.toThrow()
    expect(searchEditor('&')[0].entry.key).toBe('versand')
  })
})

describe('markMatches', () => {
  it('marks every exact match, keeping the original spelling', () => {
    expect(markMatches('Versand & Abholung', 'ab')).toEqual([
      { text: 'Versand & ', hit: false },
      { text: 'Ab', hit: true },
      { text: 'holung', hit: false },
    ])
    expect(markMatches('Anna', 'n').filter((p) => p.hit)).toHaveLength(2)
  })
  it('marks nothing without a search', () => {
    expect(markMatches('Ort', '')).toEqual([{ text: 'Ort', hit: false }])
  })
})

describe('entries', () => {
  it('lead to real sections and have unique keys', () => {
    expect(SEARCH_ENTRIES.every((e) => isSectionId(e.section))).toBe(true)
    expect(new Set(SEARCH_ENTRIES.map((e) => e.key)).size).toBe(SEARCH_ENTRIES.length)
    expect(suggestedEntries().every(Boolean)).toBe(true)
  })
})
