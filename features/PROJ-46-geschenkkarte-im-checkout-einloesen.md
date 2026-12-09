# PROJ-46: Geschenkkarte im Checkout einlösen

## Status: Planned
**Created:** 2026-12-09
**Last Updated:** 2026-12-09

## Dependencies
- Requires: PROJ-45 (Geschenkkarten kaufen) – Karten, Codes, Guthaben, im Konto gespeicherte Karten, Sperre
- Requires: PROJ-15 (Checkout und Zahlung) – Checkout, in den die Geschenkkarte als Zahlungsart eingebaut wird; Weitergabe des Geldes an Händler
- Requires: PROJ-14 (Warenkorb) – Bestellungen mit Produkten mehrerer Händler
- Requires: PROJ-18 (Bestell-E-Mails) – Bestätigung und Erstattungsmitteilung
- Berührt: PROJ-16 (Bestellverwaltung für Händler) – Hinweis zur Zahlungsart; Stornierung durch Händler löst Erstattung aus
- Berührt: PROJ-20 (Kundenkonto mit Bestellübersicht) – Zahlungsaufteilung in der Bestellübersicht
- Später: PROJ-31 (Workshops) – Tickets sind ebenfalls mit Geschenkkarte bezahlbar

## Zusammenfassung
Im Checkout kann man mit bis zu **3 LOKALY-Geschenkkarten** bezahlen. Die Karte wird per Code eingegeben (auch als Gast) oder aus den gespeicherten Karten im Konto gewählt. Vorgeschlagen wird automatisch das höchstmögliche Guthaben; man kann aber auch einen kleineren Betrag festlegen. Reicht das Guthaben nicht, wird der Rest normal bezahlt. Bezahlt werden können Produkte und Versandkosten aller Händler, aber keine Geschenkkarten. **Für Händler ändert sich nichts:** Sie bekommen den vollen Betrag zum selben Zeitpunkt wie bei jeder anderen Bestellung. Bei Widerruf, Rücksendung oder Stornierung wird **anteilig** erstattet, im Verhältnis der Zahlungsarten auf die Geschenkkarte und auf das andere Zahlungsmittel.

## User Stories
- Als **beschenkte Person** möchte ich meine Geschenkkarte im Checkout einlösen, damit ich lokale Produkte damit bezahle.
- Als **Gast** möchte ich eine Geschenkkarte per Code einlösen, ohne ein Konto anzulegen.
- Als **angemeldeter Kunde** möchte ich meine gespeicherten Karten mit einem Klick auswählen, ohne den Code abzutippen.
- Als **Kunde** möchte ich selbst festlegen, wie viel Guthaben ich verwende, damit ich einen Teil für später aufheben kann.
- Als **Kunde** möchte ich mehrere Karten in einer Bestellung kombinieren und den Rest mit Karte oder PayPal bezahlen.
- Als **Kunde** möchte ich bei einem Widerruf mein Geld korrekt zurückbekommen, auf die Geschenkkarte und auf mein anderes Zahlungsmittel.
- Als **Händler** möchte ich mein Geld für Bestellungen mit Geschenkkarte genauso schnell und vollständig bekommen wie für jede andere Bestellung.

## Out of Scope
- Kauf von Geschenkkarten → **PROJ-45**
- Admin: Karten sperren, Guthaben korrigieren, Verlauf ansehen, manuelle Erstattungen → **PROJ-47**
- Einlösen im Laden → **PROJ-48**; über das Kassensystem → **PROJ-34** (P1)
- Geschenkkarten mit Geschenkkarten bezahlen (ausgeschlossen)
- Mehr als 3 Karten pro Bestellung
- Erstattung als neues Guthaben, wenn keine Geschenkkarte benutzt wurde (Store Credit)
- Restguthaben auszahlen
- Rabatt- und Aktionscodes
- Gesammelte (z. B. monatliche) Auszahlung des Geschenkkarten-Anteils an Händler
- Provision technisch abziehen → **PROJ-29** (Regel siehe Decision Log: voller Bestellwert, unabhängig von der Zahlungsart)

## Acceptance Criteria

