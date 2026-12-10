# PROJ-5: Händler-Registrierung mit Gewerbenachweis („Verkäufer:in werden“)

## Status: Approved
**Created:** 2026-12-10
**Last Updated:** 2026-12-10

## Dependencies
- Requires: PROJ-1 (Supabase-Einrichtung): vertrauliche Ablage für Gewerbenachweise, Löschregeln, Regionen als Daten
- Requires: PROJ-2 (Anmeldung und Rollen): Konto mit bestätigter E-Mail; die Händler-Rolle kommt erst mit der Freigabe dazu
- Requires: PROJ-3 (Expo-App-Grundgerüst): Antrag auch in der App
- Wird genutzt von: PROJ-6 (Admin prüft und gibt frei, Rückfragen), PROJ-7 (Shop-Editor übernimmt die Angaben), PROJ-49 (Landing-Page „Verkäufer:in werden“ führt hierher)

## Zusammenfassung
Lokale Betriebe stellen hier ihren Antrag, um auf LOKALY zu verkaufen. In der Oberfläche heißt das **„Verkäufer:in werden“**; intern sprechen die Spezifikationen weiter von „Händler“.

Der Antrag ist ein **animiertes, mehrstufiges Formular nach dem Vorbild der Gastgeber-Anmeldung bei Airbnb**:
- eine Frage je Schritt, große Überschrift
- Fortschrittsbalken unten mit „Zurück“ und „Weiter“, oben „Speichern und beenden“
- weiche Übergänge zwischen den Schritten

Er läuft im **Web und in der App**, wird bei jedem Schritt gespeichert und lässt sich später fortsetzen. Nach dem Absenden prüft LOKALY den Antrag (PROJ-6). Die Händlerin bzw. der Händler sieht den Stand im eigenen Konto.

### Ablauf (Schritte)
0. **Start: „So funktioniert's“** mit den drei Phasen und „Los geht's“

**Phase 1: Erzähl uns von deinem Betrieb**
1. Name des Ladens bzw. Betriebs
2. Name der Inhaberin bzw. des Inhabers
3. Adresse des Ladengeschäfts (Pflicht)
4. Telefonnummer
5. Highlights des Shops (optional)
6. Öffnungszeiten (optional)

**Phase 2: Zeig uns, was du herstellst**
7. Gewerk: ein Haupt-Gewerk, bis zu zwei weitere
8. Wie und wo deine Produkte entstehen (Freitext)
9. Fotos von Werkstatt oder Laden (1–3)
10. Website oder Instagram (optional)

**Phase 3: Nachweis und Absenden**
11. Deine Gewerbeanmeldung (1–3 Dateien oder Fotos)
12. Bestätigungen
13. Überblick „Prüfe deinen Antrag“ mit „Ändern“ je Angabe, dann „Antrag absenden“
14. Danke-Seite

### Status eines Antrags
| Status | Bedeutung | Was die Person tun kann |
|---|---|---|
| Entwurf | angefangen, noch nicht abgeschickt | weitermachen, verwerfen |
| In Prüfung | abgeschickt | ansehen, zurückziehen |
| Rückfrage | LOKALY braucht Ergänzungen (gesetzt in PROJ-6) | ergänzen und erneut absenden |
| Freigegeben | Händler-Rolle vergeben (PROJ-6) | weiter zum Shop-Editor (PROJ-7) |
| Abgelehnt | mit Begründung (PROJ-6) | neuen Antrag stellen |
| Zurückgezogen | von der Person selbst | neuen Antrag stellen |

## User Stories
- Als **Inhaber:in eines kleinen Betriebs** möchte ich mich in etwa 10 Minuten am Handy als Verkäufer:in anmelden, damit ich ohne eigenen Online-Shop online verkaufen kann.
- Als **Inhaber:in** möchte ich den Antrag unterbrechen und später, auch auf einem anderen Gerät, weitermachen, weil ich den Gewerbeschein vielleicht erst suchen muss.
- Als **Inhaber:in** möchte ich meinen Gewerbeschein und Fotos meiner Werkstatt direkt mit der Handykamera aufnehmen, damit ich nichts scannen muss.
- Als **Inhaber:in** möchte ich jederzeit sehen, wo mein Antrag steht, und bei einer Rückfrage einfach ergänzen können.
- Als **Inhaber:in** möchte ich zeigen, was meinen Laden besonders macht (Highlights, Öffnungszeiten), damit Kundschaft mich später findet.
- Als **LOKALY-Admin** möchte ich vollständige, einheitliche Anträge mit Nachweis und Fotos bekommen, damit ich Gewerbe und lokale Herstellung zügig prüfen kann.

## Out of Scope
- Prüfen, Freigeben, Ablehnen, Rückfrage stellen, Region zuordnen → **PROJ-6**
- Landing-Page „Verkäufer:in werden“ mit Vorteilen, Kriterien und „Jetzt loslegen“ → **PROJ-49** (neu)
- Landing-Page „Erlebnisse auf LOKALY anbieten“ → **PROJ-31**
- Shop-Editor nach Freigabe (Inserate-Editor nach Airbnb-Vorbild, Basisangaben und weitere Details ändern, Sonderöffnungszeiten, Urlaub) → **PROJ-7**
- Versand- und Abholoptionen → **PROJ-8**; Bankdaten bzw. Stripe → **PROJ-9**
- Altersprüfung für alkoholische Getränke (Kauf, Versand, Abholung) → **PROJ-10, PROJ-15, PROJ-16**
- Mehrere Läden pro Konto (ein Antrag bzw. Laden je Konto)
- Freischaffende Künstler:innen ohne Gewerbeanmeldung (siehe Open Questions)
- Highlights und Gewerke im Admin-Panel pflegen (bis dahin pflegt sie das Team im Code bzw. in den Daten)
- Nachprüfung von Angaben wie „Bio-zertifiziert“
- Benachrichtigung über neue Regionen bzw. Warteliste

## Acceptance Criteria

### Einstieg
- [ ] Angenommen jemand ist nicht angemeldet, wenn er „Verkäufer:in werden“ wählt (Menü, Fußbereich, Landing-Page), dann meldet er sich an oder registriert sich und landet danach direkt im Antrag
- [ ] Angenommen das Konto hat die E-Mail-Adresse noch nicht bestätigt, wenn es den Antrag öffnet, dann sieht es den Hinweis, zuerst die Adresse zu bestätigen (mit „E-Mail erneut senden“)
- [ ] Angenommen das Konto hat schon einen Antrag (Entwurf, In Prüfung, Rückfrage), wenn es „Verkäufer:in werden“ wählt, dann öffnet sich dieser Antrag bzw. sein Status, kein zweiter
- [ ] Angenommen das Konto ist bereits Händler:in, wenn es „Verkäufer:in werden“ wählt, dann wird es zum Shop-Editor geleitet (bis PROJ-7: Kontoübersicht mit Hinweis „Du verkaufst bereits auf LOKALY“)
- [ ] Angenommen jemand startet den Antrag, wenn die erste Seite erscheint, dann sieht er „So funktioniert's“ mit den drei Phasen, dem Hinweis „Dauert etwa 10 Minuten. Du brauchst deine Gewerbeanmeldung.“ und „Los geht's“

### Formular und Navigation
- [ ] Angenommen ein Schritt ist offen, wenn die Person „Weiter“ wählt, dann wird der Schritt geprüft und gespeichert, und der nächste erscheint mit einem weichen Übergang; der Fortschrittsbalken wächst
- [ ] Angenommen eine Pflichtangabe fehlt oder ist ungültig, wenn die Person „Weiter“ wählt, dann bleibt sie im Schritt und sieht eine verständliche Meldung am Feld
- [ ] Angenommen ein optionaler Schritt (Highlights, Öffnungszeiten, Website/Instagram), wenn die Person „Überspringen“ wählt, dann geht es ohne Angabe weiter
- [ ] Angenommen die Person wählt „Zurück“, wenn der vorige Schritt erscheint, dann sind ihre Angaben erhalten
- [ ] Angenommen die Person wählt „Speichern und beenden“ oder schließt Browser bzw. App, wenn sie den Antrag später auf irgendeinem Gerät wieder öffnet, dann geht es am ersten noch nicht erledigten Schritt weiter
- [ ] Angenommen das Gerät bevorzugt reduzierte Bewegung, wenn Schritte wechseln, dann erfolgt der Wechsel ohne Animation

