# PROJ-4: Admin-Panel: Grundgerüst

## Status: Approved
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
1. **Layout:** Weiße Seite im Stil des Airbnb-Gastgeber-Bereichs: Kopfzeile mit Logo, Reitern und rundem Menü-Knopf (Name, weitere Bereiche, Abmelden).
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
- [ ] Angenommen ein Admin ist angemeldet, wenn eine Admin-Seite lädt, dann sieht er oben eine Kopfzeile mit LOKALY-Logo und „Admin“, den Reitern (Start, gebaute Bereiche, Protokoll) und rechts einem runden Menü-Knopf mit seinem Anfangsbuchstaben; im Menü stehen sein Vorname und „Abmelden“
- [ ] Angenommen ein Bereich ist schon gebaut, wenn der Admin die Kopfzeile ansieht, dann steht er dort als Reiter (die ersten 4 Bereiche) oder im Menü-Knopf (ab dem 5. Bereich), gegebenenfalls mit einem Zähler offener Aufgaben. Noch nicht gebaute Bereiche erscheinen nicht
- [ ] Angenommen der Admin wählt einen Reiter, wenn die Seite wechselt, dann ist der aktive Reiter dunkel und unterstrichen
- [ ] Angenommen das Fenster ist schmal (Handy), wenn der Admin die Seite nutzt, dann stehen die Reiter in einer wischbaren Zeile unter der Kopfzeile und die Seite selbst scrollt nicht seitlich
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
- [ ] Angenommen das Admin-Panel läuft gegen die echte Umgebung, wenn eine Seite lädt, dann steht in der Kopfzeile neben „Admin“ dezent „Live“, damit die Umgebung immer erkennbar ist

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
| Gestaltung nach dem Airbnb-Gastgeber-Bereich: weiße Seite, Reiter oben statt Seitenleiste, runder Menü-Knopf (ersetzt „Seitenleiste mit Menü“) | Gründerentscheidung nach Ansicht der Oberfläche; einheitliches Leitbild für alle Nebenseiten (docs/design-system.md). Ab dem 5. Bereich wandern weitere Bereiche in den Menü-Knopf | 2026-12-09 |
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
| Admin-Panel als Bereich der bestehenden Next.js-App, ausgeliefert unter admin.lokaly.de per Weiche im Türsteher (`src/proxy.ts`); auf lokaly.de unsichtbar (404) | Ein Projekt, gemeinsame Bausteine und Design; die Trennung entsteht durch Adresse, Anmeldung und Rechteprüfung | 2026-12-09 |
| Getrennte Anmeldung durch adressgebundene Anmelde-Cookies (keine gemeinsame Cookie-Domain) | Erfüllt „eigene Anmeldung“ ohne Zusatzaufwand | 2026-12-09 |
| Lokal admin.localhost:3000, Test admin-test.lokaly.de, Live admin.lokaly.de; Admin-Adresse als Einstellung (`ADMIN_HOST`) | Gleiches Verhalten in allen Umgebungen, keine fest eingebauten Adressen | 2026-12-09 |
| 8 Stunden Inaktivität über eigene Tabelle „Admin-Sitzungen“, geprüft im Türsteher (Aktualisierung höchstens alle paar Minuten) | Die Supabase-Einstellung gibt es nur im kostenpflichtigen Tarif und gälte für alle Konten | 2026-12-09 |
| Admin-Protokoll als nur anfügbare Tabelle; Schreiben nur über eine Datenbank-Funktion im selben Schritt wie die Änderung; Anmelde-Ereignisse schreibt der Server | Kein Eintrag ohne Änderung und umgekehrt; niemand kann Einträge ändern oder löschen | 2026-12-09 |
| Aufbewahrungsklasse je Eintrag (Geld 10 Jahre / Standard 3 Jahre), tägliches Löschen per Datenbank-Zeitplaner (wie PROJ-1) | Fristen werden automatisch eingehalten | 2026-12-09 |
| Bereichs-Verzeichnis im Code als Quelle für Menü und Aufgaben-Kacheln | Neue Admin-Features erscheinen durch einen Eintrag, ohne Umbau von Menü und Startseite | 2026-12-09 |
| Keine E-Mail-Links auf admin.lokaly.de (Passwort-Zurücksetzen auf lokaly.de) | Keine zusätzlichen Weiterleitungsadressen in Supabase, weniger Angriffsfläche | 2026-12-09 |
| Suchmaschinen-Sperre und Einbettungsverbot nur für die Admin-Adresse | Schutz des Admin-Panels, ohne den Shop zu beeinflussen | 2026-12-09 |
| Keine neuen Pakete (shadcn Sidebar u. a. vorhanden) | Weniger Abhängigkeiten | 2026-12-09 |

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)

