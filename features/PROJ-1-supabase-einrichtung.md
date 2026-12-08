# PROJ-1: Supabase-Einrichtung

## Status: Approved
**Created:** 2026-12-07
**Last Updated:** 2026-12-08

## Dependencies
- None

## Zusammenfassung
Fundament für alle weiteren Features: getrennte Test- und Live-Umgebung, Datenspeicherung in der EU, Dateiablagen (öffentlich und vertraulich), sichere Grundeinstellungen, Regionen als Daten, realistische Beispieldaten für das Testprojekt und ein eigener E-Mail-Absender für das Live-Projekt. Fachliche Tabellen (Händler, Produkte, Bestellungen …) legt jedes Feature selbst an — PROJ-1 schafft nur das gemeinsame Fundament.

Gilt für Web-App (Next.js) und native App (Expo): beide nutzen dieselbe Umgebung.

## User Stories
- Als **Gründer** möchte ich eine getrennte Test- und Live-Umgebung, damit Entwicklung und Ausprobieren nie echte Händler-, Kunden- oder Zahlungsdaten gefährden.
- Als **Gründer** möchte ich, dass das Live-Projekt in einer eigenen LOKALY-Organisation in der EU liegt, damit Datenschutz und Auftragsverarbeitungsvertrag sauber auf LOKALY laufen.
- Als **Händler** möchte ich, dass mein Gewerbenachweis nur für mich und LOKALY-Admins sichtbar ist, damit meine Geschäftsdaten vertraulich bleiben.
- Als **Kunde** möchte ich Produkt- und Ladenfotos ohne Anmeldung sehen, damit ich frei stöbern kann.
- Als **Gründer** möchte ich ein Testprojekt mit realistischen Beispieldaten aus der Region, damit ich Funktionen sinnvoll testen und die App neuen Händlern vorführen kann.
- Als **Kunde oder Händler** möchte ich E-Mails von einer LOKALY-Adresse erhalten, damit ich ihnen vertraue und sie nicht im Spam landen.
- Als **Gründer** möchte ich tägliche Backups und keine automatische Pause im Live-Betrieb, damit der Shop erreichbar bleibt und keine Bestellungen verloren gehen.

## Out of Scope
- Registrierung, Login, Rollen (Kunde, Händler, Admin) → PROJ-2
- Inhalte und Gestaltung der Anmelde-E-Mails → PROJ-2; Bestell-E-Mails → PROJ-18
- Fachliche Tabellen für Händler, Produkte, Bestellungen usw. → jeweiliges Feature (PROJ-5 ff.)
- Upload-Oberfläche für den Gewerbenachweis → PROJ-5
- Löschen von Gewerbenachweisen im Admin-Panel → PROJ-6 (PROJ-1 legt nur die Regel fest)
- Stripe-Anbindung → PROJ-9
- Weitere Regionen über Ostholstein + Lübeck hinaus → PROJ-40 (das Fundament muss sie aber ohne Umbau zulassen)
- Freie Auswertungen / OLAP → PROJ-43
- Anlegen des Live-Projekts erfolgt erst kurz vor dem Start (im Rahmen von `/deploy`); bis Mitte Februar 2027 wird nur im Testprojekt entwickelt

## Acceptance Criteria

**Format:** Angenommen [Vorbedingung] / Wenn [Aktion] / Dann [Ergebnis]

### Umgebungen
- [ ] Angenommen das Supabase-Projekt „LOKALY Test“ (`qtmkqdovskvviccecucg`) in der Organisation LOKALY, wenn PROJ-1 umgesetzt ist, dann liegt es in einer EU-Region und ist die Umgebung für alle Entwicklung bis zum Start
- [ ] Angenommen die Web-App und die native App laufen lokal, wenn sie gestartet werden, dann verbinden sich beide mit demselben Testprojekt
- [ ] Angenommen eine Zugangsangabe zu Supabase fehlt in der Konfiguration, wenn die Web-App oder App startet, dann erscheint eine verständliche Fehlermeldung, welche Angabe fehlt — statt eines unklaren Absturzes
- [ ] Angenommen der Start steht bevor, wenn das Live-Projekt angelegt wird, dann liegt es in einer eigenen LOKALY-Organisation, in einer EU-Region, im Pro-Tarif, und hat dieselbe Struktur wie das Testprojekt, aber keinerlei Testdaten
- [ ] Angenommen Test- und Live-Projekt existieren, wenn eine Änderung an der Datenstruktur gemacht wird, dann wird sie zuerst im Testprojekt angewendet und lässt sich danach unverändert ins Live-Projekt übertragen

### Sicherheit als Grundeinstellung
- [ ] Angenommen eine neue Tabelle wird angelegt, wenn noch keine ausdrückliche Zugriffsregel existiert, dann kann niemand außer dem System sie lesen oder ändern
- [ ] Angenommen ein nicht angemeldeter Besucher, wenn er versucht, Daten direkt (ohne die App) abzufragen, dann erhält er nur, was ausdrücklich öffentlich freigegeben ist
- [ ] Angenommen die Sicherheitsprüfung von Supabase (Security Advisor) wird ausgeführt, wenn PROJ-1 abgeschlossen ist, dann meldet sie keine kritischen Warnungen

