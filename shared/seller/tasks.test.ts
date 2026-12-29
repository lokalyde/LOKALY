import { describe, expect, it } from 'vitest'
import { EMPTY_PAYOUTS } from '../shop-editor/payouts'
import { berlinHour, greeting, nextSteps, publishSteps, orderEmptyText, ORDER_TABS, taskCards } from './tasks'
import { testShop } from './test-shop'

const ready = testShop()
const paid = ready.payouts

describe('products (PROJ-10)', () => {
  const counts = (online: number, soldOut = 0, needShipping = 0) => ({ online, soldOut, needShipping })

  it('needs a product online before publishing, leading to the product list', () => {
    const steps = publishSteps(testShop({ products: counts(0) }))
    expect(steps.find((s) => s.id === 'produkte')).toMatchObject({ done: false, title: 'Erstes Produkt einstellen', target: { kind: 'produkte' } })
    expect(taskCards({ kind: 'laden', shop: testShop({ products: counts(0) }) })[0]).toMatchObject({ kind: 'fertigstellen', count: 1 })
    expect(publishSteps(testShop({ products: counts(1) })).find((s) => s.id === 'produkte')?.done).toBe(true)
  })

  it('does not check products when the numbers are unknown', () => {
    expect(publishSteps(testShop()).find((s) => s.id === 'produkte')?.done).toBe(true)
  })

  it('tells a published shop about missing, sold-out and unshippable products', () => {
    const kinds = (products: ReturnType<typeof counts>) =>
      taskCards({ kind: 'laden', shop: testShop({ visibility: 'veroeffentlicht', products }) }).map((c) => c.kind)
    expect(kinds(counts(0))).toEqual(['keine-produkte'])
    expect(kinds(counts(3, 2, 1))).toEqual(['ausverkauft', 'versandangaben'])
    expect(kinds(counts(3))).toEqual([])
    const [card] = taskCards({ kind: 'laden', shop: testShop({ visibility: 'veroeffentlicht', products: counts(4, 1) }) })
    expect(card.text).toMatch(/^1 Produkt ist ausverkauft/)
    expect(card.target).toEqual({ kind: 'produkte' })
  })
})

describe('taskCards', () => {
  it('shows only the red lock card when the access was withdrawn', () => {
    const cards = taskCards({ kind: 'gesperrt' })
    expect(cards.map((c) => c.kind)).toEqual(['gesperrt'])
    expect(cards[0].urgent).toBe(true)
  })

  it('shows nothing for a published shop where nothing is open', () => {
    expect(taskCards({ kind: 'laden', shop: testShop({ visibility: 'veroeffentlicht' }) })).toEqual([])
  })

  it('offers "Laden veröffentlichen" when everything is there', () => {
    expect(taskCards({ kind: 'laden', shop: ready }).map((c) => c.kind)).toEqual(['veroeffentlichen'])
  })

  it('counts the open steps of "Laden fertigstellen", payouts included', () => {
    const shop = testShop({ images: [], payouts: EMPTY_PAYOUTS })
    const [card] = taskCards({ kind: 'laden', shop })
    expect(card.kind).toBe('fertigstellen')
    expect(card.count).toBe(2)
    expect(card.text).toBe('Für die Veröffentlichung erforderlich')
  })

  it('puts stopped payments first and red, before "Laden fertigstellen"', () => {
    const shop = testShop({ name: '', payouts: { ...paid, chargesEnabled: false, requirements: ['external_account'], disabledReason: 'requirements.past_due' } })
    const cards = taskCards({ kind: 'laden', shop })
    expect(cards.map((c) => c.kind)).toEqual(['zahlungen-gestoppt', 'fertigstellen'])
    expect(cards[0]).toMatchObject({ urgent: true, target: { kind: 'auszahlungen' } })
  })

  it('names what Stripe needs and the deadline, while the shop keeps selling', () => {
    const shop = testShop({ visibility: 'veroeffentlicht', payouts: { ...paid, requirements: ['external_account'], deadline: '2027-01-15T12:00:00Z' } })
    const [card] = taskCards({ kind: 'laden', shop })
    expect(card.kind).toBe('stripe-braucht')
    expect(card.urgent).toBe(false)
    expect(card.text).toContain('15. Januar 2027')
    expect(card.text).toContain('Bankkonto (IBAN)')
  })

  it('marks paused payouts as urgent', () => {
    const shop = testShop({ visibility: 'veroeffentlicht', payouts: { ...paid, payoutsEnabled: false } })
    expect(taskCards({ kind: 'laden', shop })[0]).toMatchObject({ kind: 'auszahlungen-pausiert', urgent: true })
  })

  it('sends a rejected account to the contact, not to the payouts', () => {
    const shop = testShop({ payouts: { ...paid, chargesEnabled: false, disabledReason: 'rejected.other' } })
    expect(taskCards({ kind: 'laden', shop })[0].target).toEqual({ kind: 'kontakt' })
  })

  it('shows nothing while the shop record is missing', () => {
    expect(taskCards({ kind: 'kein-laden' })).toEqual([])
  })
})

