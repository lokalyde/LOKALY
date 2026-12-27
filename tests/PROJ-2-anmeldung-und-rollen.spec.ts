import crypto from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * PROJ-2 Anmeldung und Rollen – regression suite.
 * Runs against the TEST project only. Creates temporary accounts through the
 * admin API (secret key from .env.local, never printed) and deletes them afterwards.
 * E-mail links are generated with the admin API, so no real mail is needed.
 * Not covered here (needs dashboard setup): real e-mail delivery, Apple/Google.
 */
try {
  process.loadEnvFile('.env.local')
} catch {
  // CI may provide the variables directly
}

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
const PUB = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ''
const SECRET = process.env.SUPABASE_SECRET_KEY ?? ''
const IS_TEST = process.env.NEXT_PUBLIC_APP_ENV === 'test'

const run = Date.now().toString(36)
const password = 'Qa-' + crypto.randomUUID()
const mail = (name: string) => `qa-e2e-${name}-${run}@example.com`

let admin: SupabaseClient
const created: string[] = []

const publicClient = () => createClient(URL_, PUB, { auth: { persistSession: false, autoRefreshToken: false } })

async function makeUser(name: string, opts: { firstName?: string; confirmed?: boolean; roles?: string[] } = {}) {
  const { data, error } = await admin.auth.admin.createUser({
    email: mail(name),
    password,
    email_confirm: opts.confirmed ?? true,
    user_metadata: { first_name: opts.firstName ?? 'Testa' },
    app_metadata: opts.roles ? { roles: opts.roles } : {},
  })
  if (error) throw error
  created.push(data.user.id)
  return data.user
}

async function signIn(page: Page, email: string, pw = password) {
  await page.goto('/anmelden')
  await page.getByLabel('E-Mail-Adresse').fill(email)
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByLabel('Passwort', { exact: true }).fill(pw)
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
}

const SECURITY = '/konto/einstellungen/anmeldung-und-sicherheit'

/** PROJ-53: opens a row of the account settings ("Bearbeiten", "Ändern", "Loslegen" …). */
async function openRow(page: Page, label: string) {
  const row = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: label, exact: true }) })
  await row.getByRole('button', { expanded: false }).click()
  return row
}

/** Our own alerts (Next.js adds a hidden route announcer with the same role). */
const alerts = (page: Page) => page.locator('[role=alert]:not(#__next-route-announcer__)')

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

// ---------------------------------------------------------------------------
// Pages without an account (run in every browser project)
// ---------------------------------------------------------------------------