### Dateiablagen
- [ ] Angenommen ein Produkt-, Laden- oder Logofoto liegt in der öffentlichen Ablage, wenn ein nicht angemeldeter Besucher es aufruft, dann wird es angezeigt
- [ ] Angenommen ein Gewerbenachweis liegt in der vertraulichen Ablage, wenn ein nicht angemeldeter Besucher oder ein anderer Händler ihn aufruft, dann wird der Zugriff verweigert
- [ ] Angenommen ein Gewerbenachweis eines Händlers, wenn der Händler selbst oder ein LOKALY-Admin ihn aufruft, dann wird er angezeigt
- [ ] Angenommen ein Händler schließt sein Konto, wenn dies abgeschlossen ist, dann wird sein Gewerbenachweis gelöscht
- [ ] Angenommen ein Händler wurde abgelehnt, wenn 30 Tage seit der Ablehnung vergangen sind und kein neuer Nachweis eingereicht wurde, dann wird sein Gewerbenachweis gelöscht; gespeichert bleiben nur Ergebnis, Datum und prüfender Admin

### Regionen
- [ ] Angenommen PROJ-1 ist umgesetzt, wenn die Regionen abgefragt werden, dann existieren „Lübeck“ und „Ostholstein“ als Einträge (nicht fest im Code), denen spätere Händler zugeordnet werden können
- [ ] Angenommen eine neue Region soll dazukommen, wenn ein Admin sie als Eintrag anlegt, dann ist dafür keine Änderung an der Datenstruktur nötig

### Beispieldaten (nur Testprojekt)
- [ ] Angenommen das Testprojekt, wenn die Beispieldaten geladen werden, dann existieren 8–10 erfundene Händler aus Lübeck und Ostholstein mit Ladenseite, Produkten (inkl. Varianten) und einigen Bestellungen, sobald die jeweiligen Features existieren
- [ ] Angenommen das Testprojekt enthält veränderte Daten, wenn die Beispieldaten zurückgesetzt werden, dann ist der ursprüngliche Beispielzustand mit einem einzigen Befehl wiederhergestellt
- [ ] Angenommen das Live-Projekt, wenn versucht wird, Beispieldaten dort zu laden, dann wird der Vorgang verweigert
- [ ] Angenommen die Beispieldaten, wenn man sie ansieht, dann enthalten sie keine Namen, Adressen oder Fotos echter Personen oder Betriebe

### E-Mail-Versand
- [ ] Angenommen das Testprojekt, wenn eine E-Mail verschickt wird, dann genügt der eingebaute Supabase-Versand
- [ ] Angenommen das Live-Projekt, wenn eine E-Mail verschickt wird, dann kommt sie von einer Adresse unter `lokaly.de` (z. B. `noreply@lokaly.de`) über einen E-Mail-Dienst mit Servern in der EU, und die Domain ist so eingerichtet, dass die Mails als vertrauenswürdig erkannt werden

### Verfügbarkeit (Live)
- [ ] Angenommen das Live-Projekt im Pro-Tarif, wenn es eine Woche wenig Aktivität gibt, dann wird es nicht pausiert
- [ ] Angenommen das Live-Projekt, wenn Daten verloren gehen, dann lässt sich ein tägliches Backup wiederherstellen

## Edge Cases
- **Testprojekt wird pausiert** (kostenloser Tarif, eine Woche wenig Aktivität, z. B. über Weihnachten): Projekt lässt sich im Supabase-Dashboard wieder starten; die Anleitung dazu ist dokumentiert. Keine Live-Daten betroffen.
- **Verwechslung der Umgebungen**: Web-App oder App zeigen in der Testumgebung deutlich erkennbar „Test“ an, damit niemand versehentlich Testdaten für echt hält (oder umgekehrt).
- **Abgelehnter Händler reicht innerhalb der 30 Tage einen neuen Nachweis ein**: Die Löschfrist beginnt erst nach der nächsten Entscheidung neu.
- **Konto wird geschlossen, während eine Bestellung noch offen ist**: Der Gewerbenachweis wird trotzdem gelöscht; Bestelldaten unterliegen eigenen gesetzlichen Aufbewahrungsfristen (siehe PROJ-15/16).
- **E-Mail-Domain noch nicht eingerichtet, Start steht bevor**: Ohne funktionierenden eigenen Absender geht das Live-Projekt nicht online (Teil der Start-Checkliste).
- **Zugangsschlüssel geraten in Git**: Geheime Schlüssel liegen nie im Code-Repository; nur die öffentlichen Schlüssel dürfen in Web und App eingebaut sein.

## Technical Requirements (optional)
- Datenstandort: EU (Testprojekt „LOKALY Test“, `qtmkqdovskvviccecucg`: eu-west-1, Irland)
- Sicherheit: Zugriff standardmäßig verweigert, nur ausdrücklich freigegebene Daten sind lesbar
- Geheimnisse: keine geheimen Schlüssel im Repository oder in der App