### Überblick
Das Admin-Panel ist **kein zweites Projekt**. Es ist ein eigener Bereich in der bestehenden Web-App, die unter zwei Adressen läuft:
- **lokaly.de** zeigt den Shop.
- **admin.lokaly.de** zeigt ausschließlich das Admin-Panel.

Der vorhandene **Türsteher** (`src/proxy.ts`, aus PROJ-2) erkennt an der Adresse, welcher Teil gemeint ist:
- Anfragen an admin.lokaly.de leitet er intern in den Admin-Bereich.
- Auf lokaly.de ist der Admin-Bereich unsichtbar und liefert „Seite nicht gefunden“.

Was wir damit sparen:
- Code, Design-System und Anmeldebausteine aus PROJ-2 werden mitbenutzt.
- Es gibt nur ein Projekt in Vercel, ohne zusätzliche Kosten.

**Getrennte Anmeldung ohne Mehraufwand:** Browser speichern die Anmeldung pro Adresse. Wer auf lokaly.de angemeldet ist, ist es auf admin.lokaly.de deshalb nicht, und umgekehrt. Genau das verlangt die Spec.

| Umgebung | Shop | Admin-Panel | Datenbank |
|---|---|---|---|
| Live | lokaly.de | admin.lokaly.de | Live-Projekt |
| Test | (Test-Adresse, kommt mit /deploy) | admin-test.lokaly.de | Testprojekt |
| Lokal | localhost:3000 | admin.localhost:3000 | Testprojekt |

`admin.localhost` funktioniert in Chrome, Firefox und Safari ohne Einrichtung.

### A) Bildschirme und Bausteine
```
admin.lokaly.de
+-- Anmeldung (ohne Seitenleiste, schlichte Karte)
|   +-- Schritt 1: E-Mail + Passwort  (+ Link „Passwort vergessen?“ → lokaly.de)
|   +-- Schritt 2: 6-stelliger Code   (Baustein aus PROJ-2)
|   +-- Pflicht-Einrichtung Zwei-Faktor, falls noch keiner (Baustein aus PROJ-2)
|   +-- Hinweis „Kein Zugang zum Admin-Bereich“ (Konto ohne Admin-Rolle)
|
+-- Admin-Rahmen (alle Seiten nach der Anmeldung)
|   +-- Band „Testumgebung“ (nur Test, auch auf der Anmeldung; vorhandener Baustein)
|   +-- Seitenleiste (shadcn „Sidebar“) – später ersetzt durch Kopfzeile mit Reitern, siehe Decision Log
|   |   +-- LOKALY-Logo + „Admin“, Umgebung („Live“ dezent)
|   |   +-- Menü: Start, [gebaute Bereiche mit Zähler], Protokoll
|   |   +-- einklappbar (Tablet)
|   +-- Kopfzeile: Vorname, „Abmelden“
|
+-- Start
|   +-- „Hallo [Vorname]“
|   +-- Aufgaben-Kacheln (je gebautem Bereich: Titel, Zähler, Link)
|   |   +-- je Kachel eigener Ladezustand / Fehler „erneut versuchen“
|   +-- „Alles erledigt“ bzw. Begrüßung, solange noch kein Bereich existiert
|
+-- Protokoll
|   +-- Filter: Admin, Bereich, Zeitraum
|   +-- Tabelle (seitenweise, neueste zuerst), Link zum betroffenen Objekt
|   +-- „Noch keine Einträge“
|
+-- „Seite nicht gefunden“ (Admin-Variante)
```

**Bereichs-Verzeichnis:** Eine zentrale Liste im Code beschreibt jeden Admin-Bereich mit Name, Symbol, Adresse und, falls vorhanden, einer Abfrage für „offene Aufgaben“. Menü und Startseite bauen sich aus dieser Liste auf. Ein späteres Feature wie PROJ-6 trägt sich dort mit einer Zeile ein und erscheint danach automatisch im Menü und als Kachel. PROJ-4 selbst bringt nur „Start“ und „Protokoll“ mit.

