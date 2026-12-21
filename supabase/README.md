# Supabase — LOKALY

Bauplan der Datenbank. Gilt für das Testprojekt **„LOKALY Test“** (`qtmkqdovskvviccecucg`) und das spätere Live-Projekt (beide in der Supabase-Organisation **LOKALY**).

## Ordner

| Ordner | Inhalt |
|---|---|
| `migrations/` | Jede Änderung an der Datenstruktur als nummerierter Schritt. **Nie nachträglich ändern** – Korrekturen immer als neue Migration. |
| `functions/` | Server-Funktionen (Edge Functions): `cleanup-trade-documents` (täglicher Aufräum-Job), `delete-account` (Konto löschen aus der App), `send-emails` (E-Mail-Ausgang über Brevo, PROJ-5), `fetch-shipping-rates` (tägliche DHL-Preise, PROJ-8), `payouts` und `stripe-webhook` (Auszahlungen über Stripe Connect, PROJ-9); gemeinsame Regeln in `_shared/` |
| `seed/` | Beispieldaten-Module (nur Testprojekt), registriert in `seed/modules.mjs` |

## Befehle

| Befehl | Zweck |
|---|---|
| `npm run verify:supabase` | Prüft `.env.local`, die Verbindung und die Sicherheitsregeln. Gibt keine Schlüssel aus. |
| `npm run admin -- grant <email> [admin\|merchant]` | Rolle vergeben (Standard: admin). Zeigt Projekt und fragt nach „ja“. Auch `revoke`, `reset-2fa` (Handy verloren), `show`. Live: `node --env-file=.env.live scripts/admin.mjs …` |
| `npm run admin -- app-version [ios\|android <1.2.0> [store-link]]` | Mindestversion der App anzeigen bzw. setzen: Ältere Versionen zeigen „Bitte aktualisiere LOKALY“. `0.0.0` = keine Sperre. |
| `npm run seed:test` | Setzt die Beispieldaten im Testprojekt zurück. Bricht ab, wenn nicht `NEXT_PUBLIC_APP_ENV=test` **und** ein bekanntes Testprojekt eingestellt ist (`scripts/lib/seed-guard.mjs`). |

## Einstellungen (`.env.local`)

| Name | Wert | Öffentlich? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<projekt-id>.supabase.co` | ja |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…` (Dashboard → Project Settings → API Keys) | ja |
| `SUPABASE_SECRET_KEY` | `sb_secret_…` | **nein – nie ins Repository, nie in die App** |
| `NEXT_PUBLIC_APP_ENV` | `test` oder `live` | ja |

Die alten Schlüssel (`NEXT_PUBLIC_SUPABASE_ANON_KEY`, `service_role`) werden nicht mehr verwendet und können nach erfolgreichem Test im Dashboard deaktiviert werden.

## Sicherheitsgrundsätze

- Neue Tabellen in `public` sind standardmäßig **nicht** über die API erreichbar – Besucher (`anon`) und angemeldete Nutzer (`authenticated`) erhalten darauf gar keine Rechte, auch nicht TRUNCATE/REFERENCES/TRIGGER. Jede Migration vergibt Rechte ausdrücklich (`grant`) und schaltet Row Level Security ein.
- Neue Funktionen sind für niemanden ausführbar, bis eine Migration es ausdrücklich erlaubt (`grant execute … to …`). Trigger-Funktionen brauchen das nicht.
- Hilfsfunktionen liegen im nicht veröffentlichten Bereich `private`.
- Admin = `app_metadata.role = 'admin'` im Benutzerkonto (`private.is_admin()`), nur serverseitig setzbar (ab PROJ-2).
- Nach jeder Migration: Supabase **Security Advisor** und **Performance Advisor** prüfen.

## Dateiablagen

| Bucket | Öffentlich | Formate | Max. | Pfad |
|---|---|---|---|---|
| `public-media` | ja | JPG, PNG, WebP, HEIC/HEIF | 10 MB | frei (Features legen Struktur fest) |
| `trade-documents` | nein | PDF, JPG, PNG | 10 MB | `<user-id>/<datei>` – Pflicht, sonst greifen die Leserechte nicht |

## Aufräum-Job für Gewerbenachweise