## Open Questions
- [ ] Genaue Löschfrist für Gewerbenachweise abgelehnter Händler (vorläufig 30 Tage) mit Datenschutz-Berater abstimmen
- [ ] Brevo-Konditionen (kostenloses Kontingent, Auftragsverarbeitungsvertrag) vor Einrichtung prüfen
- [ ] Prüfen, ob `.env.local` noch alte Schlüssel (anon) enthält → beim Umsetzen durch neue ersetzen
- [ ] Aktuellen Preis des Supabase-Pro-Tarifs vor Abschluss auf supabase.com/pricing prüfen (Annahme: rund 25 $/Monat)
- [ ] Vor dem Start: Konto mit LOKALY-Adresse als zweiten Besitzer der Supabase-Organisation LOKALY eintragen (derzeit einziger Besitzer ist ein Konto, das auch für ein anderes Vorhaben genutzt wird)

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Zwei getrennte Supabase-Projekte (Test und Live) | Entwicklung und Ausprobieren dürfen nie echte Händler-, Kunden- oder Zahlungsdaten treffen; im kostenlosen Tarif ohne Mehrkosten möglich | 2026-12-07 |
| Bestehendes Projekt wird „LOKALY Test“, Live-Projekt kommt kurz vor dem Start | Bis Mitte Februar wird nur entwickelt; keine Kosten vor dem Start | 2026-12-07 |
| Testprojekt ist „LOKALY Test“ (`qtmkqdovskvviccecucg`) in der Organisation LOKALY, nicht das ältere Projekt in der anderen Organisation | Das ältere Projekt gehört zu einem anderen Vorhaben des Gründers; LOKALY-Daten bleiben so vollständig getrennt. Claudes Supabase-Zugang ist nur für die Organisation LOKALY freigegeben | 2026-12-08 |
| Live-Projekt in eigener LOKALY-Organisation | Auftragsverarbeitungsvertrag und Datenverantwortung laufen auf LOKALY, nicht auf ein anderes Projekt/eine Privatperson; erleichtert Übergabe und Team-Zugänge | 2026-12-07 |
| Gewerbenachweis aufbewahren, solange Händler aktiv; löschen bei Kontoschließung bzw. 30 Tage nach Ablehnung | Nachweis bei Beschwerden vorzeigbar (Qualitätsversprechen), zugleich DSGVO-Datensparsamkeit; 30 Tage ermöglichen Widerspruch/Nachreichen | 2026-12-07 |
| Live-Projekt im Pro-Tarif ab dem Start | Kostenloser Tarif pausiert bei geringer Aktivität und bietet keine herunterladbaren Backups — für einen echten Shop nicht tragbar | 2026-12-07 |
| Realistische, erfundene Beispieldaten aus der Region im Testprojekt | Suche/Startseite lassen sich nur mit Daten sinnvoll bauen; Test-App dient als Vorführung bei der Händlergewinnung | 2026-12-07 |
| Eigener E-Mail-Absender unter lokaly.de über EU-Dienst (nur Live) | Vertrauen und Zustellbarkeit; eingebauter Supabase-Versand ist nur für Tests gedacht und stark begrenzt | 2026-12-07 |
| Absender-Domain `lokaly.de` (gehört dem Gründer, DNS-Zugang vorhanden) | Voraussetzung für eigenen, vertrauenswürdigen E-Mail-Absender | 2026-12-07 |
| Regionen als Daten statt fest im Code | Weitere Regionen (PROJ-40) ohne Umbau möglich | 2026-12-07 |

### Technical Decisions
<!-- Added by /architecture -->
| Decision | Rationale | Date |
|----------|-----------|------|
| Ein Repository für Web (`src/`), App (`mobile/`) und Datenbank (`supabase/`) | Gemeinsame Änderungen bleiben synchron; ein Ort für Claude und Gründer | 2026-12-07 |
| Datenstruktur nur über nummerierte Migrationen im Repository | Test- und Live-Projekt garantiert identisch; Änderungen nachvollziehbar und wiederholbar | 2026-12-07 |
| Neue Supabase-Schlüssel (publishable/secret) statt anon/service_role | Alte Schlüssel laufen laut Supabase Ende 2026 aus; neue sind einzeln austauschbar und der geheime Schlüssel funktioniert nicht im Browser | 2026-12-07 |
| Zwei Storage-Buckets: öffentlich (Medien) und privat (Gewerbenachweise), mit Format- und Größenlimit je Bucket | Vertraulichkeit per Grundeinstellung; falsche Dateien werden schon von der Ablage abgelehnt | 2026-12-07 |
| Fotos: JPG/PNG/WebP/HEIC, max. 10 MB; Nachweise: PDF/JPG/PNG, max. 10 MB | Deckt Handyfotos (inkl. iPhone-HEIC) und gescannte Dokumente ab; 10 MB reicht für Handykameras ohne Speicher zu verschwenden | 2026-12-07 |
| Regionen als eigene Tabelle | Weitere Regionen ohne Umbau (PROJ-40) | 2026-12-07 |
| Täglicher Aufräum-Job in Supabase (Cron + Hintergrund-Funktion) mit Löschprotokoll | Fristen werden zuverlässig ohne manuelles Eingreifen eingehalten; Protokoll belegt DSGVO-konforme Löschung | 2026-12-07 |
| Beispieldaten-Befehl mit Live-Sperre | Verhindert versehentliches Befüllen des Live-Projekts mit Testdaten | 2026-12-07 |
| Umgebungs-Kennzeichen (Test/Live) als Einstellung in Web und App | Steuert Test-Hinweis und Live-Sperre | 2026-12-07 |
| E-Mail-Versand Live über Brevo (EU) per SMTP-Anbindung an Supabase | EU-Unternehmen mit EU-Servern (DSGVO), kostenloser Einstieg, deutsche Oberfläche, später auch für Bestell-Mails nutzbar | 2026-12-07 |
| `@supabase/ssr` für die Web-App | Offiziell empfohlene Anbindung für Next.js mit Server-Rendering; Voraussetzung für Anmeldung in PROJ-2 | 2026-12-07 |

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)

