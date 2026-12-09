# PROJ-45: Geschenkkarten kaufen

## Status: Planned
**Created:** 2026-12-09
**Last Updated:** 2026-12-09

## Dependencies
- Requires: PROJ-15 (Checkout und Zahlung) – Bezahlung über Stripe; der Stripe-Aufbau muss erlauben, dass **LOKALY** Geld annimmt und es später an Händler weitergibt
- Requires: PROJ-18 (Bestell-E-Mails) – E-Mail-Versand und Vorlagen
- Requires: PROJ-2 (Anmeldung und Rollen) – optionales Kundenkonto
- Requires: PROJ-3 (Expo-App-Grundgerüst) – Kauf auch in der App
- Wird genutzt von: PROJ-46 (im Checkout einlösen), PROJ-47 (Admin-Panel: Geschenkkarten), PROJ-48 (im Laden einlösen)

## Zusammenfassung
Kunden kaufen eine **LOKALY-Geschenkkarte**, die in **allen Shops** auf LOKALY einlösbar ist. Die Karte ist rein digital: Sie geht per E-Mail an den Käufer oder direkt an die beschenkte Person, auf Wunsch an einem bestimmten Tag, mit Motiv und persönlicher Nachricht. Dazu gibt es eine druckbare PDF. Der Kauf läuft über einen **eigenen Ablauf** neben dem Warenkorb, denn das Geld geht an LOKALY und nicht an einen Händler. Erst beim Einlösen bekommt der Händler sein Geld (PROJ-46/48). Wer den Code hat, kann einlösen. Wer ein Konto hat, kann Karten dort speichern und das Guthaben sehen. Die Karte läuft nicht ab.

## User Stories
- Als **Kunde** möchte ich eine LOKALY-Geschenkkarte über einen festen oder freien Betrag kaufen, damit ich lokale Läden verschenken kann, ohne ein bestimmtes Produkt auszuwählen.
- Als **Kunde** möchte ich die Karte direkt an die beschenkte Person schicken lassen, an einem Wunschtag und mit einer persönlichen Nachricht, damit das Geschenk pünktlich ankommt.
- Als **Kunde** möchte ich die Karte als PDF ausdrucken, damit ich sie persönlich überreichen kann.
- Als **Gast** möchte ich eine Geschenkkarte ohne Kundenkonto kaufen können.
- Als **Käufer** möchte ich Empfängeradresse und Versanddatum bis zum Versand ändern, damit ein Tippfehler das Geschenk nicht verdirbt.
- Als **beschenkte Person** möchte ich die Karte in meinem Konto speichern und mein Restguthaben jederzeit sehen.
- Als **beschenkte Person ohne Konto** möchte ich mit dem Code mein Restguthaben abfragen können.
- Als **Gründer** möchte ich, dass Betrug mit gestohlenen Kreditkarten begrenzt wird und angefochtene Zahlungen die Karte automatisch sperren.

## Out of Scope
- Geschenkkarte im Checkout einlösen, Teilzahlung, Erstattung auf die Karte bei Widerruf einer Bestellung → **PROJ-46**
- Admin-Übersicht, Karten sperren und neu ausstellen, Widerruf des Geschenkkartenkaufs bearbeiten → **PROJ-47**
- Einlösen im Laden durch Händler → **PROJ-48**
- Einlösen über das Kassensystem → **PROJ-34** (P1)
- Gedruckte Plastikkarten und Verkauf von Karten im Laden
- Shop-gebundene Gutscheine (nur für einen Händler) und Rabatt- oder Aktionscodes
- Geschenkkarte zusammen mit Produkten im normalen Warenkorb
- Eigene Fotos als Motiv; Motive im Admin-Panel verwalten (die Motive werden zum Start fest mitgeliefert)
- Widerruf per Knopf durch den Käufer (er läuft als Anfrage an den Support)
- Guthaben auszahlen, auf eine andere Karte übertragen oder Karten zusammenlegen
- Guthaben aus Erstattungen ohne vorherige Geschenkkarte (Store Credit)
- Provision: beim Kauf der Geschenkkarte keine; beim Einlösen auf den vollen Bestellwert → siehe **PROJ-46** / **PROJ-29**

