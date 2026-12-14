import crypto from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * PROJ-4 Admin-Panel: Grundgerüst – regression suite.
 * Runs against the TEST project only, with temporary accounts (admin API, secret
 * key from .env.local, never printed), deleted afterwards.
 * Needs the dev server with ADMIN_HOST=admin.localhost (admin panel at
 * http://admin.localhost:3000); skipped otherwise.
 */
try {
  process.loadEnvFile('.env.local')
} catch {
  // CI may provide the variables directly
}

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
const SECRET = process.env.SUPABASE_SECRET_KEY ?? ''
const IS_TEST = process.env.NEXT_PUBLIC_APP_ENV === 'test'
const ADMIN = (process.env.ADMIN_URL ?? 'http://admin.localhost:3000').replace(/\/$/, '')
const SHOP = 'http://localhost:3000'

const run = Date.now().toString(36)
const password = 'Qa-' + crypto.randomUUID()
const mail = (name: string) => `qa-admin-${name}-${run}@example.com`

let admin: SupabaseClient
const created: string[] = []

async function makeUser(name: string, opts: { roles?: string[]; firstName?: string } = {}) {
  const { data, error } = await admin.auth.admin.createUser({
    email: mail(name),
    password,
    email_confirm: true,
    user_metadata: { first_name: opts.firstName ?? 'Testa' },
    app_metadata: opts.roles ? { roles: opts.roles } : {},
  })
  if (error) throw error
  created.push(data.user.id)
  return data.user
}

function totp(secret: string) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let bits = ''
  for (const c of secret.replace(/=+$/, '').toUpperCase()) bits += alphabet.indexOf(c).toString(2).padStart(5, '0')
  const key = Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)))
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)))
  const h = crypto.createHmac('sha1', key).update(counter).digest()
  const o = h[h.length - 1] & 15
  return ((h.readUInt32BE(o) & 0x7fffffff) % 1e6).toString().padStart(6, '0')
}

