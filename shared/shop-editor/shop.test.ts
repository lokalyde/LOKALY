import { describe, expect, it } from 'vitest'
import { emptyOpeningHours } from '../seller-application/schemas'
import { contactSchema, sectionSchemas, shippingSchema } from './schemas'
import { EMPTY_PAYOUTS } from './payouts'
import { EMPTY_RATES, EMPTY_SHIPPING } from './shipping'
import {
  normalizeTime,
  formatOpeningHours,
  missingForPublish,
  sectionSummary,
  slugify,
  specialDayProblem,
  uniqueSlug,
  upcomingSpecialDays,
  type Shop,
  type SpecialDay,
} from './shop'

const story = 'x'.repeat(150)

function shop(patch: Partial<Shop> = {}): Shop {
  return {
    id: 's1',
    name: 'Töpferei Holm',
    street: 'Lindenstraße',
    houseNumber: '12',
    postalCode: '23701',
    city: 'Eutin',
    region: 'ostholstein',
    story,
    mainCraft: 'keramik',
    extraCrafts: [],
    otherCraft: '',
    highlights: [],
    openingHours: null,
    openingHoursNote: '',
    publicPhone: '',
    showPhone: false,
    publicEmail: '',
    showEmail: false,
    images: [{ id: 'i1', kind: 'galerie', url: 'x', position: 0, isCover: true }],
    specialDays: [],
    visibility: 'entwurf',
    publishedSince: null,
    slug: null,
    shipping: { ...EMPTY_SHIPPING, pickupEnabled: true, pickupReadyDays: 1 },
    rates: EMPTY_RATES,
    payouts: { ...EMPTY_PAYOUTS, hasAccount: true, detailsSubmitted: true, chargesEnabled: true, payoutsEnabled: true },
    ...patch,
  }
}

const day = (patch: Partial<SpecialDay>): SpecialDay => ({ id: 'd1', kind: 'tag', from: '2027-01-10', to: '2027-01-10', closed: true, ranges: [], note: '', ...patch })

describe('missingForPublish', () => {
  it('is empty when everything needed is there', () => {
    expect(missingForPublish(shop())).toEqual([])
  })
  it('names the payouts while Stripe accepts no payments (PROJ-9)', () => {
    expect(missingForPublish(shop({ payouts: EMPTY_PAYOUTS }))).toEqual([{ section: 'auszahlungen', text: 'Auszahlungen' }])
    const checking = { ...EMPTY_PAYOUTS, hasAccount: true, detailsSubmitted: true }
    expect(missingForPublish(shop({ payouts: checking })).map((m) => m.section)).toEqual(['auszahlungen'])
  })
  it('shows the payout status on the card (PROJ-9)', () => {
    expect(sectionSummary(shop(), 'auszahlungen', '2027-01-01')).toEqual({ state: 'ok', text: 'Eingerichtet' })
    expect(sectionSummary(shop({ payouts: EMPTY_PAYOUTS }), 'auszahlungen', '2027-01-01')).toEqual({ state: 'fehlt', text: 'Fehlt noch' })
    const checking = { ...EMPTY_PAYOUTS, hasAccount: true, detailsSubmitted: true }
    expect(sectionSummary(shop({ payouts: checking }), 'auszahlungen', '2027-01-01')).toEqual({ state: 'ok', text: 'In Prüfung' })
  })
  it('names story, photo and craft', () => {
    const m = missingForPublish(shop({ story: 'kurz', images: [], mainCraft: '' }))
    expect(m.map((x) => x.section)).toEqual(['geschichte', 'fotos', 'gewerk'])
    expect(m[0].text).toContain('noch 146')
  })
  it('needs a 5-digit postcode', () => {
    expect(missingForPublish(shop({ postalCode: '2370' }))[0].section).toBe('adresse')
  })
})

describe('formatOpeningHours', () => {
  it('joins days with the same hours', () => {
    const h = emptyOpeningHours()
    for (const d of ['mo', 'di', 'mi', 'do', 'fr'] as const) h[d] = { open: true, ranges: [{ from: '10:00', to: '18:00' }] }
    h.sa = { open: true, ranges: [{ from: '10:30', to: '14:00' }] }
    expect(formatOpeningHours(h)).toBe('Mo–Fr 10–18 Uhr · Sa 10:30–14 Uhr')
  })
  it('is empty without hours', () => {
    expect(formatOpeningHours(null)).toBe('')
  })
})

describe('sectionSummary', () => {
  it('counts photos and marks missing required sections', () => {
    expect(sectionSummary(shop(), 'fotos', '2027-01-01')).toEqual({ state: 'ok', text: '1 Foto' })
    expect(sectionSummary(shop({ images: [] }), 'fotos', '2027-01-01').state).toBe('fehlt')
    expect(sectionSummary(shop(), 'logo', '2027-01-01')).toEqual({ state: 'leer', text: 'Noch nicht ausgefüllt' })
  })
})