- Täglich 03:00 UTC (`cron.job` „cleanup-trade-documents-daily“) → Edge Function `cleanup-trade-documents` (veröffentlicht mit `verify_jwt = false`, prüft stattdessen den Code `x-cleanup-token`).
- Löschen einplanen: Zeile in `trade_document_retention` (Grund `account_closed` → `delete_after = now()`, `rejected` → `now() + 30 Tage`). Reicht ein Händler innerhalb der Frist neu ein, die Zeile wieder löschen.
- Jede Löschung landet in `trade_document_deletion_log` (bleibt dauerhaft als DSGVO-Beleg).
- Von Hand auslösen (SQL-Editor): dieselbe `net.http_post`-Anweisung wie im Cron-Job ausführen, Ergebnis in `net._http_response`.

## Admin-Protokoll und Admin-Sitzungen (PROJ-4)

- **`admin_audit_log`:**
  - Kann nur ergänzt werden. Ein Trigger verweigert Ändern und Löschen, auch mit geheimem Schlüssel.
  - Lesen dürfen nur Admins mit Zwei-Faktor.
  - Aufbewahrung: Geld-Themen 10 Jahre, alles andere 3 Jahre (`delete_after`).
  - Spätere Admin-Features schreiben mit `private.log_admin_action(...)` innerhalb ihrer eigenen Datenbankfunktion.
- **`admin_sessions`:**
  - Nur der Server hat Zugriff.
  - Der Proxy meldet jede Admin-Seite mit `touch_admin_session`.
  - Nach 8 Stunden ohne Aktivität endet die Sitzung.
- **`private.is_admin()`** checks the role in the token and also on the account itself. Removing the role takes effect in the database immediately, not only after the token is refreshed.
- **Sitzung ohne Zeile:** If a Supabase session is older than 8 hours, it counts as expired. Cleaning up idle sessions therefore does not undo the sign-out.
- **Aufräum-Job** `cleanup-admin-data-daily`: täglich 03:30 UTC, ruft `private.cleanup_admin_data()` auf.
- **Umgebung:** `private.app_settings` (test/live) wird beim Einspielen aus dem Vault-Eintrag `project_url` abgeleitet. Im Live-Projekt erst den Vault-Eintrag anlegen, dann die Migration einspielen.
- **Einspielen:** Die Migration enthält `delete`-Befehle. Der Supabase-Zugang von Claude blockiert sie, deshalb Abschnitt 4–5 im SQL-Editor ausführen.
- **Nur im Testprojekt:** `delete_test_audit_entries(ids)` räumt die Einträge der automatischen Test-Konten weg.

## Verkäufer:innen-Antrag (PROJ-5)

- **Tabellen:** `seller_applications` (ein Antrag je Datensatz, höchstens ein offener je Konto), `seller_application_files` (Fotos und Gewerbeanmeldung), feste Listen `crafts` und `highlights`, `postal_code_regions` (PLZ → Region; unbekannte PLZ = Region leer, ohne Hinweis für die Person).
- **Rechte:**
  - Die antragstellende Person liest nur eigene Anträge und Dateien und ändert nur die Antwortfelder, solange der Status „entwurf“ oder „rueckfrage“ ist.
  - Status, Zeitpunkte und Prüfungsfelder ändern nur die Funktionen `start_`, `submit_`, `withdraw_`, `discard_`, `restart_seller_application` und `remove_seller_application_file`.
  - Admins (mit Zwei-Faktor) lesen alles. Freigeben, Rückfrage und Ablehnung kommen mit PROJ-6.