### Überblick
PROJ-1 hat fast keine sichtbare Oberfläche. Es schafft vier Dinge: (1) eine saubere Projektstruktur für Web, App und Datenbank, (2) die Verbindung zu Supabase mit den neuen Zugangsschlüsseln, (3) die Grundbausteine in der Datenbank (Sicherheit, Regionen, Dateiablagen, Aufräum-Job) und (4) die Beispieldaten-Mechanik.

### A) Projektstruktur (ein Repository für alles)
```
LOKALY/
+-- src/            Web-App (Next.js) – wie bisher
+-- mobile/         Native App (Expo) – wird in PROJ-3 angelegt
+-- supabase/       Datenbank-„Bauplan“
|   +-- migrations/   Jede Änderung an der Datenstruktur als nummerierter Schritt
|   +-- seed/         Beispieldaten (nur Testprojekt)
|   +-- functions/    Hintergrund-Aufgaben (z. B. Aufräum-Job)
+-- assets/         Logos und Schrift (gemeinsam für Web und App)
+-- docs/, features/
```
Warum ein Repository: Web, App und Datenbank-Bauplan ändern sich oft gemeinsam. So bleiben sie immer zueinander passend, und Claude sieht alles auf einen Blick.

### B) Sichtbare Bausteine (Web; App folgt in PROJ-3)
```
Jede Seite
+-- Test-Hinweis (schmales Band oben: „Testumgebung – keine echten Bestellungen“)
|     nur sichtbar, wenn die Umgebung „Test“ ist
+-- Konfigurationsfehler-Seite
      erscheint statt eines Absturzes, wenn eine Zugangsangabe fehlt,
      und nennt, welche Angabe fehlt
```

### C) Datenmodell (in Alltagssprache)

**Regionen** — jede Region hat:
- eindeutige Kennung
- Name (z. B. „Lübeck“, „Ostholstein“)
- Kurzname für Adressen/Filter (z. B. „luebeck“)
- aktiv ja/nein (inaktive Regionen sind vorbereitet, aber unsichtbar)
- Reihenfolge für die Anzeige

Start-Einträge: Lübeck, Ostholstein. Händler (PROJ-5) werden später einer Region zugeordnet.

**Dateiablagen** (zwei getrennte „Schränke“):
| Ablage | Inhalt | Wer darf lesen | Erlaubte Dateien |
|---|---|---|---|
| Öffentliche Medien | Produkt-, Laden-, Logo-Fotos | alle, auch ohne Anmeldung | JPG, PNG, WebP, HEIC (iPhone), max. 10 MB |
| Vertrauliche Nachweise | Gewerbescheine | nur der jeweilige Händler + LOKALY-Admins | PDF, JPG, PNG, max. 10 MB |

Wer hochladen darf, regeln die jeweiligen Features (PROJ-5, PROJ-7, PROJ-10). Die Ablage selbst lehnt falsche Formate und zu große Dateien schon ab.

**Löschprotokoll für Gewerbenachweise** — bei jeder automatischen Löschung wird festgehalten: welcher Händler, wann gelöscht, Grund (Kontoschließung oder 30 Tage nach Ablehnung). Der Nachweis selbst ist danach weg, das Protokoll bleibt als Beleg für die DSGVO-konforme Löschung.

**Umgebungs-Kennzeichen** — Web und App wissen, ob sie mit „Test“ oder „Live“ verbunden sind. Davon hängen der Test-Hinweis und die Sperre für Beispieldaten ab.

### D) Abläufe
- **Datenstruktur ändern:** Jede Änderung wird als neuer Schritt in `supabase/migrations/` gespeichert, zuerst im Testprojekt angewendet und vor dem Start in genau derselben Reihenfolge ins Live-Projekt übertragen. So sind beide garantiert gleich aufgebaut.
- **Beispieldaten:** Ein Befehl lädt bzw. setzt die Beispieldaten zurück. Er prüft vorher, mit welchem Projekt er verbunden ist, und bricht beim Live-Projekt ab. Die Beispieldaten wachsen mit: Jedes spätere Feature ergänzt seinen Teil (Händler, Produkte, Bestellungen).
- **Aufräum-Job:** Läuft einmal täglich automatisch in Supabase, löscht Gewerbenachweise, deren Frist abgelaufen ist, und schreibt das Löschprotokoll. Die fachlichen Auslöser (Konto geschlossen, Ablehnung) setzen PROJ-2 bzw. PROJ-6; PROJ-1 baut den Job und die Regel.
- **Sicherheit:** Für jede Tabelle ist der Zugriff gesperrt, bis eine ausdrückliche Regel ihn erlaubt. Nach PROJ-1 und nach jedem weiteren Feature wird die Sicherheitsprüfung von Supabase ausgeführt.

### E) Zugangsschlüssel
| Schlüssel | Wo | Darf in den Code? |
|---|---|---|
| Projekt-Adresse | Web + App | ja (öffentlich) |
| Öffentlicher Schlüssel (neu: „publishable key“) | Web + App | ja – er erlaubt nur, was die Sicherheitsregeln freigeben |
| Geheimer Schlüssel (neu: „secret key“) | nur auf dem Server (Web-Server, Hintergrund-Aufgaben) | **nein** – nur in geschützten Einstellungen, nie im Repository oder in der App |

Die alten Schlüssel („anon“/„service_role“) werden ersetzt, da Supabase sie Ende 2026 abschaltet.