describe('special days', () => {
  const today = '2027-01-05'
  it('hides entries that are over, keeps a running holiday', () => {
    const list = [day({ id: 'a', from: '2027-01-01', to: '2027-01-01' }), day({ id: 'b', kind: 'urlaub', from: '2027-01-03', to: '2027-01-08' })]
    expect(upcomingSpecialDays(list, today).map((d) => d.id)).toEqual(['b'])
  })
  it('refuses the past, reversed dates and overlaps', () => {
    expect(specialDayProblem({ ...day({}), id: undefined, from: '2027-01-04', to: '2027-01-04' }, [], today)).toMatch(/ab heute/)
    expect(specialDayProblem({ ...day({ kind: 'urlaub' }), id: undefined, from: '2027-01-10', to: '2027-01-09' }, [], today)).toMatch(/Bis-Datum/)
    const holiday = day({ id: 'h', kind: 'urlaub', from: '2027-01-08', to: '2027-01-12' })
    expect(specialDayProblem({ ...day({}), id: undefined }, [holiday], today)).toMatch(/überschneidet sich mit dem Urlaub/)
  })
  it('lets a running holiday end today', () => {
    const running = day({ id: 'h', kind: 'urlaub', from: '2027-01-03', to: '2027-01-08' })
    expect(specialDayProblem({ ...running, to: today }, [running], today)).toBeNull()
  })
  it('allows at most 30 upcoming entries', () => {
    const list = Array.from({ length: 30 }, (_, i) => day({ id: `d${i}`, from: `2027-02-${String(i + 1).padStart(2, '0')}`, to: `2027-02-${String(i + 1).padStart(2, '0')}` }))
    expect(specialDayProblem({ ...day({}), id: undefined, from: '2027-03-15', to: '2027-03-15' }, list, today)).toMatch(/höchstens 30/)
  })
  it('checks hours of an open single day', () => {
    expect(specialDayProblem({ ...day({}), id: undefined, closed: false, ranges: [{ from: '18:00', to: '10:00' }] }, [], today)).toMatch(/Ende/)
  })
})

describe('slug', () => {
  it('writes umlauts out and drops special characters', () => {
    expect(slugify('Töpferei Holm & Söhne – Straße!')).toBe('toepferei-holm-soehne-strasse')
  })
  it('adds the city, then a number', () => {
    const taken = new Set(['toepferei-holm', 'toepferei-holm-eutin'])
    expect(uniqueSlug('Töpferei Holm', 'Eutin', (s) => taken.has(s))).toBe('toepferei-holm-eutin-2')
    expect(uniqueSlug('Töpferei Holm', 'Plön', (s) => s === 'toepferei-holm')).toBe('toepferei-holm-ploen')
  })
})

describe('section rules', () => {
  it('story needs 150 to 3000 characters', () => {
    expect(sectionSchemas.geschichte.safeParse({ story: 'kurz' }).success).toBe(false)
    expect(sectionSchemas.geschichte.safeParse({ story: 'x'.repeat(3000) }).success).toBe(true)
    expect(sectionSchemas.geschichte.safeParse({ story: 'x'.repeat(3001) }).success).toBe(false)
  })
  it('contact: empty is fine, shown needs a value, phone and mail are checked', () => {
    expect(contactSchema.safeParse({ publicPhone: '', showPhone: false, publicEmail: '', showEmail: false }).success).toBe(true)
    const shownEmpty = contactSchema.safeParse({ publicPhone: '', showPhone: true, publicEmail: '', showEmail: false })
    expect(shownEmpty.success).toBe(false)
    const bad = contactSchema.safeParse({ publicPhone: '123', showPhone: false, publicEmail: 'nope', showEmail: false })
    expect(bad.error?.issues.map((i) => i.path[0])).toEqual(['publicPhone', 'publicEmail'])
    const ok = contactSchema.parse({ publicPhone: '0451 123456', showPhone: true, publicEmail: 'Laden@Beispiel.de', showEmail: true })
    expect(ok).toMatchObject({ publicPhone: '+49451123456', publicEmail: 'laden@beispiel.de' })
  })
})

describe('normalizeTime', () => {
  it('turns typed digits into hh:mm', () => {
    expect(normalizeTime('9')).toBe('09:00')
    expect(normalizeTime('18')).toBe('18:00')
    expect(normalizeTime('930')).toBe('09:30')
    expect(normalizeTime('1830')).toBe('18:30')
    expect(normalizeTime('9:30')).toBe('09:30')
    expect(normalizeTime('18:30')).toBe('18:30')
  })
  it('leaves unfinished input as typed (the check reports it)', () => {
    expect(normalizeTime('')).toBe('')
    expect(normalizeTime('18:')).toBe('18:')
    expect(normalizeTime('18:3')).toBe('18:3')
  })
})