## Acceptance Criteria

### Betrag, Motiv und Empfänger wählen
- [ ] Angenommen ein Besucher ist auf der Seite „Geschenkkarte“ (Web oder App), wenn er sie öffnet, dann sieht er die Schnellwahl 25 €, 50 € und 100 € sowie ein Feld für einen freien Betrag
- [ ] Angenommen der Besucher gibt einen freien Betrag ein, wenn der Betrag unter 10 €, über 250 € oder kein ganzer Euro-Betrag ist, dann erscheint ein Hinweis („Bitte einen Betrag zwischen 10 und 250 € in ganzen Euro wählen“) und er kann nicht weiter
- [ ] Angenommen der Besucher hat einen Betrag gewählt, wenn er ein Motiv wählt, dann sieht er eine Vorschau der Karte mit Motiv, Betrag, Nachricht und Absendernamen
- [ ] Angenommen der Besucher wählt „An mich senden“, wenn er weitermacht, dann muss er nur seine eigene E-Mail-Adresse angeben (bei Anmeldung vorausgefüllt)
- [ ] Angenommen der Besucher wählt „Direkt an die beschenkte Person senden“, wenn er weitermacht, dann muss er den Namen und die E-Mail-Adresse der beschenkten Person, seinen eigenen Namen und seine eigene E-Mail-Adresse angeben. Eine Nachricht und ein Versanddatum sind optional
- [ ] Angenommen die persönliche Nachricht ist länger als 300 Zeichen, wenn der Besucher weiter tippt, dann wird die Eingabe begrenzt und ein Zeichenzähler zeigt das Limit
- [ ] Angenommen der Besucher wählt ein Versanddatum, wenn das Datum in der Vergangenheit oder mehr als 12 Monate in der Zukunft liegt, dann kann er es nicht auswählen
- [ ] Angenommen der Besucher wählt kein Versanddatum, wenn er bezahlt, dann wird die Karte sofort nach erfolgreicher Zahlung verschickt

### Bezahlen
- [ ] Angenommen der Besucher ist nicht angemeldet, wenn er die Geschenkkarte kaufen will, dann kann er als Gast bezahlen, ohne ein Konto anzulegen
- [ ] Angenommen alle Angaben sind gültig, wenn der Besucher bezahlt, dann bezahlt er mit den Zahlungsarten aus dem normalen Checkout (PROJ-15), und das Geld geht an LOKALY, nicht an einen Händler
- [ ] Angenommen die Zahlung schlägt fehl oder wird abgebrochen, wenn der Besucher zurückkommt, dann wird keine Karte erstellt, seine Eingaben bleiben erhalten und er sieht eine verständliche Fehlermeldung
- [ ] Angenommen die Zahlung war erfolgreich, wenn die Bestätigungsseite erscheint, dann sieht der Käufer Betrag, Empfänger und Versanddatum. Der Code wird nur angezeigt, wenn er die Karte an sich selbst senden lässt
- [ ] Angenommen die Zahlung war erfolgreich, wenn der Käufer seine Bestätigungs-E-Mail erhält, dann enthält sie einen Kaufbeleg ohne ausgewiesene Umsatzsteuer, mit dem Hinweis, dass die Steuer beim Einlösen anfällt, sowie die Widerrufsbelehrung
- [ ] Angenommen derselbe Käufer hat heute schon 5 Geschenkkarten oder insgesamt 500 € gekauft, wenn er eine weitere kaufen will, dann wird der Kauf vor der Zahlung abgelehnt, mit dem Hinweis, sich bei größeren Mengen an den Support zu wenden

