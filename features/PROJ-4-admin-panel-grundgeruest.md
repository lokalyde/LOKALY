# PROJ-4: Admin-Panel: Grundgerüst

## Status: Planned
**Created:** 2026-12-09
**Last Updated:** 2026-12-09

## Dependencies
- Requires: PROJ-1 (Supabase-Einrichtung) – Test/Live-Trennung, Admin-Prüfung in der Datenbank
- Requires: PROJ-2 (Anmeldung und Rollen) – Konten, Rolle `admin`, Zwei-Faktor-Pflicht, Admin-Befehle, Zwei-Faktor-Einrichtung
- Wird genutzt von: PROJ-6 (Händler prüfen), PROJ-19 (Bestellungen), PROJ-22 (Inhalte), PROJ-25 (Kundenanfragen), PROJ-37–39, PROJ-43–44, PROJ-47 (Geschenkkarten)

## Zusammenfassung
Das Admin-Panel ist ein eigener, nur für Admins zugänglicher Web-Bereich unter **admin.lokaly.de**. Es hat eine **eigene, schlichte Anmeldung**:
- E-Mail, Passwort und immer der Zwei-Faktor-Code
- kein Registrieren, kein Apple/Google
- dasselbe Konto wie auf lokaly.de, aber eine eigene Anmeldung
- Abmeldung nach 8 Stunden ohne Aktivität

Das Grundgerüst besteht aus vier Teilen:
1. **Layout:** Seitenleiste mit Menü, Kopfzeile mit Name und Abmelden.
2. **Startseite mit Aufgaben-Kacheln:** offene Aufgaben je Bereich mit Zähler. Jede Kachel erscheint, sobald ihr Feature gebaut ist.
3. **Admin-Protokoll:** Jedes Admin-Feature trägt dort ein, wer wann was geändert hat. Die Einträge lassen sich nicht löschen.
4. **Hinweis Test oder Live:** Eine deutliche Kennzeichnung, ob man in der Testumgebung oder in der echten Umgebung arbeitet.

Die eigentlichen Admin-Bereiche (Händlerfreigabe, Bestellungen usw.) bringen die späteren Features mit.

## User Stories
- Als **Admin** möchte ich mich auf einer eigenen Adresse anmelden, getrennt vom Shop, damit der Admin-Bereich klar abgegrenzt und besser geschützt ist.
- Als **Admin** möchte ich nach der Anmeldung sofort sehen, was zu tun ist (Händler zu prüfen, offene Anfragen, Problemfälle), damit nichts liegen bleibt.
- Als **Admin** möchte ich über ein festes Menü schnell zwischen den Admin-Bereichen wechseln.
- Als **Gründer** möchte ich nachvollziehen können, welcher Admin wann was geändert hat, damit Fehler und Missbrauch auffallen und ich Datenschutz-Nachweise habe.
- Als **Admin** möchte ich jederzeit erkennen, ob ich im Test oder in der echten Umgebung arbeite, damit ich nichts Echtes versehentlich ändere.
- Als **Kunde oder Händler** möchte ich, dass Unbefugte nie in den Admin-Bereich gelangen, auch nicht mit einem gestohlenen Passwort.

## Out of Scope
- Die einzelnen Admin-Bereiche: Händler prüfen → **PROJ-6**; Bestellungen → **PROJ-19**; Inhalte → **PROJ-22**; Kundenanfragen → **PROJ-25**; Geschenkkarten → **PROJ-47**; Einblicke → **PROJ-37**; Marketing → **PROJ-38**; Dokumente → **PROJ-39**; Auswertungen → **PROJ-43**; Social Media → **PROJ-44**
- Kennzahlen auf der Startseite (Umsatz, Anzahl Händler/Kunden) → **PROJ-37**
- Admins ernennen/entziehen und Zwei-Faktor zurücksetzen per Oberfläche (bleibt Befehl aus PROJ-2)
- Konten suchen und Kundendaten einsehen (eigener Bereich, später bei Bedarf)
- Abgestufte Admin-Rechte (z. B. nur lesen) – alle Admins haben dieselben Rechte
- Vier-Augen-Freigaben
- Admin-Panel in der App (laut PRD nur im Web)
- Optimierung für Handys (Desktop und Tablet zuerst; auf dem Handy nutzbar, aber nicht optimiert)
- Anmeldung mit Apple/Google, Registrierung, „Passwort vergessen“ auf admin.lokaly.de (Passwort wird auf lokaly.de zurückgesetzt)
- Benachrichtigungen per Push