### Karte hinzufügen
- [ ] Angenommen ein Kunde (Gast oder angemeldet) ist im Checkout, wenn er „Geschenkkarte einlösen“ wählt und einen gültigen Code eingibt, dann wird die Karte mit ihrem verfügbaren Guthaben angezeigt
- [ ] Angenommen ein angemeldeter Kunde hat Karten mit Guthaben in seinem Konto gespeichert, wenn er den Checkout öffnet, dann kann er diese Karten mit einem Klick auswählen, mit Anzeige von Guthaben und den letzten Zeichen des Codes
- [ ] Angenommen der Kunde gibt einen falschen Code ein, wenn er bestätigt, dann erscheint „Dieser Code ist ungültig“, ohne zu verraten, ob es ihn in anderer Form gibt
- [ ] Angenommen die Karte ist gesperrt, wenn der Kunde sie einlösen will, dann erscheint „Diese Karte ist gesperrt, bitte wende dich an den Support“
- [ ] Angenommen die Karte hat kein Guthaben mehr, wenn der Kunde sie einlösen will, dann erscheint „Auf dieser Karte ist kein Guthaben mehr“
- [ ] Angenommen der Kunde hat schon 3 Karten hinzugefügt, wenn er eine vierte hinzufügen will, dann ist das nicht möglich und er sieht den Hinweis „Höchstens 3 Geschenkkarten pro Bestellung“
- [ ] Angenommen der Kunde gibt dieselbe Karte ein zweites Mal ein, wenn er bestätigt, dann erscheint „Diese Karte ist bereits hinzugefügt“
- [ ] Angenommen jemand gibt in kurzer Zeit viele falsche Codes ein, wenn eine Grenze erreicht ist, dann wird er vorübergehend blockiert (wie bei „Guthaben prüfen“ in PROJ-45)

### Betrag festlegen
- [ ] Angenommen eine Karte wurde hinzugefügt, wenn sie angezeigt wird, dann ist automatisch der höchstmögliche Betrag eingetragen: das Guthaben oder der noch offene Bestellbetrag, je nachdem, was kleiner ist
- [ ] Angenommen der Kunde ändert den Betrag einer Karte, wenn er mehr als das Guthaben oder mehr als den offenen Betrag einträgt, dann wird der Betrag auf das Mögliche begrenzt und ein Hinweis erscheint
- [ ] Angenommen der Kunde trägt einen Betrag von 0 € ein, wenn er weitergeht, dann wird die Karte aus der Bestellung entfernt
- [ ] Angenommen Geschenkkarten sind hinzugefügt, wenn der Kunde die Übersicht sieht, dann sieht er Gesamtbetrag, Betrag je Karte, Restbetrag und das Restguthaben je Karte nach der Bestellung
- [ ] Angenommen der Kunde ändert den Warenkorb oder die Versandart, wenn sich der Gesamtbetrag dadurch verringert, dann werden die Kartenbeträge so angepasst, dass nie mehr als der Gesamtbetrag abgezogen wird

### Bezahlen
- [ ] Angenommen die Karten decken den Gesamtbetrag vollständig, wenn der Kunde bestellt, dann ist keine weitere Zahlungsart nötig und die Bestellung wird sofort abgeschlossen
- [ ] Angenommen ein Restbetrag bleibt offen, wenn der Kunde bestellt, dann bezahlt er den Rest mit einer Zahlungsart aus PROJ-15
- [ ] Angenommen die Zahlung des Restbetrags schlägt fehl oder wird abgebrochen, wenn der Kunde zurückkommt, dann ist kein Guthaben abgezogen und die Karten sind noch im Checkout eingetragen
- [ ] Angenommen die Bestellung war erfolgreich, wenn der Kunde die Bestätigung sieht (Seite und E-Mail), dann sind dort je Karte der abgezogene Betrag und das Restguthaben aufgeführt, mit den letzten Zeichen des Codes statt des vollständigen Codes
- [ ] Angenommen das Guthaben einer Karte hat sich seit dem Hinzufügen verringert (z. B. anderswo eingelöst), wenn der Kunde bestellt, dann wird die Bestellung nicht ausgelöst und er sieht das neue Guthaben mit der Bitte, den Betrag zu bestätigen
- [ ] Angenommen eine Karte wurde zwischenzeitlich gesperrt, wenn der Kunde bestellt, dann wird die Bestellung nicht ausgelöst und die Karte als gesperrt angezeigt
- [ ] Angenommen der Warenkorb enthält Produkte und Versandkosten mehrerer Händler, wenn mit Geschenkkarte bezahlt wird, dann gilt das Guthaben für die gesamte Bestellung einschließlich Versandkosten

