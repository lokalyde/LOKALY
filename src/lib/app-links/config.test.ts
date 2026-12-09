import { describe, expect, it } from 'vitest'
import { appleAppSiteAssociation, assetLinks } from './config'

const FP = Array.from({ length: 32 }, (_, i) => (i + 16).toString(16).toUpperCase()).join(':')

describe('appleAppSiteAssociation', () => {
  it('lists both apps and only the e-mail link path', () => {
    const body = appleAppSiteAssociation('AB12CD34EF')!
    expect(body.applinks.details[0].appIDs).toEqual(['AB12CD34EF.de.lokaly.app', 'AB12CD34EF.de.lokaly.app.test'])
    expect(body.applinks.details[0].components).toHaveLength(1)
    expect(body.applinks.details[0].components[0]['/']).toBe('/auth/bestaetigen*')
  })
  it('is missing without a valid team id', () => {
    expect(appleAppSiteAssociation(undefined)).toBeNull()
    expect(appleAppSiteAssociation('kurz')).toBeNull()
  })
})

describe('assetLinks', () => {
  it('accepts comma-separated fingerprints, normalises case, drops invalid ones', () => {
    const body = assetLinks(` ${FP.toLowerCase()} , kaputt`)!
    expect(body).toHaveLength(2)
    expect(body[0].target.sha256_cert_fingerprints).toEqual([FP])
    expect(body.map((s) => s.target.package_name)).toEqual(['de.lokaly.app', 'de.lokaly.app.test'])
  })
  it('is missing without fingerprints', () => {
    expect(assetLinks(undefined)).toBeNull()
    expect(assetLinks('kaputt')).toBeNull()
  })
})