## Acceptance Criteria

### Adresse und Anmeldung
- [ ] Angenommen jemand ruft admin.lokaly.de (oder eine Unterseite) ohne Anmeldung auf, wenn die Seite lädt, dann sieht er die Admin-Anmeldung mit E-Mail und Passwort, ohne Registrieren, Apple oder Google
- [ ] Angenommen jemand gibt falsche Zugangsdaten ein, wenn er sich anmelden will, dann sieht er dieselbe neutrale Meldung wie auf lokaly.de, ohne Hinweis, ob das Konto existiert oder Admin ist
- [ ] Angenommen ein Admin mit eingerichtetem zweiten Faktor gibt E-Mail und Passwort richtig ein, wenn er weitergeht, dann muss er den 6-stelligen Code eingeben, bevor er irgendetwas vom Admin-Panel sieht
- [ ] Angenommen ein Admin hat noch keinen zweiten Faktor, wenn er sich anmeldet, dann muss er ihn zuerst einrichten (QR-Code, Code bestätigen) wie in PROJ-2
- [ ] Angenommen ein Konto ohne Admin-Rolle meldet sich mit richtigen Zugangsdaten an, wenn die Anmeldung geprüft wird, dann sieht es „Für dieses Konto gibt es keinen Zugang zum Admin-Bereich“ mit einem Link zu lokaly.de, und es bleibt auf admin.lokaly.de nicht angemeldet
- [ ] Angenommen jemand gibt mehrfach falsche Passwörter oder Codes ein, wenn eine Grenze erreicht ist, dann wird er vorübergehend gebremst (wie auf lokaly.de)
- [ ] Angenommen ein Admin hat sein Passwort vergessen, wenn er auf der Admin-Anmeldung „Passwort vergessen?“ wählt, dann wird er zur Passwort-Zurücksetzung auf lokaly.de geleitet
- [ ] Angenommen ein Admin ist auf lokaly.de angemeldet, wenn er admin.lokaly.de öffnet, dann muss er sich dort trotzdem eigens anmelden. Umgekehrt meldet ihn die Admin-Anmeldung nicht auf lokaly.de an
- [ ] Angenommen ein angemeldeter Admin ist 8 Stunden lang nicht aktiv, wenn er danach etwas tut, dann ist er abgemeldet und muss sich mit Passwort und Code neu anmelden. Danach landet er wieder auf der zuletzt geöffneten Seite
- [ ] Angenommen einem angemeldeten Admin wird die Rolle entzogen, wenn er danach eine Seite lädt oder etwas speichert, dann wird er spätestens mit der nächsten Erneuerung der Anmeldung (bis 1 Stunde) hinausgeworfen; Daten erhält er ab dem Entzug ohnehin nicht mehr (Datenbank prüft)
- [ ] Angenommen ein Admin wählt „Abmelden“, wenn er bestätigt, dann ist er auf admin.lokaly.de abgemeldet und sieht die Admin-Anmeldung

### Layout und Navigation
- [ ] Angenommen ein Admin ist angemeldet, wenn eine Admin-Seite lädt, dann sieht er links eine Seitenleiste mit LOKALY-Logo, „Admin“ und dem Menü sowie oben seinen Vornamen und „Abmelden“
- [ ] Angenommen ein Bereich ist schon gebaut, wenn der Admin das Menü ansieht, dann steht er dort mit Symbol und gegebenenfalls einem Zähler offener Aufgaben. Noch nicht gebaute Bereiche erscheinen nicht
- [ ] Angenommen der Admin wählt einen Menüpunkt, wenn die Seite wechselt, dann ist der aktive Menüpunkt hervorgehoben
- [ ] Angenommen das Fenster ist schmal (Tablet), wenn der Admin die Seite nutzt, dann lässt sich die Seitenleiste ein- und ausklappen und nichts scrollt seitlich
- [ ] Angenommen ein Admin ruft eine Adresse auf, die es nicht gibt, wenn die Seite lädt, dann sieht er eine Admin-Fehlerseite „Seite nicht gefunden“ mit Link zur Startseite