describe('Versand und Abholung (PROJ-8)', () => {
  const valid = { ...EMPTY_SHIPPING, shipEnabled: true, readyFrom: 1, readyTo: 2 }

  it('is missing for publishing while neither option is switched on', () => {
    const m = missingForPublish(shop({ shipping: EMPTY_SHIPPING }))
    expect(m).toEqual([{ section: 'versand', text: 'Versand oder Abholung' }])
    expect(sectionSummary(shop({ shipping: EMPTY_SHIPPING }), 'versand', '2027-01-01')).toEqual({ state: 'fehlt', text: 'Fehlt noch' })
  })

  it('also shows "Fehlt noch" for a shop that was published before', () => {
    const s = shop({ shipping: EMPTY_SHIPPING, visibility: 'veroeffentlicht' })
    expect(sectionSummary(s, 'versand', '2027-01-01').state).toBe('fehlt')
  })

  it('sums up the options', () => {
    expect(sectionSummary(shop(), 'versand', '2027-01-01')).toEqual({ state: 'ok', text: 'Nur Abholung' })
    expect(sectionSummary(shop({ shipping: { ...valid, pickupEnabled: true, pickupReadyDays: 0 } }), 'versand', '2027-01-01').text).toBe(
      'Versand (DHL) und Abholung',
    )
  })

  it('accepts valid settings, everything switched off included', () => {
    expect(shippingSchema.safeParse(EMPTY_SHIPPING).success).toBe(true)
    expect(shippingSchema.safeParse({ ...valid, extraItemCents: 500, freeFromCents: 1000 }).success).toBe(true)
    expect(sectionSchemas.versand.safeParse({ ...valid, pickupNote: '  Klingeln  ' }).data?.pickupNote).toBe('Klingeln')
  })

  it('needs the ready-to-ship time when shipping is on, "bis" not smaller than "von"', () => {
    const r = shippingSchema.safeParse({ ...EMPTY_SHIPPING, shipEnabled: true })
    expect(r.error?.issues.map((i) => i.path.join('.'))).toEqual(['readyFrom', 'readyTo'])
    expect(shippingSchema.safeParse({ ...valid, readyFrom: 3, readyTo: 2 }).error?.issues[0].path).toEqual(['readyTo'])
    expect(shippingSchema.safeParse({ ...valid, readyTo: 11 }).success).toBe(false)
    expect(shippingSchema.safeParse({ ...valid, readyFrom: 0 }).success).toBe(false)
    expect(shippingSchema.safeParse({ ...valid, readyFrom: 1.5 }).success).toBe(false)
  })

  it('keeps surcharge within 0–5 € and the free-shipping limit within 10–500 €', () => {
    expect(shippingSchema.safeParse({ ...valid, extraItemCents: 501 }).success).toBe(false)
    expect(shippingSchema.safeParse({ ...valid, extraItemCents: -1 }).success).toBe(false)
    expect(shippingSchema.safeParse({ ...valid, freeFromCents: 999 }).success).toBe(false)
    expect(shippingSchema.safeParse({ ...valid, freeFromCents: 50001 }).success).toBe(false)
  })

  it('needs the pickup time when pickup is on; hold 3–14 days; note up to 200 characters', () => {
    const pickup = { ...EMPTY_SHIPPING, pickupEnabled: true }
    expect(shippingSchema.safeParse(pickup).error?.issues[0].path).toEqual(['pickupReadyDays'])
    expect(shippingSchema.safeParse({ ...pickup, pickupReadyDays: 0 }).success).toBe(true)
    expect(shippingSchema.safeParse({ ...pickup, pickupReadyDays: 11 }).success).toBe(false)
    expect(shippingSchema.safeParse({ ...pickup, pickupReadyDays: 0, pickupHoldDays: 2 }).success).toBe(false)
    expect(shippingSchema.safeParse({ ...pickup, pickupReadyDays: 0, pickupHoldDays: 15 }).success).toBe(false)
    expect(shippingSchema.safeParse({ ...pickup, pickupReadyDays: 0, pickupNote: 'x'.repeat(201) }).success).toBe(false)
  })
})

describe('cover', () => {
  const image = (id: string, position: number, isCover = false) => ({ id, kind: 'galerie' as const, url: `/${id}.jpg`, position, isCover })

  it('is always the first photo of the gallery, whatever the old flag says', async () => {
    const { cover } = await import('./shop')
    expect(cover({ images: [image('b', 1, true), image('a', 0)] })?.id).toBe('a')
  })

  it('is empty without photos', async () => {
    const { cover } = await import('./shop')
    expect(cover({ images: [] })).toBeNull()
  })
})