### F) E-Mail-Versand (nur Live)
- **Empfehlung: Brevo** (französisches Unternehmen, Server in der EU, deutschsprachige Oberfläche, kostenloser Einstiegstarif). Supabase verschickt seine Anmelde-E-Mails dann über Brevo mit Absender `noreply@lokaly.de`.
- Einrichtung beim Start: Brevo-Konto anlegen, Domain `lokaly.de` per DNS-Einträgen bestätigen (SPF, DKIM, DMARC — sorgen dafür, dass Mails nicht als Spam gelten), Zugangsdaten in Supabase hinterlegen.
- Testprojekt: eingebauter Supabase-Versand genügt.
- Später nutzbar für Bestell-E-Mails (PROJ-18) und ggf. Newsletter.

### G) Pakete
| Paket | Zweck |
|---|---|
| `@supabase/ssr` | Supabase-Verbindung für die Web-App, die auf dem Server und im Browser funktioniert (nötig für Anmeldung ab PROJ-2) |
| `supabase` (Entwicklungswerkzeug) | Supabase-Kommandozeile: Migrationen anwenden, Beispieldaten laden, Hintergrund-Aufgaben veröffentlichen |

`@supabase/supabase-js` ist bereits installiert. Pakete für die App folgen in PROJ-3.

### H) Manuelle Schritte für den Gründer
- Erledigt (2026-12-08): Testprojekt „LOKALY Test“ in der Organisation LOKALY, neue Zugangsschlüssel in `.env.local`, Claudes Supabase-Zugang auf die Organisation LOKALY beschränkt.
- Vor dem Start: Live-Projekt in der Organisation LOKALY anlegen (Pro-Tarif), zweiten Besitzer mit LOKALY-Adresse eintragen, Brevo einrichten, DNS-Einträge setzen.

## Implementation Notes (Backend, 2026-12-08)

### Gebaut
- **Code (Web):** `src/lib/env.ts` (Prüfung der Einstellungen mit deutschen Fehlermeldungen, `ConfigError`, `checkPublicEnv()` für die Fehlerseite), `src/lib/supabase/client.ts` (Browser), `server.ts` (Server, Cookies), `admin.ts` (geheimer Schlüssel, nur Server). Alte Datei `src/lib/supabase.ts` (anon-Schlüssel) entfernt.
- **Migrationen** in „LOKALY Test“ eingespielt (Dateinamen = von Supabase vergebene Versionen):
  - `20261208050503_security_defaults` – Standard-Sperre für neue Tabellen/Funktionen, Schema `private`, `private.is_admin()`
  - `20261208050512_regions` – Tabelle `regions` + RLS, Einträge Lübeck und Ostholstein
  - `20261208050528_storage_buckets` – Buckets `public-media`, `trade-documents` + Leserechte
  - `20261208050529_trade_document_retention` – Tabellen `trade_document_retention`, `trade_document_deletion_log` + RLS
  - `20261208050539_cleanup_schedule` – pg_cron/pg_net, Code im Vault, `public.verify_cleanup_token()`, Cron 03:00 UTC
- **Vault:** `project_url` (manuell, nicht geheim), `cleanup_cron_token` (von der Migration erzeugt, verlässt die Datenbank nie)
- **Edge Function** `cleanup-trade-documents` (Version 1, `verify_jwt = false`)
- **Werkzeuge:** `npm run verify:supabase`, `npm run seed:test` (mit Live-Sperre), `supabase/seed/modules.mjs` (noch leer), `supabase/README.md` (inkl. Anleitung für das Live-Projekt)
- **Paket:** `@supabase/ssr` 0.12.7

### Abweichungen vom Tech Design
- **Supabase-Kommandozeile nicht installiert:** Migrationen und Funktion wurden über Claudes Supabase-Zugang eingespielt. Die Kommandozeile bräuchte einen persönlichen Zugangsschlüssel; sie wird erst beim Einrichten des Live-Projekts nötig (oder dort ebenfalls über Claudes Zugang).
- **Cron-Absicherung:** statt eines Edge-Function-Secrets erzeugt die Datenbank den Code selbst; die Funktion prüft ihn über `verify_cleanup_token` (nur mit geheimem Schlüssel aufrufbar). Kein manueller Schritt, kein Geheimnis außerhalb der Datenbank.
- **Löschfristen entkoppelt:** Statt die Fristen aus Händlerdaten zu berechnen (die es erst ab PROJ-5/6 gibt), tragen PROJ-2/PROJ-6 fällige Löschungen in `trade_document_retention` ein; der Job arbeitet nur diese Liste ab.

### Getestet
- 14 Unit-Tests (`src/lib/env.test.ts`, `scripts/lib/seed-guard.test.mjs`) – bestanden
- `npm run verify:supabase` mit den echten Einstellungen: 11/11 Prüfungen bestanden (Schlüssel passen zu „LOKALY Test“, Besucher lesen nur aktive Regionen, Löschdaten und Nachweise gesperrt, Buckets korrekt)
- Aufräum-Job Ende-zu-Ende: fällige Datei gelöscht, fehlende Datei als `file_was_missing` protokolliert, nicht fällige Frist unangetastet; Aufruf ohne/mit falschem Code → 401, GET → 405
- Ablage lehnt nicht erlaubte Formate ab (Textdatei abgewiesen)
- Security Advisor: keine Hinweise; Performance Advisor: nur „ungenutzter Index“ (Info, normal bei neuer Tabelle)
- `npm run build` erfolgreich

