import { describe, expect, it } from 'vitest'
import { axisLabel, axisTop, exampleDailyViews, exampleMonths, fullValue, lastMonths, niceMax } from './insights'

describe('lastMonths', () => {
  it('counts back across the turn of the year', () => {
    const months = lastMonths('2027-02-10', 4)
    expect(months.map((m) => m.key)).toEqual(['2026-11', '2026-12', '2027-01', '2027-02'])
    expect(months[1]).toMatchObject({ short: 'Dez', long: 'Dezember 2026' })
  })
  it('ends with the running month', () => {
    expect(lastMonths('2026-12-24').at(-1)?.key).toBe('2026-12')
    expect(lastMonths('2026-12-24')[0].key).toBe('2026-01')
  })
})

describe('exampleMonths', () => {
  it('has twelve months, only the last one running and still expecting more', () => {
    const months = exampleMonths('2026-12-24')
    expect(months).toHaveLength(12)
    expect(months.filter((m) => m.current).map((m) => m.key)).toEqual(['2026-12'])
    const last = months.at(-1)!
    expect(last.values.verdienste.expected).toBeGreaterThan(last.values.verdienste.done)
    expect(months[0].values.bestellungen.done).toBeGreaterThan(0)
  })
})

describe('axis', () => {
  it('rounds the top of the axis up', () => {
    expect(niceMax(0)).toBe(1)
    expect(niceMax(1650)).toBe(2000)
    expect(niceMax(1420)).toBe(1500)
    expect(niceMax(52)).toBe(60)
    expect(axisTop(1650)).toBe(1800)
    expect(axisTop(46)).toBe(60)
  })
  it('writes labels the German way', () => {
    expect(axisLabel(1500, 'verdienste')).toBe('1,5 Tsd. €')
    expect(axisLabel(500, 'verdienste')).toBe('500 €')
    expect(axisLabel(40, 'bestellungen')).toBe('40')
    expect(fullValue(1420, 'verdienste')).toBe('1.420 €')
  })
})

describe('exampleDailyViews', () => {
  it('has a positive value for each of the last 30 days', () => {
    const days = exampleDailyViews('2026-12-24')
    expect(days).toHaveLength(30)
    expect(days.at(-1)?.label).toBe('24. Dez')
    expect(days.every((d) => d.value > 0)).toBe(true)
  })
})
