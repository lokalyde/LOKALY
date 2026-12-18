# PROJ-9: Auszahlungen einrichten (Stripe Connect)

## Status: Planned
**Created:** 2026-12-18
**Last Updated:** 2026-12-18

## Dependencies
- Requires: PROJ-5 (Antrag) – Firmen- und Kontaktdaten, die bei der Einrichtung vorbefüllt werden
- Requires: PROJ-6 (Freigabe) – nur freigegebene Verkäufer:innen mit aktivem Zugang können Auszahlungen einrichten
- Requires: PROJ-7 (Laden-Editor) – neuer Bereich „Auszahlungen“, Regeln zum Veröffentlichen (Web und App)
- Wird genutzt von: PROJ-15 (Checkout: nur Läden mit eingerichteten Auszahlungen sind kaufbar), PROJ-16/17 (Freigabe des Geldes nach „versendet“/„abgeholt“), PROJ-29 (Provision), PROJ-48 (Geschenkkarte im Laden: Weitergabe an das Konto), PROJ-51 (Monatsberichte und Provisionsrechnungen)

## Zusammenfassung
Damit Verkäufer:innen Geld aus Bestellungen bekommen, richten sie im Laden-Editor ihre **Auszahlungen** ein. Die Einrichtung läuft über Stripe, ist aber **komplett in LOKALY eingebettet** (Web und App, ohne Wechsel zu Stripe). Stripe prüft dabei Identität, Firmenangaben und Bankkonto. Erst wenn die Einrichtung fertig ist, kann ein Laden **veröffentlicht** werden: LOKALY ist ein Marktplatz zum Verkaufen, kein reines Schaufenster.

Nach der Einrichtung sehen Verkäufer:innen in LOKALY ihr Guthaben, ihre Auszahlungen, ihr Bankkonto und ihren Auszahlungsrhythmus (Standard täglich). Das Geld einer Bestellung wird erst ausgezahlt, wenn sie **versendet** oder **abgeholt** ist.

**Gebührenmodell (gilt plattformweit, umgesetzt in PROJ-15/29):** LOKALY behält **10 % zzgl. USt. auf den Warenwert** (ohne Versandkosten). Darin sind **alle** Stripe-Gebühren enthalten (Zahlung, Konto, Auszahlung). Verkäufer:innen zahlen keine weiteren Gebühren. Dieses Modell ersetzt die bisherige Planung „0 % Provision im MVP“.

## User Stories
- Als **Verkäufer:in** möchte ich meine Auszahlungen direkt in LOKALY einrichten, ohne mich bei einem weiteren Dienst zurechtfinden zu müssen.
- Als **Verkäufer:in** möchte ich vorher wissen, was ich für die Einrichtung brauche (Ausweis, Firmenangaben, IBAN), damit ich sie in einem Rutsch erledigen kann.
- Als **Verkäufer:in** möchte ich jederzeit sehen, ob alles eingerichtet ist oder ob Stripe noch etwas von mir braucht, damit mein Laden verkaufen kann.
- Als **Verkäufer:in** möchte ich mein Guthaben und meine Auszahlungen sehen, damit ich weiß, wann welches Geld kommt.
- Als **Verkäufer:in** möchte ich wählen, ob ich täglich, wöchentlich oder monatlich ausgezahlt werde, passend zu meiner Buchhaltung.
- Als **Verkäufer:in** möchte ich mein Bankkonto ändern können, und zwar so abgesichert, dass niemand meine Auszahlungen umleiten kann.
- Als **LOKALY-Admin** möchte ich, dass nur Läden mit eingerichteten Auszahlungen online gehen, damit Kund:innen dort wirklich bestellen können.

## Out of Scope
- Bezahlen im Checkout, Aufteilen der Zahlung, Abzug der Provision → **PROJ-15** und **PROJ-29**
- Status „versendet“/„abgeholt“, der das Geld freigibt → **PROJ-16/17** (hier nur die Anzeige „wartet auf Versand/Abholung“ im Guthaben)
- Monatsberichte (Download) und monatliche Provisionsrechnungen → **PROJ-51**
- Erstattungen, Rückbuchungen (Chargebacks), negatives Guthaben → **PROJ-15/16** (Regeln dort); offene Fragen für `/architecture` siehe unten
- Geschenkkarten-Weitergabe an Verkäufer:innen → **PROJ-46/48**
- Kartenzahlung im Laden (Tap to Pay) → **PROJ-36**
- Admin-Panel: Stripe-Konten verwalten, Auszahlungen anhalten → späteres Admin-Feature (hier nur eine Statusanzeige, siehe AC „Admin“)
- Ein bestehendes eigenes Stripe-Konto verbinden (bewusst nicht: alle richten über LOKALY ein)
- Mehrere Bankkonten, Auszahlung in anderer Währung als Euro, Verkäufer:innen mit Sitz außerhalb Deutschlands
- Steuerexport, Buchhaltung (Non-Goal laut PRD)
- Automatische Erinnerungs-Mails, wenn die Einrichtung lange nicht abgeschlossen wird (Admins erinnern zunächst von Hand)