### Offen
- [x] Migration `20261208120500_advisor_fixes` (pg_net in Schema `extensions`, Leseregeln für Regionen zusammengefasst) – vom Gründer im SQL-Editor ausgeführt und im Migrationsverlauf vermerkt (2026-12-08), weil Claudes Supabase-Zugang DROP/DELETE automatisch ablehnt. Danach: Security Advisor ohne Hinweise, verify 11/11, Aufräum-Job läuft.
- [x] Testdaten aus dem Aufräum-Test entfernt (2026-12-08)
- [ ] `.env.local.example` um die neuen Einträge ergänzen (für Claude gesperrt, siehe `supabase/README.md`)
- [ ] Alte Schlüssel (anon/service_role) im Dashboard deaktivieren, sobald alles getestet ist
- [x] Sichtbarer Test-Hinweis und Konfigurationsfehler-Seite → umgesetzt in `/frontend` (siehe unten)
- [ ] `npm run lint` funktioniert nicht (Next.js 16 hat `next lint` entfernt) – Vorlagen-Thema, nicht PROJ-1

## Implementation Notes (Frontend, 2026-12-08)

### Gebaut
- `src/components/environment-banner.tsx` – schmales Band „Testumgebung · keine echten Bestellungen, Zahlungen oder Kundendaten“ (Ink-Hintergrund, weiße Schrift, `role="note"`), nur bei `NEXT_PUBLIC_APP_ENV=test`
- `src/components/config-error.tsx` – erscheint statt der App, wenn Einstellungen fehlen/ungültig sind (shadcn `Card` + `Alert`). Entwicklung: nennt jede betroffene Einstellung (nur Namen, nie Werte) und die Schritte zur Behebung. Live: nur „Wir sind gleich wieder für dich da“; Details landen im Server-Protokoll.
- `src/app/layout.tsx` – prüft die Einstellungen, zeigt Band oder Fehlerseite; `lang="de"`, Titel „LOKALY“
- **Marken-Grundlage** (Voraussetzung für alle weiteren Oberflächen): Schrift Lokaly Sans per `next/font/local` (400/500/600/700), Farb-Tokens `tealy`, `ink`, `pebble`, `mist`, `linen`, `ash`, `paper`, `snow` in Tailwind; shadcn-Grundfarben auf das Design-System umgestellt (Hintergrund Paper, Text Ink, Rahmen Linen, Fokus Tealy, Radius 12 px); Grundschrift 14 px
- Logo als `public/brand/lokaly-teal.svg`

### Abweichungen
- Seitentitel der Fehlerseite als echtes `h1` innerhalb von `CardTitle` (shadcn `CardTitle` ist kein Überschriften-Element → sonst keine Überschrift für Screenreader)
- Die Startseite (`src/app/page.tsx`) ist weiterhin die Vorlagen-Seite; sie wird mit PROJ-13 ersetzt
- Dark Mode wurde nicht angepasst (Design-System ist nur hell)

### Getestet
- 6 neue Komponententests (Band nur in Test, Fehlerseite mit/ohne Details, Einzahl/Mehrzahl, Logo) – gesamt 20/20 bestanden
- Echte App (localhost:3000): Band sichtbar, `lang="de"`, Titel „LOKALY“, alle vier Lokaly-Sans-Schnitte geladen
- Produktions-Build ohne öffentlichen Schlüssel: Fehlerseite „Wir sind gleich wieder für dich da“, kein Einstellungsname im HTML, kein Test-Band, Problem im Build-Protokoll benannt
- `npm run build` erfolgreich

## QA Test Results

**Tested:** 2026-12-08
**App URL:** http://localhost:3000 · Supabase „LOKALY Test“ (`qtmkqdovskvviccecucg`)
**Tester:** QA Engineer (AI)

Methode: Datenbank-Abfragen (nur lesend), Zugriffstests mit vier vorübergehenden Testkonten (Händler, anderer Nutzer, Admin, Angreifer mit selbst gesetztem `role=admin`) über die echte Schnittstelle – Konten, Dateien und Regionen danach wieder gelöscht –, 20 Unit-Tests, neue E2E-Suite `tests/PROJ-1-supabase-einrichtung.spec.ts`.

### Acceptance Criteria Status

#### AC-Umgebungen
- [x] Testprojekt liegt in der EU (eu-west-1, Organisation LOKALY)
- [x] Web-App verbindet sich mit dem Testprojekt · _native App: erst mit PROJ-3 prüfbar_
- [x] Fehlende/ungültige Zugangsangabe → verständliche Fehlerseite (Entwicklung: Namen der Angaben; Produktion: neutrale Seite, keine Namen im HTML) · _App: PROJ-3_
- [ ] _Nicht prüfbar:_ Live-Projekt existiert noch nicht → bei `/deploy`
- [x] Alle Strukturänderungen liegen als Migrationsdateien im Repository und stimmen mit dem Verlauf im Testprojekt überein (6/6)

#### AC-Sicherheit als Grundeinstellung
- [x] Neue Tabellen sind für Besucher und angemeldete Nutzer komplett gesperrt (BUG-1 behoben 2026-12-08; geprüft mit Probetabelle: keine Rechte)
- [x] Besucher erhält ohne Anmeldung nur die aktiven Regionen; Lösch-Planung, Löschprotokoll, Token-Prüfung und Bereich `private` sind nicht erreichbar
- [x] Security Advisor: keine Warnungen (nur Info: ein noch ungenutzter Index)