### B) Daten
**Admin-Protokoll.** Neue Tabelle. Jeder Eintrag enthält:
- Zeitpunkt
- Admin (Konto und Name zum Zeitpunkt der Aktion)
- Bereich, z. B. „Händler“ oder „Geschenkkarten“
- Aktion, z. B. „freigegeben“ oder „gesperrt“
- betroffenes Objekt (Art und Kennung, für den Link)
- Begründung (optional)
- Aufbewahrungsklasse: „Geld“ (10 Jahre) oder „Standard“ (3 Jahre)
- Löschdatum, das sich aus der Klasse ergibt
- Zusatzangaben, z. B. Betrag oder alter und neuer Wert

Regeln für die Tabelle:
- **Nur anfügen:** Niemand kann Einträge ändern oder löschen, auch Admins nicht und auch nicht über die Schnittstelle. Admins dürfen nur lesen, und nur mit Zwei-Faktor (bestehende Admin-Prüfung aus PROJ-2).
- **Schreiben** geht nur über eine zentrale Datenbank-Funktion „Admin-Aktion protokollieren“. Spätere Features rufen sie im selben Schritt auf wie ihre eigentliche Änderung. Es entsteht also nie eine Änderung ohne Protokolleintrag und nie ein Eintrag ohne Änderung.
- **Anmelde-Ereignisse** (angemeldet, abgemeldet, abgewiesen) schreibt der Server der Web-App. Bei abgewiesenen Konten fehlen ja gerade die Admin-Rechte.
- **Aufräumen:** Ein täglicher Datenbank-Job löscht Einträge, deren Löschdatum erreicht ist. Er nutzt denselben Zeitplaner wie die Gewerbenachweise in PROJ-1.

**Admin-Sitzungen (für die 8 Stunden Inaktivität).** Kleine Tabelle mit je einer Zeile pro Admin-Anmeldung:
- Sitzungskennung
- Konto
- Beginn
- letzte Aktivität

Der Türsteher aktualisiert „letzte Aktivität“ höchstens alle paar Minuten. Liegt sie mehr als 8 Stunden zurück, meldet er ab und speichert die zuletzt geöffnete Seite als Rücksprungziel. Die Tabelle ist nur für den Server zugänglich.

**Umgebung:** Ob Test oder Live, steht schon in der Einstellung `NEXT_PUBLIC_APP_ENV` aus PROJ-1. Daraus ergeben sich das Testband und die Anzeige „Live“.

### C) Abläufe
**Anmeldung auf admin.lokaly.de**
1. E-Mail und Passwort, mit derselben neutralen Fehlermeldung und Bremse wie auf lokaly.de.
2. Der Server prüft die Rolle. Ohne Admin-Rolle meldet er sofort wieder ab, zeigt „Kein Zugang“ und protokolliert „abgewiesen“.
3. Mit Admin-Rolle folgt der Code. Ohne eingerichteten zweiten Faktor folgt zuerst die Einrichtung.
4. Erfolgreich: Der Server protokolliert „angemeldet“, legt die Admin-Sitzung an und öffnet die Start- bzw. Rücksprungseite.

**Bei jeder Seite** prüft der Türsteher:
- ob die Adresse admin.lokaly.de ist
- ob jemand angemeldet ist
- ob das Konto Admin ist
- ob der Code eingegeben wurde
- ob es nicht länger als 8 Stunden inaktiv war

Fehlt etwas, geht es zur Admin-Anmeldung. Zusätzlich prüft die Datenbank bei jedem Datenabruf selbst Rolle und Zwei-Faktor (PROJ-2). Selbst ein Fehler im Türsteher gibt also keine Daten frei.

**Schutz vor Suchmaschinen und Einbettung:** Für admin.lokaly.de setzt der Türsteher zwei Anweisungen:
- „Nicht indizieren“ für Suchmaschinen
- „Nicht in fremde Seiten einbetten“

Zusätzlich gibt es eine eigene robots-Datei, die alles sperrt.

### D) Technische Entscheidungen (warum)
- **Eine App mit zwei Adressen statt zwei Projekten:** Das Design-System, die Anmeldebausteine und die Datenbankanbindung gibt es nur einmal. Die Trennung entsteht durch die Adresse, die getrennte Anmeldung und die doppelte Rechteprüfung. Ein eigenes Projekt brächte nur doppelten Pflegeaufwand.
- **Inaktivität in einer eigenen Tabelle statt einer Supabase-Einstellung:** Die passende Supabase-Einstellung gibt es nur im kostenpflichtigen Tarif, und sie würde für alle Konten gelten. Kunden sollen aber angemeldet bleiben.
- **Protokoll in der Datenbank, nur anfügbar, mit Schreibfunktion:** Nur so lässt sich garantieren, dass eine Änderung und ihr Eintrag immer zusammen gespeichert werden und niemand Einträge verändert.
- **Aufräumen per Datenbank-Job:** Löschfristen werden automatisch eingehalten, ohne dass jemand daran denken muss.
- **Bereichs-Verzeichnis:** Neue Admin-Features brauchen keine Änderung an Menü oder Startseite.
- **Keine E-Mail-Links auf admin.lokaly.de:** Bestätigung, Passwort-Zurücksetzung und Ähnliches bleiben auf lokaly.de. Dadurch muss in Supabase keine zusätzliche Adresse freigegeben werden.