### Startseite mit Aufgaben
- [ ] Angenommen ein Admin ist angemeldet, wenn er die Startseite öffnet, dann sieht er „Hallo [Vorname]“ und eine Kachel je gebautem Bereich mit offenen Aufgaben. Jede Kachel zeigt Titel, Zähler und Link, z. B. „Händler zu prüfen“ (PROJ-6), „Offene Kundenanfragen“ (PROJ-25), „Bestellungen mit Problemen“ (PROJ-19), „Geschenkkarten zu prüfen“ (PROJ-47)
- [ ] Angenommen alle Zähler stehen auf 0, wenn der Admin die Startseite öffnet, dann sieht er „Alles erledigt – keine offenen Aufgaben“
- [ ] Angenommen noch kein Bereich mit Aufgaben ist gebaut (direkt nach PROJ-4), wenn der Admin die Startseite öffnet, dann sieht er eine freundliche Begrüßung und den Hinweis, dass hier künftig die offenen Aufgaben erscheinen
- [ ] Angenommen ein Zähler kann nicht geladen werden, wenn die Startseite erscheint, dann zeigt nur diese Kachel „Konnte nicht geladen werden – erneut versuchen“, die übrigen funktionieren
- [ ] Angenommen ein Admin kehrt zur Startseite zurück, wenn sich Aufgaben inzwischen geändert haben, dann zeigen die Zähler den aktuellen Stand

### Admin-Protokoll
- [ ] Angenommen ein späteres Admin-Feature ändert etwas (z. B. Händler freigeben, Karte sperren), wenn die Änderung gespeichert wird, dann entsteht im Protokoll ein Eintrag mit:
  - Zeitpunkt
  - Admin
  - Bereich
  - Aktion
  - betroffenem Objekt (mit Link)
  - Begründung (falls vorhanden)
  - Umgebung (Test oder Live)
- [ ] Angenommen ein Admin meldet sich an oder ab, oder eine Anmeldung scheitert wegen fehlender Admin-Rolle, wenn das passiert, dann wird das ebenfalls protokolliert
- [ ] Angenommen ein Admin öffnet „Protokoll“, wenn die Seite lädt, dann sieht er die Einträge, neueste zuerst, seitenweise, und kann nach Admin, Bereich und Zeitraum filtern
- [ ] Angenommen ein Protokolleintrag existiert, wenn irgendjemand ihn ändern oder löschen will (auch ein Admin, auch über die Schnittstelle), dann ist das nicht möglich
- [ ] Angenommen das Protokoll ist noch leer, wenn ein Admin es öffnet, dann sieht er „Noch keine Einträge“

### Test und Live
- [ ] Angenommen das Admin-Panel läuft gegen die Testumgebung, wenn eine Seite lädt, dann ist oben ein deutliches farbiges Band „Testumgebung“ zu sehen, auch auf der Anmeldeseite
- [ ] Angenommen das Admin-Panel läuft gegen die echte Umgebung, wenn eine Seite lädt, dann steht in der Seitenleiste dezent „Live“, damit die Umgebung immer erkennbar ist

### Schutz
- [ ] Angenommen jemand ist auf admin.lokaly.de nicht als Admin mit Zwei-Faktor angemeldet, wenn er eine Admin-Seite oder Admin-Daten direkt abruft, dann erhält er nichts (Prüfung auf dem Server und in der Datenbank, nicht nur in der Oberfläche)
- [ ] Angenommen eine Suchmaschine besucht admin.lokaly.de, wenn sie die Seiten liest, dann wird nichts davon in Suchergebnisse aufgenommen
- [ ] Angenommen jemand versucht, admin.lokaly.de in einer fremden Seite einzubetten, wenn der Browser das lädt, dann wird es verhindert

## Edge Cases
- **Admin ist gleichzeitig Händler:** Auf admin.lokaly.de ist das ohne Bedeutung; der Laden wird auf lokaly.de bzw. in der App verwaltet.
- **Zwei Admins arbeiten gleichzeitig:** Die Zähler aktualisieren sich beim Neuladen bzw. beim Zurückkehren zur Startseite; Konflikte bei gleichzeitigen Änderungen regeln die einzelnen Bereiche (z. B. PROJ-47).
- **Admin verliert Handy mit der Authenticator-App:** Der Gründer setzt den zweiten Faktor per Befehl zurück (PROJ-2); danach Neueinrichtung bei der nächsten Admin-Anmeldung.
- **Letzter Admin verliert den Zugang komplett:** Der Gründer nutzt die Admin-Befehle mit dem geheimen Schlüssel (PROJ-2) – unabhängig vom Admin-Panel.
- **Admin öffnet admin.lokaly.de in mehreren Tabs:** Alle Tabs teilen eine Anmeldung; Abmelden in einem Tab meldet alle ab (spätestens beim nächsten Klick).
- **Verbindung bricht ab:** Seiten zeigen eine verständliche Meldung statt leerer Flächen; Eingaben in Formularen bleiben erhalten (gilt als Regel für alle Admin-Bereiche).
- **Sehr altes Protokoll (Jahre):** Filter und Seitenweise-Laden bleiben schnell. Einträge werden nach Ablauf ihrer Aufbewahrungsfrist automatisch gelöscht (10 Jahre für geldbezogene Aktionen wie Erstattungen und Guthaben-Korrekturen, sonst 3 Jahre); vorher kann niemand sie löschen.