#### AC-Dateiablagen
- [x] Foto in `public-media` ist für Besucher abrufbar (HTTP 200, image/png)
- [x] Gewerbenachweis: Besucher und anderer Nutzer abgewiesen (auch Auflisten des Ordners und Teilen-Link)
- [x] Gewerbenachweis: Händler selbst und Admin können ihn lesen
- [x] Löschung bei Kontoschließung: Mechanismus (Planung + täglicher Aufräum-Job) funktioniert · _Auslöser kommt mit PROJ-2_
- [x] Löschung 30 Tage nach Ablehnung: Mechanismus funktioniert, Protokoll ohne Dateiinhalt · _Auslöser kommt mit PROJ-6_
- [x] Dateien über 10 MB und falsche Dateitypen werden abgelehnt

#### AC-Regionen
- [x] „Lübeck“ und „Ostholstein“ existieren als Einträge
- [x] Admin legt eine neue Region ohne Strukturänderung an; normale Nutzer und Angreifer können Regionen weder anlegen, ändern noch löschen; ungültige Kurznamen werden abgelehnt

#### AC-Beispieldaten
- [ ] _Nicht prüfbar:_ 8–10 Beispielhändler → kommen mit PROJ-5/7/10 (Lader ist leer vorbereitet)
- [x] Zurücksetzen mit einem Befehl (`npm run seed:test`, setzt jedes Modul zurück und lädt neu)
- [x] Live wird verweigert (`NEXT_PUBLIC_APP_ENV=live` → Abbruch mit Meldung; zusätzlich nur bekannte Testprojekt-Kennung erlaubt)
- [ ] _Nicht prüfbar:_ keine echten Personen/Betriebe → sobald Beispieldaten existieren

#### AC-E-Mail-Versand
- [x] Testprojekt nutzt den eingebauten Supabase-Versand
- [ ] _Nicht prüfbar:_ Live-Versand über Brevo/`lokaly.de` → bei `/deploy`

#### AC-Verfügbarkeit (Live)
- [ ] _Nicht prüfbar:_ Pro-Tarif und tägliche Backups → bei `/deploy`

### Edge Cases Status
- [x] **Testprojekt pausiert** – Anleitung in `supabase/README.md` → „Testprojekt wurde pausiert“ (BUG-3 behoben 2026-12-08)
- [x] **Verwechslung der Umgebungen** – Band „Testumgebung · keine echten Bestellungen …“ auf jeder Seite, fehlt in Live (Unit- + E2E-Test)
- [x] **Neuer Nachweis innerhalb der 30 Tage** – Planung ist pro Datei; Neustart der Frist liegt bei PROJ-6 (Mechanismus erlaubt es)
- [x] **Konto mit offener Bestellung geschlossen** – Löschung hängt nur am Nachweis, nicht an Bestellungen
- [ ] _Nicht prüfbar:_ **E-Mail-Domain fehlt vor Start** → Start-Checkliste bei `/deploy`
- [x] **Schlüssel in Git** – keine geheimen Schlüssel im Repository oder in der Git-Historie, `.env.local` wird ignoriert, kein `sb_secret_` im Browser-Code

### Zusätzlich geprüft
- [x] Nutzer, der sich selbst `role=admin` (user_metadata, auch per updateUser) gibt, erhält keine Admin-Rechte
- [x] Normale Nutzer können (noch) nichts hochladen – Hochladeregeln folgen in PROJ-5/7/10
- [x] Aufräum-Funktion: ohne/mit falschem Schlüssel 401, GET 405; Token-Prüfung für Besucher/Nutzer gesperrt (42501)
- [x] Geheimer Schlüssel wird bei Aufruf aus einem Browser von Supabase abgewiesen (401)
- [x] Aufräum-Job ist täglich 03:00 UTC aktiv

### Security Audit Results
- [x] Authentifizierung: ohne Anmeldung nur öffentlich freigegebene Daten
- [x] Autorisierung: Nutzer kommen nicht an Gewerbenachweise anderer
- [x] Rechteausweitung über selbst gesetzte Rolle nicht möglich
- [x] Eingaben: Kurznamen der Regionen per Regel geprüft; Dateigröße/-typ begrenzt
- [x] Geheimnisse: nicht im Browser-Code, nicht in Git
- [x] BUG-1 behoben: keine Nebenrechte TRUNCATE/REFERENCES/TRIGGER/MAINTAIN mehr für `anon`/`authenticated`
- [x] BUG-2 behoben: neue Funktionen sind standardmäßig für niemanden ausführbar; `private.set_updated_at` nur noch für den Besitzer
- Hinweis: Die Ablage prüft nur den angegebenen Dateityp, nicht den tatsächlichen Inhalt (Text als `image/png` angenommen). Bei Uploads in PROJ-5/7/10 berücksichtigen.
- Hinweis: Wird einem Admin die Rolle entzogen, gilt sie bis zur nächsten Anmeldungs-Erneuerung (max. ca. 1 Stunde) weiter. Bei PROJ-2/4 berücksichtigen.
- Rate Limiting: für PROJ-1 nicht relevant (keine eigenen Schnittstellen); Supabase-Standardgrenzen gelten.

### Bugs Found

#### BUG-1: Besucher und Nutzer erhalten auf neuen Tabellen weiterhin TRUNCATE, REFERENCES und TRIGGER — ✅ BEHOBEN
- **Severity:** Medium
- **Steps to Reproduce:**
  1. Im SQL-Editor die Standardrechte für Tabellen von `postgres` im Schema `public` abfragen (`pg_default_acl`)
  2. Expected: `anon` und `authenticated` erhalten auf neuen Tabellen gar nichts
  3. Actual: sie erhalten `Dxtm` (TRUNCATE, REFERENCES, TRIGGER, MAINTAIN), auf Sequenzen `w`; entsprechend haben sie diese Rechte auf `regions`, `trade_document_retention`, `trade_document_deletion_log`