### E) Pakete
Keine neuen Pakete. Alles Nötige ist vorhanden: shadcn/ui (Sidebar, Table, Card, Select, Pagination, Badge), Supabase und die Bausteine aus PROJ-2.

### F) Arbeitspakete
- **/frontend:**
  - Weiche nach Adresse im Türsteher
  - Admin-Anmeldung, Admin-Rahmen mit Seitenleiste, Startseite mit Kacheln aus dem Verzeichnis, Protokollseite
  - Fehlerseite, robots-Datei, Schutz-Anweisungen
- **/backend:**
  - Tabellen Admin-Protokoll und Admin-Sitzungen mit Regeln
  - Funktion „Admin-Aktion protokollieren“
  - Protokollieren der Anmelde-Ereignisse
  - täglicher Aufräum-Job
  - Neue Einstellung für die Admin-Adresse (z. B. `ADMIN_HOST`). Sie kommt in `.env.local.example`; das trägt der Gründer selbst ein.

### G) Manuelle Schritte für den Gründer (Anleitung folgt in /deploy)
- In Vercel die Adressen admin.lokaly.de und admin-test.lokaly.de dem Projekt zuordnen.
- Beim Anbieter von lokaly.de die beiden Subdomains auf Vercel zeigen lassen (je ein DNS-Eintrag).

## Implementation Notes (Frontend)
_2026-12-09, /frontend_

**Gebaut**
- **Zwei Adressen, eine App:** Der Proxy (`src/lib/supabase/proxy.ts`, Helfer in `src/lib/admin/host.ts`) erkennt die Admin-Adresse über die neue Einstellung `ADMIN_HOST` und leitet intern auf `src/app/admin/*` um. Auf der Shop-Adresse liefert `/admin…` immer „Seite nicht gefunden“.
- **Zutrittskontrolle im Proxy:** Nicht angemeldet → Admin-Anmeldung (mit Rücksprung `weiter`). Kein Admin → abmelden + Hinweis „kein Zugang“. Code fehlt → Code-Seite. Kein zweiter Faktor → Pflicht-Einrichtung. Schutz-Kopfzeilen (noindex, kein Einbetten in fremde Seiten, Referrer nur intern) und `robots.txt` „alles verboten“.
- **Shop-Seiten in eine eigene Gruppe verschoben** (`src/app/(site)/`), damit der Admin-Bereich ohne Shop-Kopfzeile auskommt. Adressen bleiben unverändert.
- **Admin-Anmeldung** (`/anmelden`, `/anmelden/code`, `/zwei-faktor-einrichten`): nur E-Mail und Passwort, kein Registrieren, kein Apple/Google; „Passwort vergessen?“ führt zum Shop (`SITE_URL`).
- **Abmelden** als eigener Formular-Endpunkt (`POST /abmelden`, prüft die Herkunft), weil eine Server-Action-Weiterleitung am Proxy vorbeiläuft und auf der Admin-Adresse die Shop-Anmeldung zeigte.
- **Rahmen (überarbeitet nach Gründer-Feedback):** weiße Seite im Airbnb-Stil. Kopfzeile `AdminHeader` mit Logo + „Admin“, Reitern (`navTabs()`: Start, bis zu 4 Bereiche, Protokoll; weitere Bereiche über `menuOnlySections()` im Menü) und rundem Menü-Knopf (shadcn DropdownMenu: Vorname, weitere Bereiche, Abmelden). Auf dem Handy wischbare Reiterzeile. Die anfängliche shadcn-Sidebar wurde entfernt.
- **Nach Gründer-Aufnahme „Dashboard“ (Airbnb-Gastgeber-Bereich):** Kopfzeile ohne Linie, Reiter mittig mit gleitender Unterstreichung und dunklem Text beim Hovern, rechts „Zu lokaly.de“, Avatar und grauer Menü-Knopf; Startseite als mittiger Gruß (Aufgaben-Karten künftig in einem Band oben); Protokoll mit großem Titel links und grauen Filter-Pillen rechts, die sofort wirken (kein „Filtern“-Knopf mehr); Lade-Schleier mit drei pulsierenden Punkten (`(seiten)/loading.tsx`, `LoadingDots`), auch in den Anmelde-Buttons. Die Seiten liegen in der Gruppe `(seiten)`, damit unbekannte Adressen weiter mit Status 404 antworten.
- **Gestaltung nach Leitbild Airbnb** (`docs/design-system.md`): Seitentitel `PageHeading`, Leerzustände `EmptyState`, Aufgaben-Kacheln mit Schatten, Filter als Chips, Tabelle ohne Kasten; weiche Übergänge (Einblenden, Seitenwechsel per View Transitions, Druck-Effekt der Buttons).
- **Anmeldeseiten nach Gründer-Video:** Karte über Platzhalterbild (`public/admin/anmelden-hintergrund.svg`, später durch echtes Foto ersetzen), Felder mit Beschriftung im Feld, Button mit Lichtschein (`SpotlightButton`), Zwei-Faktor-Einrichtung in drei Schritten (`AdminMfaSetup`, QR-Code sofort, Schlüssel einklappbar mit Kopieren), großes Code-Feld, das sich bei 6 Ziffern selbst abschickt (`AdminCodeForm`).
- **Startseite:** „Hallo {Vorname}“; solange es keine Bereiche gibt, ein Willkommens-Hinweis. Kacheln (`TaskTile`) mit Ladezustand, Fehlerzustand und „Alles erledigt“ sind vorbereitet.
- **Bereichs-Verzeichnis** (`src/lib/admin/sections.ts`, `tasks.ts`): Spätere Features tragen dort ihren Bereich und ihren Zähler ein; Reiter, Menü und Kacheln entstehen daraus.
- **Protokoll-Seite** mit Filtern (Admin, Bereich, Von/Bis inkl. Prüfung der Reihenfolge), Tabelle, Seitenblättern (50 je Seite), leeren Zuständen.
- Eigene 404-Seite im Admin-Bereich; shadcn-Texte von Sidebar und Seitenblättern auf Deutsch.
- Tests: Unit-Tests für `host.ts` und `audit.ts`, E2E `tests/PROJ-4-admin-panel-grundgeruest.spec.ts` (6 Tests, braucht `ADMIN_HOST=admin.localhost`).