### Händler
- [ ] Angenommen eine Bestellung wurde ganz oder teilweise mit Geschenkkarte bezahlt, wenn der Händler sein Geld erhält, dann erhält er den vollen Betrag seines Anteils zum selben Zeitpunkt wie bei Bestellungen ohne Geschenkkarte
- [ ] Angenommen der Händler öffnet eine solche Bestellung, wenn er die Details sieht, dann steht dort „Ganz/teilweise mit LOKALY-Geschenkkarte bezahlt“ mit dem Anteil, aber ohne Kartencode

### Erstattung
- [ ] Angenommen eine Bestellung wurde mit 50 € Geschenkkarte und 30 € Kreditkarte bezahlt, wenn 40 € erstattet werden (Widerruf, Rücksendung oder Stornierung durch den Händler), dann gehen 25 € zurück auf die Geschenkkarte und 15 € auf die Kreditkarte
- [ ] Angenommen eine Bestellung wurde mit mehreren Geschenkkarten bezahlt, wenn erstattet wird, dann wird der Geschenkkarten-Anteil im Verhältnis der eingelösten Beträge auf die einzelnen Karten aufgeteilt
- [ ] Angenommen die Aufteilung ergibt einen halben Cent, wenn gerundet wird, dann geht der Rundungscent auf die Geschenkkarte und die Summe der Erstattungen entspricht genau dem Erstattungsbetrag
- [ ] Angenommen eine Erstattung auf eine Geschenkkarte wurde gebucht, wenn der Kunde die Erstattungs-E-Mail erhält, dann stehen dort der Betrag je Zahlungsmittel und das neue Restguthaben der Karte
- [ ] Angenommen eine Karte hatte nach der Bestellung 0 € Guthaben, wenn eine Erstattung darauf gebucht wird, dann ist die Karte wieder mit dem erstatteten Betrag nutzbar
- [ ] Angenommen eine Bestellung wurde mehrfach teilweise erstattet, wenn eine weitere Erstattung folgt, dann wird insgesamt nie mehr auf eine Karte oder ein Zahlungsmittel erstattet, als darüber bezahlt wurde

## Edge Cases
- **Zwei Personen lösen gleichzeitig dieselbe Karte ein:** Abgezogen wird nur das tatsächlich vorhandene Guthaben. Wer zuerst abschließt, bekommt es; der andere sieht das neue Guthaben und muss bestätigen. Das Guthaben wird nie negativ.
- **Doppelklick auf „Bestellen“:** Das Guthaben wird nur einmal abgezogen und es entsteht nur eine Bestellung.
- **Kunde schließt den Checkout, nachdem er Karten hinzugefügt hat:** Es wird kein Guthaben abgezogen und nichts dauerhaft reserviert.
- **Restzahlung erfolgreich, aber der Abzug vom Guthaben scheitert:** Darf nicht zu einer bezahlten Bestellung ohne Abzug oder zu einem Abzug ohne Bestellung führen. Entweder klappt beides, oder die Restzahlung wird zurückgegeben und der Kunde informiert.
- **Karte wird nach der Bestellung wegen Rückbuchung gesperrt (PROJ-45):** Die Bestellung bleibt gültig, der Händler behält sein Geld. Eine spätere Erstattung auf die gesperrte Karte wird gebucht, bleibt aber gesperrt; der Admin klärt den Fall (PROJ-47).
- **Kunde legt eine Geschenkkarte in den Warenkorb:** Nicht möglich, da Geschenkkarten über einen eigenen Ablauf gekauft werden (PROJ-45). Mit Geschenkkarten bezahlen lassen sie sich ohnehin nicht.
- **Händler storniert nur seinen Teil einer Bestellung mit mehreren Händlern:** Erstattet wird nur dieser Teil, anteilig nach derselben Regel.
- **Andere Zahlungsart ist nicht mehr gültig (z. B. Kreditkarte abgelaufen):** Diesen Fall regelt der Zahlungsanbieter bzw. PROJ-15; der Geschenkkarten-Anteil wird normal zurückgebucht.
- **Gast löst Karte ein und legt danach ein Konto an:** Die Karte erscheint nicht automatisch im Konto; er kann sie über „Geschenkkarte hinzufügen“ speichern (PROJ-45).
- **Code wird mit Leerzeichen, Bindestrichen oder Kleinbuchstaben eingegeben:** Wird trotzdem erkannt.
- **Keine Internetverbindung in der App:** Es gilt der Offline-Hinweis aus PROJ-3; kein Abzug, keine Bestellung.