### Angaben
- [ ] Angenommen Schritt „Name“, wenn die Person ihn ausfüllt, dann sind 2–80 Zeichen erlaubt (Pflicht)
- [ ] Angenommen Schritt „Inhaber:in“, wenn die Person ihn ausfüllt, dann sind Vor- und Nachname Pflicht
- [ ] Angenommen Schritt „Adresse“, wenn die Person Straße, Hausnummer, PLZ und Ort einträgt, dann wird eine 5-stellige deutsche PLZ verlangt; die Region wird anhand der PLZ erkannt, und eine Adresse außerhalb von Lübeck und Ostholstein ist **ohne Hinweis und ohne Hindernis** möglich
- [ ] Angenommen Schritt „Telefon“, wenn die Person eine Nummer einträgt, dann wird eine gültige deutsche Fest- oder Mobilnummer verlangt (Pflicht, nur für LOKALY sichtbar)
- [ ] Angenommen Schritt „Highlights“, wenn die Person Chips antippt, dann kann sie beliebig viele aus der festen LOKALY-Liste wählen; eigene Einträge gibt es nicht
- [ ] Angenommen Schritt „Öffnungszeiten“, wenn die Person sie einträgt, dann wählt sie je Wochentag „geöffnet“ oder „geschlossen“ mit bis zu zwei Zeitspannen, kann „Für alle Werktage übernehmen“ nutzen und einen kurzen Hinweis (max. 200 Zeichen) ergänzen; eine Zeitspanne mit Ende vor Beginn wird abgelehnt
- [ ] Angenommen Schritt „Gewerk“, wenn die Person Kacheln antippt, dann wählt sie genau ein Haupt-Gewerk und bis zu zwei weitere; bei „Sonstiges Handwerk“ ist ein kurzer Freitext (max. 80 Zeichen) Pflicht
- [ ] Angenommen Schritt „Herstellung“, wenn die Person beschreibt, wie und wo ihre Produkte entstehen, dann sind 150–2000 Zeichen verlangt, und ein Zähler zeigt den Stand
- [ ] Angenommen Schritt „Fotos“, wenn die Person Fotos hinzufügt (Galerie oder Kamera), dann sind 1–3 Bilder (JPG, PNG, WebP, HEIC, je max. 10 MB) Pflicht; sie sieht Vorschauen und kann einzelne entfernen
- [ ] Angenommen Schritt „Website/Instagram“, wenn die Person eine Adresse einträgt, dann muss es eine gültige Web-Adresse bzw. ein Instagram-Name sein
- [ ] Angenommen Schritt „Deine Gewerbeanmeldung“, wenn die Person Dateien hinzufügt (Datei oder Kamera), dann sind 1–3 Dateien (PDF, JPG, PNG, je max. 10 MB) Pflicht; sie sieht den Hinweis „Sensible Angaben kannst du schwärzen. Den Nachweis sehen nur du und das LOKALY-Team.“ sowie für Freischaffende „Für den Verkauf auf LOKALY brauchst du derzeit eine Gewerbeanmeldung.“
- [ ] Angenommen Schritt „Bestätigungen“, wenn die Person weitergehen will, dann muss sie bestätigen: „Ich stelle die Produkte, die ich anbiete, selbst bzw. in meinem Betrieb her.“ und „Ich stimme den Bedingungen für Verkäufer:innen zu“ (mit Link)

### Absenden und Status
- [ ] Angenommen alle Pflichtangaben sind vorhanden, wenn die Person den Überblick öffnet, dann sieht sie alle Angaben (inkl. Vorschauen der Fotos und Dateien) mit „Ändern“ je Abschnitt; „Ändern“ führt zum Schritt und danach zurück zum Überblick
- [ ] Angenommen die Person wählt „Antrag absenden“, wenn das Absenden gelingt, dann ist der Antrag „In Prüfung“, die Danke-Seite erscheint („Danke! Wir prüfen deinen Antrag, meist innerhalb von 3 Werktagen.“ plus Empfehlung, die Zwei-Faktor-Anmeldung einzuschalten), und sie erhält eine Bestätigungs-E-Mail
- [ ] Angenommen ein Antrag ist „In Prüfung“, wenn die Person ihn öffnet, dann sieht sie Status, Absendedatum und ihre Angaben nur zum Lesen, und sie kann ihn nicht ändern
- [ ] Angenommen ein Antrag ist „In Prüfung“, wenn die Person „Antrag zurückziehen“ wählt und bestätigt, dann ist er „Zurückgezogen“ und sie kann einen neuen Antrag beginnen (vorausgefüllt mit den bisherigen Angaben)
- [ ] Angenommen LOKALY hat eine Rückfrage gestellt (PROJ-6), wenn die Person den Antrag öffnet, dann sieht sie den Text der Rückfrage, kann alle Angaben ändern und erneut absenden; danach ist er wieder „In Prüfung“
- [ ] Angenommen ein Antrag wurde abgelehnt (PROJ-6), wenn die Person ihn öffnet, dann sieht sie die Begründung und „Neuen Antrag stellen“ (vorausgefüllt)
- [ ] Angenommen ein Antrag existiert, wenn die Person ihr Konto öffnet (Web und App), dann sieht sie dort einen Bereich „Verkäufer:in werden“ mit dem aktuellen Status und einem Link zum Antrag
- [ ] Angenommen ein Antrag ist „Entwurf“, wenn die Person „Entwurf verwerfen“ wählt und bestätigt, dann werden Angaben, Fotos und Nachweis-Dateien gelöscht

### Schutz und Vertraulichkeit
- [ ] Angenommen ein Antrag, wenn eine andere Person (auch eine Händler:in) ihn, seine Fotos oder den Nachweis abrufen will, dann wird das verweigert; nur die antragstellende Person und LOKALY-Admins sehen ihn
- [ ] Angenommen ein Antrag ist „In Prüfung“, „Freigegeben“ oder „Abgelehnt“, wenn die Person ihn über die Schnittstelle ändern will, dann ist das nicht möglich (nur „Entwurf“ und „Rückfrage“ sind änderbar)
- [ ] Angenommen eine Datei hat ein falsches Format oder ist zu groß, wenn sie hochgeladen wird, dann wird sie abgelehnt mit verständlicher Meldung („Bitte lade ein PDF, JPG oder PNG bis 10 MB hoch.“)
- [ ] Angenommen ein Konto mit Antrag wird gelöscht (PROJ-2), wenn die Löschung erfolgt, dann werden Antrag, Fotos und Nachweis gelöscht (Nachweis über die Löschregel aus PROJ-1)

