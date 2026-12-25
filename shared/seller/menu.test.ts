import { describe, expect, it } from 'vitest'
import { isNew, menuEntries } from './menu'

const ids = (ctx: Parameters<typeof menuEntries>[0]) => menuEntries(ctx).map((e) => e.id)

describe('menuEntries', () => {
  it('offers sign-in, registration and selling to visitors', () => {
    expect(ids({ signedIn: false, seller: false, mode: 'einkaufen' })).toEqual(['anmelden', 'registrieren', 'verkaeufer-werden'])
  })
  it('offers "Verkäufer:in werden" to customers', () => {
    expect(ids({ signedIn: true, seller: false, mode: 'einkaufen' })).toEqual(['kontoeinstellungen', 'verkaeufer-werden', 'abmelden'])
  })
  it('offers the switch to the shop to sellers who are shopping', () => {
    expect(ids({ signedIn: true, seller: true, mode: 'einkaufen' })).toEqual(['kontoeinstellungen', 'zum-laden', 'abmelden'])
  })
  it('offers the switch back to shopping in the seller area', () => {
    expect(ids({ signedIn: true, seller: true, mode: 'laden' })).toEqual(['kontoeinstellungen', 'zum-einkaufen', 'abmelden'])
  })
  it('never shows the seller area to someone without the seller role', () => {
    expect(ids({ signedIn: true, seller: false, mode: 'laden' })).toEqual(['kontoeinstellungen', 'verkaeufer-werden', 'abmelden'])
  })
})

describe('isNew', () => {
  it('shows "Neu" up to and including the last day', () => {
    const entry = { id: 'kontoeinstellungen' as const, label: 'x', newUntil: '2027-02-01' }
    expect(isNew(entry, '2027-02-01')).toBe(true)
    expect(isNew(entry, '2027-02-02')).toBe(false)
    expect(isNew({ id: 'abmelden', label: 'x' }, '2027-01-01')).toBe(false)
  })
})