## Acceptance Criteria

### Bereich im Laden-Editor
- [ ] Angenommen eine freigegebene Verkäufer:in mit aktivem Zugang öffnet den Laden-Editor (Web oder App), wenn sie die Übersicht ansieht, dann gibt es einen Bereich „Auszahlungen“ mit Status: „Fehlt noch“, „In Prüfung“, „Eingerichtet“ oder „Stripe braucht etwas von dir“
- [ ] Angenommen die Auszahlungen sind noch nicht eingerichtet, wenn sie den Bereich öffnet, dann sieht sie vor dem Start kurz, was sie braucht (Ausweis bzw. Reisepass, Firmenangaben und ggf. Steuernummer, IBAN) und dass Stripe die Angaben prüft, sowie einen Button „Auszahlungen einrichten“
- [ ] Angenommen sie startet die Einrichtung, wenn das Formular erscheint, dann läuft es eingebettet in LOKALY (Web und App, auf Deutsch, auch am Handy) ohne Wechsel auf eine Stripe-Seite
- [ ] Angenommen sie startet die Einrichtung, wenn das Formular erscheint, dann sind Angaben aus ihrem Antrag (PROJ-5), z. B. Firmenname, Adresse, E-Mail, soweit möglich vorbefüllt
- [ ] Angenommen sie bricht die Einrichtung ab oder schließt die Seite, wenn sie später zurückkommt, dann kann sie dort weitermachen, wo sie aufgehört hat
- [ ] Angenommen sie hat alles eingegeben und Stripe prüft noch, wenn sie die Übersicht ansieht, dann steht dort „In Prüfung“ mit dem Hinweis, dass das meist schnell geht
- [ ] Angenommen Stripe hat die Angaben geprüft und nimmt Zahlungen an, wenn sie die Übersicht ansieht, dann steht „Eingerichtet“ und „Auszahlungen“ gilt nicht mehr als fehlend

### Veröffentlichen
- [ ] Angenommen die Auszahlungen sind nicht eingerichtet (Stripe nimmt noch keine Zahlungen an), wenn die Verkäufer:in die Übersicht ansieht, dann steht „Auszahlungen“ unter „Fehlt noch“, und „Laden veröffentlichen“ ist gesperrt
- [ ] Angenommen ein Laden war schon vor PROJ-9 veröffentlicht, wenn PROJ-9 live geht, dann bleibt er veröffentlicht und zeigt „Fehlt noch: Auszahlungen“, bis sie eingerichtet sind; seine Produkte sind bis dahin nicht kaufbar (wie unten bei Einschränkungen)

### Einschränkung durch Stripe
- [ ] Angenommen Stripe braucht nachträglich etwas (z. B. ein weiteres Dokument), nimmt aber weiter Zahlungen an, wenn das passiert, dann sieht die Verkäufer:in im Editor „Stripe braucht etwas von dir“ mit dem, was fehlt, und einer Frist, falls es eine gibt, und bekommt eine E-Mail; der Laden verkauft normal weiter
- [ ] Angenommen Stripe nimmt für das Konto keine Zahlungen mehr an, wenn Kund:innen den Laden ansehen, dann bleibt der Laden sichtbar, aber seine Produkte sind „Zurzeit nicht bestellbar“ (umgesetzt in PROJ-12/14/15); die Verkäufer:in sieht im Editor deutlich, was zu tun ist, und bekommt eine E-Mail
- [ ] Angenommen Stripe pausiert nur die Auszahlungen (z. B. Bankkonto ungültig), wenn das passiert, dann kann weiter bestellt werden, das Geld sammelt sich im Guthaben, und die Verkäufer:in sieht den Hinweis und bekommt eine E-Mail
- [ ] Angenommen die Verkäufer:in hat das Fehlende nachgereicht, wenn Stripe wieder freigibt, dann wird der Status ohne weiteres Zutun wieder „Eingerichtet“, und Kaufen bzw. Auszahlungen laufen wieder