## Edge Cases
- **Verbindung bricht beim Hochladen ab:** Die Datei wird als „nicht hochgeladen“ markiert mit „Erneut versuchen“; die übrigen Angaben bleiben erhalten.
- **Zwei Geräte gleichzeitig:** Es gilt die zuletzt gespeicherte Angabe je Schritt; beim Öffnen auf dem zweiten Gerät erscheint der aktuelle Stand.
- **Handyfoto im HEIC-Format als Nachweis:** Bei Fotos erlaubt; beim Nachweis wird es so umgewandelt bzw. abgelehnt, dass am Ende ein lesbares Bild vorliegt (Details in `/architecture`).
- **Laden außerhalb der Startregion:** Antrag läuft normal; nur LOKALY sieht in der Prüfung den Vermerk „Außerhalb der Startregion“ (PROJ-6). Niemand bekommt abweichende Texte.
- **PLZ gehört zu mehreren Gemeinden bzw. Kreisen:** Die Region wird nach der Liste zugeordnet; bei Unklarheit bleibt sie leer, und der Admin ordnet zu (PROJ-6).
- **Antrag wird während der Bearbeitung durch eine Rückfrage zurückgegeben:** Die Person sieht die Rückfrage beim nächsten Öffnen; nichts geht verloren.
- **Admin oder Händler:in stellt einen Antrag:** Admins dürfen es (z. B. für Tests), bereits freigegebene Händler:innen werden zum Shop-Editor geleitet.
- **Entwurf bleibt monatelang liegen:** Entwürfe ohne Änderung seit 6 Monaten werden mit Ankündigung per E-Mail 14 Tage vorher gelöscht (Datensparsamkeit).
- **Abgelehnt, neuer Antrag mit neuem Nachweis:** Die 30-Tage-Löschfrist des alten Nachweises (PROJ-1) endet mit dem neuen Absenden; der alte Nachweis wird ersetzt.
- **Gewerk „Getränke (auch alkoholisch)“:** Im Antrag ohne Besonderheiten; die Altersprüfung regeln die Kauf- und Versand-Features.

## Feste Listen (Entwurf, Abstimmung vor dem Bau)

**Gewerke:** Keramik und Töpferei · Holz und Möbel · Textil, Mode und Strick · Schmuck · Leder · Glas · Papier, Druck und Buchbinderei · Kunst und Malerei · Kerzen, Seifen und Naturkosmetik · Wohnen und Deko · Spielzeug · Lebensmittel und Feinkost · Getränke (auch alkoholisch) · Sonstiges Handwerk (mit Freitext)

**Highlights:**
- Gemeinschaft: Inklusiver Betrieb, Multikulturell, Familienbetrieb, Frauengeführt, Ausbildungsbetrieb
- Zugang: Barrierefrei, Kostenlose Parkplätze, Fahrradstellplätze, Gut mit Bus und Bahn erreichbar, Hunde willkommen
- Herstellung: Bio-zertifiziert, Vegan, Regionale Rohstoffe, Plastikfrei verpackt, Reparaturservice
- Im Laden: Werkstatt zum Zuschauen, Kartenzahlung, Kurse und Workshops

## Technical Requirements (optional)
- **Plattformen:** Web (Next.js) und App (Expo), gleicher Ablauf und gleiche Daten
- **Kamera:** Fotos und Nachweis direkt mit der Kamera aufnehmen (Web: Kamera des Handys über den Datei-Dialog; App: Kamera und Galerie)
- **Vertraulichkeit:** Nachweis in der vertraulichen Ablage (PROJ-1); Fotos von Werkstatt bzw. Laden bis zur Freigabe ebenfalls nicht öffentlich
- **Design:** Airbnb-Leitbild aus `docs/design-system.md` (Bewegung, Kacheln, Chips, Fortschrittsbalken); Lokaly Sans, Tealy
- **Barrierefreiheit:** Tastatur-Bedienung, Fokus auf der Überschrift jedes neuen Schritts, reduzierte Bewegung respektieren
- **E-Mails:** Bestätigung nach dem Absenden (Live über den LOKALY-Absender aus PROJ-1)

## Open Questions
- [ ] Endgültige Listen für Gewerke und Highlights abstimmen (Entwurf oben)
- [ ] Freischaffende Künstler:innen ohne Gewerbeanmeldung später zulassen? (Nachweis z. B. Finanzamt oder Künstlersozialkasse)
- [ ] Text der „Bedingungen für Verkäufer:innen“ (rechtlich, gehört zu PROJ-26)
- [ ] Altersprüfung für Alkohol: geeignetes Verfahren für Kauf, Versand (z. B. Zustellung mit Altersprüfung) und Abholung klären (PROJ-10/15/16)
- [ ] Zuordnung PLZ → Region: Liste der PLZ für Lübeck und Ostholstein beschaffen (offene Daten, z. B. OpenPLZ)
- [ ] Brevo: API-Schlüssel für Transaktions-Mails (auch fürs Testprojekt gewünscht oder nur Live?)

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| In der Oberfläche „Verkäufer:in werden“ statt „Händler werden“ | Gründerentscheidung: einladender und inklusiver; intern bleibt „Händler“ | 2026-12-10 |
| Animiertes, mehrstufiges Formular nach dem Vorbild der Airbnb-Gastgeber-Anmeldung | Gründerentscheidung: eine Frage je Schritt wirkt leicht und funktioniert gut am Handy | 2026-12-10 |
| Pflicht: Name, Inhaber:in, Ladenadresse, Telefon, Gewerk, Herstellungs-Beschreibung, 1–3 Fotos, Gewerbeanmeldung, Bestätigungen; optional: Highlights, Öffnungszeiten, Website/Instagram | Genug für die Prüfung von Gewerbe und lokaler Herstellung, in etwa 10 Minuten machbar; Rest kommt im Shop-Editor | 2026-12-10 |
| Highlights und Gewerke nur aus fester LOKALY-Liste | Einheitlich, später als Filter in der Suche nutzbar | 2026-12-10 |
| Öffnungszeiten je Wochentag mit bis zu zwei Zeitspannen und Hinweisfeld, überspringbar | Bekannt aus Google Maps; deckt Mittagspausen ab; Sonderzeiten kommen in PROJ-7 | 2026-12-10 |
| Läden außerhalb von Lübeck und Ostholstein dürfen sich anmelden, ohne Hindernis und ohne abweichende Texte | Gründerentscheidung: Region darf kein Hindernis sein; niemand soll sich benachteiligt fühlen | 2026-12-10 |
| Gewerbeanmeldung bleibt Pflicht | PRD: nur Betriebe mit angemeldetem Gewerbe; Freischaffende später prüfen | 2026-12-10 |
| Alkoholische Getränke sind erlaubt | Gründerentscheidung: relevanter Markt; Altersprüfung wird in Kauf und Versand gelöst | 2026-12-10 |
| Ein Antrag bzw. Laden je Konto | Kleine Betriebe haben meist nur einen Laden | 2026-12-10 |
| Automatisches Speichern je Schritt, Fortsetzen auf jedem Gerät | Antrag wird oft unterbrochen (Gewerbeschein suchen) | 2026-12-10 |
| Nach dem Absenden nur lesen bzw. zurückziehen; Änderungen nur nach Rückfrage | Admin prüft einen festen Stand | 2026-12-10 |
| Landing-Pages „Verkäufer:in werden“ (PROJ-49) und „Erlebnisse anbieten“ (PROJ-31) getrennt; Button „Jetzt loslegen“ | Gründerentscheidung: eigene Seiten mit eigenem Inhalt; „bewerben“ klingt zu streng | 2026-12-10 |
| Zwei-Faktor für Händler bleibt freiwillig, wird nach dem Absenden empfohlen | Entscheidung aus PROJ-2 | 2026-12-10 |
| Entwürfe ohne Änderung seit 6 Monaten werden nach Ankündigung gelöscht | Datensparsamkeit; Entwurf enthält Nachweis-Dateien. Entschieden von Claude im Auftrag des Gründers | 2026-12-10 |