describe('publishSteps', () => {
  it('lists every required step in the order of the cards, payouts last', () => {
    expect(publishSteps(ready).map((s) => s.id)).toEqual(['fotos', 'name', 'geschichte', 'adresse', 'gewerk', 'versand', 'produkte', 'auszahlungen'])
    expect(publishSteps(ready).every((s) => s.done)).toBe(true)
  })

  it('marks open steps, tells how many characters the story needs and leads to the right place', () => {
    const steps = publishSteps(testShop({ story: 'x'.repeat(110), payouts: EMPTY_PAYOUTS }))
    expect(steps.find((s) => s.id === 'geschichte')).toMatchObject({ done: false, hint: 'Noch 40 Zeichen', target: { kind: 'shop', section: 'geschichte' } })
    expect(steps.find((s) => s.id === 'auszahlungen')).toMatchObject({ done: false, target: { kind: 'auszahlungen' } })
  })
})

describe('orderEmptyText', () => {
  it('asks to set up the shop while it is not published', () => {
    expect(orderEmptyText({ kind: 'laden', shop: ready }, 'neu').text).toContain('Richte zunächst deinen Shop ein')
    expect(orderEmptyText({ kind: 'kein-laden' }, 'neu').text).toContain('Richte zunächst deinen Shop ein')
  })
  it('asks for products once published, and has a text for every filter', () => {
    const state = { kind: 'laden' as const, shop: testShop({ visibility: 'veroeffentlicht' }) }
    expect(orderEmptyText(state, 'neu')).toMatchObject({ title: 'Du hast keine neuen Bestellungen', text: expect.stringContaining('Produkte hoch') })
    expect(ORDER_TABS.map((t) => t.label)).toEqual(['Neu', 'Vergangen', 'In Zustellung', 'Storniert'])
    for (const tab of ORDER_TABS) expect(orderEmptyText(state, tab.id).title.length).toBeGreaterThan(5)
  })
})

describe('greeting', () => {
  it('greets by the hour', () => {
    expect(greeting(7, 'Kim')).toBe('Guten Morgen, Kim!')
    expect(greeting(11, 'Kim')).toBe('Guten Tag, Kim!')
    expect(greeting(17, null)).toBe('Guten Tag!')
    expect(greeting(18, 'Kim')).toBe('Guten Abend, Kim!')
    expect(greeting(23, 'Kim')).toBe('Hallo, Kim!')
    expect(greeting(4, 'Kim')).toBe('Hallo, Kim!')
    expect(greeting(5, 'Kim')).toBe('Guten Morgen, Kim!')
  })

  it('reads the hour in Germany', () => {
    // 2026-12-23 06:30 UTC = 07:30 in Berlin (winter time)
    expect(berlinHour(new Date('2026-12-23T06:30:00Z'))).toBe(7)
    // 2026-07-01 22:30 UTC = 00:30 in Berlin (summer time)
    expect(berlinHour(new Date('2026-07-01T22:30:00Z'))).toBe(0)
  })
})

describe('nextSteps', () => {
  it('puts finished steps first, open ones after in the usual order', () => {
    const shop = testShop({ images: [], payouts: EMPTY_PAYOUTS })
    const steps = nextSteps(shop)
    const firstOpen = steps.findIndex((s) => !s.done)
    expect(steps.slice(firstOpen).every((s) => !s.done)).toBe(true)
    expect(steps.filter((s) => !s.done).map((s) => s.id)).toEqual(['fotos', 'auszahlungen'])
    expect(steps).toHaveLength(6)
  })

  it('never shows more than six cards and keeps every open step', () => {
    expect(nextSteps(testShop())).toHaveLength(6)
    const empty = testShop({ images: [], name: '', payouts: EMPTY_PAYOUTS })
    const steps = nextSteps(empty, 2)
    expect(steps.every((s) => !s.done)).toBe(true)
    expect(steps.map((s) => s.id)).toEqual(['fotos', 'name'])
  })
})
