import { describe, expect, it } from 'vitest'
import type { Shop } from './shop'
import { editorErrorResult, editorErrorWord, sectionBase, shopFromState, shopMediaPath, SHOP_MEDIA_PATH, type EditorStateRow } from './state'

const state: EditorStateRow = {
  shop: {
    id: 's1',
    name: 'Töpferei Holm',
    street: 'Hauptstraße',
    house_number: '5',
    postal_code: '23552',
    city: 'Lübeck',
    region: 'luebeck',
    story: 'x'.repeat(150),
    main_craft: 'keramik',
    extra_crafts: [],
    other_craft: '',
    highlights: ['familienbetrieb'],
    opening_hours: null,
    opening_hours_note: '',
    public_phone: '+49451123456',
    show_phone: false,
    public_email: '',
    show_email: false,
    visibility: 'entwurf',
    published_since: null,
    slug: null,
    pickup_enabled: true,
    pickup_ready_days: 1,
    payout_has_account: true,
    payout_details_submitted: true,
    payout_charges_enabled: true,
    payout_payouts_enabled: true,
  },
  images: [
    { id: 'i2', kind: 'galerie', storage_path: 'u/b.jpg', position: 1, is_cover: false },
    { id: 'i1', kind: 'galerie', storage_path: 'u/a.jpg', position: 0, is_cover: true },
  ],
  special_days: [{ id: 'd1', kind: 'urlaub', from: '2027-01-02', to: '2027-01-05', closed: true, ranges: [], note: 'Betriebsferien' }],
  pending_photos: null,
  today: '2026-12-15',
}

describe('shopFromState', () => {
  it('maps the database answer to the editor shape with picture addresses', () => {
    const shop = shopFromState(state, (p) => `https://signed/${p}`)
    expect(shop.houseNumber).toBe('5')
    expect(shop.region).toBe('luebeck')
    expect(shop.images.find((i) => i.id === 'i1')).toEqual({ id: 'i1', kind: 'galerie', url: 'https://signed/u/a.jpg', position: 0, isCover: true })
    expect(shop.specialDays[0].note).toBe('Betriebsferien')
  })

  it('treats an unknown region as outside the start region', () => {
    expect(shopFromState({ ...state, shop: { ...state.shop, region: null } }, () => '').region).toBeNull()
    expect(shopFromState({ ...state, shop: { ...state.shop, region: 'hamburg' } }, () => '').region).toBeNull()
  })
})

describe('payouts (PROJ-9)', () => {
  it('counts as not set up when the answer has no payout fields yet', () => {
    const older = { ...state.shop }
    delete older.payout_has_account
    delete older.payout_details_submitted
    delete older.payout_charges_enabled
    delete older.payout_payouts_enabled
    const shop = shopFromState({ ...state, shop: older }, () => '')
    expect(shop.payouts.chargesEnabled).toBe(false)
    expect(editorErrorResult('missing', { shop }).message).toBe('Zum Veröffentlichen fehlt noch: Auszahlungen.')
  })
})

describe('shipping and pickup (PROJ-8)', () => {
  it('starts with everything off when the answer has no shipping fields yet', () => {
    const older = { ...state.shop }
    delete older.pickup_enabled
    delete older.pickup_ready_days
    const shop = shopFromState({ ...state, shop: older }, () => '')
    expect(shop.shipping).toMatchObject({ shipEnabled: false, pickupEnabled: false, readyFrom: null, pickupHoldDays: 7, extraItemCents: 0 })
    expect(shop.rates).toEqual({ tiers: [], ageCheckCents: null, updatedAt: null })
  })

  it('maps settings and the DHL price list', () => {
    const shop = shopFromState(
      {
        ...state,
        shop: { ...state.shop, ship_enabled: true, ship_ready_from: 1, ship_ready_to: 3, ship_free_from_cents: 5000, pickup_note: 'Hinten klingeln' },
        shipping_rates: {
          tiers: [{ code: 'PAECKS', name: 'Päckchen S', price_cents: 449, max_weight_g: 1000, max_length_cm: 35, max_width_cm: 25, max_height_cm: 5 }],
          age_check_cents: 199,
          updated_at: '2026-12-17T03:00:00Z',
        },
      },
      () => '',
    )
    expect(shop.shipping).toMatchObject({ shipEnabled: true, readyFrom: 1, readyTo: 3, freeFromCents: 5000, pickupEnabled: true, pickupNote: 'Hinten klingeln' })
    expect(shop.rates.tiers[0]).toEqual({ code: 'PAECKS', name: 'Päckchen S', priceCents: 449, maxWeightG: 1000, maxCm: [35, 25, 5] })
    expect(shop.rates.ageCheckCents).toBe(199)
    expect(sectionBase(shop, 'versand')).toEqual(shop.shipping)
  })

  it('explains the refusal to switch off the last option of a published shop', () => {
    expect(editorErrorResult('needs_option')).toMatchObject({ code: 'regel', message: 'Ein veröffentlichter Laden braucht Versand oder Abholung.' })
  })
})