### Technical Decisions
<!-- Added by /architecture -->
| Decision | Rationale | Date |
|----------|-----------|------|
| Antrag als gemeinsamer Datensatz in Supabase, Web und App schreiben direkt (RLS), Statuswechsel nur über geprüfte Datenbank-Funktionen | Gleiche Regeln für Web und App, kein zusätzlicher Server; Admin prüft einen festen Stand | 2026-12-10 |
| Dateien direkt vom Gerät in die vertrauliche Ablage `trade-documents`, flach im Konto-Ordner | Schnell, ohne Serverlast; bestehende Kontolöschung (listet nur den Konto-Ordner, nicht rekursiv) erfasst sie ohne Umbau | 2026-12-10 |
| Fotos auf dem Gerät verkleinern und in JPG umwandeln | Upload über Mobilfunk, HEIC überall lesbar, Ablage nimmt nur PDF/JPG/PNG an | 2026-12-10 |
| Gewerke, Highlights und PLZ→Region als Datentabellen | Erweiterbar ohne Code, später Such-Filter, neue Regionen ohne Umbau | 2026-12-10 |
| Ein Schritt = eine Adresse (Web) bzw. ein Bildschirm (App); Animationen mit vorhandenen Bewegungsregeln, kein Animationspaket | Zurück/Neuladen/Fortsetzen funktionieren natürlich; schlankes Projekt | 2026-12-10 |
| Gemeinsame Prüfregeln (shared) für Web, App und Tests, Datenbank prüft zusätzlich | Einmal schreiben, überall gleich | 2026-12-10 |
| E-Mail-Ausgang (Tabelle) plus Versanddienst über Brevo | Keine verlorenen Mails, nachvollziehbar, im Test prüfbar ohne Versand; Basis für PROJ-18 | 2026-12-10 |
| Neu starten übernimmt Dateien; Löschfrist übernommener Dateien entfällt beim Absenden | Kein erneutes Hochladen; entspricht PROJ-1-Regel „Frist beginnt nach der nächsten Entscheidung neu“ | 2026-12-10 |
| Pakete: libphonenumber-js; App: expo-image-picker, expo-image-manipulator, expo-document-picker | Zuverlässige Telefonprüfung; Kamera, Verkleinern und PDF-Auswahl in der App | 2026-12-10 |

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)

### Überblick
Der Antrag ist ein **gemeinsamer Datensatz in Supabase**, den Web und App gleich lesen und schreiben. Jeder Schritt speichert sofort. Das macht Fortsetzen auf jedem Gerät möglich.

Die Regeln gelten in der Datenbank, nicht nur in der Oberfläche:
- wer was sehen darf
- wann ein Antrag noch änderbar ist
- ob er vollständig ist

Dadurch gelten Web und App automatisch gleich.

Dateien (Fotos, Gewerbeanmeldung) lädt das Gerät **direkt in die vertrauliche Ablage aus PROJ-1** hoch, nicht über unseren Webserver. Das spart Zeit und Serverlast bei großen Handyfotos.

### A) Bildschirme und Bausteine

```
Web: lokaly.de/verkaeufer-werden/antrag/<schritt>   (App: gleiche Schritte als eigene Bildschirme)
+-- Antrags-Rahmen (für alle Schritte gleich)
|   +-- Kopfzeile: Logo, "Speichern und beenden"
|   +-- Schritt-Bereich (weicher Übergang beim Wechsel, ohne Bewegung bei "reduzierte Bewegung")
|   +-- Fußzeile: Fortschrittsbalken (3 Phasen), "Zurück", "Weiter" bzw. "Überspringen"
+-- Start "So funktioniert's" (3 Phasen, "Los geht's")
+-- Phasen-Zwischenseiten (große Überschrift je Phase, wie bei Airbnb)
+-- Schritte
|   +-- Texteingabe (Name, Inhaber:in, Telefon, Website/Instagram)
|   +-- Adresse (Straße, Nr., PLZ, Ort)
|   +-- Chip-Auswahl (Highlights, gruppiert)
|   +-- Öffnungszeiten-Woche (je Tag an/aus, bis zu 2 Zeitspannen, "Für alle Werktage übernehmen", Hinweis)
|   +-- Kachel-Auswahl (Gewerk: Haupt + bis zu 2 weitere, "Sonstiges" mit Freitext)
|   +-- Langer Text mit Zähler (Herstellung)
|   +-- Foto-Hochlader (Kamera/Galerie, Vorschau, Fortschritt, "Erneut versuchen", Entfernen)
|   +-- Nachweis-Hochlader (wie oben, auch PDF, mit Hinweis zum Schwärzen)
|   +-- Bestätigungen (zwei Häkchen, Link zu den Bedingungen)
+-- Überblick "Prüfe deinen Antrag" (Abschnitte mit "Ändern", "Antrag absenden")
+-- Danke-Seite (Status, Zwei-Faktor-Empfehlung)
+-- Status-Ansicht (In Prüfung / Rückfrage / Abgelehnt / Zurückgezogen, Angaben nur lesen, Zurückziehen bzw. Neu starten)

Konto (Web /konto, App Konto-Tab)
+-- Karte "Verkäufer:in werden" mit Status und Link

Einstiege: Menü "Verkäufer:in werden" (Web und App), Fußbereich der Website, später Landing-Page (PROJ-49)
```

Jeder Schritt hat eine eigene Adresse, damit „Zurück“ im Browser, Neuladen und Fortsetzen genau dort landen. Die Bausteine kommen aus shadcn/ui (Eingabefelder, Kacheln aus Card, Chips aus Toggle, Fortschritt aus Progress, Dialog für „Zurückziehen“). Gestaltung nach dem Airbnb-Leitbild in `docs/design-system.md`.

### B) Daten

**Antrag** (ein Datensatz je Antrag; je Konto höchstens ein offener)
- Konto, Status (Entwurf, In Prüfung, Rückfrage, Freigegeben, Abgelehnt, Zurückgezogen)
- Letzter erledigter Schritt (für „Weitermachen“)
- Betrieb: Name, Vor- und Nachname der Inhaberin bzw. des Inhabers
- Laden: Straße, Hausnummer, PLZ, Ort, erkannte Region (leer, wenn unbekannt)
- Telefon (einheitlich gespeichert, z. B. +49…)
- Highlights (Liste aus der festen Auswahl)
- Öffnungszeiten: je Wochentag geschlossen oder bis zu zwei Zeitspannen, dazu Hinweis (max. 200 Zeichen). Das Format übernimmt später der Shop-Editor (PROJ-7).
- Gewerke: ein Haupt-Gewerk, bis zu zwei weitere, Freitext bei „Sonstiges“
- Herstellung (150–2000 Zeichen), Website, Instagram
- Bestätigungen mit Zeitpunkt und Version der Bedingungen
- Zeitpunkte: angelegt, zuletzt geändert, abgeschickt, entschieden
- Für PROJ-6: Rückfrage-Text, Ablehnungsgrund, prüfender Admin

**Antragsdateien** (Fotos und Gewerbeanmeldung)
- Antrag, Art (Foto oder Nachweis), Ablage-Pfad, Dateiname, Größe, Zeitpunkt
- Liegen in der vertraulichen Ablage `trade-documents` **direkt im Ordner des Kontos** (z. B. `<konto>/antrag-…-foto-….jpg`). Dort findet sie die bestehende Kontolöschung (PROJ-2) ohne Umbau, denn sie durchsucht nur diesen Ordner und keine Unterordner.
- Fotos werden erst bei der Freigabe für die Ladenseite übernommen (PROJ-6/7). Bis dahin sind sie nicht öffentlich.

**Feste Listen** (als Daten wie die Regionen, nicht fest im Code)
- **Gewerke:** Kürzel, Name, Symbol, Reihenfolge, aktiv
- **Highlights:** Kürzel, Name, Gruppe, Symbol, Reihenfolge, aktiv
- LOKALY kann sie erweitern, ohne Code zu ändern; später nutzt sie auch die Suche (PROJ-13).

**PLZ → Region**
- Liste der Postleitzahlen je Region (Lübeck, Ostholstein), ebenfalls als Daten. Unbekannte PLZ → Region leer (kein Hinweis für die Person, Vermerk nur in PROJ-6).

**E-Mail-Ausgang** (neu, auch für spätere Features)
- Empfänger, Vorlage, Inhalt, Status (wartet, versendet, fehlgeschlagen, nicht versendet im Test), Zeitpunkte
- Ein Versanddienst verschickt wartende Mails über Brevo (EU, Absender `noreply@lokaly.de`, siehe PROJ-1).

### C) Abläufe