### Guthaben und Auszahlungen
- [ ] Angenommen die Auszahlungen sind eingerichtet, wenn die Verkäufer:in den Bereich öffnet, dann sieht sie ihr Guthaben getrennt nach „wartet auf Versand/Abholung“, „unterwegs zu dir“ (Stripe hält es noch) und „wird als Nächstes ausgezahlt“
- [ ] Angenommen es gab Auszahlungen, wenn sie den Bereich öffnet, dann sieht sie eine Liste ihrer Auszahlungen mit Datum, Betrag und Status (unterwegs, ausgezahlt, fehlgeschlagen) und kann bei jeder sehen, welche Zahlungen darin enthalten sind
- [ ] Angenommen es gab noch keine Auszahlung, wenn sie den Bereich öffnet, dann sieht sie einen freundlichen Hinweis, dass hier ihre Auszahlungen erscheinen, und dass die allererste Auszahlung bei Stripe etwas länger dauern kann
- [ ] Angenommen das Geld einer Bestellung ist bezahlt, wenn die Bestellung noch nicht versendet bzw. abgeholt ist, dann wird es nicht ausgezahlt; erst nach „versendet“ bzw. „abgeholt“ (PROJ-16/17) wird es freigegeben und mit dem nächsten Auszahlungstermin überwiesen
- [ ] Angenommen eine Auszahlung schlägt fehl (z. B. Bank lehnt ab), wenn das passiert, dann sieht die Verkäufer:in das in der Liste und im Status, mit dem Hinweis, das Bankkonto zu prüfen, und bekommt eine E-Mail

### Auszahlungsrhythmus
- [ ] Angenommen die Auszahlungen sind eingerichtet, wenn die Verkäufer:in den Rhythmus ansieht, dann ist „täglich“ voreingestellt, und sie kann „wöchentlich“ (mit Wochentag) oder „monatlich“ (mit Tag 1–28) wählen
- [ ] Angenommen sie ändert den Rhythmus und speichert, wenn das gelingt, dann gilt er ab der nächsten Auszahlung, und der Bereich zeigt den neuen Rhythmus

### Bankkonto ändern
- [ ] Angenommen die Verkäufer:in will ihr Bankkonto ändern, wenn sie das startet, dann bekommt sie zuerst einen Bestätigungscode an die E-Mail-Adresse ihres Kontos und muss ihn eingeben, bevor sie die neue IBAN eintragen kann
- [ ] Angenommen der Code ist falsch oder abgelaufen, wenn sie ihn eingibt, dann wird das verweigert, und sie kann einen neuen Code anfordern (mit Begrenzung der Versuche)
- [ ] Angenommen das Bankkonto wurde geändert, wenn das gespeichert ist, dann bekommt sie eine Info-Mail „Dein Bankkonto für Auszahlungen wurde geändert. Warst du das nicht? Schreib uns.“ mit den letzten 4 Stellen der neuen IBAN
- [ ] Angenommen auch andere Auszahlungsdaten (z. B. vertretungsberechtigte Person, Firmenadresse bei Stripe) werden geändert, wenn sie das startet, dann gilt dieselbe Absicherung mit Code und Info-Mail

### Zugang und Rechte
- [ ] Angenommen eine Person ist nicht die Inhaberin des Ladens, wenn sie Auszahlungsdaten sehen oder ändern will, dann wird das verweigert
- [ ] Angenommen der Zugang der Verkäufer:in wurde gesperrt (PROJ-6), wenn sie den Bereich öffnet, dann kann sie nichts einrichten oder ändern; bereits verdientes Guthaben wird trotzdem wie gewohnt ausgezahlt
- [ ] Angenommen eine Verkäufer:in ist noch nicht freigegeben, wenn sie den Laden-Editor nutzen will, dann gibt es den Bereich „Auszahlungen“ nicht (der Editor ist erst nach Freigabe verfügbar, PROJ-7)

### Admin
- [ ] Angenommen ein Admin öffnet die Detailseite einer Verkäufer:in im Admin-Panel, wenn er sie ansieht, dann sieht er den Auszahlungsstatus (fehlt noch, in Prüfung, eingerichtet, Stripe braucht etwas, Zahlungen gestoppt) nur lesend, ohne Bank- oder Ausweisdaten