test.describe('Anmelde-Seiten ohne Konto', () => {
  test('Kopfzeile bietet „Anmelden“ an', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('link', { name: 'Anmelden oder registrieren' })).toBeVisible()
  })

  test('Registrierung: Pflichtfelder werden verständlich geprüft, Eingaben bleiben erhalten', async ({ page }) => {
    await page.goto('/registrieren')
    await page.getByLabel('E-Mail-Adresse').fill('neu@example.com')
    await page.getByRole('button', { name: 'Weiter' }).click()
    await page.getByRole('button', { name: 'Konto anlegen' }).click()
    await expect(page.getByText('Bitte gib deinen Vornamen ein.')).toBeVisible()
    await page.getByLabel('Vorname').fill('Sina')
    await page.getByLabel('Passwort', { exact: true }).fill('kurz')
    await page.getByRole('button', { name: 'Konto anlegen' }).click()
    await expect(page.getByText('Das Passwort muss mindestens 8 Zeichen lang sein.')).toBeVisible()
    await expect(page.getByLabel('Vorname')).toHaveValue('Sina')
    await expect(page.getByLabel('Vorname')).toHaveAttribute('maxlength', '50')
    await expect(page.getByRole('link', { name: 'Datenschutzerklärung' })).toBeVisible()
  })

  test('Abgebrochene Apple/Google-Anmeldung führt ohne Fehlermeldung zur Anmeldeseite', async ({ page }) => {
    await page.goto('/auth/callback?error=access_denied')
    await expect(page).toHaveURL(/\/anmelden$/)
    await expect(alerts(page)).toHaveCount(0)
  })

  test('Ungültiger E-Mail-Link zeigt eine verständliche Seite mit neuem Link', async ({ page }) => {
    await page.goto('/auth/bestaetigen?token_hash=ungueltig&type=email')
    await expect(page).toHaveURL(/\/auth\/fehler/)
    await expect(page.getByRole('heading', { name: 'Dieser Link funktioniert nicht mehr' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Neuen Link zum Zurücksetzen anfordern' })).toBeVisible()
  })

  test('Geschützte Seite leitet zur Anmeldung mit Rücksprung-Ziel', async ({ page }) => {
    await page.goto('/konto/einstellungen')
    await expect(page).toHaveURL(/\/anmelden\?weiter=%2Fkonto%2Feinstellungen/)
  })

  for (const width of [375, 768, 1440]) {
    test(`Anmelde-Seiten ohne seitliches Scrollen auf ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      for (const path of ['/anmelden', '/registrieren', '/passwort-vergessen', '/auth/fehler', '/registrieren/fast-geschafft']) {
        await page.goto(path)
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
        expect(overflow, path).toBe(false)
      }
    })
  }

  // Main buttons are Ink since 2026-12-22 (decision of the founder); Tealy stays the accent.
  test('Hauptknopf in Ink, Hausschrift Lokaly Sans', async ({ page }) => {
    await page.goto('/anmelden')
    const button = page.getByRole('button', { name: 'Weiter' })
    await expect(button).toHaveCSS('background-color', 'rgb(34, 34, 34)')
    const font = await button.evaluate((el) => getComputedStyle(el).fontFamily.toLowerCase())
    expect(font).toContain('lokaly')
  })
})

// ---------------------------------------------------------------------------
// Flows with temporary accounts (Chrome only: keeps sign-ins below the
// Supabase limit of about 30 per 5 minutes per IP)
// ---------------------------------------------------------------------------

test.describe('Konten, Rollen und Sicherheit', () => {
  test.describe.configure({ mode: 'serial' })
  test.skip(({ browserName }) => browserName !== 'chromium', 'Konto-Abläufe nur in Chrome (Anmelde-Limit)')
  test.skip(!URL_ || !PUB || !SECRET || !IS_TEST, 'Nur gegen das Testprojekt mit Einstellungen in .env.local')

  test.beforeAll(() => {
    admin = createClient(URL_, SECRET, { auth: { persistSession: false, autoRefreshToken: false } })
  })

  test.afterAll(async () => {
    for (const id of created) await admin.auth.admin.deleteUser(id).catch(() => undefined)
  })

  test('Falsche Zugangsdaten: dieselbe neutrale Meldung für bekannte und unbekannte Adressen', async ({ page }) => {
    const user = await makeUser('falsch')
    await signIn(page, user.email!, 'falsch-falsch')
    await expect(alerts(page)).toHaveText('E-Mail oder Passwort ist falsch.')
    await signIn(page, mail('gibt-es-nicht'), 'falsch-falsch')
    await expect(alerts(page)).toHaveText('E-Mail oder Passwort ist falsch.')
  })

  test('Unbestätigtes Konto: keine Anmeldung, Hinweis und „erneut senden“', async ({ page }) => {
    const user = await makeUser('unbestaetigt', { confirmed: false })
    await signIn(page, user.email!)
    await expect(alerts(page)).toContainText('Bitte bestätige zuerst deine E-Mail-Adresse.')
    await expect(page.getByRole('button', { name: /erneut senden/i })).toBeVisible()
    await expect(page).toHaveURL(/\/anmelden/)
  })

  test('Bestätigungs-Link bestätigt die Adresse und meldet an – auch auf einem anderen Gerät', async ({ page }) => {
    const user = await makeUser('link', { confirmed: false })
    const { data, error } = await admin.auth.admin.generateLink({ type: 'signup', email: user.email!, password })
    expect(error).toBeNull()
    await page.goto(`/auth/bestaetigen?token_hash=${data.properties!.hashed_token}&type=email`)
    await expect(page).toHaveURL(/willkommen=1/)
    await expect(page.getByRole('link', { name: 'Mein Konto' })).toBeVisible()
    const { data: after } = await admin.auth.admin.getUserById(user.id)
    expect(after.user?.email_confirmed_at).toBeTruthy()
  })

  test('Neues Konto: Profil mit Vorname, Rolle Kunde', async () => {
    const user = await makeUser('profil', { firstName: '  Paula ' })
    const { data } = await admin.from('profiles').select('first_name').eq('id', user.id).single()
    expect(data?.first_name).toBe('Paula')
    expect(user.app_metadata.roles ?? []).toEqual([])
  })

  test('Anmelden, angemeldet bleiben, zurück zur gewünschten Seite, Abmelden', async ({ page }) => {
    const user = await makeUser('anmelden', { firstName: 'Jana' })
    await page.goto('/konto/einstellungen')
    await page.getByLabel('E-Mail-Adresse').fill(user.email!)
    await page.getByRole('button', { name: 'Weiter' }).click()
    await page.getByLabel('Passwort', { exact: true }).fill(password)
    await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
    await expect(page).toHaveURL(/\/konto\/einstellungen/)
    // PROJ-53: "Persönliche Daten" shows the first name in its row
    const row = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'Vorname', exact: true }) })
    await expect(row).toContainText('Jana')
    await page.goto('/')
    await page.reload()
    await expect(page.getByRole('link', { name: 'Mein Konto' })).toHaveText('J')
    await page.getByRole('button', { name: 'Menü' }).click()
    // PROJ-52: the menu is a side sheet; "Abmelden" is a button there
    await page.getByRole('dialog').getByRole('button', { name: 'Abmelden' }).click()
    await expect(page.getByRole('link', { name: 'Anmelden oder registrieren' })).toBeVisible()
  })

  test('Passwort-Link führt zu „neues Passwort“ und das neue Passwort gilt', async ({ page }) => {
    const user = await makeUser('reset')
    const { data } = await admin.auth.admin.generateLink({ type: 'recovery', email: user.email! })
    await page.goto(`/auth/bestaetigen?token_hash=${data.properties!.hashed_token}&type=recovery`)
    await expect(page).toHaveURL(/\/passwort-neu/)
    await page.getByPlaceholder('Neues Passwort').fill(password + 'N')
    await page.getByRole('button', { name: 'Passwort speichern' }).click()
    await expect(page).toHaveURL(/passwort=neu/)
    expect((await publicClient().auth.signInWithPassword({ email: user.email!, password: password + 'N' })).error).toBeNull()
  })

  test('Passwort ändern verlangt das bisherige Passwort', async ({ page }) => {
    const user = await makeUser('pwchange')
    await signIn(page, user.email!)
    await expect(page).toHaveURL('/')
    await page.goto(SECURITY)
    await openRow(page, 'Passwort')
    await page.getByLabel('Bisheriges Passwort').fill('nicht-richtig')
    await page.getByLabel('Neues Passwort').fill(password + 'X')
    await page.getByRole('button', { name: 'Passwort ändern' }).click()
    await expect(page.getByText('Das bisherige Passwort stimmt nicht.')).toBeVisible()
    await page.getByLabel('Bisheriges Passwort').fill(password)
    await page.getByRole('button', { name: 'Passwort ändern' }).click()
    // PROJ-53: the row closes and shows "Gespeichert"; the new password works
    await expect(page.getByRole('status').filter({ hasText: 'Gespeichert' })).toBeVisible()
    expect((await publicClient().auth.signInWithPassword({ email: user.email!, password: password + 'X' })).error).toBeNull()
  })

  test('Profile: jeder sieht und ändert nur sein eigenes; Rollen kann niemand selbst setzen', async () => {
    const a = await makeUser('rls-a')
    const b = await makeUser('rls-b', { firstName: 'Bert' })
    const client = publicClient()
    await client.auth.signInWithPassword({ email: a.email!, password })
    const { data: rows } = await client.from('profiles').select('id')
    expect(rows).toEqual([{ id: a.id }])
    const { data: changed } = await client.from('profiles').update({ first_name: 'Hack' }).eq('id', b.id).select('id')
    expect(changed).toEqual([])
    expect((await client.from('profiles').insert({ id: crypto.randomUUID(), first_name: 'X' })).error).not.toBeNull()
    expect((await client.from('profiles').update({ first_name: 'x'.repeat(51) }).eq('id', a.id)).error).not.toBeNull()
    await client.auth.updateUser({ data: { roles: ['admin'] } })
    await client.auth.refreshSession()
    const { data: still } = await client.from('profiles').select('id')
    expect(still).toHaveLength(1)
    const anon = await publicClient().from('profiles').select('id')
    expect(anon.data ?? []).toEqual([])
  })

  test('Admin: ohne zweiten Faktor keine Rechte, muss ihn einrichten; danach Admin-Rechte', async ({ page }) => {
    test.setTimeout(120_000)
    const user = await makeUser('admin', { roles: ['admin'] })
    const other = await makeUser('admin-sieht')
    // Database: role alone (aal1) is not enough
    const client = publicClient()
    await client.auth.signInWithPassword({ email: user.email!, password })
    expect((await client.from('profiles').select('id').eq('id', other.id)).data).toEqual([])
    // Web: forced to set up two-factor first
    await signIn(page, user.email!)
    await expect(page).toHaveURL(/zwei-faktor-einrichten/)
    await page.goto('/konto/einstellungen')
    await expect(page).toHaveURL(/zwei-faktor-einrichten/)
    await page.getByRole('button', { name: 'Jetzt einrichten' }).click()
    const secret = (await page.locator('code').filter({ hasText: /^[A-Z2-7]{16,}$/ }).first().textContent())!.trim()
    // Six boxes; the code is sent by itself after the last digit.
    await page.getByLabel('Code', { exact: true }).fill(totp(secret))
    await expect(page).toHaveURL('/')
    await page.goto(SECURITY)
    await openRow(page, 'Zwei-Faktor-Anmeldung')
    await expect(page.getByText(/kann nicht ausgeschaltet werden/)).toBeVisible()
    await expect(page.getByText(/Admin-Konten können nicht selbst gelöscht werden/)).toBeVisible()
    // Database: with the code (aal2) the admin rules apply
    const fresh = publicClient()
    await fresh.auth.signInWithPassword({ email: user.email!, password })
    const { data: factors } = await fresh.auth.mfa.listFactors()
    const factor = factors!.totp[0]
    await new Promise((r) => setTimeout(r, 31_000)) // a TOTP code can only be used once
    expect((await fresh.auth.mfa.challengeAndVerify({ factorId: factor.id, code: totp(secret) })).error).toBeNull()
    expect((await fresh.from('profiles').select('id').eq('id', other.id)).data).toEqual([{ id: other.id }])
  })

  test('Kunde schaltet Zwei-Faktor ein; danach wird der Code abgefragt; Ausschalten nur mit Code', async ({ page }) => {
    test.setTimeout(150_000)
    const user = await makeUser('kunde-2fa')
    await signIn(page, user.email!)
    await expect(page).toHaveURL('/')
    await page.goto(SECURITY)
    await openRow(page, 'Zwei-Faktor-Anmeldung')
    await page.getByRole('button', { name: 'Zwei-Faktor-Anmeldung einrichten' }).click()
    const secret = (await page.locator('code').filter({ hasText: /^[A-Z2-7]{16,}$/ }).first().textContent())!.trim()
    // Six boxes; the code is sent by itself after the last digit.
    await page.getByLabel('Code', { exact: true }).fill(totp(secret))
    await expect(page.getByText('Zwei-Faktor-Anmeldung ist aktiv')).toBeVisible()
    await page.context().clearCookies()
    await signIn(page, user.email!)
    await expect(page).toHaveURL(/\/anmelden\/code/)
    await page.goto(SECURITY)
    await expect(page).toHaveURL(/\/anmelden\/code/)
    await new Promise((r) => setTimeout(r, 31_000)) // a TOTP code can only be used once
    await page.getByLabel(/Code/).fill(totp(secret))
    await expect(page).toHaveURL(/\/konto\/einstellungen/)
    if (!page.url().includes(SECURITY)) await page.goto(SECURITY)
    await openRow(page, 'Zwei-Faktor-Anmeldung')
    // Switching it off needs a current code; a wrong one is refused
    const dialog = page.getByRole('dialog')
    await expect(async () => {
      await page.getByRole('button', { name: 'Ausschalten' }).click()
      await expect(dialog).toBeVisible({ timeout: 1000 })
    }).toPass()
    await dialog.getByLabel('Code').fill('000000')
    await dialog.getByRole('button', { name: 'Ausschalten' }).click()
    await expect(dialog.getByRole('alert')).toBeVisible()
    await new Promise((r) => setTimeout(r, 31_000))
    await dialog.getByLabel('Code').fill(totp(secret))
    await dialog.getByRole('button', { name: 'Ausschalten' }).click()
    await expect(page.getByRole('button', { name: 'Zwei-Faktor-Anmeldung einrichten' }).or(page.getByText('Nicht eingerichtet'))).toBeVisible()
  })

  test('Konto löschen: falsches Passwort abgelehnt; mit Passwort gelöscht, Gewerbenachweis eingeplant', async ({ page }) => {
    const user = await makeUser('loeschen')
    const path = `${user.id}/gewerbeschein.pdf`
    await admin.storage.from('trade-documents').upload(path, Buffer.from('%PDF-1.4 e2e'), { contentType: 'application/pdf' })
    try {
      await signIn(page, user.email!)
      await expect(page).toHaveURL('/')
      await page.goto(SECURITY)
      await page.getByRole('button', { name: 'Konto löschen' }).click()
      await page.getByLabel('Passwort zur Bestätigung').fill('ganz-falsch-123')
      await page.getByRole('button', { name: 'Endgültig löschen' }).click()
      await expect(page.getByText('Das Passwort stimmt nicht.')).toBeVisible()
      await page.getByLabel('Passwort zur Bestätigung').fill(password)
      await page.getByRole('button', { name: 'Endgültig löschen' }).click()
      await expect(page).toHaveURL(/konto=geloescht/)
      expect((await admin.auth.admin.getUserById(user.id)).error).not.toBeNull()
      expect((await admin.from('profiles').select('id').eq('id', user.id)).data).toEqual([])
      const { data: plan } = await admin.from('trade_document_retention').select('reason').eq('storage_path', path).single()
      expect(plan?.reason).toBe('account_closed')
      await page.goto('/konto/einstellungen')
      await expect(page).toHaveURL(/\/anmelden/)
    } finally {
      await admin.storage.from('trade-documents').remove([path])
      await admin.from('trade_document_retention').delete().eq('storage_path', path)
    }
  })

  test('Admin-Konto kann sich nicht löschen (Prüfung auf dem Server)', async ({ page }) => {
    const user = await makeUser('admin-loeschen')
    await signIn(page, user.email!)
    await expect(page).toHaveURL('/')
    await page.goto(SECURITY)
    await admin.auth.admin.updateUserById(user.id, { app_metadata: { roles: ['admin'] } })
    await page.getByRole('button', { name: 'Konto löschen' }).click()
    await page.getByLabel('Passwort zur Bestätigung').fill(password)
    await page.getByRole('button', { name: 'Endgültig löschen' }).click()
    await expect(alerts(page)).toContainText('Admin-Konten können nicht selbst gelöscht werden')
    expect((await admin.auth.admin.getUserById(user.id)).error).toBeNull()
  })
})