- **Bewertung:** Über die App-Schnittstelle nicht ausnutzbar (TRUNCATE ist dort nicht aufrufbar). TRUNCATE umgeht aber die Zugriffsregeln (RLS); das Grundprinzip „nichts ist freigegeben, solange keine Regel existiert“ ist damit nicht vollständig erfüllt.
- **Priority:** Fix before deployment (kleine Migration: Standardrechte komplett entziehen + bestehende Tabellen nachziehen)

#### BUG-2: `private.set_updated_at` ist für jeden ausführbar — ✅ BEHOBEN
- **Severity:** Low
- **Steps to Reproduce:** Rechte der Funktion abfragen → `EXECUTE` für PUBLIC
- **Bewertung:** Reine Trigger-Funktion im nicht freigegebenen Schema `private`, von außen nicht erreichbar. Aufräumen für Konsistenz.
- **Priority:** Fix together with BUG-1

#### BUG-3: Anleitung „Pausiertes Testprojekt wieder starten“ fehlt — ✅ BEHOBEN
- **Severity:** Low
- **Steps to Reproduce:** `supabase/README.md` öffnen → kein Abschnitt dazu (Edge Case der Spec verlangt ihn)
- **Priority:** Fix before deployment

#### BUG-4: `.env.local.example` enthält die neuen Einträge nicht
- **Severity:** Low
- **Steps to Reproduce:** Datei öffnen → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_APP_ENV` fehlen bzw. alte Namen
- **Bewertung:** Für Claude gesperrt; muss der Gründer eintragen
- **Priority:** Fix before deployment

#### BUG-5: Alte Schlüssel (anon/service_role) sind im Testprojekt noch aktiv
- **Severity:** Low
- **Steps to Reproduce:** Supabase-Dashboard → API Keys → Legacy-Schlüssel aktiv
- **Priority:** Fix before deployment (im Dashboard deaktivieren)

#### BUG-6: `npm run lint` funktioniert nicht
- **Severity:** Low (Werkzeug, nicht PROJ-1)
- **Steps to Reproduce:** `npm run lint` → `next lint` existiert in Next.js 16 nicht mehr
- **Priority:** Nice to have (Vorlage auf ESLint-CLI umstellen)

#### Nicht-PROJ-1-Beobachtung
- Startseite ist noch die Next.js-Vorlage (verweist auf nicht vorhandene Geist-Schrift). Wird mit PROJ-13 ersetzt.

### Automatisierte Tests
- `npm test`: 20/20 bestanden
- E2E `tests/PROJ-1-supabase-einrichtung.spec.ts`: 28/28 bestanden im installierten Google Chrome (Desktop und Handy-Größe Pixel 7; Band bei 375/768/1440 px ohne seitliches Scrollen)
- Safari (WebKit) und Firefox: nicht getestet – der Download der Playwright-Testbrowser blieb auf diesem Rechner zweimal hängen. Nachholen mit `npx playwright install` und `npm run test:e2e`. Risiko gering: PROJ-1 zeigt nur ein Textband ohne Browser-Besonderheiten.

### Summary
- **Acceptance Criteria:** 20/20 prüfbare bestanden (nach Behebung von BUG-1), 7 erst mit späteren Features bzw. Live prüfbar
- **Bugs Found:** 6 total (0 critical, 0 high, 1 medium, 5 low) – BUG-1, -2, -3 behoben; offen: BUG-4, -5 (Gründer), BUG-6 (Vorlage)
- **Security:** Bestanden
- **Production Ready:** YES – BUG-4 und BUG-5 vor dem Live-Start erledigen
- **Recommendation:** Freigeben

### Fehlerbehebung nach QA (2026-12-08)
- Migration `20261208080645_revoke_remaining_default_privileges`: entzieht `anon`/`authenticated` TRUNCATE, REFERENCES, TRIGGER, MAINTAIN auf allen bestehenden und künftigen Tabellen in `public` sowie UPDATE auf Sequenzen; `private.set_updated_at` nur noch für den Besitzer.
- Migration `20261208080715_revoke_function_execute_globally`: Die Sperre für Funktionen nur im Bereich `private` wirkte nicht (PostgreSQL kann eine allgemein erteilte Standard-Berechtigung nicht je Bereich entziehen). Deshalb jetzt allgemein: neue Funktionen von `postgres` sind für niemanden ausführbar, bis sie ausdrücklich freigegeben werden.
- Nachgeprüft: Probetabelle und Probefunktion (sofort zurückgerollt) ohne Rechte für Besucher/Nutzer; Admin ändert Region und Zeitstempel wird gesetzt; `verify:supabase` alles in Ordnung; 7/7 E2E-Schnittstellentests; Security Advisor ohne Hinweise.
- Hinweis: Die Standardrechte für Objekte, die Supabase intern als `supabase_admin` anlegt, lassen sich vom Projekt aus nicht ändern; eigene Migrationen laufen als `postgres` und sind abgedeckt.
- `supabase/README.md`: neuer Abschnitt „Testprojekt wurde pausiert“, Sicherheitsgrundsätze ergänzt.

## Deployment
_To be added by /deploy_
