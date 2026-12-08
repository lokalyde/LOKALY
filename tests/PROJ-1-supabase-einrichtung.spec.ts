import { expect, test } from '@playwright/test'

/**
 * PROJ-1 Supabase-Einrichtung – regression suite.
 * Runs against the TEST project only. Reads the public settings from .env.local
 * (never the secret key); no values are ever printed.
 */
try {
  process.loadEnvFile('.env.local')
} catch {
  // CI may provide the variables directly
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ''
const anonHeaders = { apikey: PUBLISHABLE_KEY, 'Content-Type': 'application/json' }

test.describe('Testumgebung im Browser', () => {
  test('zeigt den Hinweis "Testumgebung" oben auf der Seite', async ({ page }) => {
    await page.goto('/')
    const note = page.getByRole('note', { name: 'Hinweis zur Umgebung' })
    await expect(note).toBeVisible()
    await expect(note).toContainText('Testumgebung')
    await expect(note).toContainText('keine echten Bestellungen, Zahlungen oder Kundendaten')
  })

  test('Seite ist auf Deutsch und heißt LOKALY', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'de')
    await expect(page).toHaveTitle('LOKALY')
  })

  test('Hausschrift Lokaly Sans wird geladen', async ({ page }) => {
    await page.goto('/')
    const loaded = await page.evaluate(async () => {
      await document.fonts.ready
      const family = getComputedStyle(document.body).fontFamily
      return { family, ok: document.fonts.check('14px ' + family.split(',')[0]) }
    })
    expect(loaded.family.toLowerCase()).toContain('lokaly')
    expect(loaded.ok).toBe(true)
  })

  for (const width of [375, 768, 1440]) {
    test(`Hinweis passt ohne seitliches Scrollen auf ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/')
      const note = page.getByRole('note', { name: 'Hinweis zur Umgebung' })
      await expect(note).toBeVisible()
      const box = await note.boundingBox()
      expect(box?.width).toBeLessThanOrEqual(width)
      const overflow = await note.evaluate((el) => el.scrollWidth > el.clientWidth)
      expect(overflow).toBe(false)
    })
  }

  test('kein geheimer Schlüssel im Browser-Code', async ({ page }) => {
    const leaks: string[] = []
    page.on('response', async (res) => {
      const type = res.headers()['content-type'] ?? ''
      if (!/javascript|html|json/.test(type)) return
      const body = await res.text().catch(() => '')
      // Looks for actual key VALUES. The setting's name and the "sb_secret_" prefix check
      // inside supabase-js are harmless and appear in the browser code since PROJ-2.
      if (/sb_secret_[A-Za-z0-9_-]{8,}/.test(body)) leaks.push(res.url())
    })
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    expect(leaks).toEqual([])
  })
})

test.describe('Datenbank-Regeln für Besucher (ohne Anmeldung)', () => {
  test.skip(!SUPABASE_URL || !PUBLISHABLE_KEY, 'Supabase-Einstellungen fehlen')

  test('sieht nur die aktiven Regionen Lübeck und Ostholstein', async ({ request }) => {
    const res = await request.get(`${SUPABASE_URL}/rest/v1/regions?select=slug,name&order=sort_order`, { headers: anonHeaders })
    expect(res.status()).toBe(200)
    expect(await res.json()).toEqual([
      { slug: 'luebeck', name: 'Lübeck' },
      { slug: 'ostholstein', name: 'Ostholstein' },
    ])
  })

  test('kann keine Region anlegen', async ({ request }) => {
    const res = await request.post(`${SUPABASE_URL}/rest/v1/regions`, {
      headers: anonHeaders,
      data: { slug: 'e2e-angriff', name: 'Angriff' },
    })
    expect(res.status()).toBeGreaterThanOrEqual(400)
  })

  test('sieht keine Lösch-Planung und kein Löschprotokoll', async ({ request }) => {
    for (const table of ['trade_document_retention', 'trade_document_deletion_log']) {
      const res = await request.get(`${SUPABASE_URL}/rest/v1/${table}?select=*`, { headers: anonHeaders })
      if (res.ok()) expect(await res.json()).toEqual([])
      else expect(res.status()).toBeGreaterThanOrEqual(400)
    }
  })

  test('kann die Token-Prüfung der Aufräum-Aufgabe nicht aufrufen', async ({ request }) => {
    const res = await request.post(`${SUPABASE_URL}/rest/v1/rpc/verify_cleanup_token`, {
      headers: anonHeaders,
      data: { token: 'x'.repeat(64) },
    })
    expect(res.status()).toBeGreaterThanOrEqual(400)
  })

  test('kann keine Gewerbenachweise auflisten oder lesen', async ({ request }) => {
    const list = await request.post(`${SUPABASE_URL}/storage/v1/object/list/trade-documents`, {
      headers: { ...anonHeaders, Authorization: `Bearer ${PUBLISHABLE_KEY}` },
      data: { prefix: '', limit: 10 },
    })
    if (list.ok()) expect(await list.json()).toEqual([])
    else expect(list.status()).toBeGreaterThanOrEqual(400)

    const pub = await request.get(`${SUPABASE_URL}/storage/v1/object/public/trade-documents/irgendwas.pdf`)
    expect(pub.status()).toBeGreaterThanOrEqual(400)
  })

  test('kann keine Fotos hochladen', async ({ request }) => {
    const res = await request.post(`${SUPABASE_URL}/storage/v1/object/public-media/e2e/angriff.png`, {
      headers: { apikey: PUBLISHABLE_KEY, Authorization: `Bearer ${PUBLISHABLE_KEY}`, 'Content-Type': 'image/png' },
      data: Buffer.from('x'),
    })
    expect(res.status()).toBeGreaterThanOrEqual(400)
  })

  test('Aufräum-Funktion lehnt Aufrufe ohne gültigen Schlüssel ab', async ({ request }) => {
    const fn = `${SUPABASE_URL}/functions/v1/cleanup-trade-documents`
    expect((await request.post(fn, { headers: { 'x-cleanup-token': 'falsch' } })).status()).toBe(401)
    expect((await request.post(fn, { headers: { 'x-cleanup-token': 'y'.repeat(64) } })).status()).toBe(401)
    expect((await request.get(fn)).status()).toBe(405)
  })
})