1. **Starten:** Das erste „Los geht's“ legt den Entwurf an. Gibt es schon einen offenen Antrag, wird dieser geöffnet.
2. **Schritt speichern:** „Weiter“ prüft die Angaben auf dem Gerät (gemeinsame Prüfregeln für Web und App) und speichert sie. Die Datenbank prüft noch einmal und erlaubt Änderungen nur im Status Entwurf oder Rückfrage.
3. **Dateien:**
   - Das Gerät verkleinert Fotos auf eine sinnvolle Größe und wandelt sie in JPG um. Das betrifft auch HEIC vom iPhone.
   - Danach lädt es direkt in die vertrauliche Ablage. Hochladen dürfen nur der Eigentümer in seinen Ordner und nur, solange der Antrag änderbar ist.
   - Entfernen löscht die Datei sofort.
4. **Absenden:** Eine Datenbank-Funktion prüft Vollständigkeit und Regeln (Pflichtfelder, 1–3 Fotos, 1–3 Nachweise, Bestätigungen) und setzt „In Prüfung“. Im selben Schritt legt sie die Bestätigungs-Mail in den E-Mail-Ausgang. Unvollständig → Meldung mit Sprung zum fehlenden Schritt.
5. **Zurückziehen bzw. Verwerfen:**
   - **Zurückziehen** → Status „Zurückgezogen“. Die Dateien werden wie bei einer Ablehnung nach 30 Tagen gelöscht (Löschregel aus PROJ-1), außer ein neuer Antrag übernimmt sie.
   - **Entwurf verwerfen** → Antrag und Dateien sofort weg.
6. **Neu starten** nach Ablehnung bzw. Zurückziehen:
   - Ein neuer Entwurf übernimmt Texte, Listen und Dateien.
   - Beim Absenden entfällt die alte Löschfrist für übernommene Dateien.
   - Nicht übernommene Dateien werden weiter nach Frist gelöscht.
7. **Rückfrage** (wird in PROJ-6 ausgelöst): Antrag wird wieder änderbar. Erneutes Absenden → „In Prüfung“.
8. **Alte Entwürfe:**
   - Ein täglicher Job (wie in PROJ-1/4) kündigt nach 5 Monaten und 2 Wochen ohne Änderung per Mail an.
   - Nach 6 Monaten löscht er Entwurf und Dateien.
9. **Konto löschen** (PROJ-2): Antrag verschwindet mit dem Konto. Die Dateien plant die bestehende Löschung ein, weil sie im Ordner des Kontos liegen.

### D) Technische Entscheidungen (warum)
- **Direkt mit Supabase statt eigener Server-Schnittstellen:** Web und App nutzen dieselben Regeln in der Datenbank. Kein doppelter Code, kein Server dazwischen, der ausfallen kann. Statuswechsel nur über geprüfte Datenbank-Funktionen.
- **Ein Schritt = eine Adresse (Web) bzw. ein Bildschirm (App):** Zurück-Taste, Neuladen und Fortsetzen funktionieren natürlich. In der App sorgen die eingebauten Übergänge von Expo Router für das Airbnb-Gefühl.
- **Animationen ohne neues Paket:** Ein- und Ausblenden und Gleiten mit den vorhandenen Bewegungsregeln (Tailwind, View Transitions) aus dem Design-System. Das hält das Projekt schlank.
- **Fotos auf dem Gerät verkleinern und in JPG umwandeln:** Schnellerer Upload über Mobilfunk, weniger Speicher. HEIC-Fotos vom iPhone sind danach überall lesbar, auch für den Admin am Rechner.
- **Dateien flach im Konto-Ordner:** Die bestehende Kontolöschung findet sie ohne Umbau.
- **Feste Listen und PLZ als Daten:** Erweiterbar ohne Code, später Filter in der Suche, neue Regionen ohne Umbau (PRD).
- **Gemeinsame Prüfregeln für Web und App:** Schreibt man einmal und nutzt man dreifach: Web, App und Tests. Die Datenbank prüft die wichtigsten Regeln zusätzlich.
- **E-Mail-Ausgang statt direktem Versand:** Eine Mail geht nicht verloren, wenn Brevo kurz nicht erreichbar ist (Wiederholung). Der Versand ist nachvollziehbar. Im Testprojekt kann man Mails ohne echten Versand prüfen. Spätere Features (Bestell-Mails PROJ-18) nutzen denselben Weg.

### E) Pakete
- **libphonenumber-js** (Web und App): Telefonnummern prüfen und einheitlich speichern
- **expo-image-picker, expo-image-manipulator, expo-document-picker** (App): Kamera und Galerie, Fotos verkleinern bzw. umwandeln, PDF auswählen
- Web: keine neuen Pakete. Das Verkleinern übernimmt der Browser, die Kamera kommt über die Dateiauswahl des Handys.

### F) Arbeitspakete
1. **Datenbank:** Antrag, Antragsdateien, Gewerke, Highlights, PLZ-Liste, E-Mail-Ausgang, Regeln (RLS), Funktionen für Absenden, Zurückziehen, Verwerfen und Neu starten, Hochlade-Regeln der Ablage, täglicher Job für alte Entwürfe, Beispieldaten fürs Testprojekt.
2. **E-Mail-Versand:** Versanddienst (Brevo) für den E-Mail-Ausgang, Vorlagen „Antrag eingegangen“ und „Entwurf wird bald gelöscht“ im LOKALY-Design.
3. **Web:** Antrags-Rahmen, Schritte, Überblick, Danke, Status, Konto-Karte, Menü- und Fußbereich-Einstieg.
4. **App:** dieselben Schritte als Bildschirme, Kamera und Galerie, Konto-Karte.
5. **Tests:** Unit-Tests für Prüfregeln und Öffnungszeiten, E2E Web (ganzer Antrag, Fortsetzen, Rückfrage simuliert, Zugriffsschutz), App-Tests wie in PROJ-3.

### G) Manuelle Schritte für den Gründer
- **Brevo-Konto und API-Schlüssel**, siehe PROJ-1. Ohne Schlüssel werden Mails im Testprojekt nur im E-Mail-Ausgang festgehalten.
- **Listen für Gewerke und Highlights** endgültig bestätigen. Die Datensätze lege ich an.

## Implementation Notes (Frontend)
_Stand 2026-12-10, Web. Die App-Bildschirme folgen nach `/backend`, wenn die echten Daten stehen._

**Gebaut (Web)**
- Antrag unter `/verkaeufer-werden/antrag/<schritt>`: ein Schritt pro Adresse, eigener schlanker Kopf mit „Speichern und beenden“, Fußleiste mit drei Fortschrittsbalken, „Zurück“ und „Weiter“ bzw. „Überspringen“ (optionale Schritte ohne Angabe), „Speichern“ (aus dem Überblick heraus) und „Los geht's“ (Start). Die Schritte gleiten vor und zurück; bei „Bewegung reduzieren“ entfällt das.
- Schritte: Start „So funktioniert's“, je Phase eine Einleitung, Name, Inhaber:in, Adresse, Telefon, Highlights, Öffnungszeiten (Schalter pro Tag, bis zu zwei Zeitspannen, „für alle Werktage übernehmen“, Hinweis), Gewerk (Haupt-Gewerk + bis zu 2 weitere, „Sonstiges“ mit Freitext), Herstellung (150–2000 Zeichen mit Zähler), Fotos, Website/Instagram, Gewerbeanmeldung (Hinweis zum Schwärzen und zur Vertraulichkeit), Bestätigungen, Überblick mit „Ändern“/„Ergänzen“ je Angabe und „Antrag absenden“.
- Fotos und Nachweis: „Foto aufnehmen“ (Handykamera) und „Aus Galerie wählen“ bzw. „Datei wählen“, Bilder werden auf dem Gerät verkleinert und in JPG umgewandelt, Vorschau, Entfernen, „Erneut versuchen“ bei Fehlern.
- Danke-Seite mit Empfehlung zur Zwei-Faktor-Anmeldung (nur wenn sie noch nicht an ist); Status-Seite für „In Prüfung“ (mit „Antrag zurückziehen“ und Bestätigungsdialog), „Freigegeben“, „Abgelehnt“ (Begründung, „Neuen Antrag stellen“) und „Zurückgezogen“.
- Karte „Verkäufer:in werden“ in den Kontoeinstellungen (`#verkaeufer`): „Jetzt loslegen“, „Weitermachen“ mit Zahl der fehlenden Angaben, „Antrag ansehen“, „Entwurf verwerfen“ mit Bestätigung.
- Einstieg „Verkäufer:in werden“ im Kopf (Desktop, Textlink) und im Menü (angemeldet und abgemeldet). Einen Fußbereich gibt es noch nicht; der Link kommt dorthin, sobald er existiert. Bis PROJ-49 führen die Einstiege direkt zum Antrag.
- Gemeinsame Prüfregeln für Web und App in `shared/seller-application` (Felder, Öffnungszeiten, Dateien, Schrittfolge, Fortsetzen, Vollständigkeit) mit 22 Unit-Tests.