## Technical Requirements (optional)
- **Plattformen:** Web und App (Kunden-Modus).
- **Geld:**
  - Jeder Abzug und jede Erstattung erscheint im lückenlosen Guthaben-Verlauf der Karte (aus PROJ-45), mit Bezug auf die Bestellung.
  - Das Guthaben darf nie unter 0 € fallen.
  - Ein Betrag darf nie doppelt abgezogen werden.
- **Stripe:** Der Händler-Anteil, der mit Geschenkkarte bezahlt wurde, wird von LOKALY an den Händler weitergegeben. Das ist eine Vorgabe für `/architecture` von PROJ-9 und PROJ-15.
- **Sicherheit:**
  - Codes erscheinen nirgends vollständig außer bei der Eingabe: nicht in Bestätigungen, nicht in der Händleransicht, nicht in Protokollen.
  - Der Schutz gegen Durchprobieren gilt auch im Checkout.

## Open Questions
- [ ] **Anwalt:** Ist die anteilige Erstattung bei gemischter Zahlung so richtig (§ 357 Abs. 3 BGB, „gleiches Zahlungsmittel“)?
- [ ] **Steuerberater:** Wie weist der Händler auf seiner Rechnung den Anteil aus, der mit Mehrzweck-Gutschein bezahlt wurde? Wie bucht LOKALY die Weitergabe an den Händler?

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Bis zu 3 Karten pro Bestellung | Reicht fast immer (z. B. zwei geschenkte Karten zusammen), hält den Checkout übersichtlich | 2026-12-09 |
| Eingabe per Code (auch Gast) oder Auswahl aus dem Konto | Beschenkte brauchen kein Konto; mit Konto entfällt das Abtippen | 2026-12-09 |
| Betrag je Karte frei wählbar, vorbelegt mit dem Höchstmöglichen | Wer möchte, kann Guthaben für später aufheben; der Standard bleibt bequem | 2026-12-09 |
| Anteilige Erstattung im Verhältnis der Zahlungsarten | Rechtlich am sichersten („gleiches Zahlungsmittel“); Anwalt bestätigt noch | 2026-12-09 |
| Händler merkt außer einem Hinweis nichts; volle Auszahlung zum normalen Zeitpunkt | Händler sollen sich auf Geschenkkarten verlassen können und keinen Mehraufwand haben | 2026-12-09 |
| Gültig für Produkte und Versandkosten aller Händler, später auch Workshops; nicht für Geschenkkarten | Kunden erwarten, dass die Karte „für alles“ gilt; Karten mit Karten zu kaufen birgt Geldwäsche- und Betrugsrisiko | 2026-12-09 |
| Guthaben wird erst bei abgeschlossener Bestellung abgezogen, nichts wird beim Hinzufügen reserviert | Abgebrochene Checkouts sperren kein Guthaben | 2026-12-09 |
| Rundungscent bei der Aufteilung geht auf die Geschenkkarte | Einfache, feste Regel; die Summe stimmt immer | 2026-12-09 |
| LOKALY trägt alle Stripe-Gebühren rund um die Geschenkkarte (Kauf und Weitergabe an den Händler) | Der Händler bekommt immer den vollen Betrag; Geschenkkarten dürfen für ihn nie teurer sein als andere Zahlungsarten | 2026-12-09 |
| Provision (ab PROJ-29) fällt auf den gesamten Bestellwert an, unabhängig von der Zahlungsart; beim Kauf der Geschenkkarte selbst fällt keine Provision an | Für den Händler ist die Zahlungsart egal, kein Fehlanreiz für oder gegen Geschenkkarten, einfache Regel „10 % auf jeden Verkauf“; keine doppelte Provision | 2026-12-09 |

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
