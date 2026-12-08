# Supabase — LOKALY

Bauplan der Datenbank. Gilt für das Testprojekt **„LOKALY Test“** (`qtmkqdovskvviccecucg`) und das spätere Live-Projekt (beide in der Supabase-Organisation **LOKALY**).

## Ordner

| Ordner | Inhalt |
|---|---|
| `migrations/` | Jede Änderung an der Datenstruktur als nummerierter Schritt. **Nie nachträglich ändern** – Korrekturen immer als neue Migration. |
| `functions/` | Hintergrund-Funktionen (Edge Functions), z. B. `cleanup-trade-documents` |
| `seed/` | Beispieldaten-Module (nur Testprojekt), registriert in `seed/modules.mjs` |

## Befehle

| Befehl | Zweck |
|---|---|
| `npm run verify:supabase` | Prüft `.env.local`, die Verbindung und die Sicherheitsregeln. Gibt keine Schlüssel aus. |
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
5. Neue API-Schlüssel erzeugen und in die Einstellungen der Live-Umgebung eintragen (`NEXT_PUBLIC_APP_ENV=live`).
6. **Keine** Beispieldaten laden (der Befehl verweigert es ohnehin).
7. `npm run verify:supabase` gegen die Live-Einstellungen ausführen, Security Advisor prüfen.
8. E-Mail-Versand über Brevo einrichten (Absender `noreply@lokaly.de`, DNS: SPF, DKIM, DMARC).
9. Zweiten Besitzer mit LOKALY-Adresse in der Organisation eintragen.