**Nach `/backend` erledigt** (siehe unten)
- ~~Speichern nur im Browser~~ → Supabase. ~~Keine Bestätigungs-E-Mail~~ → E-Mail-Ausgang. ~~Keine PLZ-Region~~ → PLZ-Liste.
- Weiter offen: „Bedingungen für Verkäufer:innen“ zeigen nur den Entwurf der Kernpunkte (rechtlicher Text fehlt, PROJ-26).

**Abweichungen und Hinweise**
- Die Anmeldepflicht prüft die Seite selbst (wie die Kontoeinstellungen). Am Anmelde-Ablauf und am Proxy wurde nichts geändert. Abgemeldete landen auf `/anmelden?weiter=/verkaeufer-werden/antrag` und nach der Anmeldung wieder im Antrag.
- Nach dem Absenden aus dem Überblick öffnet sich die Danke-Seite. Wer später einen gesendeten Antrag aufruft, landet auf der Status-Seite.
- Neues shadcn-Bauteil: Toggle. Neues Paket: libphonenumber-js (Telefonnummern prüfen, als +49… speichern).

## Implementation Notes (Backend)
_Stand 2026-12-10, Testprojekt „LOKALY Test“._

**Datenbank** (Migrationen `20261210120000_seller_applications.sql` und `20261210130000_seller_applications_opening_hours_fix.sql`)
- Tabellen `seller_applications`, `seller_application_files`, `crafts`, `highlights`, `postal_code_regions`, `email_outbox`; alle mit Row Level Security.
- **Zugriffsregeln** (vom Gründer am 2026-12-10 freigegeben):
  - Nur die Person selbst und Admins mit Zwei-Faktor sehen Antrag und Dateien.
  - Ändern geht nur bei Entwurf oder Rückfrage und nur in den Antwortfeldern.
  - Status ändern nur geprüfte Funktionen (Starten, Absenden, Zurückziehen, Verwerfen, Neu starten, Datei entfernen).
  - Hochladen geht nur in den eigenen Ordner und nur, solange der Antrag änderbar ist.
- Die Datenbank prüft selbst:
  - Listen, Öffnungszeiten, Telefon, PLZ, Website/Instagram
  - höchstens 3 Dateien je Art, und eine Datei zählt nur, wenn sie wirklich hochgeladen ist
  - Vollständigkeit beim Absenden, die Meldung nennt die fehlenden Schritte
  - bestätigte E-Mail-Adresse
- Bestätigungen werden mit Zeitpunkt und Version der Bedingungen gespeichert (`entwurf-2026-12`).
- Die Region wird aus der PLZ erkannt (Lübeck und Ostholstein; PLZ, die nicht eindeutig zuzuordnen sind, bleiben leer). Die Person bekommt keinen Hinweis.
- Händler:innen (Rolle `merchant`) können keinen zweiten Antrag starten. Die Antragsseiten leiten sie zur Kontoübersicht mit „Du verkaufst bereits auf LOKALY“.

**Dateien und Löschen** (Entscheidung des Gründers: nächtlicher Aufräum-Job)
- Entfernte Fotos und verworfene Entwürfe verschwinden sofort aus dem Antrag. Die Datei löscht der nächtliche Job aus PROJ-1, mit Eintrag im Lösch-Protokoll.
- Zurückgezogen: Die Dateien werden 30 Tage später gelöscht. Neu starten übernimmt Angaben und Dateien, und beim erneuten Absenden entfällt die Frist.
- Neue Löschgründe in der Löschregel aus PROJ-1: `withdrawn`, `discarded`.

**E-Mail** (Entscheidung des Gründers: Ausgang und Versand bauen)
- Der E-Mail-Ausgang `email_outbox` und die Edge Function `send-emails` (Brevo) sind eingerichtet. Ein Zeitplan prüft jede Minute, ob Mails warten.
- Vorlagen: „Wir haben deinen Antrag erhalten“ und „Dein Antrag bei LOKALY wird bald gelöscht“ im LOKALY-Design.
- **Ohne Brevo-Schlüssel** markiert der Versand Mails im Testprojekt als „nicht versendet (Test)“. Im Live-Projekt warten sie, bis der Schlüssel da ist. Anleitung: `supabase/README.md`.
- Alte Entwürfe: Ankündigung nach etwa 5,5 Monaten ohne Änderung, Löschung nach 6 Monaten (täglicher Job 03:15 UTC).

**Web angebunden**
- `src/lib/seller-application/store.ts` spricht jetzt mit Supabase, hinter derselben Schnittstelle wie vorher. Der Speicher im Browser ist entfernt.
- Vorschauen der Fotos kommen als zeitlich begrenzte Links aus der vertraulichen Ablage.

**Tests**
- Unit-Tests: Umwandlung Bildschirm ↔ Datenbank, Meldungen, Mail-Vorlagen (inkl. Schutz vor eingeschleustem HTML), Listen in Code und Datenbank sind gleich. 117 Tests grün.
- Prüfung gegen die echte Testdatenbank mit zwei Testkonten: 45 von 45 Punkten bestanden. Geprüft wurden Zugriff durch fremde und abgemeldete Konten, Status selbst setzen, Hochladen in fremde Ordner und Unterordner, Dateigrenzen, Absenden, Mail-Versand, Zurückziehen, Neu starten und Verwerfen samt Löschfristen. Die Testkonten wurden danach gelöscht.
- Ganzer Antrag im Browser gegen die echte Datenbank, inklusive Fortsetzen auf einem zweiten Gerät: alles bestanden.

**Gefundener und behobener Fehler**
- Die Prüfung der Öffnungszeiten durfte für normale Konten nicht laufen, dadurch schlug jedes Speichern fehl. Sie läuft jetzt in der Datenbank-Prüfung beim Schreiben (Fix-Migration).

**Abweichungen und offene Punkte**
- Die Migration enthält Lösch-Befehle und wurde deshalb in zwei Teilen eingespielt. Teil 1 habe ich eingespielt, Teil 2 der Gründer im SQL-Editor. Der Inhalt entspricht der Migrationsdatei.
- Die PLZ-Liste ist ein Entwurf aus bekannten Postleitzahlen. Die offene Frage „Liste beschaffen (OpenPLZ)“ bleibt bestehen.
- Beispieldaten fürs Testprojekt (`seed/modules.mjs`) sind noch nicht angelegt. Sie kommen, sobald PROJ-6 Anträge anzeigt.
- Der Hinweis „E-Mail-Adresse zuerst bestätigen“ erscheint beim Absenden als Meldung. Ein eigener Hinweis beim Öffnen fehlt noch, ist aber selten nötig, weil man sich ohne bestätigte Adresse nicht anmelden kann.
- Die Bildschirme der App (Expo) fehlen noch.