### Zustellung
- [ ] Angenommen die Karte geht an die beschenkte Person, wenn der Versandtag erreicht ist (oder sofort ohne Datum), dann erhält sie eine E-Mail mit Motiv, Betrag, Nachricht, Absendername, Code, QR-Code, Hinweis zum Einlösen und einem Link zur PDF
- [ ] Angenommen die Karte geht an die beschenkte Person, wenn sie verschickt wurde, dann erhält der Käufer eine kurze Benachrichtigung „Deine Geschenkkarte wurde zugestellt“, ohne den Code
- [ ] Angenommen der Käufer hat „An mich senden“ gewählt, wenn die Zahlung erfolgreich war, dann erhält er die Karte sofort per E-Mail mit Code, QR-Code und PDF
- [ ] Angenommen jemand öffnet die PDF, wenn er sie druckt, dann passt sie auf eine A4-Seite und zeigt Motiv, Betrag, Nachricht, Code, QR-Code, „In allen Läden auf LOKALY einlösbar“ und „Keine Ablaufzeit“
- [ ] Angenommen der Versanddatum liegt noch in der Zukunft, wenn der Käufer den Link in seiner Bestätigung öffnet (oder die Karte in seinem Konto), dann kann er Empfängeradresse, Empfängernamen und Versanddatum ändern
- [ ] Angenommen die Karte wurde bereits verschickt, wenn der Käufer „Erneut senden“ wählt, dann wird die E-Mail an dieselbe Adresse noch einmal verschickt (höchstens 3 Mal pro Tag). Eine neue Adresse ist nur über den Support möglich (PROJ-47)

### Konto und Guthaben
- [ ] Angenommen eine angemeldete Person hat einen Code, wenn sie „Geschenkkarte hinzufügen“ im Konto nutzt und den Code eingibt, dann wird die Karte in ihrem Konto gespeichert und sie sieht das Restguthaben
- [ ] Angenommen ein angemeldeter Käufer hat Karten für andere gekauft, wenn er sein Konto öffnet, dann sieht er diese Käufe mit Betrag, Empfänger und Versandstatus, aber nicht den Code
- [ ] Angenommen jemand hat einen Code, aber kein Konto, wenn er auf der Seite „Guthaben prüfen“ den Code eingibt, dann sieht er das Restguthaben und ob die Karte aktiv oder gesperrt ist
- [ ] Angenommen jemand gibt auf „Guthaben prüfen“ oder „Geschenkkarte hinzufügen“ mehrfach falsche Codes ein, wenn er zu viele Versuche in kurzer Zeit macht, dann wird er vorübergehend blockiert
- [ ] Angenommen eine Karte ist schon im Konto einer anderen Person gespeichert, wenn jemand sie in seinem Konto hinzufügen will, dann erhält er den Hinweis, dass die Karte bereits einem Konto zugeordnet ist. Einlösen kann er sie trotzdem weiterhin mit dem Code

### Sicherheit und Betrug
- [ ] Angenommen eine bezahlte Geschenkkarte wird beim Zahlungsanbieter angefochten (Rückbuchung), wenn LOKALY davon erfährt, dann wird die Karte mit ihrem Restguthaben automatisch gesperrt und die Admins werden informiert
- [ ] Angenommen eine Karte ist gesperrt, wenn jemand ihr Guthaben prüft, dann sieht er „Diese Karte ist gesperrt, bitte wende dich an den Support“
- [ ] Angenommen jemand probiert Codes aus, wenn er zufällig rät, dann ist ein gültiger Code praktisch nicht zu erraten