**Für /backend offen gewesen:** Protokoll-Daten, Anmelde-Ereignisse, Aufräum-Job und 8-Stunden-Abmeldung. Alles ist erledigt, siehe Implementation Notes (Backend).

**Neue Einstellungen** (trägt der Gründer in `.env.local.example` / `.env.local` / Vercel ein)
- `ADMIN_HOST`: lokal `admin.localhost`, Test `admin-test.lokaly.de`, Live `admin.lokaly.de`.
- `SITE_URL`: Adresse des Shops (für „Passwort vergessen?“ und „Zu lokaly.de“), v. a. auf Test nötig.

## Implementation Notes (Backend)
- **Migration** `supabase/migrations/20261209150000_admin_audit_log_and_sessions.sql`, im Testprojekt eingespielt am 2026-12-10. Abschnitt 1–3 über den Supabase-Zugang, Abschnitt 4–5 (Aufräum-Job, Test-Aufräumen) vom Gründer im SQL-Editor, weil der Zugang `delete`-Befehle blockiert. Im Live-Projekt die ganze Datei im SQL-Editor ausführen.
- **Umgebung:** `private.app_settings` merkt sich beim Einspielen „test“ oder „live“, abgeleitet aus dem Vault-Eintrag `project_url`. Jeder Protokolleintrag trägt diese Kennung.
- **Admin-Protokoll** `public.admin_audit_log`: Nur Admins mit Zwei-Faktor dürfen lesen (RLS). Ein Trigger verweigert Ändern, Leeren und Löschen, auch mit geheimem Schlüssel. Gelöscht werden nur Einträge mit abgelaufener Frist: Geld 10 Jahre, sonst 3 Jahre. Der Name des Admins wird mitgespeichert, damit Einträge gelöschte Konten überdauern.
- **Schreiben:** Spätere Admin-Features rufen `private.log_admin_action(...)` in ihrer eigenen Datenbankfunktion auf, damit Änderung und Eintrag zusammen gespeichert werden. `p_money = true` bedeutet 10 Jahre Aufbewahrung.
- **Admin-Sitzungen** `public.admin_sessions` (nur Server):
  - Der Proxy ruft auf jeder Admin-Seite `touch_admin_session` auf.
  - Erste Seite nach der Anmeldung: Eintrag „Angemeldet“.
  - Nach 8 Stunden ohne Aktivität: Abmeldung mit dem Eintrag „Abgemeldet nach 8 Stunden ohne Aktivität“ und Weiterleitung zu `/anmelden?hinweis=abgelaufen&weiter=…`.
  - Beendete Sitzungen bleiben beendet.
  - „Abmelden“ schreibt den Eintrag „Abgemeldet“.
  - Konten ohne Admin-Rolle erzeugen den Eintrag „Anmeldung abgewiesen (keine Admin-Rolle)“.
  - Fällt die Datenbank kurz aus, bleibt die Seite erreichbar. Die Daten schützt weiterhin RLS.