- **Prüfungen in der Datenbank:** Listen, Öffnungszeiten, Telefon (+49…), PLZ, Website/Instagram, max. 3 Dateien je Art, Vollständigkeit beim Absenden (Meldung `incomplete` mit den fehlenden Schritten), bestätigte E-Mail-Adresse.
- **Dateien:** liegen flach in `trade-documents/<user-id>/antrag-…`. Hochladen nur in den eigenen Ordner und nur, solange der Antrag änderbar ist. Gelöscht wird nie direkt, sondern über `trade_document_retention` (Gründe neu: `withdrawn` = 30 Tage nach Zurückziehen, `discarded` = entfernt oder Entwurf verworfen, sofort) durch den nächtlichen Aufräum-Job, mit Eintrag im Lösch-Protokoll. Beim erneuten Absenden entfällt die Frist übernommener Dateien.
- **E-Mail-Ausgang `email_outbox`:**
  - Nur der Server schreibt, Admins lesen.
  - Der Job `send-emails-every-minute` ruft die Edge Function `send-emails` auf, aber nur, wenn Mails warten.
  - **Ohne Secret `BREVO_API_KEY`** werden Mails im Testprojekt als `nicht_versendet_test` markiert. Im Live-Projekt bleiben sie wartend, bis der Schlüssel da ist.
  - Fehlversuche werden mit Pause wiederholt, nach 5 Versuchen gelten sie als `fehlgeschlagen`.
  - Erledigte Mails werden nach 90 Tagen gelöscht.
- **Brevo-Schlüssel hinterlegen:** Supabase → Edge Functions → Secrets → `BREVO_API_KEY` (API-Schlüssel aus Brevo → SMTP & API → API Keys). Absender ist `noreply@lokaly.de`, die Domain muss in Brevo bestätigt sein. Im Testprojekt beginnt der Betreff mit „[Test]“.
- **Alte Entwürfe:** Der Job `cleanup-seller-applications-daily` (03:15 UTC) kündigt Entwürfe ohne Änderung nach etwa 5,5 Monaten per Mail an und löscht sie nach 6 Monaten mitsamt Dateien.
- **Einspielen:** Die Migration enthält `delete`- und `drop`-Befehle. Der Supabase-Zugang von Claude blockiert sie, deshalb diese Teile im SQL-Editor ausführen.

## Versand und Abholung (PROJ-8)

- **Preisliste `shipping_rates`:**
  - Sieben DHL-Stufen (`PAECKS` … `PAK31`) und der Zusatzservice `ASP` (Alterssichtprüfung), Bruttopreise in Cent.
  - Aktuell ist die Zeile mit `valid_to` leer. Ändert sich ein Preis, bekommt die alte Zeile `valid_to`, und eine neue kommt dazu (Verlauf).
  - Kein direkter Zugriff über die API. Lesen über `public_shipping_rates()` (alle) bzw. `shop_editor_state`, schreiben nur über `shipping_rates_apply` (geheimer Schlüssel).
- **Täglicher Abruf:** `cron.job` „fetch-shipping-rates-daily“ (02:30 UTC) → Edge Function `fetch-shipping-rates` (`verify_jwt = false`, prüft `x-cleanup-token`).
  - Liest den Produktkatalog von „DHL Parcel DE Private Shipping“. Fehlt eine Stufe oder der ASP-Preis, wird nichts geschrieben.
  - Status in `private.shipping_rate_status`. Die Admin-Startseite warnt nach 2 Tagen ohne erfolgreichen Abruf.
  - **Secrets** (Dashboard → Edge Functions → Secrets): `DHL_API_KEY` (Pflicht), `DHL_API_ENV` = `production` für den Livekatalog (sonst Testkatalog).
  - Von Hand auslösen (SQL-Editor): dieselbe `net.http_post`-Anweisung wie im Cron-Job, Ergebnis in `net._http_response`.
- **Einstellungen am Laden:** Spalten `ship_*` und `pickup_*` in `shops`. Gespeichert über `shop_save_section('versand', …)`. Ein veröffentlichter Laden kann nicht beide Optionen abschalten (`needs_option`), und `shop_publish` verlangt eine Option.
- **Öffentlich:** `public_shop` liefert `shipping` und `pickup` (je `null`, wenn aus).
- **Warensendung:** Preis kommt später über die Products API der Deutschen Post (Code `WARENSENDUNG`). Bis dahin lässt sich die Option nicht einschalten.

## Auszahlungen über Stripe Connect (PROJ-9)