## Edge Cases
- **Zahlung erfolgreich, aber die Seite schließt sich vorher:** Die Karte wird trotzdem erstellt und verschickt. Die Bestätigung kommt per E-Mail.
- **Doppelter Klick auf „Bezahlen“:** Es entsteht nur eine Karte, und es wird nur einmal abgebucht.
- **E-Mail an die beschenkte Person kann nicht zugestellt werden (Adresse existiert nicht):** Der Käufer wird per E-Mail informiert und kann bis zur Korrektur über den Support eine neue Adresse angeben lassen.
- **Versanddatum ist heute, aber die Uhrzeit ist vorbei:** Die Karte wird beim nächsten Versandlauf am selben Tag verschickt. Versanddaten gelten in deutscher Zeit; der Versand erfolgt morgens.
- **Käufer ändert die Adresse genau zum Versandzeitpunkt:** Entweder geht die Karte an die alte Adresse und die Änderung wird abgelehnt, oder sie geht an die neue. Sie wird nie an beide geschickt.
- **Käufer und beschenkte Person haben dieselbe E-Mail-Adresse:** Das ist erlaubt und wird wie „An mich senden“ behandelt.
- **Gast kauft, legt danach ein Konto mit derselben E-Mail an:** Die gekauften Karten erscheinen in seinem Konto.
- **Beschenkte Person löscht ihr Konto:** Die Karte bleibt mit dem Code gültig und kann in einem anderen Konto gespeichert werden.
- **Käufer löscht sein Konto vor dem Versanddatum:** Die geplante Karte wird trotzdem zugestellt.
- **Widerruf nach Teil-Einlösung:** Erstattet wird nur das Restguthaben, danach wird die Karte gesperrt. Der Admin bearbeitet das in PROJ-47.
- **Rückbuchung, nachdem schon Guthaben eingelöst wurde:** Das Restguthaben wird gesperrt. Der bereits eingelöste Teil ist ein Verlust von LOKALY, nicht des Händlers. Der Admin wird informiert.
- **Keine Internetverbindung in der App beim Kauf:** Es gilt der Offline-Hinweis aus PROJ-3. Es wird nichts bezahlt, die Eingaben bleiben erhalten.

## Technical Requirements (optional)
- **Plattformen:** Web und App (Kunden-Modus).
- **Sicherheit:**
  - Codes sind lang, zufällig und nicht erratbar.
  - Codes erscheinen nicht in Protokollen und nicht in Links.
  - Guthabenabfrage und Code-Eingabe sind gegen Durchprobieren geschützt.
- **Geld:**
  - Jede Bewegung des Guthabens wird lückenlos nachvollziehbar gespeichert (Kauf, Sperre, später Einlösung und Erstattung).
  - Die Karte entsteht erst nach bestätigter Zahlung.
- **Stripe:** Der Aufbau in PROJ-9/15 muss Zahlungen an LOKALY mit späterer Weitergabe an Händler ermöglichen. Das ist eine Vorgabe für `/architecture` von PROJ-9 und PROJ-15.
- **Barrierefreiheit:** Der Code ist auch als Text lesbar, nicht nur als QR-Code.

