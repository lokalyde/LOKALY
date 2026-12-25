import { EMPTY_PAYOUTS } from '../shop-editor/payouts'
import { EMPTY_RATES, EMPTY_SHIPPING } from '../shop-editor/shipping'
import type { Shop } from '../shop-editor/shop'

/** A complete, publishable shop for tests (only used by *.test.ts). */
export function testShop(patch: Partial<Shop> = {}): Shop {
  return {
    id: 's1',
    name: 'Töpferei Holm',
    street: 'Lindenstraße',
    houseNumber: '12',
    postalCode: '23701',
    city: 'Eutin',
    region: 'ostholstein',
    story: 'x'.repeat(150),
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
