import crypto from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * PROJ-3 Expo-App-Grundgerüst – regression suite (npm run test:e2e:app).
 * Runs the app's web preview at phone size against the TEST project only.
 * Temporary accounts are created via the admin API (secret key from .env.local,
 * never printed) and deleted afterwards. E-mail links come from the admin API.
 * Not covered here (native only, checked on phones): Apple/Google sheets,
 * app links from e-mails, notch/navigation bar, store update gate.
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
const mail = (name: string) => `qa-app-${name}-${run}@example.com`

let admin: SupabaseClient
const created: string[] = []

async function makeUser(name: string, opts: { roles?: string[]; confirmed?: boolean; firstName?: string } = {}) {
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

/** Opens a screen and waits until the app is ready (test notice visible). */
async function open(page: Page, path: string) {
  await page.goto(path)
  await page.getByText('Testumgebung', { exact: true }).waitFor({ timeout: 180_000 })
}

/** Signs in the way people do: Konto tab → "Anmelden oder registrieren". */
async function signIn(page: Page, email: string, pw = password) {
  await open(page, '/konto')
  await page.getByRole('button', { name: 'Anmelden oder registrieren' }).click()
  await page.getByLabel('E-Mail-Adresse').fill(email)
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByLabel('Passwort', { exact: true }).fill(pw)
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
}

async function signOut(page: Page) {
  await page.getByRole('tab', { name: 'Konto' }).click()
  await page.getByRole('button', { name: 'Abmelden' }).click()
  await expect(page.getByRole('heading', { name: 'Schön, dass du da bist' })).toBeVisible()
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

const tabs = (page: Page) => page.getByRole('tab')

test.beforeAll(() => {
  test.skip(!IS_TEST || !URL_ || !SECRET, 'Nur gegen das Testprojekt (NEXT_PUBLIC_APP_ENV=test) mit geheimem Schlüssel')
  admin = createClient(URL_, SECRET, { auth: { persistSession: false, autoRefreshToken: false } })
})

test.afterAll(async () => {
  for (const id of created) await admin?.auth.admin.deleteUser(id).catch(() => undefined)
})

test.describe.configure({ mode: 'serial' })

// ---------------------------------------------------------------------------
// Start and navigation
// ---------------------------------------------------------------------------

test('Start ohne Konto: Einkaufs-Tabs, „Entdecken“ ausgewählt, Hinweis „Testumgebung“', async ({ page }) => {
  await open(page, '/')
  await expect(tabs(page)).toHaveText(['Entdecken', 'Suche', 'Merkliste', 'Konto'])
  await expect(page.getByRole('tab', { name: 'Entdecken' })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('region', { name: 'Hinweis zur Umgebung: Testumgebung' })).toBeVisible()
})

test('Tabs ohne Inhalt zeigen freundliche Platzhalter', async ({ page }) => {
  await open(page, '/')
  await expect(page.getByRole('heading', { name: 'Bald entdeckst du hier lokale Lieblingsstücke' })).toBeVisible()
  await page.getByRole('tab', { name: 'Suche' }).click()
  await expect(page.getByRole('heading', { name: 'Suche kommt bald' })).toBeVisible()
  await page.getByRole('tab', { name: 'Merkliste' }).click()
  await expect(page.getByRole('heading', { name: 'Merke dir, was dir gefällt' })).toBeVisible()
})

test('Design: Lokaly Sans, Hauptknopf in Tealy, immer hell – auch bei dunkler Systemeinstellung', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await open(page, '/konto')
  const heading = page.getByRole('heading', { name: 'Konto', exact: true })
  expect(await heading.evaluate((el) => getComputedStyle(el).fontFamily)).toContain('LokalySans')
  expect(await heading.evaluate((el) => getComputedStyle(el).color)).toBe('rgb(34, 34, 34)')
  const main = page.getByRole('button', { name: 'Anmelden oder registrieren' })
  expect(await main.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(0, 98, 109)')
})

test('Merkliste ohne Konto: Einladung, nach der Anmeldung zurück zur Merkliste', async ({ page }) => {
  const user = await makeUser('merkliste')
  await open(page, '/merkliste')
  await page.getByRole('button', { name: 'Anmelden oder registrieren' }).click()
  await page.getByLabel('E-Mail-Adresse').fill(user.email!)
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByLabel('Passwort', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Deine Merkliste ist noch leer' })).toBeVisible()
  await expect(page).toHaveURL(/\/merkliste$/)
})

// ---------------------------------------------------------------------------
// Sign-in and account (same rules as the website)
// ---------------------------------------------------------------------------

test('Anmeldeablauf wie im Web: E-Mail prüfen, dann Passwort bzw. „Konto anlegen“ mit Datenschutz-Hinweis', async ({ page }) => {
  await open(page, '/konto')
  await page.getByRole('button', { name: 'Anmelden oder registrieren' }).click()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.getByText('Bitte gib deine E-Mail-Adresse ein.')).toBeVisible()
  await page.getByLabel('E-Mail-Adresse').fill('keine-mail')
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.getByText('Bitte gib eine gültige E-Mail-Adresse ein.')).toBeVisible()
  await page.getByLabel('E-Mail-Adresse').fill('neu@example.com')
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.getByRole('heading', { name: 'Mit Passwort anmelden' })).toBeVisible()
  await page.getByRole('button', { name: 'Konto anlegen' }).click()
  await expect(page.getByRole('heading', { name: 'Konto anlegen' })).toBeVisible()
  await page.getByRole('button', { name: 'Konto anlegen' }).click()
  await expect(page.getByText('Bitte gib deinen Vornamen ein.')).toBeVisible()
  await page.getByLabel('Vorname').fill('Sina')
  await page.getByLabel('Passwort', { exact: true }).fill('kurz')
  await page.getByRole('button', { name: 'Konto anlegen' }).click()
  await expect(page.getByText('Das Passwort muss mindestens 8 Zeichen lang sein.')).toBeVisible()
  await expect(page.getByLabel('Vorname')).toHaveValue('Sina')
  await expect(page.getByRole('link', { name: 'Datenschutzerklärung' })).toBeVisible()
})

