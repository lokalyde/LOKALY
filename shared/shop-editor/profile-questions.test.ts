import { describe, expect, it } from 'vitest'
import { cleanProfileAnswer, decadeLabel, formatYears, stepYears, BUSINESS_YEARS_MAX, PROFILE_ANSWER_MAX, PROFILE_QUESTIONS, profileRow, withAnswer, yearsLabel } from './profile-questions'

const q = (id: string) => PROFILE_QUESTIONS.find((question) => question.id === id)!

describe('profile questions', () => {
  it('has the eleven questions with unique ids', () => {
    expect(PROFILE_QUESTIONS).toHaveLength(11)
    expect(new Set(PROFILE_QUESTIONS.map((question) => question.id)).size).toBe(11)
  })

  it('labels decades and years', () => {
    expect(decadeLabel('1960')).toBe('Geboren in den 60ern')
    expect(decadeLabel('2000')).toBe('Geboren in den 2000ern')
    expect(yearsLabel('0')).toBe('Weniger als ein halbes Jahr')
    expect(yearsLabel('0.5')).toBe('Ein halbes Jahr')
    expect(yearsLabel('1')).toBe('1 Jahr')
    expect(yearsLabel('1.5')).toBe('1,5 Jahre')
    expect(formatYears(12.5)).toBe('12,5')
    expect(yearsLabel('13')).toBe('13 Jahre')
  })

  it('shows the question alone while empty, label and answer once answered', () => {
    expect(profileRow(q('lieblingsessen'), undefined)).toEqual({ label: 'Mein Lieblingsessen', answer: null })
    expect(profileRow(q('lieblingsessen'), 'Spaghetti')).toEqual({ label: 'Mein Lieblingsessen:', answer: 'Spaghetti' })
    expect(profileRow(q('geschaeft'), '13')).toEqual({ label: 'So lange besitze ich mein Geschäft:', answer: '13 Jahre' })
    expect(profileRow(q('geboren'), '1960')).toEqual({ label: 'Geboren in den 60ern', answer: null })
  })

  it('cleans and checks answers', () => {
    expect(cleanProfileAnswer(q('insel'), '  eine   Angel ')).toEqual({ value: 'eine Angel' })
    expect(cleanProfileAnswer(q('insel'), '   ')).toEqual({ value: '' })
    expect(cleanProfileAnswer(q('insel'), 'x'.repeat(PROFILE_ANSWER_MAX + 1))).toHaveProperty('problem')
    expect(cleanProfileAnswer(q('geschaeft'), '013')).toEqual({ value: '13' })
    expect(cleanProfileAnswer(q('geschaeft'), '1.5')).toEqual({ value: '1.5' })
    expect(cleanProfileAnswer(q('geschaeft'), '1,5')).toEqual({ value: '1.5' })
    expect(cleanProfileAnswer(q('geschaeft'), '1.3')).toHaveProperty('problem')
    expect(cleanProfileAnswer(q('geschaeft'), '151')).toHaveProperty('problem')
    expect(cleanProfileAnswer(q('geboren'), '1965')).toHaveProperty('problem')
    expect(cleanProfileAnswer(q('geboren'), '1980')).toEqual({ value: '1980' })
  })

  it('steps half years and stays in range', () => {
    expect(stepYears(0, 1)).toBe(0.5)
    expect(stepYears(1.5, 1)).toBe(2)
    expect(stepYears(0, -1)).toBe(0)
    expect(stepYears(BUSINESS_YEARS_MAX, 1)).toBe(BUSINESS_YEARS_MAX)
  })

  it('sets and removes single answers', () => {
    const answers = withAnswer({}, 'wunsch', 'Weltfrieden')
    expect(answers).toEqual({ wunsch: 'Weltfrieden' })
    expect(withAnswer(answers, 'wunsch', '')).toEqual({})
  })
})