- **Aufräum-Job** `cleanup-admin-data-daily` (03:30 UTC): Er löscht abgelaufene Protokolleinträge und Sitzungszeilen, die älter als 2 Tage sind.
- **Protokoll-Seite** liest echte Daten (`loadAuditLog`):
  - 50 Einträge je Seite.
  - Die Tagesgrenzen für Von/Bis gelten nach deutscher Zeit, inklusive Sommerzeit.
  - Die Admin-Auswahl kommt aus `admin_audit_admins()`.
  - Bei einem Fehler erscheint „Konnte nicht geladen werden“ mit „Erneut versuchen“ (`(seiten)/error.tsx`).
- **Nur Testprojekt:** `delete_test_audit_entries` räumt Einträge der automatischen Test-Konten weg. Im Live-Projekt verweigert die Funktion das.
- **Supabase-Prüfungen:**
  - „RLS ohne Regeln“ bei `admin_sessions` ist gewollt.
  - „Unbenutzte Indizes“ ist normal bei neuen Tabellen.
  - „Schutz vor geleakten Passwörtern“ war schon vorher offen.
- **Tests:**
  - 84 Unit-Tests grün, inklusive der Tagesgrenzen nach deutscher Zeit.
  - Die 7 E2E-Tests für PROJ-4 sind grün: Protokolleinträge, unveränderliches Protokoll, kein Lesezugriff für normale Konten, Abmeldung nach 8 Stunden.
  - Die 35 E2E-Tests für PROJ-1/2 sind grün.
  - Der Build läuft durch.

## Bug Fixes after QA (2026-12-10)
- **BUG-1 (High), 8-hour sign-out bypassed:** Migration `20261210090000_admin_qa_fixes.sql`. When the admin-session row is missing, `touch_admin_session` checks when Supabase started the session. Older than 8 hours means "abgelaufen" (logged). A session Supabase no longer knows counts as "beendet". Verified with a session dated 3 days back.
- **BUG-2 (Medium), role removal:** `private.is_admin()` now also checks the role on the account itself (security definer). Verified: right after `revoke` the same token reads 0 instead of 2 entries, and after re-granting it reads them again. This applies to every RLS rule that uses `is_admin`. PROJ-1/2 regression run.
- **BUG-3 (Low):** A page number beyond the end now goes to the last page.
- **BUG-4 (Low):** Invalid admin or section values are dropped when the filters are read. An unknown, valid id shows „Unbekannter Admin“ / „Unbekannter Bereich“.
- **BUG-5 (Low):** "Abgemeldet" is only logged when an admin session was actually ended.
- **BUG-6 (Low):** Object links only use their own entries (`Object.hasOwn`).
- **Tests:** unit tests for filter validation and object links, E2E checks for page number and invalid filters.

## QA Test Results

**Tested:** 2026-12-10
**App URL:** http://admin.localhost:3000 (Shop: http://localhost:3000), Testprojekt
**Tester:** QA Engineer (AI)

**How it was tested:**
- Automatic tests: 84 unit tests, 7 E2E tests for PROJ-4, 35 for PROJ-1/2 – all green.
- A code review of the proxy, the sign-out route, the migration and the log page.
- Temporary browser and API tests with throwaway accounts. They were all deleted afterwards, along with their log entries.

### Acceptance Criteria Status