test('Falsche Zugangsdaten: dieselbe Meldung für bekannte und unbekannte Adressen', async ({ page }) => {
  const user = await makeUser('falsch')
  for (const email of [user.email!, `unbekannt-${run}@example.com`]) {
    await signIn(page, email, 'falsches-passwort')
    await expect(page.getByText('E-Mail oder Passwort ist falsch.')).toBeVisible()
  }
})

test('Registrierung mit schon vorhandener Adresse verrät nichts: „Fast geschafft“', async ({ page }) => {
  const user = await makeUser('vorhanden')
  await open(page, '/konto')
  await page.getByRole('button', { name: 'Anmelden oder registrieren' }).click()
  await page.getByLabel('E-Mail-Adresse').fill(user.email!)
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByRole('button', { name: 'Konto anlegen' }).click()
  await page.getByLabel('Vorname').fill('Sina')
  await page.getByLabel('Passwort', { exact: true }).fill('ein-gutes-passwort')
  await page.getByRole('button', { name: 'Konto anlegen' }).click()
  await expect(page.getByRole('heading', { name: 'Fast geschafft!' })).toBeVisible()
  await expect(page.getByText(user.email!)).toBeVisible()
})

test('Unbestätigtes Konto: Hinweis und „Bestätigungs-E-Mail erneut senden“', async ({ page }) => {
  const user = await makeUser('unbestaetigt', { confirmed: false })
  await signIn(page, user.email!)
  await expect(page.getByText(/Bitte bestätige zuerst deine E-Mail-Adresse/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Bestätigungs-E-Mail erneut senden' })).toBeVisible()
})

test('Passwort vergessen: gleiche Bestätigung für jede Adresse', async ({ page }) => {
  await open(page, '/konto')
  await page.getByRole('button', { name: 'Anmelden oder registrieren' }).click()
  await page.getByLabel('E-Mail-Adresse').fill(`unbekannt-${run}@example.com`)
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByRole('link', { name: 'Passwort vergessen?' }).click()
  await expect(page.getByRole('textbox', { name: 'E-Mail-Adresse', exact: true })).toHaveValue(`unbekannt-${run}@example.com`)
  await page.getByRole('button', { name: 'Link anfordern' }).click()
  await expect(page.getByText(/Falls es zu dieser Adresse ein Konto gibt/)).toBeVisible()
})

test('Angemeldet bleiben nach Neustart; Abmelden führt zum Besucher-Zustand', async ({ page }) => {
  const user = await makeUser('bleiben', { firstName: 'Bleibine' })
  await signIn(page, user.email!)
  await expect(page.getByRole('heading', { name: 'Hallo Bleibine' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Hallo Bleibine' })).toBeVisible({ timeout: 60_000 })
  await signOut(page)
  await expect(tabs(page)).toHaveText(['Entdecken', 'Suche', 'Merkliste', 'Konto'])
})

test('Konto mit Zwei-Faktor: Code ist Pflicht, falscher Code wird abgelehnt', async ({ page }) => {
  const user = await makeUser('code')
  const client = createClient(URL_, PUB, { auth: { persistSession: false, autoRefreshToken: false } })
  await client.auth.signInWithPassword({ email: user.email!, password })
  const { data: enrolled } = await client.auth.mfa.enroll({ factorType: 'totp' })
  await client.auth.mfa.challengeAndVerify({ factorId: enrolled!.id, code: totp(enrolled!.totp.secret) })

  await signIn(page, user.email!)
  await expect(page.getByRole('heading', { name: 'Bestätigungscode' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Schließen' })).toHaveCount(0)
  // Without the code the account settings are not reachable
  await open(page, '/konto')
  await expect(page.getByRole('heading', { name: 'Bestätigungscode' })).toBeVisible()
  await page.getByRole('textbox', { name: 'Code', exact: true }).fill('000000')
  await page.getByRole('button', { name: 'Bestätigen' }).click()
  await expect(page.getByText(/Der Code stimmt nicht/)).toBeVisible()
  await page.getByRole('textbox', { name: 'Code', exact: true }).fill(totp(enrolled!.totp.secret))
  await page.getByRole('button', { name: 'Bestätigen' }).click()
  await expect(page.getByRole('heading', { name: 'Hallo Testa' })).toBeVisible()
  await page.getByRole('button', { name: 'Kontoeinstellungen' }).click()
  await expect(page.getByRole('heading', { name: 'Kontoeinstellungen' })).toBeVisible()
  await expect(page.getByText('aktiv', { exact: true })).toBeVisible()
})

test('Admin ohne zweiten Faktor muss ihn zuerst einrichten', async ({ page }) => {
  const user = await makeUser('admin', { roles: ['admin'] })
  await signIn(page, user.email!)
  await expect(page.getByRole('heading', { name: 'Zwei-Faktor-Anmeldung einrichten' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Schließen' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Jetzt einrichten' }).click()
  const secret = (await page.getByText(/^[A-Z2-7]{16,}$/).innerText()).trim()
  await page.getByRole('textbox', { name: 'Code', exact: true }).fill(totp(secret))
  await page.getByRole('button', { name: 'Code bestätigen' }).click()
  await expect(page.getByRole('heading', { name: 'Hallo Testa' })).toBeVisible()
  // No admin area in the app; two-factor cannot be switched off for admins
  await page.getByRole('button', { name: 'Kontoeinstellungen' }).click()
  await expect(page.getByText(/Für Admin-Konten ist die Zwei-Faktor-Anmeldung Pflicht/)).toBeVisible()
  await expect(page.getByText('Admin-Konten können nicht selbst gelöscht werden.', { exact: false })).toBeVisible()
})

test('Kontoeinstellungen: Vorname, E-Mail, Passwort, verbundene Anmeldungen, Zwei-Faktor – wie im Web', async ({ page }) => {
  const user = await makeUser('einstellungen')
  await signIn(page, user.email!)
  await page.getByRole('button', { name: 'Kontoeinstellungen' }).click()
  await expect(page.getByText('• E-Mail und Passwort')).toBeVisible()
  // First name (shown as plain text, also with HTML in it)
  await page.getByLabel('Vorname').fill('<b>Neu</b>')
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByText('Gespeichert.')).toBeVisible()
  // E-mail: same address is refused
  await page.getByLabel('Neue E-Mail-Adresse').fill(user.email!)
  await page.getByRole('button', { name: 'E-Mail-Adresse ändern' }).click()
  await expect(page.getByText('Das ist schon deine aktuelle E-Mail-Adresse.')).toBeVisible()
  // Password: old one required, then changed
  await page.getByLabel('Bisheriges Passwort').fill('falsch-falsch')
  await page.getByLabel('Neues Passwort').fill(password + '-neu')
  await page.getByRole('button', { name: 'Passwort ändern' }).click()
  await expect(page.getByText('Das bisherige Passwort stimmt nicht.')).toBeVisible()
  await page.getByLabel('Bisheriges Passwort').fill(password)
  await page.getByRole('button', { name: 'Passwort ändern' }).click()
  await expect(page.getByText('Dein Passwort wurde geändert. Andere Geräte wurden abgemeldet.')).toBeVisible()
  const check = createClient(URL_, PUB, { auth: { persistSession: false, autoRefreshToken: false } })
  expect((await check.auth.signInWithPassword({ email: user.email!, password: password + '-neu' })).error).toBeNull()
  // Two-factor can be switched on
  await page.getByRole('button', { name: 'Zwei-Faktor-Anmeldung einrichten' }).click()
  await expect(page.getByRole('button', { name: 'In Authenticator-App öffnen' })).toBeVisible()
  // Greeting uses the new first name as text
  await page.getByRole('button', { name: 'Zurück' }).click()
  await expect(page.getByRole('heading', { name: 'Hallo <b>Neu</b>' })).toBeVisible()
})

test('Konto löschen: falsches Passwort abgelehnt, danach gelöscht und Besucher-Zustand', async ({ page }) => {
  const user = await makeUser('loeschen')
  await signIn(page, user.email!)
  await page.getByRole('button', { name: 'Kontoeinstellungen' }).click()
  await page.getByRole('button', { name: 'Konto löschen' }).click()
  await page.getByLabel('Passwort zur Bestätigung').fill('falsch-falsch')
  await page.getByRole('button', { name: 'Endgültig löschen' }).click()
  await expect(page.getByText('Das Passwort stimmt nicht.')).toBeVisible()
  await page.getByLabel('Passwort zur Bestätigung').fill(password)
  await page.getByRole('button', { name: 'Endgültig löschen' }).click()
  await expect(page.getByText('Dein Konto wurde gelöscht. Schade, dass du gehst!')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Schön, dass du da bist' })).toBeVisible()
  expect((await admin.auth.admin.getUserById(user.id)).data.user).toBeNull()
})

// ---------------------------------------------------------------------------
// "Mein Laden"
// ---------------------------------------------------------------------------

test('Kunde ohne Händler-Rolle sieht keinen Umschalter und kommt nicht in „Mein Laden“', async ({ page }) => {
  const user = await makeUser('kunde')
  await signIn(page, user.email!)
  await expect(page.getByRole('heading', { name: 'Hallo Testa' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Zu Mein Laden wechseln' })).toHaveCount(0)
  await open(page, '/bestellungen')
  await expect(tabs(page)).toHaveText(['Entdecken', 'Suche', 'Merkliste', 'Konto'])
})

test('Händler: Wechsel zu „Mein Laden“ und zurück; Modus bleibt nach Neustart; gilt pro Konto', async ({ page }) => {
  const merchant = await makeUser('haendler', { roles: ['merchant'] })
  const customer = await makeUser('danach')
  await signIn(page, merchant.email!)
  await page.getByRole('button', { name: 'Zu Mein Laden wechseln' }).click()
  await expect(tabs(page)).toHaveText(['Bestellungen', 'Produkte', 'Laden', 'Konto'])
  await expect(page.getByRole('heading', { name: 'Noch keine Bestellungen' })).toBeVisible()
  await page.reload()
  await expect(tabs(page)).toHaveText(['Bestellungen', 'Produkte', 'Laden', 'Konto'], { timeout: 60_000 })
  await page.getByRole('tab', { name: 'Konto' }).click()
  await expect(page.getByRole('button', { name: 'Zum Einkaufen wechseln' })).toBeVisible()
  // Sign out in shop mode → visitor in shopping mode
  await page.getByRole('button', { name: 'Abmelden' }).click()
  await expect(tabs(page)).toHaveText(['Entdecken', 'Suche', 'Merkliste', 'Konto'])
  // Someone else on this phone starts in shopping mode
  await signIn(page, customer.email!)
  await expect(page.getByRole('heading', { name: 'Hallo Testa' })).toBeVisible()
  await expect(tabs(page)).toHaveText(['Entdecken', 'Suche', 'Merkliste', 'Konto'])
  await signOut(page)
  // The merchant comes back in "Mein Laden"
  await signIn(page, merchant.email!)
  await expect(tabs(page)).toHaveText(['Bestellungen', 'Produkte', 'Laden', 'Konto'])
  // Role removed → next sign-in is shopping mode without switch
  await page.getByRole('tab', { name: 'Konto' }).click()
  await page.getByRole('button', { name: 'Abmelden' }).click()
  await admin.auth.admin.updateUserById(merchant.id, { app_metadata: { roles: [] } })
  await signIn(page, merchant.email!)
  await expect(page.getByRole('heading', { name: 'Hallo Testa' })).toBeVisible()
  await expect(tabs(page)).toHaveText(['Entdecken', 'Suche', 'Merkliste', 'Konto'])
  await expect(page.getByRole('button', { name: 'Zu Mein Laden wechseln' })).toHaveCount(0)
})

// ---------------------------------------------------------------------------
// Links from e-mails (handled by the app's /auth/bestaetigen screen)
// ---------------------------------------------------------------------------

test('Bestätigungs-Link bestätigt die Adresse und meldet an', async ({ page }) => {
  const user = await makeUser('bestaetigen', { confirmed: false })
  const { data } = await admin.auth.admin.generateLink({ type: 'magiclink', email: user.email! })
  await open(page, `/auth/bestaetigen?token_hash=${data.properties!.hashed_token}&type=email`)
  await expect(page.getByText('Willkommen bei LOKALY! Deine E-Mail-Adresse ist bestätigt.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Hallo Testa' })).toBeVisible()
  expect((await admin.auth.admin.getUserById(user.id)).data.user?.email_confirmed_at).toBeTruthy()
})

test('Passwort-Link öffnet „Neues Passwort festlegen“ – auch wenn ein anderes Konto angemeldet war', async ({ page }) => {
  const before = await makeUser('vorher')
  const user = await makeUser('zuruecksetzen', { firstName: 'Resi' })
  await signIn(page, before.email!)
  await expect(page.getByRole('heading', { name: 'Hallo Testa' })).toBeVisible()
  const { data } = await admin.auth.admin.generateLink({ type: 'recovery', email: user.email! })
  await open(page, `/auth/bestaetigen?token_hash=${data.properties!.hashed_token}&type=recovery`)
  await expect(page.getByRole('heading', { name: 'Neues Passwort festlegen' })).toBeVisible()
  await page.getByLabel('Neues Passwort').fill(password + '-reset')
  await page.getByRole('button', { name: 'Passwort speichern' }).click()
  await expect(page.getByText('Dein neues Passwort ist gespeichert.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Hallo Resi' })).toBeVisible()
  await expect(page.getByText(user.email!)).toBeVisible()
})

test('Abgelaufener oder ungültiger Link: verständliche Meldung mit Weg zu einem neuen Link', async ({ page }) => {
  await open(page, '/auth/bestaetigen?token_hash=ungueltig&type=email')
  await expect(page.getByRole('heading', { name: 'Dieser Link funktioniert nicht mehr' })).toBeVisible()
  await page.getByRole('button', { name: 'Neuen Link zum Zurücksetzen anfordern' }).click()
  await expect(page.getByRole('heading', { name: 'Passwort vergessen' })).toBeVisible()
})

// ---------------------------------------------------------------------------
// Connection
// ---------------------------------------------------------------------------

test('Ohne Internet: Hinweis mit „Erneut versuchen“, angemeldet bleiben; Hinweis verschwindet wieder', async ({ page, context }) => {
  const user = await makeUser('offline')
  await signIn(page, user.email!)
  await expect(page.getByRole('heading', { name: 'Hallo Testa' })).toBeVisible()
  await context.setOffline(true)
  await expect(page.getByText('Keine Internetverbindung')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Erneut versuchen' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Hallo Testa' })).toBeVisible()
  await context.setOffline(false)
  await expect(page.getByText('Keine Internetverbindung')).toHaveCount(0)
  await page.getByRole('button', { name: 'Kontoeinstellungen' }).click()
  await expect(page.getByRole('heading', { name: 'Kontoeinstellungen' })).toBeVisible()
})

test('BUG-3: Speichern ohne Internet meldet sofort „Keine Internetverbindung“, Eingabe bleibt, danach klappt es', async ({ page, context }) => {
  const user = await makeUser('offline-speichern')
  await signIn(page, user.email!)
  await page.getByRole('button', { name: 'Kontoeinstellungen' }).click()
  await expect(page.getByLabel('Vorname')).toHaveValue('Testa')
  await context.setOffline(true)
  await expect(page.getByText('Keine Internetverbindung', { exact: true })).toBeVisible()
  await page.getByLabel('Vorname').fill('Ohnenetz')
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByText('Keine Internetverbindung. Bitte prüfe dein Netz und versuche es erneut.')).toBeVisible({ timeout: 5_000 })
  await expect(page.getByLabel('Vorname')).toHaveValue('Ohnenetz')
  await context.setOffline(false)
  await expect(page.getByText('Keine Internetverbindung', { exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByText('Gespeichert.')).toBeVisible()
  const { data } = await admin.from('profiles').select('first_name').eq('id', user.id).single()
  expect(data?.first_name).toBe('Ohnenetz')
})

// ---------------------------------------------------------------------------
// Sign-in card opened directly
// ---------------------------------------------------------------------------

test('BUG-1: Anmeldung direkt geöffnet (Link ungültig → „Zur Anmeldung“) schließt sich nach dem Anmelden', async ({ page }) => {
  const user = await makeUser('direkt')
  await open(page, '/auth/bestaetigen?token_hash=ungueltig&type=email')
  await page.getByText('Zur Anmeldung').click()
  await page.getByLabel('E-Mail-Adresse').fill(user.email!)
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByLabel('Passwort', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Hallo Testa' })).toBeVisible()
  await expect(page.getByLabel('Passwort', { exact: true })).toHaveCount(0)
})

test('BUG-1: /anmelden als Startadresse schließt sich nach dem Anmelden', async ({ page }) => {
  const user = await makeUser('direkt-start')
  await open(page, '/anmelden')
  await page.getByLabel('E-Mail-Adresse').fill(user.email!)
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByLabel('Passwort', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Hallo Testa' })).toBeVisible()
  await expect(page.getByLabel('Passwort', { exact: true })).toHaveCount(0)
})

// ---------------------------------------------------------------------------
// Security
// ---------------------------------------------------------------------------

test('Geschützte Bereiche: Besucher kommen weder in Einstellungen noch in „Mein Laden“', async ({ page }) => {
  for (const path of ['/konto/einstellungen', '/bestellungen', '/laden-konto']) {
    await open(page, path)
    await expect(tabs(page)).toHaveText(['Entdecken', 'Suche', 'Merkliste', 'Konto'])
    await expect(page.getByRole('heading', { name: 'Kontoeinstellungen' })).toHaveCount(0)
  }
})

test('Rücksprung-Ziel nur innerhalb der App', async ({ page }) => {
  const user = await makeUser('ruecksprung')
  await open(page, '/anmelden?weiter=https://boese.example.org')
  await page.getByLabel('E-Mail-Adresse').fill(user.email!)
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByLabel('Passwort', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
  await page.waitForTimeout(2000)
  expect(new URL(page.url()).host).toBe('localhost:8099')
})