## Open Questions
- [ ] **Anwalt – Zahlungsdiensterecht (ZAG):** Fällt die LOKALY-Geschenkkarte unter die Ausnahme für „begrenzte Netze“? Ab welchem Umsatz ist die BaFin-Anzeige nötig (1 Mio. € / 12 Monate)? Gibt es Pflichten zur Geldwäscheprüfung bei 250 € pro Karte bzw. 500 € pro Tag?
- [ ] **Anwalt – Widerruf:** Ist die gewählte Regel richtig (volle Erstattung des Restguthabens innerhalb von 14 Tagen, danach Sperre)? Wie lautet die Widerrufsbelehrung für die Geschenkkarte?
- [ ] **Anwalt – AGB:** Geschenkkarten-Bedingungen (Einlösung, Sperre bei Betrug, was passiert, wenn ein Händler LOKALY verlässt).
- [ ] **Steuerberater – Umsatzsteuer:** Bestätigung als Mehrzweck-Gutschein (Steuer erst bei Einlösung, durch den Händler). Wie sieht der Kaufbeleg ohne Umsatzsteuer korrekt aus?
- [ ] **Steuerberater – Buchhaltung:** Wie bucht LOKALY offene Guthaben, wenn Karten nie ablaufen? Was gilt für Guthaben, das nach Jahrzehnten nie eingelöst wird?
- [ ] **Apple/Google:** Bestätigen, dass Geschenkkarten für physische Waren und Vor-Ort-Leistungen in der App mit Stripe statt In-App-Kauf verkauft werden dürfen (gilt für die Einreichung in PROJ-30).
- [ ] **Motive:** Welche 3–4 Motive genau? Wer gestaltet sie?
- [ ] **Höhere Beträge:** Sollen Firmenkunden (z. B. Mitarbeitergeschenke) über den Support mehr als 5 Karten / 500 € kaufen können?

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| LOKALY-weite Geschenkkarte statt Shop-Gutschein | Am flexibelsten, und so kennen Kunden Geschenkkarten. Bewusst in Kauf genommen: LOKALY verkauft selbst und hält Kundengeld bis zur Einlösung. | 2026-12-09 |
| Priorität P0 (MVP) | Der Gründer hält Geschenkkarten zum Start für nötig | 2026-12-09 |
| Aufteilung in PROJ-45 (kaufen), 46 (online einlösen), 47 (Admin), 48 (im Laden einlösen) | Jeder Teil ist einzeln testbar; Einlösen im Laden soll schon vor dem Kassensystem (PROJ-34) möglich sein | 2026-12-09 |
| Rein digital: E-Mail an Käufer oder beschenkte Person, Wunschdatum, Nachricht, PDF | Kein Druck, kein Lager, keine Aktivierung an der Kasse; das Wunschdatum ist wichtig für Weihnachten und Geburtstage | 2026-12-09 |
| Schnellwahl 25/50/100 € und freier Betrag 10–250 € in ganzen Euro | Flexibel, aber mit Obergrenze gegen Betrugs- und Geldwäscherisiko | 2026-12-09 |
| Eigener Kaufablauf, nicht im Warenkorb | Das Geld geht an LOKALY, nicht an einen Händler; hält Zahlung, Widerruf und Beleg einfach | 2026-12-09 |
| Gastkauf erlaubt | Wie beim normalen Checkout; Geschenkkäufer sollen keine Hürde haben | 2026-12-09 |
| Wer den Code hat, kann einlösen; Speichern im Konto ist optional | Üblich bei Geschenkkarten; Beschenkte brauchen kein Konto | 2026-12-09 |
| Käufer sieht verschenkte Karten im Konto ohne Code | Der Käufer soll das Guthaben der beschenkten Person nicht nutzen können | 2026-12-09 |
| Widerruf des Kaufs nur per Anfrage an den Admin | Weniger Bauaufwand und weniger Missbrauch; Widerrufe von Geschenkkarten sind selten | 2026-12-09 |
| 3–4 feste Motive und Nachricht bis 300 Zeichen | Persönlich genug; eigene Fotos müssten geprüft werden | 2026-12-09 |
| Adresse und Datum bis zum Versand änderbar; danach nur erneut senden oder über den Support | Der Code soll nie bei zwei verschiedenen Personen liegen | 2026-12-09 |
| Keine Ablaufzeit | Gründerentscheidung: am kundenfreundlichsten. Folgen für die Buchhaltung offener Guthaben klärt der Steuerberater | 2026-12-09 |
| Limit 5 Karten / 500 € pro Käufer und Tag, automatische Sperre bei Rückbuchung | Geschenkkarten sind ein häufiges Ziel für Betrug mit gestohlenen Karten | 2026-12-09 |
| Verlust bei Rückbuchung nach Einlösung trägt LOKALY, nicht der Händler | Der Händler hat echte Ware geliefert und soll sich auf Geschenkkarten verlassen können | 2026-12-09 |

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