async function adminSignIn(page: Page, email: string, path = '/') {
  await page.goto(ADMIN + path)
  await page.getByLabel('E-Mail-Adresse').fill(email)
  await page.getByLabel('Passwort', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
}

/** Sets up two-factor on the admin address and returns the secret. */
async function setUpSecondFactor(page: Page) {
  await expect(page).toHaveURL(/\/zwei-faktor-einrichten/)
  await expect(page.getByRole('heading', { name: 'QR-Code scannen' })).toBeVisible()
  await expect(page.getByAltText('QR-Code zum Einrichten der Authenticator-App')).toBeVisible({ timeout: 15_000 })
  const key = page.getByLabel('Schlüssel', { exact: true })
  // The page may still be loading its scripts: open the key until it appears.
  await expect(async () => {
    await page.getByRole('button', { name: /Schlüssel anzeigen/ }).click({ timeout: 2000 })
    await expect(key).toBeVisible({ timeout: 2000 })
  }).toPass({ timeout: 30_000 })
  const secret = (await key.textContent())!.replace(/\s/g, '')
  // Six digits send the code by themselves.
  await page.getByLabel('6-stelliger Code').fill(totp(secret))
  return secret
}

const alerts = (page: Page) => page.locator('[role=alert]:not(#__next-route-announcer__)')

test.describe.configure({ mode: 'serial' })

test.beforeAll(async ({ request }) => {
  test.skip(!IS_TEST || !URL_ || !SECRET, 'Nur gegen das Testprojekt (NEXT_PUBLIC_APP_ENV=test) mit geheimem Schlüssel')
  const res = await request.get(ADMIN + '/anmelden', { maxRedirects: 0 }).catch(() => null)
  test.skip(!res || res.status() !== 200, `Admin-Panel nicht erreichbar unter ${ADMIN} (Dev-Server mit ADMIN_HOST=admin.localhost starten)`)
  admin = createClient(URL_, SECRET, { auth: { persistSession: false, autoRefreshToken: false } })
})

test.afterAll(async () => {
  // Log entries of the temporary accounts (allowed in the test project only), then the accounts.
  if (created.length) await admin?.rpc('delete_test_audit_entries', { p_admin_ids: created })
  for (const id of created) await admin?.auth.admin.deleteUser(id).catch(() => undefined)
})

async function logActions(userId: string) {
  const { data, error } = await admin.from('admin_audit_log').select('action, area, admin_name, environment, retention').eq('admin_id', userId).order('at')
  if (error) throw error
  return data
}

test('Shop-Adresse: Admin-Bereich existiert dort nicht, Shop-Kopfzeile bleibt', async ({ page }) => {
  const res = await page.goto(SHOP + '/admin')
  expect(res?.status()).toBe(404)
  expect((await page.goto(SHOP + '/admin/protokoll'))?.status()).toBe(404)
  await page.goto(SHOP + '/')
  await expect(page.getByRole('link', { name: 'Anmelden oder registrieren' })).toBeVisible()
})

test('Ohne Anmeldung: jede Admin-Seite führt zur schlichten Admin-Anmeldung; Schutz-Anweisungen gesetzt', async ({ page, request }) => {
  await page.goto(ADMIN + '/protokoll')
  await expect(page).toHaveURL(ADMIN + '/anmelden?weiter=%2Fprotokoll')
  await expect(page.getByRole('heading', { name: 'Admin-Bereich' })).toBeVisible()
  await expect(page.getByText('Testumgebung', { exact: true })).toBeVisible()
  await expect(page.getByText(/Konto anlegen|Mit Google|Mit Apple/)).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Passwort vergessen?' })).toHaveAttribute('href', SHOP + '/passwort-vergessen')
  const res = await request.get(ADMIN + '/anmelden')
  expect(res.headers()['x-robots-tag']).toContain('noindex')
  expect(res.headers()['x-frame-options']).toBe('DENY')
  expect(res.headers()['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(await (await request.get(ADMIN + '/robots.txt')).text()).toContain('Disallow: /')
})

test('Falsche Zugangsdaten: neutrale Meldung', async ({ page }) => {
  await page.goto(ADMIN + '/anmelden')
  await page.getByLabel('E-Mail-Adresse').fill(mail('gibtsnicht'))
  await page.getByLabel('Passwort', { exact: true }).fill('falsch-falsch-falsch')
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
  await expect(alerts(page)).toHaveText('E-Mail oder Passwort ist falsch.')
})

test('Konto ohne Admin-Rolle: „Kein Zugang“, danach nicht angemeldet', async ({ page }) => {
  const user = await makeUser('kunde')
  await adminSignIn(page, user.email!)
  await expect(page).toHaveURL(/\/anmelden\?hinweis=kein-zugang/)
  await expect(alerts(page)).toContainText('Für dieses Konto gibt es keinen Zugang zum Admin-Bereich.')
  await page.goto(ADMIN + '/')
  await expect(page).toHaveURL(ADMIN + '/anmelden')
  // Logged as rejected
  expect((await logActions(user.id)).map((e) => e.action)).toContain('Anmeldung abgewiesen (keine Admin-Rolle)')
  // A normal account cannot read the admin log through the API
  const customer = createClient(URL_, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '', { auth: { persistSession: false } })
  await customer.auth.signInWithPassword({ email: user.email!, password })
  const { data: visible } = await customer.from('admin_audit_log').select('id')
  expect(visible ?? []).toHaveLength(0)
})

test('Protokoll ist unveränderlich: Ändern und Löschen werden abgelehnt, auch mit geheimem Schlüssel', async () => {
  const { data: row } = await admin.from('admin_audit_log').select('id').limit(1).maybeSingle()
  test.skip(!row, 'Noch kein Eintrag vorhanden')
  const upd = await admin.from('admin_audit_log').update({ action: 'geändert' }).eq('id', row!.id)
  expect(upd.error).not.toBeNull()
  const del = await admin.from('admin_audit_log').delete().eq('id', row!.id)
  expect(del.error).not.toBeNull()
  const ins = await admin.from('admin_audit_log').insert({ admin_name: 'x', area: 'test', action: 'x', environment: 'test', delete_after: new Date().toISOString() })
  expect(ins.error).not.toBeNull()
})

test('Rolle entzogen: die Datenbank gibt sofort keine Admin-Daten mehr heraus', async () => {
  const user = await makeUser('entzug', { roles: ['admin'], firstName: 'Eva' })
  const client = createClient(URL_, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '', { auth: { persistSession: false, autoRefreshToken: false } })
  await client.auth.signInWithPassword({ email: user.email!, password })
  const { data: factor } = await client.auth.mfa.enroll({ factorType: 'totp' })
  expect((await client.auth.mfa.challengeAndVerify({ factorId: factor!.id, code: totp(factor!.totp.secret) })).error).toBeNull()
  await admin.rpc('log_admin_sign_in_rejected', { p_user_id: user.id }) // at least one entry
  expect((await client.from('admin_audit_log').select('id')).data?.length).toBeGreaterThan(0)
  // Same sign-in (token still says "admin"), role removed on the account
  await admin.auth.admin.updateUserById(user.id, { app_metadata: { roles: [] } })
  expect((await client.from('admin_audit_log').select('id')).data ?? []).toHaveLength(0)
})

test('Admin: Zwei-Faktor einrichten, Start, Menü, Protokoll, unbekannte Seite, Abmelden; Shop bleibt getrennt', async ({ page }) => {
  test.setTimeout(150_000)
  const user = await makeUser('admin', { roles: ['admin'], firstName: 'Ada' })
  await adminSignIn(page, user.email!)
  const secret = await setUpSecondFactor(page)
  await expect(page).toHaveURL(ADMIN + '/')
  await expect(page.getByRole('heading', { name: 'Hallo Ada' })).toBeVisible()
  // Since PROJ-6 the start page shows open tasks instead of the welcome text
  await expect(page.getByRole('region', { name: 'Offene Aufgaben' }).getByRole('link', { name: /^Verkäufer:innen prüfen/ })).toBeVisible()
  const menu = page.getByRole('navigation', { name: 'Admin-Menü' })
  await expect(menu.getByRole('link', { name: 'Start' })).toHaveAttribute('aria-current', 'page')
  await menu.getByRole('link', { name: 'Protokoll' }).click()
  await expect(page).toHaveURL(ADMIN + '/protokoll')
  await expect(page.getByRole('heading', { name: 'Protokoll' })).toBeVisible()
  // The sign-in itself is the first entry
  await expect(page.getByRole('cell', { name: 'Angemeldet', exact: true }).first()).toBeVisible()
  await expect(page.getByRole('cell', { name: 'Ada' }).first()).toBeVisible()
  const first = (await logActions(user.id))[0]
  expect(first).toMatchObject({ action: 'Angemeldet', area: 'anmeldung', admin_name: 'Ada', environment: 'test', retention: 'standard' })
  // Date range check
  await page.getByLabel('Von').fill('2027-02-10')
  await page.getByLabel('Bis').fill('2027-02-01')
  await expect(alerts(page)).toHaveText('„Von“ muss vor „Bis“ liegen.')
  // An impossible range is not applied
  await expect(page).not.toHaveURL(/bis=/)
  // The valid "Von" is applied on its own; wait for it (WebKit is slower) before navigating away
  await expect(page).toHaveURL(/von=2027-02-10/)
  // A page number beyond the end goes to the last page; invalid filter values are ignored
  await page.goto(ADMIN + '/protokoll?seite=99999')
  await expect(page).toHaveURL(ADMIN + '/protokoll')
  await expect(page.getByRole('cell', { name: 'Angemeldet', exact: true }).first()).toBeVisible()
  await page.goto(ADMIN + '/protokoll?admin=keine-id&bereich=%27%3Bdrop')
  await expect(page.getByRole('combobox', { name: 'Admin' })).toHaveText('Alle Admins')
  await expect(page.getByRole('combobox', { name: 'Bereich' })).toHaveText('Alle Bereiche')
  // Unknown page
  const res = await page.goto(ADMIN + '/gibt-es-nicht')
  expect(res?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Seite nicht gefunden' })).toBeVisible()
  // Shop is a separate sign-in
  await page.goto(SHOP + '/')
  await expect(page.getByRole('link', { name: 'Anmelden oder registrieren' })).toBeVisible()
  // Sign out
  await page.goto(ADMIN + '/')
  await page.getByRole('button', { name: 'Menü öffnen' }).click()
  await page.getByRole('menuitem', { name: 'Abmelden' }).click()
  await expect(page).toHaveURL(/\/anmelden\?hinweis=abgemeldet/)
  await expect(page.getByText('Du bist abgemeldet.')).toBeVisible()
  expect((await logActions(user.id)).map((e) => e.action)).toContain('Abgemeldet')
  // Next sign-in asks for the code and returns to the page asked for
  await new Promise((r) => setTimeout(r, 31_000)) // a TOTP code can only be used once
  await adminSignIn(page, user.email!, '/protokoll')
  await expect(page).toHaveURL(/\/anmelden\/code\?weiter=%2Fprotokoll/)
  await page.goto(ADMIN + '/')
  await expect(page).toHaveURL(/\/anmelden\/code/)
  await expect(page.getByRole('button', { name: 'Bestätigen' })).toBeVisible()
  await page.getByLabel('6-stelliger Code').fill(totp(secret))
  await expect(page).toHaveURL(ADMIN + '/')

  // 8 hours without activity: the next page signs out and remembers where the admin was
  await page.goto(ADMIN + '/protokoll')
  const { error } = await admin
    .from('admin_sessions')
    .update({ last_seen_at: new Date(Date.now() - 9 * 3600_000).toISOString() })
    .eq('user_id', user.id)
    .is('ended_at', null)
  expect(error).toBeNull()
  await page.reload()
  await expect(page).toHaveURL(/\/anmelden\?hinweis=abgelaufen&weiter=%2Fprotokoll/)
  await expect(page.getByText('Du wurdest nach 8 Stunden ohne Aktivität abgemeldet.', { exact: false })).toBeVisible()
  await page.goto(ADMIN + '/')
  await expect(page).toHaveURL(ADMIN + '/anmelden')
  expect((await logActions(user.id)).map((e) => e.action)).toContain('Abgemeldet nach 8 Stunden ohne Aktivität')
})

test('Anmeldung im Shop gilt nicht im Admin-Bereich', async ({ page }) => {
  const user = await makeUser('shop-admin', { roles: ['admin'] })
  await page.goto(SHOP + '/anmelden')
  await page.getByLabel('E-Mail-Adresse').fill(user.email!)
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByLabel('Passwort', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
  await expect(page).toHaveURL(/zwei-faktor-einrichten/)
  await page.goto(ADMIN + '/')
  await expect(page).toHaveURL(ADMIN + '/anmelden')
})