### App
- [ ] Angenommen die Verkäufer:in nutzt die App, wenn sie den Reiter „Laden“ öffnet, dann hat sie denselben Bereich „Auszahlungen“ mit denselben Funktionen wie im Web; Änderungen auf einem Gerät sind auf dem anderen nach dem Neuladen sichtbar

## Edge Cases
- **Stripe ist nicht erreichbar:** Der Bereich zeigt den zuletzt bekannten Status und den Hinweis „Stripe ist gerade nicht erreichbar, bitte versuch es gleich noch einmal.“; Einrichtung und Änderungen sind so lange nicht möglich, der Laden verkauft (wenn eingerichtet) normal weiter.
- **Einrichtung abgebrochen, Monate später fortgesetzt:** Stripe kann Angaben neu anfordern (z. B. abgelaufener Ausweis); der Bereich zeigt, was fehlt.
- **Stripe lehnt die Verkäufer:in ab** (Identität nicht bestätigt, verbotene Branche): Status „Stripe kann dein Konto nicht freischalten“, Hinweis „Schreib uns“; Laden kann nicht veröffentlicht werden; Admin sieht den Status.
- **Firmendaten bei Stripe weichen vom Antrag ab** (anderer Firmenname, andere Rechtsform): Stripe entscheidet über die Prüfung; LOKALY gleicht nicht automatisch ab. Admins können im Status sehen, dass die Einrichtung fertig ist, und bei Zweifeln von Hand prüfen.
- **Rechtsformen:** Einzelunternehmen, e. K., GbR, GmbH, UG usw. sind möglich, soweit Stripe sie unterstützt; bei Gesellschaften verlangt Stripe ggf. Angaben zu weiteren Personen (Geschäftsführung, Anteilseigner:innen).
- **Bankkonto wird während einer laufenden Auszahlung geändert:** Die laufende Auszahlung geht noch an das alte Konto; ab der nächsten gilt das neue.
- **E-Mail-Adresse des Kontos ist nicht mehr erreichbar:** Bankkonto ändern geht dann nicht; Verkäufer:in muss zuerst ihre E-Mail-Adresse ändern (PROJ-2) oder LOKALY kontaktieren.
- **Wöchentlich/monatlich und kleines Guthaben:** Ausgezahlt wird, was am Termin verfügbar ist; Mindestbeträge legt Stripe fest.
- **Verkäufer:in hört auf / Laden wird gelöscht:** Restguthaben wird noch ausgezahlt, bevor das Konto geschlossen wird (Details bei Löschen des Kontos, PROJ-2/7).
- **Gleichzeitig auf zwei Geräten:** Der Status kommt immer frisch von Stripe; beim Rhythmus gilt der zuletzt gespeicherte Stand.

## Technical Requirements (optional)
- Sicherheit: Bank- und Ausweisdaten werden nur bei Stripe gespeichert, nie in LOKALY; LOKALY speichert nur Status und Kennungen.
- Sicherheit: Statusänderungen von Stripe kommen automatisch bei LOKALY an (nicht nur beim Öffnen des Bereichs), damit Veröffentlichen, Kaufbarkeit und E-Mails stimmen.
- Der Stripe-Aufbau muss erlauben, dass LOKALY Geld annimmt und später an Verkäufer:innen weitergibt (Geschenkkarten PROJ-45–48, Freigabe nach Versand/Abholung).

