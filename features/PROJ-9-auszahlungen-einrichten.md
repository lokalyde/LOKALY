# PROJ-9: Auszahlungen einrichten (Stripe Connect)

## Status: Deployed
**Created:** 2026-12-18
**Last Updated:** 2026-12-28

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
- [ ] Angenommen die Verkäufer:in will ihr Bankkonto ändern, wenn sie das startet, dann muss sie sich zuerst bei Stripe mit einem Code (per SMS oder E-Mail, kurzes Stripe-Fenster) bestätigen, bevor sie die neue IBAN eintragen kann *(geändert in /architecture: Stripes eigene Prüfung statt LOKALY-E-Mail-Code)*
- [ ] Angenommen der Code ist falsch oder abgelaufen, wenn sie ihn eingibt, dann verweigert Stripe die Änderung, und sie kann einen neuen Code anfordern
- [ ] Angenommen das Bankkonto wurde geändert, wenn das gespeichert ist, dann bekommt sie eine Info-Mail „Dein Bankkonto für Auszahlungen wurde geändert. Warst du das nicht? Schreib uns.“ mit den letzten 4 Stellen der neuen IBAN
- [ ] Angenommen auch andere Auszahlungsdaten (z. B. vertretungsberechtigte Person, Firmenadresse bei Stripe) werden geändert, wenn sie das startet, dann gilt dieselbe Absicherung durch Stripe; eine Info-Mail von LOKALY kommt bei Änderungen des Bankkontos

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
- **Telefon oder E-Mail für Stripes Bestätigung nicht mehr erreichbar:** Bankkonto ändern geht dann nicht; Stripe bietet eigene Wege zur Wiederherstellung, sonst LOKALY kontaktieren.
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
- [x] **App:** Welche eingebetteten Stripe-Bausteine das React-Native-SDK schon kann → geklärt in /frontend (2026-12-19): Einrichtung und Auszahlungen (inkl. Bankkonto und Rhythmus) ja; Kontoverwaltung nein; Hinweisbanner gibt es im SDK, wird in der installierten Version 0.81 aber nicht exportiert. Siehe Implementation Notes
- [ ] **Rechtlich:** Bei getrennter Zahlung und Weitergabe nimmt LOKALY das Geld zuerst selbst an. Klären, wie LOKALY als neutraler Marktplatz auftritt (Vertragspartner:in der Kund:innen bleibt die Verkäufer:in; Angaben auf Kontoauszug und Beleg) → mit PROJ-15/26
- [x] **Stripe-Kontokonfiguration bestätigen:** im Testmodus geprüft (2026-12-20). Stripe nimmt neue Konten nur noch über Accounts v2 an; Empfänger-Konto ohne Stripe-Dashboard, LOKALY zahlt Gebühren und trägt Verluste (für Empfänger-Konten die einzige erlaubte Wahl). Siehe Technical Decisions
- [ ] **Haltedauer:** Wie lange darf LOKALY Geld vor der Weitergabe halten, bevor Stripe Einschränkungen macht? → vor PROJ-15 klären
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
| Stripe Connect mit eingebetteten Bausteinen (Einrichtung, Kontoverwaltung, Auszahlungen, Hinweisbanner) | Stripe liefert fertige, geprüfte Formulare auf Deutsch, die in LOKALY eingebettet werden; LOKALY speichert keine Bank- oder Ausweisdaten | 2026-12-18 |
| Kontoart: kein Stripe-Dashboard, Stripe sammelt Angaben, LOKALY zahlt die Stripe-Gebühren, LOKALY trägt Verluste | Alles in LOKALY; „10 % alles inklusive“ verlangt, dass LOKALY die Gebühren zahlt; als Marktplatz mit getrennter Zahlung haftet die Plattform ohnehin | 2026-12-18 |
| Stripes eigene Bestätigung (Code per SMS/E-Mail) vor heiklen Änderungen statt eigenem LOKALY-Code; LOKALY schickt Info-Mail | Bewährte Sicherheit ohne eigenen Bau; Stripe kümmert sich um nachgeforderte Angaben; eigener Code würde LOKALY zusätzlich haften lassen | 2026-12-18 |
| Getrennte Zahlung und Weitergabe (Kund:in zahlt an LOKALY, Weitergabe an die Verkäufer:in nach „versendet“/„abgeholt“, abzüglich Provision) | Einzige Stripe-Variante, die Geld bis zur Lieferung hält, einen Warenkorb aus mehreren Läden aufteilt und Geschenkkarten erlaubt (Vorgabe aus PROJ-45–48); gebaut in PROJ-15/16 | 2026-12-18 |
| Status kommt per Stripe-Benachrichtigung (Webhook) in die Datenbank | Veröffentlichen, Kaufbarkeit und E-Mails müssen stimmen, auch wenn niemand den Bereich öffnet | 2026-12-18 |
| Auszahlungsrhythmus über Stripes Auszahlungs-Baustein, Standard täglich beim Anlegen | Stripe bietet täglich/wöchentlich/monatlich schon an; kein eigener Bau | 2026-12-18 |
| App: Stripe-SDK für React Native; nicht unterstützte Bausteine öffnen die LOKALY-Webseite im In-App-Browser | Stripe verbietet seine Bausteine in eingebetteten Webansichten und empfiehlt für fehlende Bausteine den Browser | 2026-12-18 |
| Testmodus von Stripe in der Testumgebung | Keine echten Zahlungen oder Ausweise beim Testen; Livemodus erst im Live-Projekt | 2026-12-18 |
| Eine Server-Funktion `payouts` mit zwei Aktionen („status“, „session“) für Web und App | Web und App nutzen dieselbe Stelle; der Browser ruft sie mit der eigenen Anmeldung auf, der geheime Stripe-Schlüssel bleibt in Supabase | 2026-12-19 |
| Status-Spalten `payout_*` am Laden, fehlende Spalten gelten als „nicht eingerichtet“ | Gleiches Muster wie PROJ-8 (`ship_*`); das Frontend funktioniert schon vor dem Backend | 2026-12-19 |
| Öffentlicher Stripe-Schlüssel `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, für Web und App derselbe, bewusst optional | Fehlt er, zeigt nur der Bereich „Auszahlungen“ einen Hinweis; der Rest von LOKALY läuft weiter. Die App liest ihn wie die Supabase-Werte aus `.env.local` | 2026-12-19 |
| App: Stripe-SDK ohne Expo-Plugin, in Expo Go und in der Browser-Vorschau Link zu lokaly.de | Das Plugin richtet nur Apple Pay/Google Pay ein (verlangt eine Apple-Händler-ID); die Connect-Bausteine brauchen es nicht. Expo Go enthält den Stripe-Code nicht | 2026-12-19 |
| App: „Firmendaten bei Stripe“ öffnet lokaly.de im Browser, Bankkonto und Rhythmus bleiben in der App | Die Kontoverwaltung fehlt im SDK; Bankkonto und Rhythmus stecken im Auszahlungs-Baustein, den das SDK kann | 2026-12-19 |
| Stand in eigener Tabelle `shop_payouts`, nur für den Server (RLS an, keine Richtlinien) | Stripe-Konto-ID und Stripe-Stand gehören nicht in die von Verkäufer:innen bearbeitbare Tabelle `shops`; Geräte sehen nur die `payout_*`-Felder über `shop_editor_state` (Entscheidung Gründer 2026-12-19) | 2026-12-19 |
| Nur die Fähigkeit `transfers` („Geld von LOKALY empfangen“) | Bei getrennter Zahlung nimmt LOKALY das Geld an; die Verkäufer:in braucht keine eigene Kartenzahlung. Weniger Prüfaufwand (Entscheidung Gründer 2026-12-19) | 2026-12-19 |
| Webhook speichert den Stand über `payouts_apply_account`; jede Ereignis-ID einmal, ältere Stände werden verworfen; E-Mails entstehen in der Datenbank beim Wechsel | Stripe schickt Ereignisse doppelt und in beliebiger Reihenfolge; Mails nur bei echten Änderungen | 2026-12-19 |
| Konto wird erst beim ersten Öffnen der Einrichtung angelegt, vorausgefüllt mit E-Mail, Ladenname und Website | Keine leeren Stripe-Konten für Verkäufer:innen, die nie verkaufen; Rechtsform kennt LOKALY nicht, daher keine weiteren Vorbelegungen | 2026-12-19 |
| Konto-Anlage über Accounts v2 als Empfänger-Konto („recipient“ mit `stripe_transfers`), alles andere (Stand lesen, eingebettete Formulare, Webhook) weiter über die bisherige Schnittstelle | Stripe lehnt seit API-Version 2026-12-16 die Anlage über Accounts v1 für neue Plattformen ab (Test 2026-12-20). Die bisherige Schnittstelle akzeptiert v2-Konten, und v2-Konten senden weiter `account.updated` an „Verbundene Konten“. Freigabe Gründer 2026-12-20 | 2026-12-20 |
| Website und täglicher Auszahlungsrhythmus werden nach der Anlage gesetzt; lehnt Stripe sie ab, geht es ohne weiter | Stripe lehnt manche Adressen ab (z. B. Beispiel-Domains); die Verkäufer:in trägt sie dann im Stripe-Formular ein | 2026-12-20 |
| Stripe-Bestätigungsfenster (Anmeldung/SMS-Code bei Stripe) bleibt beim Einrichten und bei heiklen Änderungen, auch auf der Website und in der App | Nur abschaltbar, wenn LOKALY die Verantwortung für die Angaben übernimmt (`requirements_collector = application`); so bleibt die zweite Sicherung bei Stripe und die Haftung geringer (Entscheidung Gründer 2026-12-21, Option A) | 2026-12-21 |
| Aktion `view` (nur ansehen) für gesperrte Läden: Auszahlungs-Baustein ohne Rhythmus, Bankkonto und Auszahlung von Hand | Verdientes Geld bleibt sichtbar, auch nach entzogener Freigabe; nichts lässt sich umleiten oder ändern (BUG-1, Entscheidung Gründer 2026-12-28) | 2026-12-28 |
| Hinweisbanner nur im Web; in der App die eigene Liste „Stripe braucht …“ und „Fehlende Angaben nachreichen“ (öffnet die Einrichtung) | Banner wird vom SDK 0.81 nicht exportiert; die Einrichtung fragt fehlende Angaben genauso ab | 2026-12-19 |

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)

### Überblick
Stripe übernimmt alles, was mit Identität, Bankkonto und Geld zu tun hat. LOKALY baut drumherum: einen neuen Bereich „Auszahlungen“ im Laden-Editor, in den Stripes fertige Bausteine eingebettet werden, einen kleinen Server-Teil, der Stripe sicher anspricht, und eine Stelle, an der Stripe LOKALY über Änderungen benachrichtigt. LOKALY speichert nur, **ob** ein Konto eingerichtet ist und was fehlt, nie Bank- oder Ausweisdaten.

### A) Bildschirme und Bausteine
```
Laden-Editor (Web /konto/laden, App Reiter „Laden“)
+-- Übersicht
|   +-- Bereich „Verkauf“
|       +-- Karte „Auszahlungen“ (Status: Fehlt noch / In Prüfung / Eingerichtet / Stripe braucht etwas)
|   +-- „Fehlt noch“-Liste (+ „Auszahlungen“, sperrt „Laden veröffentlichen“)
+-- Bereich „Auszahlungen“ (/konto/laden/auszahlungen)
    +-- Noch nicht eingerichtet
    |   +-- Vorbereitung: „Das brauchst du“ (Ausweis, Firmenangaben, IBAN) + „Auszahlungen einrichten“
    |   +-- Stripe-Baustein „Einrichtung“ (eingebettet, Deutsch, vorbefüllt aus dem Antrag)
    +-- In Prüfung / Stripe braucht etwas
    |   +-- Hinweis mit Frist + Stripe-Baustein „Hinweisbanner“ (führt zu den fehlenden Angaben)
    +-- Eingerichtet
        +-- Guthaben
        |   +-- „wartet auf Versand/Abholung“ (aus LOKALY, ab PROJ-15; bis dahin 0 €)
        |   +-- „unterwegs“ / „wird als Nächstes ausgezahlt“ (Stripe-Baustein „Auszahlungen“)
        +-- Auszahlungsliste mit Details (Stripe-Baustein „Auszahlungen“)
        +-- Auszahlungsrhythmus (im Stripe-Baustein „Auszahlungen“)
        +-- Bankkonto und Firmendaten (Stripe-Baustein „Kontoverwaltung“, mit Stripes Bestätigung)
        +-- Hinweis bei gestoppten Zahlungen/Auszahlungen