- **Tabelle `shop_payouts`** (eine Zeile pro Laden, sobald das Stripe-Konto angelegt ist):
  - Stripe-Konto-ID und der Stand, den Stripe meldet: nimmt Zahlungen an (`charges_enabled` = Fähigkeit `transfers` aktiv), Auszahlungen aktiv, Angaben gesendet, offene Anforderungen, Frist, Grund einer Sperre, letzte 4 Ziffern des Bankkontos.
  - **Nur der Server** liest und schreibt sie (RLS an, keine Richtlinien, Rechte nur für `service_role`). Bank- und Ausweisdaten liegen nur bei Stripe.
  - Geräte sehen den Stand als `payout_*`-Felder in `shop_editor_state`, Admins in `admin_seller_review_detail`, Kund:innen nur `can_sell` in `public_shop`.
- **Veröffentlichen:** `shop_publish` verlangt zusätzlich, dass Stripe Zahlungen annimmt (`private.shop_can_sell`). Stoppt Stripe später, bleibt der Laden sichtbar, `can_sell` wird `false`.
- **Edge Function `payouts`** (`verify_jwt = true`), aufgerufen von Website und App mit `{ action: 'status' | 'session' }`:
  - prüft die Person beim Auth-Server und über `payouts_owner_context` (eigener Laden, Zugang aktiv),
  - legt beim ersten `session` das Stripe-Konto über **Accounts v2** an (Stripe erlaubt für neue Plattformen nur noch v2): Empfänger-Konto mit `stripe_transfers`, Land DE, LOKALY trägt Gebühren und Verluste, Stripe fragt die Angaben ab, kein Stripe-Dashboard. Danach setzt es über v1 den täglichen Auszahlungsrhythmus und die Website (nicht schlimm, wenn Stripe sie ablehnt). Das Konto merkt es mit `payouts_link_account` (zwei Geräte gleichzeitig: das erste Konto gewinnt),
  - alle anderen Aufrufe (Stand lesen, Account Session) nutzen die bisherige Schnittstelle, die v2-Konten annimmt,
  - gibt das `clientSecret` einer Account Session für die eingebetteten Stripe-Formulare zurück bzw. bei `status` den frischen Stand (`payouts_apply_account`).
- **Edge Function `stripe-webhook`** (`verify_jwt = false`, prüft stattdessen die Stripe-Signatur):
  - Ereignisse von **verbundenen Konten**: `account.updated`, `capability.updated`, `account.external_account.created`, `account.external_account.updated`, `payout.failed`.
  - Jede Ereignis-ID zählt nur einmal (`private.stripe_events`), ein älterer Stand nach einem neueren ändert nichts.
  - Mails über den E-Mail-Ausgang: `payout_braucht_etwas`, `payout_zahlungen_gestoppt`, `payout_auszahlungen_pausiert`, `payout_fehlgeschlagen`, `payout_bankkonto_geaendert`.
- **Secrets** (Dashboard → Edge Functions → Secrets): `STRIPE_SECRET_KEY` (Test: `sk_test_…`), `STRIPE_WEBHOOK_SECRET` (`whsec_…` des Webhook-Ziels in Stripe).
- **Stripe einrichten:** Webhook-Ziel `https://<projekt-id>.supabase.co/functions/v1/stripe-webhook` mit Ereignisquelle „Verbundene Konten“ und den Ereignissen oben. Der öffentliche Schlüssel `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` gehört in die Einstellungen von Website und App.

## Anmeldung einrichten (PROJ-2, einmalig pro Projekt)

Alles im Supabase-Dashboard des jeweiligen Projekts. Geheimnisse (Brevo-Schlüssel, Google-/Apple-Secret) **nur dort eintragen, nie in den Chat oder ins Repository**.

**1. Adressen** – Authentication → URL Configuration
- Site URL: Test `http://localhost:3000` · Live `https://lokaly.de`
- Redirect URLs: Test `http://localhost:3000/**` (fürs Handy im WLAN zusätzlich `http://<Rechner-IP>:3000/**`) · Live `https://lokaly.de/**`

**2. Anmelde-Optionen** – Authentication → Sign In / Providers → Email
- „Confirm email“ an, „Secure email change“ an, Mindestlänge Passwort 8
- Authentication → Multi-Factor: „Authenticator app (TOTP)“ an

**3. E-Mail-Vorlagen** – Authentication → Emails → Templates. Jeweils Betreff eintragen und den Inhalt der Datei komplett einfügen:

| Vorlage | Betreff | Datei |
|---|---|---|
| Confirm sign up | Bitte bestätige deine E-Mail-Adresse | `templates/confirmation.html` |
| Reset password | Neues Passwort für LOKALY | `templates/recovery.html` |
| Change email address | Neue E-Mail-Adresse bestätigen | `templates/email_change.html` |

Die Links zeigen auf `{{ .SiteURL }}/auth/bestaetigen` und funktionieren dadurch auf jedem Gerät.

**4. Versand über Brevo** (Supabase selbst schickt nur 2 Mails pro Stunde)
- Brevo: Konto anlegen → Senders, Domains → Domain `lokaly.de` authentifizieren (die angezeigten DNS-Einträge beim Domain-Anbieter eintragen) → Absender `noreply@lokaly.de` anlegen → SMTP & API → SMTP-Schlüssel erzeugen
- Supabase: Authentication → Emails → SMTP Settings → „Enable custom SMTP“: Host `smtp-relay.brevo.com`, Port `587`, Benutzer = Brevo-SMTP-Login, Passwort = SMTP-Schlüssel, Absender `noreply@lokaly.de`, Name `LOKALY`
- Authentication → Rate Limits: „Emails sent per hour“ z. B. auf 30 setzen

**5. Mit Google anmelden** (kostenlos)
- [console.cloud.google.com](https://console.cloud.google.com) → neues Projekt „LOKALY“ → APIs & Services → OAuth consent screen (Extern, Name LOKALY, Support-Adresse) → Credentials → OAuth client ID → Typ „Web application“
- Authorized JavaScript origins: `http://localhost:3000` (Live: `https://lokaly.de`)
- Authorized redirect URI: `https://<projekt-id>.supabase.co/auth/v1/callback` (Test: `https://qtmkqdovskvviccecucg.supabase.co/auth/v1/callback`)
- Client ID und Secret in Supabase → Sign In / Providers → Google eintragen und aktivieren

**6. Mit Apple anmelden** (braucht das Apple-Entwicklerkonto, 99 €/Jahr)
- developer.apple.com → Identifiers: App ID mit „Sign in with Apple“ → Services ID (z. B. `de.lokaly.web`) mit Return URL `https://<projekt-id>.supabase.co/auth/v1/callback` → Keys: Schlüssel mit „Sign in with Apple“ erzeugen, `.p8` herunterladen
- Daraus das Client Secret erzeugen (Anleitung: [Supabase – Login with Apple](https://supabase.com/docs/guides/auth/social-login/auth-apple)) und mit der Services ID in Supabase → Providers → Apple eintragen
- ⚠️ Das Secret läuft **spätestens nach 6 Monaten** ab → Kalender-Erinnerung setzen und neu erzeugen

**7. Ersten Admin ernennen** – nach der eigenen Registrierung: `npm run admin -- grant <deine-adresse>`. Beim nächsten Anmelden richtest du die Zwei-Faktor-App ein (Pflicht für Admins).

**Gut zu wissen**
- Admin-Rechte in der Datenbank gelten nur mit Rolle **und** Zwei-Faktor-Code (`private.is_admin()`).
- Eine entzogene Rolle wirkt spätestens nach 1 Stunde (beim Erneuern der Anmeldung); Sitzungen sofort beenden bietet Supabase per Befehl nicht an.
- Gelöschte Konten: Profil verschwindet sofort, Gewerbenachweise werden zur sofortigen Löschung eingeplant und vom täglichen Aufräum-Job entfernt.

## App (PROJ-3)

- **Mindestversion:** Tabelle `app_versions` (eine Zeile je `ios`/`android`). Lesen darf jeder, ändern nur der Admin-Befehl `npm run admin -- app-version …`.
- **Konto löschen:** Edge Function `delete-account`. Gleiche Regeln wie auf der Website: Passwort bzw. Apple/Google-Anmeldung in den letzten 10 Minuten, Admins gesperrt, Gewerbenachweise werden zur Löschung eingeplant. Antwort `{ ok: true }` oder `{ ok: false, error: "…" }`.
- **Links aus E-Mails öffnen die App:** Die Website liefert `/.well-known/apple-app-site-association` und `/.well-known/assetlinks.json` aus, sobald diese Werte in der Hosting-Umgebung (Vercel) gesetzt sind. Ohne sie öffnen die Links einfach die Website.

| Name | Wert | Woher |
|---|---|---|
| `APPLE_TEAM_ID` | 10 Zeichen, z. B. `AB12CD34EF` | Apple-Entwicklerkonto → Membership |
| `ANDROID_CERT_FINGERPRINTS` | SHA-256-Fingerabdruck(e) `AA:BB:…`, mehrere mit Komma | `npx eas-cli credentials` (Android) bzw. Google Play → App-Signatur |

Die App beansprucht nur Links unter `lokaly.de/auth/bestaetigen` – alles andere (auch die Google-/Apple-Anmeldung im Browser) bleibt auf der Website.

## Testprojekt wurde pausiert

Supabase pausiert Projekte im kostenlosen Tarif, wenn sie etwa eine Woche kaum genutzt werden (z. B. über Weihnachten). Etwa eine Woche vorher kommt eine Warn-E-Mail an den Besitzer der Organisation, nach dem Pausieren eine Bestätigung. Daten gehen dabei nicht verloren. Das Live-Projekt (Pro-Tarif) wird nie pausiert.

**Erkennen:** Die App zeigt keine Daten mehr oder meldet Verbindungsfehler; `npm run verify:supabase` schlägt bei der Verbindung fehl.

**Wieder starten (innerhalb von 90 Tagen nach dem Pausieren):**
1. [supabase.com/dashboard](https://supabase.com/dashboard) öffnen → Organisation **LOKALY** → Projekt **LOKALY Test**
2. **Resume project** klicken und bestätigen
3. Einige Minuten warten, bis das Projekt wieder als aktiv angezeigt wird
4. `npm run verify:supabase` ausführen – erwartet: „Alles in Ordnung.“
5. Den täglichen Aufräum-Job muss man nicht neu einrichten; er läuft ab der nächsten Nacht weiter.

**Vermeiden:** Die Warn-E-Mail ernst nehmen und das Projekt einmal im Dashboard öffnen oder die App kurz benutzen. Nach mehr als 90 Tagen lässt sich das Projekt nicht mehr im Dashboard wiederherstellen; dann ein neues Projekt nach der Anleitung unten anlegen (die Testdaten sind ohnehin per `npm run seed:test` wiederherstellbar).

## Neues Projekt einrichten (z. B. Live-Projekt vor dem Start)

1. Projekt in der Organisation LOKALY anlegen (Region EU, Live: Pro-Tarif).
2. Alle Dateien aus `migrations/` **in Namensreihenfolge** einspielen.
3. Im SQL-Editor einmalig die Projekt-Adresse im Tresor hinterlegen:
   `select vault.create_secret('https://<projekt-id>.supabase.co', 'project_url');`
   (Der Code `cleanup_cron_token` wird von der Migration automatisch erzeugt.)
4. Edge Function `functions/cleanup-trade-documents` veröffentlichen, **mit `verify_jwt = false`**.
   Edge Function `functions/delete-account` veröffentlichen, **mit `verify_jwt = true`** (Standard).
   Edge Function `functions/send-emails` veröffentlichen, **mit `verify_jwt = false`**, und das Secret `BREVO_API_KEY` setzen.
   Edge Functions `functions/payouts` (**`verify_jwt = true`**) und `functions/stripe-webhook` (**`verify_jwt = false`**) veröffentlichen, beide mit `functions/_shared/`. Secrets `STRIPE_SECRET_KEY` (Live: `sk_live_…`) und `STRIPE_WEBHOOK_SECRET` setzen, Webhook-Ziel in Stripe anlegen (siehe PROJ-9).
5. Neue API-Schlüssel erzeugen und in die Einstellungen der Live-Umgebung eintragen (`NEXT_PUBLIC_APP_ENV=live`).
6. **Keine** Beispieldaten laden (der Befehl verweigert es ohnehin).
7. `npm run verify:supabase` gegen die Live-Einstellungen ausführen, Security Advisor prüfen.
8. E-Mail-Versand über Brevo einrichten (Absender `noreply@lokaly.de`, DNS: SPF, DKIM, DMARC).
9. Zweiten Besitzer mit LOKALY-Adresse in der Organisation eintragen.
