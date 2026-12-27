import { describe, expect, it } from 'vitest'
import { addressKey, createAnswerCache, createGate, createUserLimiter } from './limit'

describe('createUserLimiter', () => {
  it('lässt 10 Suchen pro Minute zu, die 11. nicht, nach einer Minute wieder', () => {
    let t = 0
    const limiter = createUserLimiter({ perMinute: 10, perDay: 60 }, () => t)
    for (let i = 0; i < 10; i++) expect(limiter.take('a')).toBe(true)
    expect(limiter.take('a')).toBe(false)
    expect(limiter.take('b')).toBe(true) // other account unaffected
    t += 60_000
    expect(limiter.take('a')).toBe(true)
  })

  it('begrenzt auf 60 Suchen pro Tag', () => {
    let t = 0
    const limiter = createUserLimiter({ perMinute: 10, perDay: 60 }, () => t)
    for (let i = 0; i < 60; i++) {
      expect(limiter.take('a')).toBe(true)
      t += 7_000 // below 10 a minute
    }
    expect(limiter.take('a')).toBe(false)
    t += 24 * 60 * 60_000
    expect(limiter.take('a')).toBe(true)
  })

  it('zählt abgelehnte Suchen nicht mit', () => {
    let t = 0
    const limiter = createUserLimiter({ perMinute: 2, perDay: 60 }, () => t)
    limiter.take('a')
    limiter.take('a')
    for (let i = 0; i < 5; i++) expect(limiter.take('a')).toBe(false)
    t += 60_000
    expect(limiter.take('a')).toBe(true)
    expect(limiter.take('a')).toBe(true)
  })
})

describe('createGate', () => {
  it('hält mindestens den Abstand ein und lehnt bei zu langer Wartezeit ab', async () => {
    let t = 0
    const waits: number[] = []
    const pass = createGate(1000, 2500, () => t, async (ms) => {
      waits.push(ms)
    })
    expect(await pass()).toBe(true) // at once
    expect(await pass()).toBe(true) // waits 1000
    expect(await pass()).toBe(true) // waits 2000
    expect(await pass()).toBe(false) // would wait 3000
    expect(waits).toEqual([1000, 2000])
    t = 10_000
    expect(await pass()).toBe(true)
    expect(waits).toEqual([1000, 2000])
  })
})

describe('createAnswerCache', () => {
  it('merkt sich Antworten bis zum Ablauf und wirft die ältesten hinaus', () => {
    let t = 0
    const cache = createAnswerCache<string>(2, 1000, () => t)
    cache.set('a', 'A')
    cache.set('b', 'B')
    expect(cache.get('a')).toBe('A')
    cache.set('c', 'C')
    expect(cache.get('a')).toBeUndefined()
    expect(cache.get('c')).toBe('C')
    t = 1000
    expect(cache.get('b')).toBeUndefined()
  })
})

describe('addressKey', () => {
  it('ignoriert Groß- und Kleinschreibung und Leerzeichen', () => {
    expect(addressKey({ street: ' Hauptstraße ', houseNumber: '5', postalCode: '23552', city: 'Lübeck' })).toBe(
      addressKey({ street: 'hauptstraße', houseNumber: '5 ', postalCode: '23552', city: 'LÜBECK' }),
    )
  })
})