#### Adresse und Anmeldung
- [x] Without sign-in, every admin page leads to the plain admin sign-in. It has no "Registrieren", Apple or Google.
- [x] Wrong credentials show a neutral message.
- [x] With two-factor set up, the code is required before anything else.
- [x] Without two-factor, the setup comes first: QR code, then confirming the code.
- [x] An account without the admin role sees „Kein Zugang“ with a link to lokaly.de and is signed out again.
- [x] Throttling after repeated failures: Supabase's limits plus the message „Zu viele Versuche …“ (code review). Not run under load, so the test project is not locked.
- [x] „Passwort vergessen?“ leads to lokaly.de.
- [x] The shop sign-in and the admin sign-in stay separate.
- [x] 8-hour sign-out, including after the nightly cleanup (BUG-1 fixed, re-test 2026-12-10).
- [x] Role removal: the database returns nothing immediately (E2E), and the pages are left within 1 hour at the latest (BUG-2 fixed).
- [x] "Abmelden" leads to the admin sign-in.

#### Layout und Navigation
- [x] Header with logo, "Admin", the tabs, and the round menu button showing the first name and „Abmelden“.
- [x] Sections as tabs or in the menu (only "Start" and "Protokoll" exist yet; the logic is in `sections.ts`).
- [x] The active tab is dark and underlined.
- [x] At 375 px no sideways scrolling; at 768 px the same.
- [x] Unknown address: „Seite nicht gefunden“ with status 404.

#### Startseite mit Aufgaben
- [x] „Hallo [Vorname]“ and the welcome note, as long as no section exists.
- [~] Tiles, „Alles erledigt“, the error state of a tile and up-to-date counters are built, but can only be tested once the first section exists (PROJ-6).

#### Admin-Protokoll
- [x] Entries for sign-in, sign-out and rejected sign-ins.
- [x] Newest first, by page (50), with filters for admin, section and period (with the order check).
- [x] Entries cannot be changed or deleted, not even with the secret key (E2E). A normal account reads 0 rows.
- [x] „Noch keine Einträge“ when the log is empty.
- [~] Entries from later admin features: `private.log_admin_action` is in place. It can only be tested with PROJ-6.

#### Test und Live
- [x] Band „Testumgebung“ on every page, including the sign-in page.
- [x] "Live" label in the header (code review; the live address does not exist yet).

#### Schutz
- [x] Pages are only served after the server check (role, code, session). Data is checked by RLS. The exception is BUG-2.
- [x] `X-Robots-Tag: noindex` and `robots.txt` with "Disallow".
- [x] `X-Frame-Options: DENY` and `frame-ancestors 'none'`.

### Edge Cases Status
- [x] Several tabs: they share one sign-in. Signing out in one tab ends the others on their next click, because the session is "beendet".
- [x] Lost connection: the log page shows „Konnte nicht geladen werden“ with „Erneut versuchen“.
- [x] Invalid filter values (`von=abc`, `seite=-5`) are ignored. Exceptions are BUG-3 and BUG-4.
- [x] Very old log: indexes on time, admin, section and deletion date. The daily cleanup is in place.
- [x] A session idle for more than 2 days ends as "abgelaufen" (BUG-1 fixed).

### Security Audit Results
- [x] Signed out: no admin page, only redirects to the sign-in page.
- [x] Non-admin: no access, signed out, logged. Reads 0 log rows through the API.
- [x] Admin log is append-only: update, delete and insert are refused, even with the secret key.
- [x] `touch_admin_session`, `end_admin_session`, `log_admin_sign_in_rejected` and `delete_test_audit_entries` can only be run by the server. The test cleanup refuses to run on live.
- [x] XSS: the first name `<img src=x onerror=alert(1)>` is shown as text and nothing runs.
- [x] SQL injection through the filters: the values are checked and ignored.
- [x] Sign-out from another site (other origin): 403.
- [x] Open redirect via `weiter`: an outside address is not followed.
- [x] No secrets in the browser; the secret key is only used server-side.
- [x] 8-hour sign-out cannot be bypassed (BUG-1 fixed).
- [x] Role removal takes effect in the database immediately (BUG-2 fixed).

### Bugs Found

#### BUG-1: 8-hour sign-out is bypassed after the nightly cleanup
- **Severity:** High
- **Steps to Reproduce:**
  1. An admin signs in fully and closes the browser without signing out. The cookies remain.
  2. After more than 2 days, the job `cleanup-admin-data-daily` deletes the session row (`last_seen_at` older than 2 days).
  3. The admin opens admin.lokaly.de again.
  4. Expected: signed out after 8 hours of inactivity; sign in again with password and code.
  5. Actual: `touch_admin_session` no longer finds the row, treats the session as "neu" and serves the page with no sign-in. The log gets a second, false "Angemeldet" entry. Reproduced by deleting the row by hand.