**Korrekturen nach der ersten QA (2026-12-10, Migration `20261210140000_seller_applications_qa_fixes.sql`, vom Gründer freigegeben)**
- BUG-1: Im eigenen Ordner sind höchstens 12 Dateien erlaubt, die noch nicht zur Löschung eingeplant sind (neue Regel beim Hochladen). Dateien, die nie zu einem Antrag hinzugefügt wurden, plant der nächtliche Job nach 24 Stunden zur sofortigen Löschung ein.
- BUG-2: Größe und Dateityp eines Datei-Eintrags übernimmt die Datenbank aus der hochgeladenen Datei, die Angaben des Browsers werden überschrieben.
- BUG-3: Die ungenutzte Spalte `reviewed_by` ist entfernt. PROJ-6 legt ein Prüf-Protokoll an, das nur Admins lesen.
- BUG-4 (Mengenbegrenzung) bleibt offen und wird plattformweit gelöst.
- Eingespielt in zwei Teilen: Upload-Grenze und Dateiprüfung über das Werkzeug, Aufräum-Job und Entfernen der Spalte durch den Gründer im SQL-Editor (enthält Lösch-Befehle).

## QA Test Results

**Tested:** 2026-12-10 (Runde 1), 2026-12-10 (Runde 2: Nachprüfung der Korrekturen aus `69b9ece`)
**App URL:** http://localhost:3000 (Testprojekt `qtmkqdovskvviccecucg`)
**Tester:** QA Engineer (AI)
**Automatisiert:** `tests/PROJ-5-verkaeuferin-werden-antrag.spec.ts` (31 Tests, je Akzeptanzkriterium einer, dazu Randfälle, Darstellung und die drei Korrekturen), 117 Unit-Tests (`npm test`), Red-Team-Skripte gegen die Datenbank (Runde 1: 25 Prüfungen, Runde 2: 8 Prüfungen plus Lasttest, danach gelöscht)

### Acceptance Criteria Status

#### Einstieg
- [x] Abgemeldet → Anmeldung → direkt im Antrag (über das Menü). Fußbereich existiert noch nicht, Landing-Page folgt mit PROJ-49
- [ ] BUG-5: Hinweis „E-Mail zuerst bestätigen“ mit „E-Mail erneut senden“ beim Öffnen fehlt (nur Meldung beim Absenden). Praktisch kaum erreichbar, da unbestätigte Konten sich nicht anmelden können (PROJ-2)
- [x] Bestehender Antrag öffnet sich, kein zweiter
- [x] Händler:in → Kontoübersicht mit „Du verkaufst bereits auf LOKALY.“
- [x] Startseite „So funktioniert’s“, drei Phasen, Dauer-Hinweis, „Los geht’s“

#### Formular und Navigation
- [x] „Weiter“ prüft und speichert; Fortschrittsbalken wächst, weicher Übergang
- [x] Fehlende Pflichtangabe: bleibt im Schritt, Meldung am Feld
- [x] „Überspringen“ bei optionalen Schritten
- [x] „Zurück“ behält Angaben
- [x] „Speichern und beenden“ → auf anderem Gerät am ersten offenen Schritt weiter
- [x] Reduzierte Bewegung: keine Animation

#### Angaben
- [x] Name 2–80 Zeichen
- [x] Vor- und Nachname Pflicht
- [x] 5-stellige PLZ; Adresse außerhalb der Startregion ohne Hinweis und ohne Hindernis (Region bleibt leer)
- [x] Telefon wird geprüft und als +49… gespeichert (siehe BUG-9: sehr kurze Nummern werden angenommen)
- [x] Highlights: nur feste Liste, beliebig viele
- [x] Öffnungszeiten: geöffnet/geschlossen, „Für alle Werktage übernehmen“, Hinweis max. 200, Ende vor Beginn abgelehnt
- [x] Gewerk: ein Haupt-Gewerk + max. 2 weitere; „Sonstiges“ verlangt Freitext (max. 80)
- [x] Herstellung 150–2000 Zeichen mit Zähler
- [x] Fotos 1–3 mit Vorschau, entfernen, Kamera-Knopf
- [x] Website/Instagram wird geprüft
- [x] Gewerbeanmeldung 1–3 Dateien, beide Hinweistexte sichtbar
- [x] Bestätigungen: beide Häkchen Pflicht, Link zu den Bedingungen (Rechtstext selbst fehlt noch, PROJ-26)

#### Absenden und Status
- [x] Überblick mit allen Angaben und Vorschauen; „Ändern“ führt hin und zurück
- [x] Absenden → „In Prüfung“, Danke-Seite mit Zwei-Faktor-Empfehlung, Bestätigungs-Mail im Postausgang (Versand braucht noch den Brevo-Schlüssel)
- [x] In Prüfung: Status mit Datum, nur lesen, Änderung über die Schnittstelle abgelehnt
- [x] Zurückziehen → „Zurückgezogen“, neuer Antrag vorausgefüllt
- [x] Rückfrage: Text sichtbar, Angaben änderbar, erneut absenden → In Prüfung
- [x] Abgelehnt: Begründung und „Neuen Antrag stellen“ (vorausgefüllt)
- [x] Konto zeigt Bereich „Verkäufer:in werden“ mit Status und Link (Web; App folgt)
- [x] Entwurf verwerfen löscht Angaben und plant Dateien zur Löschung ein (siehe BUG-6)

#### Schutz und Vertraulichkeit
- [x] Fremde Konten (auch Händler:innen) und Besucher sehen weder Antrag noch Dateien
- [x] Nach dem Absenden keine Änderung über die Schnittstelle, auch kein Status-Setzen
- [x] Falsches Format bzw. > 10 MB abgelehnt mit verständlicher Meldung
- [x] Konto löschen: Antrag weg, Dateien mit Grund `account_closed` eingeplant

### Edge Cases Status
- [x] Upload bricht ab → „Erneut versuchen“, übrige Angaben bleiben (E2E mit unterbrochener Verbindung)
- [x] Zwei Geräte: zweites Gerät zeigt den aktuellen Stand (zuletzt gespeichert gilt)
- [x] HEIC: bei Fotos erlaubt und im Browser umgewandelt, beim Nachweis wie geplant behandelt (nur Code-Prüfung, keine echte HEIC-Datei getestet)
- [x] Außerhalb der Startregion: keine abweichenden Texte
- [x] Unklare PLZ: Region bleibt leer
- [x] Rückfrage während der Bearbeitung: beim nächsten Öffnen sichtbar, nichts verloren
- [x] Admin darf einen Antrag stellen, Händler:in wird umgeleitet
- [x] Alte Entwürfe: Warnung 14 Tage vorher, Löschung nach 6 Monaten (nächtlicher Job; nur Code-Prüfung, nicht mit verschobener Zeit getestet)
- [x] Abgelehnt + neuer Antrag: 30-Tage-Frist des alten Nachweises endet beim neuen Absenden (Code-Prüfung)
- [x] Gewerk Getränke: keine Besonderheiten

### Cross-Browser und Darstellung
- [x] Chrome (Desktop): 28/28 (Runde 2: 31/31 mit den neuen Tests)
- [x] Safari (WebKit, iPhone 13): 28/28
- [x] Firefox (Desktop): 28/28 (zwei Tests fielen einmal unter Volllast aus – Seite blieb auf „Wird geladen“; einzeln 6/6 grün, daher Last am Entwicklungsserver)
- [x] 375 / 768 / 1440 px: kein seitliches Scrollen auf Name, Öffnungszeiten, Gewerk, Fotos, Überblick (siehe BUG-10 zur Animation)