## Technical Requirements (optional)
- **Adresse:** admin.lokaly.de (Live) und admin-test.lokaly.de (Test); lokal eine eigene Entwicklungsadresse (Details in `/architecture`).
- **Anmeldung:** eigene Anmeldung je Adresse; Zwei-Faktor immer Pflicht; Abmeldung nach 8 Stunden Inaktivität.
- **Sicherheit:** Admin-Rechte werden auf dem Server und in der Datenbank geprüft (Rolle **und** Zwei-Faktor, PROJ-2); keine Indizierung; keine Einbettung in fremde Seiten.
- **Protokoll:** unveränderlich, nur anfügbar; Grundlage für alle Admin-Features. Automatische Löschung nach Ablauf der Aufbewahrungsfrist (10 Jahre geldbezogen, sonst 3 Jahre).
- **Browser:** aktuelle Versionen von Chrome, Firefox, Safari, Edge; Desktop ab 1280 px, Tablet ab 768 px.
- **Design:** Lokaly Sans, Tealy, shadcn/ui (siehe `docs/design-system.md`) – ruhig und funktional.

## Open Questions
- [ ] **Anwalt/Steuerberater:** Aufbewahrungsfristen des Protokolls (siehe Decision Log) bei Gelegenheit bestätigen lassen

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Eigene Adresse admin.lokaly.de statt lokaly.de/admin | Gründerentscheidung: klare Trennung von Shop und Verwaltung | 2026-12-09 |
| Eigene, schlichte Admin-Anmeldung (E-Mail, Passwort, immer Code; kein Registrieren, kein Apple/Google), getrennt von lokaly.de | Weniger Angriffsfläche; die Trennung soll auch bei der Anmeldung gelten | 2026-12-09 |
| Abmeldung nach 8 Stunden Inaktivität | Ein Arbeitstag ohne Neuanmeldung, aber kein dauerhaft offener Admin-Zugang auf fremden oder geteilten Geräten | 2026-12-09 |
| Startseite = Aufgaben-Kacheln mit Zählern, je gebautem Bereich | Admins sehen sofort, was zu tun ist; Kennzahlen gehören zu PROJ-37 | 2026-12-09 |
| Menü zeigt nur gebaute Bereiche | Keine leeren „Kommt bald“-Seiten | 2026-12-09 |
| Gemeinsames, unveränderliches Admin-Protokoll als Grundlage in PROJ-4 | Nachvollziehbarkeit über alle Bereiche, Datenschutz-Nachweise, Vorbereitung auf mehrere Admins | 2026-12-09 |
| Admin-Verwaltung bleibt per Befehl (PROJ-2) | Selten und sicherheitskritisch; spart Bauzeit | 2026-12-09 |
| Fehlgeschlagene Anmeldungen ohne Admin-Rolle werden protokolliert | Versuche, in den Admin-Bereich zu kommen, sollen auffallen | 2026-12-09 |
| Desktop und Tablet zuerst | Admin-Arbeit findet am Schreibtisch statt | 2026-12-09 |
| Protokoll-Aufbewahrung: 10 Jahre für geldbezogene Aktionen, sonst 3 Jahre, danach automatische Löschung | 10 Jahre entspricht der steuerlichen Aufbewahrungsfrist für Buchungsbelege; 3 Jahre reichen als Nachweis für übrige Aktionen und halten personenbezogene Daten knapp (Datenschutz). Entschieden von Claude im Auftrag des Gründers | 2026-12-09 |
| Test-Panel unter admin-test.lokaly.de | Feste, leicht erkennbare Adresse für Tests und automatische Prüfungen; lokaly.de gehört dem Gründer bereits. Entschieden von Claude im Auftrag des Gründers | 2026-12-09 |

### Technical Decisions
<!-- Added by /architecture -->
| Decision | Rationale | Date |
|----------|-----------|------|

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)
_To be added by /architecture_

## QA Test Results
_To be added by /qa_

## Deployment
_To be added by /deploy_
