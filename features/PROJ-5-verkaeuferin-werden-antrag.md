# PROJ-5: Händler-Registrierung mit Gewerbenachweis („Verkäufer:in werden“)

## Status: Planned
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
- [ ] Zuordnung PLZ → Region: Liste der PLZ für Lübeck und Ostholstein beschaffen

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

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)
_To be added by /architecture_

## QA Test Results
_To be added by /qa_

## Deployment
_To be added by /deploy_