## Open Questions
- [ ] **Steuer:** 10 % Provision zzgl. USt. – stimmt das für LOKALY (Kleinunternehmerregelung ja/nein)? Wie werden Provision und Versandanteil auf Rechnungen der Verkäufer:innen und von LOKALY ausgewiesen? → Steuerberater:in, vor PROJ-15/51
- [ ] **Stripe-Kosten prüfen** (`/architecture`): Gebühren für eingebettete Konten (pro aktivem Konto und Monat, pro Auszahlung) und pro Zahlung je Zahlungsart; deckt 10 % des Warenwerts sie auch bei kleinen Bestellungen und mit Versandanteil?
- [ ] **Haftung bei negativem Guthaben** (Erstattung oder Rückbuchung, wenn das Guthaben nicht reicht): Wer trägt das Risiko, darf Stripe vom Bankkonto der Verkäufer:in einziehen? → `/architecture`, Regeln in PROJ-15/16
- [ ] **Freigabe nach „versendet“/„abgeholt“:** Wie lange darf Stripe Geld zurückhalten (Höchstdauer)? Was passiert mit Geld aus Abholbestellungen, die nie abgeholt werden? → `/architecture`, PROJ-16
- [ ] **App:** Gibt es die eingebetteten Stripe-Formulare für React Native/Expo, oder braucht die App dafür eine eingebettete Webansicht? → `/architecture`
- [ ] **Rechtstexte:** AGB für Verkäufer:innen um Provision, Auszahlungsfreigabe und Stripe-Bedingungen ergänzen → PROJ-26
- [ ] **Landing-Page „Verkäufer:in werden“ (PROJ-49):** Aussage zur Provision anpassen („10 %, keine weiteren Gebühren“ statt „0 % Provision“)

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Einrichtung komplett eingebettet in LOKALY (Web und App) | Einheitliches Erlebnis ohne Wechsel zu Stripe; Gründer:in bevorzugt das trotz mehr Bauaufwand | 2026-12-18 |
| Veröffentlichen erst mit eingerichteten Auszahlungen | Verhindert, dass Läden LOKALY nur als digitales Schaufenster nutzen; LOKALY ist eine Verkaufsplattform. Ändert die PROJ-7-Entscheidung „Veröffentlichen ohne Stripe erlaubt“ | 2026-12-18 |
| Vor PROJ-9 veröffentlichte Läden bleiben veröffentlicht, zeigen „Fehlt noch“ | Gleiche Regel wie PROJ-8; zurzeit gibt es nur Testläden | 2026-12-18 |
| Bei Einschränkung durch Stripe: Laden bleibt sichtbar, Kaufen pausiert nur, wenn Stripe keine Zahlungen annimmt | Stammkund:innen finden den Laden weiter; keine unnötige Unterbrechung, solange Stripe nur etwas nachfordert | 2026-12-18 |
| Auszahlungsrhythmus wählbar (täglich, wöchentlich, monatlich), Standard täglich | Kleine Betriebe wollen schnell Geld, andere eine Sammelüberweisung für die Buchhaltung | 2026-12-18 |
| Bereich zeigt Guthaben, Auszahlungen mit Details, Bankkonto und Rhythmus | Verkäufer:innen sehen ihre Geldflüsse in LOKALY; Monatsberichte als eigenes Feature PROJ-51 | 2026-12-18 |
| **10 % Provision ab Start** (statt 0 % im MVP) | Stripe-Gebühren fallen bei jeder Zahlung an; LOKALY soll sie nicht aus eigener Tasche zahlen und ab der ersten Bestellung verdienen. PROJ-29 wird P0, PRD-Non-Goal entfällt | 2026-12-18 |
| 10 % alles inklusive (alle Stripe-Gebühren) | „10 %, sonst nichts“: einfacher und günstiger als Etsy (ca. 6,5 % + 4 % + 0,30 € + Einstellgebühr) | 2026-12-18 |
| Provision nur auf den Warenwert, nicht auf Versand | Versand kostet genau den DHL-Preis (PROJ-8), den die Verkäufer:in für die Marke bezahlt; sonst zahlt sie bei jedem Paket drauf | 2026-12-18 |
| 10 % zzgl. USt. | Üblich unter Geschäftsleuten; mit Vorsteuerabzug effektiv 10 % | 2026-12-18 |
| Geld wird erst nach „versendet“/„abgeholt“ freigegeben | Wie Airbnb nach Check-in: wird nie geliefert, kann LOKALY erstatten, ohne Geld zurückholen zu müssen | 2026-12-18 |
| Bankkonto ändern nur mit E-Mail-Code, danach Info-Mail | Schutz vor umgeleiteten Auszahlungen bei Kontoübernahme, ohne Zwei-Faktor-Pflicht für kleine Betriebe | 2026-12-18 |
| Admin sieht nur den Auszahlungsstatus (lesend) | Admins müssen wissen, warum ein Laden nicht online geht; Bank- und Ausweisdaten bleiben bei Stripe | 2026-12-18 |
| Monatsberichte und Provisionsrechnungen als eigenes Feature PROJ-51 | Brauchen echte Bestellungen (PROJ-15/29); PROJ-9 bleibt einzeln testbar | 2026-12-18 |

### Technical Decisions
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