- **Note:** Fix ideas:
  - The cleanup only deletes sessions that were ended (signed out or expired). Idle open sessions are not deleted, only marked as ended.
  - Or, if the row is missing, compare with when the Supabase session started.
- **Priority:** Fix before deployment

#### BUG-2: Removed admin can read admin data for up to 1 hour
- **Severity:** Medium
- **Steps to Reproduce:**
  1. An admin is signed in with the code (token aal2 with role admin).
  2. The founder runs `npm run admin -- revoke <email>`.
  3. With the same token, the person reads `admin_audit_log` through the API.
  4. Expected (AC): no data from the moment the role is removed („Datenbank prüft“).
  5. Actual: rows are still returned (4 of 4), because `private.is_admin()` only reads the role from the token, which stays valid for up to 1 hour.
- **Note:** Either check the role in the database as well (`auth.users.raw_app_meta_data`), or change the AC to "at the latest after 1 hour" (product decision). This affects every later admin section.
- **Priority:** Fix before deployment, or adjust the AC

#### BUG-3: Page number beyond the end shows an error
- **Severity:** Low
- **Steps to Reproduce:** Open `/protokoll?seite=99999`. Expected: an empty page or the last page. Actual: „Konnte nicht geladen werden“, because the database rejects the range.
- **Priority:** Nice to have

#### BUG-4: Invalid admin or section in the address shows empty filter buttons
- **Severity:** Low
- **Steps to Reproduce:** Open `/protokoll?admin=keine-id&bereich=x`. Expected: „Alle Admins“ / „Alle Bereiche“. Actual: two dark, empty buttons, and the dev overlay shows "1 Issue". The filter itself is correctly ignored.
- **Priority:** Nice to have

#### BUG-5: Signing out half-way through the sign-in is logged as "Abgemeldet"
- **Severity:** Low
- **Steps to Reproduce:** Enter password and e-mail, then sign out on the code page before entering the code. Expected: no entry, or one that fits. Actual: "Abgemeldet" without a matching "Angemeldet". `end_admin_session` writes the entry even when no admin session was ended.
- **Priority:** Nice to have

#### BUG-6: Object links can be looked up through built-in object names (hardening)
- **Severity:** Low
- **Steps to Reproduce:** `objectHref('constructor', 'x')` returns a value, because `OBJECT_LINKS` is a plain object. Only admin functions can write entries, so there is no attack path today.
- **Note:** Use `Object.hasOwn(OBJECT_LINKS, type)`.
- **Priority:** Nice to have

### Not tested
- Firefox and Safari automatically: Playwright only has Chrome here, the WebKit download hung. The founder checked the sign-in page in Safari by hand.
- Tiles and counters on the home page, and log entries from features: only testable from PROJ-6 on.

### Re-Test after fixes (2026-12-10)
- **BUG-1:** A session whose start was dated 3 days back and that has no row ends: it is "abgelaufen" (logged), then "beendet". An unknown session is "beendet" too. Checked directly in the database, because aging a session cannot be automated through the API.
- **BUG-2:** Right after `revoke`, the same token reads 0 entries, and after re-granting it reads them again. New permanent E2E test „Rolle entzogen …“.
- **BUG-3/4:** E2E checks: `?seite=99999` leads to `/protokoll`, and invalid filter values show „Alle Admins“ / „Alle Bereiche“.
- **BUG-5/6:** Calling sign-out without a session writes no entry. Unit tests cover the object links.
- **Red team on the fixes:**
  - `private.is_admin()` is now security definer. It sits in the private schema, which is not exposed, and only returns true or false.
  - All 9 RLS rules call it once per query (`(select private.is_admin())`).
  - The Supabase advisors show nothing new.
- **Regression:**
  - 86 unit tests and the build are green.
  - PROJ-4 E2E: 8/8.
  - PROJ-1/2 E2E: 35/35. Two runs timed out on the first pass; the targeted re-run passed.
- **Note, not a bug:** The admin tab menu exists twice in the code, once for desktop and once for mobile, and the matching one is chosen with CSS. On a very slow dev server, a test once saw both before the styles were loaded. Users are not affected.

### Summary
- **Acceptance Criteria:** 27/31 passed, 0 failed. 4 can only be tested once PROJ-6 exists (tiles, „Alles erledigt“, tile errors, entries from features).
- **Bugs Found:** 6 total (0 critical, 1 high, 1 medium, 4 low), all fixed and re-tested.
- **Security:** Pass
- **Production Ready:** YES
- **Recommendation:** Deploy. When PROJ-6 is tested, also check the tiles on the home page and log entries written by features.