### Security Audit Results
- [x] Anmeldung: Antrag nur angemeldet erreichbar
- [x] Berechtigung: fremde Anträge, Dateien, Postausgang, PLZ-Liste und Löschplan nicht lesbar
- [x] Manipulation: `user_id`, Region, Status, Rückfragetext und Prüfer nicht selbst setzbar; direktes Anlegen und Löschen verboten
- [x] Dateien: fremde Datei-Verknüpfungen, Überschreiben (upsert), Löschen außerhalb des Protokolls abgelehnt; HTML-Datei abgelehnt
- [x] Eingaben: `javascript:`-Website abgelehnt; SQL-Zeichen als Text gespeichert; HTML im Ladennamen wird als Text angezeigt (kein Skript)
- [x] Admin ohne zweiten Faktor sieht nichts; mit zweitem Faktor sieht er Antrag und Nachweis, darf aber über die Schnittstelle nichts ändern
- [x] BUG-1 behoben: höchstens 12 Dateien im eigenen Ordner (13. und 14. abgelehnt), Kopieren umgeht die Grenze nicht, Hilfsfunktion nicht über die Schnittstelle aufrufbar, normaler Ablauf mit 3 Fotos + 3 Nachweisen klappt (Restpunkt siehe BUG-11)
- [x] BUG-2 behoben: falsche Größe/Typ werden durch die Werte der gespeicherten Datei ersetzt; Eintrag ohne Datei abgelehnt
- [x] BUG-3 behoben: keine Prüfer-Kennung im Antrag und in den Ergebnissen der Antrags-Funktionen
- [ ] BUG-4: keine Mengenbegrenzung beim Speichern (bewusst offen, plattformweite Lösung)
- [ ] BUG-11: gleichzeitige Uploads können die 12er-Grenze knapp überschreiten

### Bugs Found

#### BUG-1: Unbegrenzte Datei-Uploads in den eigenen Speicherordner
- **Status:** Behoben in `69b9ece`, in Runde 2 bestätigt
- **Severity:** High
- **Steps to Reproduce:**
  1. Mit einem Konto einen Entwurf anlegen
  2. Über die Schnittstelle direkt Dateien in den eigenen Ordner von `trade-documents` hochladen, ohne Datei-Eintrag im Antrag
  3. Expected: höchstens 3 Fotos + 3 Nachweise, alles andere abgelehnt
  4. Actual: jede Datei bis 10 MB wird angenommen (6 von 6 im Test); beliebig wiederholbar → Speicherkosten, Missbrauch als Ablage
- **Priority:** Fix before deployment

#### BUG-2: Größe und Dateityp im Datei-Eintrag ungeprüft
- **Status:** Behoben in `69b9ece`, in Runde 2 bestätigt
- **Severity:** Low
- **Steps to Reproduce:** Datei hochladen, Eintrag mit falscher `size_bytes`/`mime_type` anlegen → wird gespeichert. Admins sehen in PROJ-6 ggf. falsche Angaben
- **Priority:** Fix in next sprint (spätestens mit PROJ-6)

#### BUG-3: Prüfer-Kennung für Antragstellende lesbar
- **Status:** Behoben in `69b9ece`, in Runde 2 bestätigt
- **Severity:** Low
- **Steps to Reproduce:** Eigenen geprüften Antrag über die Schnittstelle lesen → `reviewed_by` enthält die interne Kennung des Admins
- **Priority:** Fix in next sprint (spätestens mit PROJ-6)

#### BUG-4: Keine Mengenbegrenzung
- **Status:** Offen (bewusst, plattformweite Lösung)
- **Severity:** Low
- **Steps to Reproduce:** 40 Speichervorgänge gleichzeitig senden → alle angenommen
- **Priority:** Nice to have (allgemeine Lösung für die ganze Plattform)

#### BUG-5: Hinweis bei unbestätigter E-Mail fehlt beim Öffnen
- **Severity:** Low
- **Steps to Reproduce:** Konto mit unbestätigter Adresse öffnet den Antrag → kein Hinweis mit „E-Mail erneut senden“; erst beim Absenden eine Meldung. Durch PROJ-2 kaum erreichbar
- **Priority:** Nice to have

#### BUG-6: Konto-Karte nach „Entwurf verwerfen“ uneinheitlich
- **Severity:** Low
- **Steps to Reproduce:**
  1. Antrag zurückziehen, „Neuen Antrag stellen“, dann im Konto „Entwurf verwerfen“
  2. Expected: Karte zeigt denselben Stand wie nach dem Neuladen
  3. Actual: zuerst „Jetzt loslegen“, nach dem Neuladen „Zurückgezogen“
- **Priority:** Fix in next sprint

#### BUG-7: Überblick bei „In Prüfung“ zeigt die Danke-Seite
- **Severity:** Low
- **Steps to Reproduce:** Antrag in Prüfung, Adresse `/verkaeufer-werden/antrag/ueberblick` öffnen → Danke-Seite statt Status-Seite
- **Priority:** Fix in next sprint

#### BUG-8: Vorschaubilder verfallen nach einer Stunde
- **Severity:** Low
- **Steps to Reproduce:** Überblick offen lassen, nach über 1 Stunde neu anzeigen lassen ohne Neuladen → Vorschauen laden nicht mehr
- **Priority:** Nice to have

#### BUG-9: Sehr kurze Telefonnummern werden angenommen
- **Severity:** Low
- **Steps to Reproduce:** Schritt „Telefon“, `12345` eingeben → angenommen (ohne Vorwahl nicht erreichbar)
- **Priority:** Nice to have

#### BUG-10: Kurzes seitliches Überstehen beim Schrittwechsel auf dem Handy
- **Severity:** Low
- **Steps to Reproduce:** Bei 375 px Breite einen Schritt wechseln → während der Einblendung (0,35 s) ragt der Inhalt ca. 2 px seitlich heraus
- **Priority:** Nice to have

#### BUG-11: Gleichzeitige Uploads überschreiten die 12er-Grenze knapp
- **Severity:** Low
- **Steps to Reproduce:**
  1. Entwurf anlegen
  2. 40 bzw. 100 Uploads gleichzeitig in den eigenen Ordner schicken
  3. Expected: höchstens 12 angenommen
  4. Actual: 14 bzw. 15 angenommen, danach wird alles abgelehnt. Die Grenze wird also nur um wenige Dateien überschritten, ein dauerhaftes Füllen ist nicht mehr möglich
- **Priority:** Nice to have

### Offen außerhalb dieses Features
- Bildschirme in der App (Expo) fehlen noch
- Fußbereich-Einstieg (es gibt noch keinen Fußbereich), Landing-Page (PROJ-49), Rechtstext der Bedingungen (PROJ-26)
- Mail-Versand braucht den Brevo-Schlüssel

### Regression
- Bestehende E2E-Tests (PROJ-1, 2, 4) in Chrome: alle grün. Die 17 Ausfälle im ersten Lauf kamen nur vom fehlenden Safari-Testbrowser (nachinstalliert)
- Dieselben Tests in Safari: 25 grün, 12 übersprungen (nur Chrome). Hinweis: `PROJ-4 › Falsche Zugangsdaten` ist in Safari wackelig (1 von 3 rot), weil der Test tippt, bevor die Seite bereit ist – Testproblem aus PROJ-4, kein Rückschritt durch PROJ-5
- Unit-Tests: 117/117 grün
- Runde 2: alle E2E-Tests aller Features in Chrome (74 Tests, 2 Browser gleichzeitig): 61 grün, 11 übersprungen, 2 rot. Beide liegen nicht an der App: ein Fehler in der PROJ-5-Testdatei (Testbilder wurden bei mehreren Browsern zu früh weggeräumt, behoben) und `PROJ-2 › Falsche Zugangsdaten` (Seite unter Last nicht in 30 s geladen). Einzeln wiederholt: beide grün
- Bekannte Schwäche der Testumgebung: Unter Volllast lädt der Entwicklungsserver manchmal zu langsam, dann fallen einzelne Tests zufällig aus. Für verlässliche Läufe höchstens 2 Browser gleichzeitig

### Summary
- **Acceptance Criteria:** 34/35 passed (1 Lücke: BUG-5, Low)
- **Bugs Found:** 11 total; offen: 0 critical, 0 high, 0 medium, 8 low (BUG-4 bis BUG-11). BUG-1 (High), BUG-2 und BUG-3 sind behoben und bestätigt
- **Security:** Pass (BUG-4 und BUG-11 Low, bewusst offen)
- **Production Ready:** YES
- **Recommendation:** Freigeben. Die Low-Befunde können mit `/frontend` nachgezogen werden; BUG-4 plattformweit lösen

## Deployment
_To be added by /deploy_