Admin-Panel → Verkäufer:innen → Detailseite
+-- Zeile „Auszahlungen: <Status>“ (nur lesend)
```
Die Stripe-Bausteine werden an die LOKALY-Gestaltung angepasst (Schrift Lokaly Sans, Farbe Tealy, Rundungen), soweit Stripe das erlaubt.

### B) Daten
**Pro Laden zusätzlich gespeichert** (in der vorhandenen Laden-Datenbank, nur für die Inhaberin und Admins lesbar):
- Stripe-Kontonummer (Kennung, keine Bankdaten)
- Zahlungen angenommen: ja/nein
- Auszahlungen aktiv: ja/nein
- Angaben vollständig eingereicht: ja/nein
- Was fehlt gerade (Liste von Stripe) und bis wann (Frist)
- Grund, falls gestoppt oder abgelehnt
- Zeitpunkt der letzten Aktualisierung von Stripe

**Daraus abgeleitet** (nicht gespeichert, sondern berechnet): Status „Fehlt noch“, „In Prüfung“, „Eingerichtet“, „Stripe braucht etwas von dir“, „Zahlungen gestoppt“, „Abgelehnt“; „kaufbar“ für PROJ-12/14/15.

**Eingang der Stripe-Benachrichtigungen:** Jede Benachrichtigung wird mit ihrer Kennung vermerkt, damit doppelt zugestellte nicht doppelt wirken (z. B. keine zwei E-Mails).

### C) Abläufe
1. **Einrichtung starten:** Die Verkäufer:in klickt „Auszahlungen einrichten“. Der Server prüft: angemeldet, Inhaberin, freigegeben, Zugang aktiv. Gibt es noch kein Stripe-Konto, legt er eines an (Deutschland, Euro, Rhythmus täglich, vorbefüllt mit Firmenname, Adresse, E-Mail aus dem Antrag) und merkt sich die Kennung. Dann holt er bei Stripe einen kurzlebigen Zugangsschlüssel nur für dieses Konto, mit dem der Baustein im Browser bzw. in der App angezeigt wird.
2. **Ausfüllen:** Alles passiert im Stripe-Baustein; Daten gehen direkt an Stripe. Abbrechen ist jederzeit möglich, Stripe merkt sich den Stand.
3. **Stripe meldet sich:** Bei jeder Änderung (geprüft, etwas fehlt, gestoppt, Auszahlung fehlgeschlagen, Bankkonto geändert) schickt Stripe eine signierte Benachrichtigung an LOKALY. LOKALY prüft die Signatur, aktualisiert den Status und verschickt bei Bedarf eine E-Mail (über die vorhandene E-Mail-Funktion).
4. **Veröffentlichen:** „Laden veröffentlichen“ prüft zusätzlich „Zahlungen angenommen“. Alt-Läden bleiben veröffentlicht und zeigen „Fehlt noch“.
5. **Geld (ab PROJ-15/16):** Kund:in zahlt an LOKALY. Nach „versendet“/„abgeholt“ gibt LOKALY den Betrag abzüglich 10 % zzgl. USt. auf den Warenwert an das Stripe-Konto der Verkäufer:in weiter; Stripe zahlt im gewählten Rhythmus aufs Bankkonto aus.

### D) Technische Entscheidungen (warum)
- **Stripes eingebettete Bausteine statt eigener Formulare:** Identitätsprüfung und Bankdaten sind streng geregelt; Stripe hält die Formulare aktuell, prüft und übersetzt sie. LOKALY muss nichts davon speichern.
- **Kontoart „alles in LOKALY, Stripe sammelt Angaben“:** Verkäufer:innen bekommen kein eigenes Stripe-Dashboard, sehen alles in LOKALY. Stripe fordert fehlende Angaben selbst nach und schützt heikle Änderungen mit eigener Bestätigung. LOKALY zahlt die Stripe-Gebühren (passt zu „10 % alles inklusive“) und haftet als Marktplatz für Ausfälle (z. B. Rückbuchung bei leerem Guthaben) – das Risiko sinkt, weil Geld erst nach Lieferung weitergegeben wird.
- **Getrennte Zahlung und Weitergabe:** Nur so kann LOKALY Geld bis zur Lieferung halten, einen Warenkorb aus mehreren Läden aufteilen und Geschenkkarten annehmen. Umgesetzt in PROJ-15/16; PROJ-9 bereitet das Konto dafür vor.
- **Server-Teil als Supabase-Funktionen** (wie `fetch-shipping-rates`): Der geheime Stripe-Schlüssel liegt nur dort. Web und App nutzen dieselben Funktionen.
- **Benachrichtigungen statt Nachfragen:** Stripe meldet Änderungen sofort; LOKALY fragt nicht ständig nach. Zusätzlich wird der Status beim Öffnen des Bereichs einmal frisch geholt (falls eine Benachrichtigung verloren ging).
- **App:** Stripe erlaubt seine Bausteine nicht in eingebetteten Webansichten. Die App nutzt Stripes React-Native-SDK. Bausteine, die das SDK noch nicht kann, öffnen die LOKALY-Webseite „Auszahlungen“ im In-App-Browser (angemeldet), so wie Stripe es empfiehlt. Das braucht einen neuen Entwicklungs-Build der App.
- **Testmodus:** Die Testumgebung (test.lokaly.de, Supabase-Testprojekt) nutzt Stripes Testmodus mit Testdaten; der Livemodus kommt mit dem Live-Projekt.

### E) Pakete
- `@stripe/connect-js` und `@stripe/react-connect-js` – eingebettete Bausteine im Web
- `stripe` – Stripe ansprechen in den Supabase-Funktionen
- `@stripe/stripe-react-native` – eingebettete Bausteine in der App (Expo-Plugin, neuer Entwicklungs-Build)

### F) Arbeitspakete
- **/frontend:** Bereich „Auszahlungen“ (Web und App), Karte und „Fehlt noch“ in der Übersicht, Gestaltung der Stripe-Bausteine, Admin-Statuszeile, Texte.
- **/backend:** Spalten am Laden, Funktion „Konto anlegen und Zugang holen“, Funktion „Stripe-Benachrichtigungen“ mit Signaturprüfung, Regel „Veröffentlichen nur mit Zahlungen“, Kaufbar-Kennzeichen, E-Mails (Stripe braucht etwas, gestoppt, Auszahlung fehlgeschlagen, Bankkonto geändert), Tests.

### G) Manuelle Schritte für den Gründer
1. Stripe-Konto für LOKALY anlegen (Firmenangaben von LOKALY) und **Connect** aktivieren, Plattform-Art „Marktplatz“.
2. Im **Testmodus** die Schlüssel erzeugen; den geheimen Schlüssel trägt der Gründer selbst als Supabase-Secret ein (nicht in den Chat), den öffentlichen Schlüssel in Vercel und `.env.local`.
3. Den Benachrichtigungs-Empfänger (Webhook) bei Stripe eintragen; dessen Geheimnis ebenfalls als Supabase-Secret.
4. In den Stripe-Einstellungen Branding (Logo, Farbe) und Support-Kontakt hinterlegen.
5. Vor dem Live-Start: Stripe prüft das LOKALY-Konto; Livemodus-Schlüssel im Live-Projekt.

## Implementation Notes (Frontend, 2026-12-19)

**Gemeinsam (Web und App), `shared/shop-editor/payouts.ts`:**
- Status aus den Stripe-Angaben: „Fehlt noch“, „In Prüfung“, „Eingerichtet“, „Stripe braucht etwas von dir“, „Auszahlungen pausiert“, „Zahlungen gestoppt“, „Stripe kann dein Konto nicht freischalten“; Texte dazu, Stripe-Anforderungen in einfachen Worten (z. B. „Ausweis oder Reisepass“), Frist
- `Shop.payouts` (aus den Spalten `payout_*`, fehlend = nicht eingerichtet); neuer Bereich „Auszahlungen“ in der Gruppe „Verkauf“ (Pflichtangabe)
- „Fehlt noch: Auszahlungen“ sperrt „Laden veröffentlichen“, solange Stripe keine Zahlungen annimmt
- Aufruf der Server-Funktion `payouts` (Aktionen `status` und `session`) mit Fehlerwörtern `gesperrt`, `kein-zugang`, sonst „Stripe ist gerade nicht erreichbar …“
- LOKALY-Gestaltung für die Stripe-Formulare (Tealy, Ink, 8 px Rundung, Lokaly Sans im Web)

**Web (`/konto/laden/auszahlungen`):**
- Status mit Erklärung, „Das brauchst du“ (Ausweis, Firmenangaben, IBAN), „Auszahlungen einrichten“ bzw. „Einrichtung fortsetzen“
- Stripe-Einrichtung eingebettet (deutsch), „Später weitermachen“; Status wird beim Öffnen und nach dem Schließen frisch geholt
- „Stripe braucht etwas“/„gestoppt“/„pausiert“: Liste mit Frist, Stripe-Hinweisbanner, „Fehlende Angaben nachreichen“
- Eingerichtet: „Wartet auf Versand oder Abholung“ (bis PROJ-15 immer 0 €), Stripe-Auszahlungen (Guthaben, Liste mit Details, Rhythmus, Bankkonto mit Stripes Code-Bestätigung), „Firmendaten bei Stripe“ (Kontoverwaltung)
- Übersicht: Karte „Auszahlungen“ mit Status; veröffentlichte Läden ohne Auszahlungen zeigen „Dein Laden ist noch nicht bestellbar“ (auch im Bereich „Sichtbarkeit“)
- Stripe nicht erreichbar: Hinweis plus „Erneut versuchen“, Einrichten gesperrt; fehlt der Stripe-Schlüssel: Hinweis „Auszahlungen können gerade nicht eingerichtet werden …“
- Schriftdateien für die Stripe-Formulare unter `public/fonts/`

**Admin:** Detailseite einer Verkäufer:in zeigt „Auszahlungen: <Status>“ (nur lesend, ohne Bank- oder Ausweisdaten).

**App (Reiter „Laden“ → „Auszahlungen“):** gleicher Aufbau; Einrichtung (Vollbild von Stripe) und Auszahlungen über `@stripe/stripe-react-native` 0.81; „Firmendaten auf lokaly.de ändern“ öffnet die Webseite; in Expo Go und der Browser-Vorschau führt ein Knopf zu lokaly.de. Hinweis „noch nicht bestellbar“ in Übersicht und „Sichtbarkeit“.

**Pakete:** Web `@stripe/connect-js`, `@stripe/react-connect-js`; App `@stripe/stripe-react-native`, `react-native-webview` (neuer Entwicklungs-Build nötig).

**Für /backend offen (erledigt 2026-12-20, siehe Backend-Notizen):**
- Spalten `payout_*` am Laden und in `shop_editor_state` bzw. `admin_seller_review_detail` (`payout_has_account`, `payout_charges_enabled`, `payout_payouts_enabled`, `payout_details_submitted`, `payout_requirements`, `payout_deadline`, `payout_disabled_reason`, `payout_held_cents`, `payout_updated_at`)
- Server-Funktion `payouts` (Antwort `{ payouts: {payout_*} }` bzw. `{ clientSecret }`, Fehler `{ error: 'gesperrt' | 'kein-zugang' }`), Webhook-Funktion, Regel „Veröffentlichen nur mit Zahlungen“ in der Datenbank
- E2E-Tests von PROJ-7/8, die Läden veröffentlichen, müssen die Test-Läden als „Zahlungen angenommen“ anlegen, sobald die Datenbank-Regel gilt
- Umgebungsvariable `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` in `.env.local.example`, `.env.local` und Vercel (trägt der Gründer ein)

## Implementation Notes (Backend, 2026-12-20)

**Datenbank (`supabase/migrations/20261219100000_payouts.sql`, im Testprojekt eingespielt):**
- Tabelle `shop_payouts` (nur Server): Stripe-Konto, Zahlungen angenommen (`transfers` aktiv), Auszahlungen aktiv, Angaben gesendet, offene Anforderungen, Frist, Sperrgrund, letzte 4 Ziffern des Bankkontos
- `private.stripe_events`: jede Stripe-Ereignis-ID nur einmal
- `shop_editor_state` und `admin_seller_review_detail` liefern die `payout_*`-Felder; `public_shop` liefert `can_sell`
- `shop_publish` verlangt zusätzlich „Stripe nimmt Zahlungen an“ (`missing`)
- Server-Funktionen (nur `service_role`): `payouts_owner_context`, `payouts_link_account`, `payouts_apply_account` (mit Mails bei Wechseln), `payouts_payout_failed`
- Teil 2 (SQL-Editor, Gründer): E-Mail-Vorlagen `payout_*` in der Regel von `email_outbox`

**Edge Functions (im Testprojekt veröffentlicht):**
- `payouts` (`verify_jwt = true`): Aktionen `status` und `session`, Konto-Anlage über **Accounts v2** als Empfänger-Konto (DE, Gebühren und Verluste bei LOKALY, Stripe sammelt Angaben im Formular, kein Stripe-Dashboard, nur `stripe_transfers`); danach täglicher Rhythmus und Website über v1, falls Stripe sie annimmt; Account Session mit Einrichtung, Auszahlungen (ohne Sofort- und manuelle Auszahlung), Kontoverwaltung, Hinweisbanner
- `stripe-webhook` (`verify_jwt = false`, Stripe-Signatur): `account.updated`, `capability.updated`, `account.external_account.created/updated`, `payout.failed`
- Gemeinsame Regeln in `supabase/functions/_shared/stripe-connect.ts` (Vitest)
- `send-emails`: fünf neue Mails (Stripe braucht etwas, Zahlungen gestoppt, Auszahlungen pausiert, Auszahlung fehlgeschlagen, Bankkonto geändert)

**Tests:** `src/lib/shop-editor/payouts.db.test.ts` (Rechte, Veröffentlichen, Zustände, Mails, doppelte und verspätete Ereignisse); Test-Läden in PROJ-7/8-Tests bekommen eingerichtete Auszahlungen. Stripe-Regeln und Mail-Vorlagen als Unit-Tests.

**Secrets (Gründer):** `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`; Webhook-Ziel in Stripe (verbundene Konten). Doku in `supabase/README.md`.

**Praxistest Sandbox (2026-12-20):** Konto-Anlage, eingebettetes Formular (Account Session) und Statusabruf mit einem Testladen erfolgreich; Webhook prüft die Signatur.

**Nächster Schritt (Gründer-Wunsch 2026-12-20):** Gestaltung nach Vorbild-Videos: Startseite für Verkäufer:innen mit Aufgaben-Karten, Kontoeinstellungen mit „Zahlungen & Auszahlungen“ (neuer Platz der Auszahlungen), Umbau „Shop bearbeiten“ (PROJ-7). Wird als PROJ-52 bzw. über `/refine PROJ-7` geplant.

## QA Test Results

**Tested:** 2026-12-28
**App URL:** http://localhost:3000 (Entwicklungsserver, Supabase-Testprojekt, Stripe-Testmodus)
**Tester:** QA Engineer (AI)
**Browser:** Chrome (Desktop) und Safari (iPhone 13, WebKit); Firefox nicht geprüft
**Bildschirmbreiten:** 375, 768 und 1440 px – kein seitliches Scrollen (E2E)
**Hinweis zum Ort:** Seit PROJ-53 liegt der Bereich in den Kontoeinstellungen (`/konto/einstellungen/zahlungen-und-auszahlungen`), die Aufgabe „Auszahlungen einrichten“ steht auf „Heute“ (PROJ-52). Die ACs „im Laden-Editor“ wurden am neuen Ort geprüft.

### Automatische Tests
- **Unit- und Datenbank-Tests:** `payouts.db.test.ts` und `_shared/stripe-connect` (mit `DB_TESTS=1`) 18/18 bestanden; gesamte Vitest-Suite 320 bestanden, 31 übersprungen
- **Neue E2E-Tests:** `tests/PROJ-9-auszahlungen-einrichten.spec.ts` – 12 Tests, Chrome 12/12, Mobile Safari 11/11 (Admin-Test nur am Computer)
- **App (Browser-Vorschau):** `npm run test:e2e:app` 31/31 bestanden
- **Regression Web:** gesamte Suite am 2026-12-27 (siehe PROJ-52) ohne Fehler aus PROJ-9
- **Stripe-Zustände:** „In Prüfung“, „braucht etwas“, „gestoppt“, „pausiert“, „abgelehnt“, „eingerichtet“ werden im Test als Antwort der Server-Funktion simuliert; die Datenbank-Seite (Webhook, Mails, doppelte/verspätete Ereignisse) decken die Datenbank-Tests ab. Die Einrichtung selbst lief echt im Stripe-Testmodus (Testkonto ohne persönliche Daten).

### Acceptance Criteria Status

#### Bereich (am neuen Ort) (6/7)
- [x] Status „Fehlt noch“, „In Prüfung“, „Eingerichtet“, „Stripe braucht etwas von dir“ (plus „gestoppt“, „pausiert“, „abgelehnt“)
- [x] Vor dem Start: „Das brauchst du“ (Ausweis oder Reisepass, Firmenangaben, IBAN), Hinweis auf Stripes Prüfung, Knopf „Auszahlungen einrichten“
- [x] Einrichtung eingebettet in LOKALY (Stripe-Rahmen auf derselben Seite, kein Wechsel zu stripe.com, auch am iPhone)
- [ ] Vorbefüllung: nur Ladenname und E-Mail gehen an Stripe; der Hinweistext verspricht auch die Adresse → BUG-2
- [x] Abbrechen („Später weitermachen“) und später weitermachen („Einrichtung fortsetzen“), dasselbe Stripe-Konto
- [x] „In Prüfung“ mit Hinweis, dass es meist schnell geht
- [x] „Eingerichtet“: Auszahlungen gelten nicht mehr als fehlend, Veröffentlichen möglich

#### Veröffentlichen (2/2)
- [x] Ohne angenommene Zahlungen: „Laden veröffentlichen“ gesperrt, auch an der Oberfläche vorbei (`missing`)
- [x] Laden schon vor PROJ-9 veröffentlicht: bleibt online, `can_sell` = false, Hinweis „veröffentlicht, aber noch nicht bestellbar“

#### Einschränkung durch Stripe (4/4)
- [x] „Stripe braucht etwas“: Liste in einfachen Worten mit Frist („bis 31. Januar 2027“), „Fehlende Angaben nachreichen“, Laden verkauft weiter; Mail (Datenbank-Test)
- [x] „Zahlungen gestoppt“: deutlicher Hinweis, Aufgaben-Karte auf „Heute“; „nicht bestellbar“ für Kund:innen folgt mit PROJ-12/14/15
- [x] „Auszahlungen pausiert“: Hinweis, Bestellen geht weiter; Mail (Datenbank-Test)
- [x] Wieder freigegeben: Status folgt Stripe ohne Zutun (Webhook, Datenbank-Test)

#### Guthaben und Auszahlungen (3/5 geprüft, 2 nur in Stripes Rahmen)
- [x] „Wartet auf Versand oder Abholung“ (bis PROJ-15 immer 0,00 €) und Stripe-Baustein „Auszahlungen“ für „unterwegs“ und „als Nächstes“
- [ ] Nicht automatisch prüfbar: Liste der Auszahlungen mit Details (Stripe-Rahmen, ohne echte Auszahlungen leer)
- [x] Hinweis zur allerersten Auszahlung
- [ ] Nicht prüfbar vor PROJ-15/16: Freigabe erst nach „versendet“/„abgeholt“
- [x] Fehlgeschlagene Auszahlung: eine Mail mit Betrag, auch bei doppelter Meldung (Datenbank-Test); Anzeige in Stripes Liste

#### Auszahlungsrhythmus (Stripe-Rahmen)
- [x] „täglich“ wird bei der Anlage gesetzt (Code und Sandbox-Test aus /backend); Hinweis „Standard: täglich“ sichtbar
- [ ] Nicht automatisch prüfbar: Wechsel auf wöchentlich/monatlich (im Stripe-Rahmen)

#### Bankkonto ändern (Stripe-Rahmen)
- [x] Hinweis, dass Stripe zuerst mit einem Code bestätigt; Info-Mail „Bankkonto geändert“ mit den letzten 4 Stellen (Datenbank-Test)
- [ ] Nicht automatisch prüfbar: Code-Eingabe selbst (Stripe-Fenster) – bitte einmal von Hand im Testmodus probieren

#### Zugang und Rechte (2/3)
- [x] Nur die Inhaberin: Kund:innen und Fremde bekommen `kein-zugang`, niemand liest oder schreibt `shop_payouts`, Server-Funktionen `payouts_*` gesperrt
- [~] Gesperrter Zugang (mit Händler-Rolle): nichts einrichten, Hinweis „Dein Guthaben zahlt Stripe trotzdem wie gewohnt aus“, Server antwortet `gesperrt`. Aber nach „Freigabe entziehen“ (Rolle weg) ist der Bereich gar nicht mehr erreichbar → BUG-1
- [x] Nicht freigegeben: kein Bereich (Weiterleitung zu „Persönliche Daten“)

#### Admin (1/1)
- [x] Detailseite zeigt „Auszahlungen: Stripe braucht etwas“ nur lesend, ohne Bank- oder Ausweisdaten (letzte 4 Ziffern und Konto-ID nicht im Seitenquelltext)

#### App (0/1 auf dem Gerät)
- [ ] Gebaut, aber nur die Browser-Vorschau getestet (31/31); Stripe-Formulare brauchen einen Entwicklungs-Build auf dem Handy → bitte einmal am iPhone prüfen

### Edge Cases Status
- [x] Stripe nicht erreichbar: letzter Status bleibt, Hinweis „Stripe ist gerade nicht erreichbar …“ mit „Erneut versuchen“, Einrichten gesperrt, nach Klick wieder in Ordnung
- [x] Stripe lehnt ab: „Stripe kann dein Konto nicht freischalten“, kein „Nachreichen“, nicht veröffentlichbar
- [x] Gleichzeitig auf zwei Geräten: ein Konto pro Laden, das erste gewinnt (Datenbank-Test)
- [x] Doppelte und verspätete Stripe-Meldungen ändern nichts (Datenbank-Test)
- [ ] Nicht prüfbar: Bankkonto während laufender Auszahlung ändern, Mindestbeträge, Laden gelöscht mit Restguthaben (Stripe-Seite bzw. PROJ-53-Backend)

### Security Audit Results
- [x] Ohne Anmeldung, mit gefälschtem Schlüssel: Server-Funktion `payouts` antwortet 401
- [x] Webhook: ohne oder mit falscher Stripe-Signatur 400, GET 405
- [x] Autorisierung: Fremde und Kund:innen `kein-zugang`, gesperrt `gesperrt`, unbekannte Aktion 400
- [x] Keine Bank-, Ausweis- oder Konto-Daten in `shop_editor_state` und im Admin-Panel
- [x] Geheime Stripe-Schlüssel nur als Supabase-Secrets; im Browser nur der öffentliche Schlüssel
- [x] Supabase-Sicherheitshinweise: nichts Neues zu PROJ-9 (`shop_payouts` ohne Richtlinien ist gewollt)
- [ ] Kein Mengen-Limit für die Server-Funktion `payouts` → BUG-3 (Low)

### Bugs Found

#### BUG-1: Nach „Freigabe entziehen“ ist „Zahlungen & Auszahlungen“ nicht mehr erreichbar
- **Severity:** Medium
- **Steps to Reproduce:**
  1. Admin entzieht einer Verkäuferin mit eingerichteten Auszahlungen die Freigabe (`admin_revoke_seller`, nimmt die Händler-Rolle weg)
  2. Verkäuferin öffnet `/konto/einstellungen/zahlungen-und-auszahlungen`
  3. Expected: Hinweis „Dein Laden ist gesperrt. Dein Guthaben zahlt Stripe trotzdem wie gewohnt aus …“ (so steht es auch im Code-Kommentar „also while locked“)
  4. Actual: stille Weiterleitung zu „Persönliche Daten“; der Menüpunkt fehlt. Das Geld kommt trotzdem (Stripe zahlt aus), aber sie sieht es nicht.
- **Priority:** Fix before deployment (gleiche Lösung wie BUG-1 von PROJ-52: `hasWithdrawnShop`)
- **Behoben (2026-12-28, Entscheidung: Guthaben bleibt sichtbar, nur zum Ansehen):** Kontoeinstellungen zeigen „Zahlungen & Auszahlungen“ auch für Inhaber:innen eines gesperrten Ladens ohne Händler-Rolle (`hasWithdrawnShop` in Layout und Bereich). Gesperrte Läden sehen den Hinweis und Stripes Auszahlungs-Baustein **nur zum Ansehen**: neue Aktion `view` der Server-Funktion `payouts` (Version 8 im Testprojekt) mit `VIEW_ONLY_COMPONENTS` (kein Rhythmus, kein Bankkonto, keine Auszahlung von Hand). Sie verlangt nur den eigenen Laden mit Stripe-Konto (sonst `kein-zugang` bzw. `kein-konto`); `status` und `session` bleiben für gesperrte Läden verweigert. Gilt mit oder ohne Händler-Rolle. E2E: „Freigabe entzogen …“ und „Nur ansehen ohne Stripe-Konto …“ (Chrome und Safari). App unverändert (zeigt weiter nur den Hinweis).

#### BUG-2: Hinweistext verspricht vorbefüllte Adresse
- **Severity:** Low
- **Steps to Reproduce:**
  1. Bereich „Zahlungen & Auszahlungen“ öffnen, noch nicht eingerichtet
  2. Text unter „Das brauchst du“: „Wir haben Firmenname, Adresse und E-Mail aus deinem Antrag schon eingetragen.“
  3. Expected: Text stimmt mit dem überein, was an Stripe geht
  4. Actual: An Stripe gehen nur Ladenname (als Anzeigename) und E-Mail (`newAccountParams`); die Adresse muss die Verkäuferin selbst eingeben
- **Priority:** Fix before deployment (Text anpassen oder Adresse mitgeben)
- **Behoben (2026-12-28):** Text in Web und App: „Deinen Ladennamen und deine E-Mail-Adresse haben wir schon eingetragen.“ (E2E prüft den Text). Die Adresse an Stripe mitzugeben bleibt eine spätere Verbesserung (Stripe verlangt die Rechtsform für die Firmenadresse).

#### BUG-3: Kein Mengen-Limit für die Server-Funktion `payouts`
- **Severity:** Low (Security)
- **Steps to Reproduce:**
  1. Angemeldete Verkäuferin ruft `payouts` mit `session` oder `status` sehr oft hintereinander auf
  2. Expected: gebremst nach einigen Aufrufen pro Minute
  3. Actual: jeder Aufruf geht an Stripe (Stripe hat eigene Grenzen; je Laden entsteht nur ein Konto, daher geringes Risiko)
- **Priority:** Fix in next sprint

### Summary
- **Acceptance Criteria:** 24 bestanden, 1 teilweise (BUG-1), 1 fehlgeschlagen (BUG-2), 6 nicht automatisch prüfbar (Stripe-Rahmen bzw. PROJ-15/16), App nur in der Vorschau
- **Bugs Found:** 3 (0 critical, 0 high, 1 medium, 2 low)
- **Security:** bestanden, ein Low-Befund (BUG-3)
- **Production Ready:** YES aus Sicht der Regel (keine Critical/High) – empfohlen: erst BUG-1 und BUG-2 beheben und einmal von Hand Bankkonto-Code und App am iPhone prüfen
- **Recommendation:** BUG-1 und BUG-2 beheben, dann Approved
- **Stand 2026-12-28 (nach Behebung):** BUG-1 und BUG-2 behoben, PROJ-9-E2E 27/27 (Chrome und Safari, 1 Admin-Test nur am Computer), Unit 321 bestanden; offen BUG-3 (Low), Handprüfung Bankkonto-Code und App am iPhone. Nächster Schritt `/qa PROJ-9` erneut.

### Re-QA (2026-12-28, nach Behebung von BUG-1 und BUG-2)
- **Unit:** 321 bestanden, 31 übersprungen
- **E2E Web:** PROJ-9 und PROJ-52 zusammen 63 bestanden, 1 übersprungen (Admin-Test nur am Computer), Chrome und Mobile Safari
- **App (Browser-Vorschau):** 31/31 bestanden
- **Security:** Server-Funktion `payouts` ohne Anmeldung oder mit falschem Token → 401 für `view`, `status` und `session`; `view` liefert nur den eigenen Laden (fremd → `kein-zugang`, ohne Stripe-Konto → `kein-konto`, E2E)
- **BUG-1:** behoben und bestätigt (Guthaben bei entzogener Freigabe nur ansehen)
- **BUG-2:** behoben und bestätigt (Web und App)
- **Offen:** BUG-3 (Low, Mengen-Limit), Handprüfung Bankkonto-Code im Stripe-Rahmen und App am echten iPhone – vor dem Start mit echtem Geld
- **Ergebnis:** keine Critical/High-Bugs → **Approved**

## Deployment
**Umgebung:** Testumgebung, Stripe-Testmodus (nur Website; App-Teil nur in der Browser-Vorschau geprüft)
**Deployed:** 2026-12-28
**Bereich:** https://test.lokaly.de/konto/einstellungen/zahlungen-und-auszahlungen
**Backend:** Supabase-Projekt „LOKALY Test“ (`qtmkqdovskvviccecucg`)
**Commit:** `f70a346` auf `main` (Vercel baut jeden Push auf `main` automatisch)

**Vor der Bereitstellung geprüft**
- `npm run build` ohne Fehler; `npm run lint` 0 Fehler (2 alte Warnungen).
- QA bestanden (Approved, Re-QA 2026-12-28), keine Critical/High-Bugs.
- Keine Geheimnisse in den Commits; keine neuen Umgebungsvariablen seit dem Backend (Stripe-Schlüssel liegen in Vercel bzw. als Supabase-Secrets).
- Migration `payouts` im Testprojekt eingespielt; Edge Functions `payouts` (Version 8, mit Aktion `view`) und `stripe-webhook` (Version 3) aktiv.

**Nach der Bereitstellung geprüft**
- test.lokaly.de lädt.
- PROJ-9-E2E-Tests direkt gegen test.lokaly.de (Chrome): 13/13 bestanden, inkl. echter Einrichtung im Stripe-Testmodus und Nur-Ansehen bei entzogener Freigabe. Admin-Test ausgelassen (eigene Admin-Adresse).

**Hinweise**
- Vor dem Start mit echtem Geld: Stripe-Live-Schlüssel und Live-Webhook einrichten, BUG-3 (Mengen-Limit) beheben, Bankkonto-Code im Stripe-Rahmen und App am echten iPhone von Hand prüfen.