describe('sectionBase', () => {
  const shop = shopFromState(state, () => '') as Shop
  it('uses the keys the database compares', () => {
    expect(sectionBase(shop, 'adresse')).toEqual({ street: 'Hauptstraße', houseNumber: '5', postalCode: '23552', city: 'Lübeck' })
    expect(sectionBase(shop, 'oeffnungszeiten')).toEqual({ openingHours: null, openingHoursNote: '' })
    expect(sectionBase(shop, 'kontakt')).toEqual({ publicPhone: '+49451123456', showPhone: false, publicEmail: '', showEmail: false })
  })
  it('has no base for sections without a form', () => {
    expect(sectionBase(shop, 'fotos')).toBeNull()
  })
})

describe('shopMediaPath', () => {
  const uid = '0b9a2c1e-1111-4222-8333-944455556666'
  const id = 'a1b2c3d4-1111-4222-8333-944455556666'
  it('builds a path in the own folder with the right ending', () => {
    expect(shopMediaPath(uid, 'image/png', id)).toBe(`${uid}/${id}.png`)
    expect(shopMediaPath(uid, 'image/jpeg', id)).toBe(`${uid}/${id}.jpg`)
    expect(SHOP_MEDIA_PATH.test(shopMediaPath(uid, 'image/webp', id))).toBe(true)
  })
  it('refuses foreign shapes', () => {
    expect(SHOP_MEDIA_PATH.test(`${uid}/../x.jpg`)).toBe(false)
    expect(SHOP_MEDIA_PATH.test(`${uid}/${id}.gif`)).toBe(false)
  })
})

describe('editor errors', () => {
  it('reads only the words of the shop functions', () => {
    expect(editorErrorWord({ code: 'P0001', message: 'gesperrt' })).toBe('gesperrt')
    expect(editorErrorWord({ code: '42501', message: 'permission denied' })).toBeNull()
    expect(editorErrorWord({ code: 'P0001', message: 'Some sentence' })).toBeNull()
  })

  it('turns them into messages', () => {
    expect(editorErrorResult('gesperrt')).toMatchObject({ ok: false, code: 'gesperrt' })
    expect(editorErrorResult('no_shop')).toMatchObject({ code: 'gesperrt' })
    expect(editorErrorResult('gallery_full')).toMatchObject({ code: 'regel', message: 'Du kannst höchstens 10 Fotos zeigen.' })
    expect(editorErrorResult('needs_photo')).toMatchObject({ message: 'Ein veröffentlichter Laden braucht mindestens ein Foto.' })
    expect(editorErrorResult('something_else')).toMatchObject({ code: 'failed' })
    expect(editorErrorResult('not_found', { goneMessage: 'Dieses Bild gibt es nicht mehr.' })).toMatchObject({
      code: 'conflict',
      message: 'Dieses Bild gibt es nicht mehr.',
    })
  })

  it('names what is missing for publishing', () => {
    const shop = shopFromState({ ...state, images: [] }, () => '')
    expect(editorErrorResult('missing', { shop }).message).toBe('Zum Veröffentlichen fehlt noch: Mindestens ein Foto als Titelbild.')
  })

  it('names the overlapping special day', () => {
    const shop = shopFromState(state, () => '')
    const entry = { kind: 'tag' as const, from: '2027-01-03', to: '2027-01-03', closed: true, ranges: [], note: '' }
    expect(editorErrorResult('special_overlap', { shop, today: state.today, entry }).message).toBe(
      'Dieses Datum überschneidet sich mit dem Urlaub Sa., 02.01.2027 bis Di., 05.01.2027.',
    )
  })
})
