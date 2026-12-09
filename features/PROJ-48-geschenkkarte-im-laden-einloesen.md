# PROJ-48: Geschenkkarte im Laden einlösen

## Status: Planned
**Created:** 2026-12-09
**Last Updated:** 2026-12-09

## Dependencies
- Requires: PROJ-45 (Geschenkkarten kaufen) – Karten, Codes, QR-Codes, Guthaben-Verlauf, Sperre
- Requires: PROJ-3 (Expo-App-Grundgerüst) – App mit Modus „Mein Laden“
- Requires: PROJ-9 (Stripe-Connect-Einrichtung für Händler) – Stripe-Konto des Händlers, an das LOKALY das Geld weitergibt
- Requires: PROJ-6 (Händler prüfen und freigeben) – nur freigegebene Händler lösen ein
- Requires: PROJ-18 (Bestell-E-Mails) – Einlösungsbeleg per E-Mail
- Berührt: PROJ-46 (online einlösen) – gleiche Regeln für Guthaben, Gebühren und Provision
- Berührt: PROJ-47 (Admin-Panel: Geschenkkarten) – Einlösungen im Verlauf, auffällige Muster in „Zu prüfen“, Stornos nach Fristablauf
- Berührt: PROJ-17 (Click & Collect per QR-Code) – derselbe Kamera-Scanner in der App
- Später: PROJ-34/35 (Kasse) – Einlösung direkt im Kassiervorgang

## Zusammenfassung
Kunden bezahlen im Laden eines LOKALY-Händlers mit ihrer LOKALY-Geschenkkarte. Der Händler öffnet in der App den Modus **„Mein Laden“**, scannt den QR-Code (aus E-Mail, PDF oder Kunden-App) oder tippt den Code ein, gibt den Betrag ein und bestätigt. Das Guthaben wird sofort abgezogen.

**LOKALY gibt den Betrag sofort an das Stripe-Konto des Händlers weiter.** Die Gebühr trägt LOKALY. Die Provision folgt derselben Regel wie online (PROJ-46).

Schutz vor Missbrauch:
- Die E-Mail-Adresse der Karte bekommt nach jeder Einlösung einen Beleg.
- Der Händler kann eine Einlösung 30 Minuten lang selbst stornieren, etwa bei einem Tippfehler.
- Bei Rückgabe der Ware kann er den Betrag bis 90 Tage lang zurück auf die Karte buchen. LOKALY verrechnet das mit seinen nächsten Gutschriften.
- Auffällige Muster landen bei den Admins.

Ein Kassensystem ist dafür nicht nötig. Der Händler erfasst den Verkauf weiterhin in seiner eigenen Kasse.

## User Stories
- Als **Kunde** möchte ich meine LOKALY-Geschenkkarte auch direkt im Laden einlösen, damit ich lokal einkaufen kann, ohne online zu bestellen.
- Als **Händler** möchte ich eine Geschenkkarte in Sekunden per Handy scannen und den Betrag abziehen, ohne ein Kassensystem zu brauchen.
- Als **Händler** möchte ich vor dem Abziehen das Guthaben sehen, damit ich weiß, wie viel der Kunde noch draufzahlen muss.
- Als **Händler** möchte ich das Geld für eingelöste Karten genauso schnell bekommen wie für Online-Bestellungen.
- Als **Händler** möchte ich einen Tippfehler sofort korrigieren und bei einer Rückgabe den Betrag auf die Karte zurückbuchen können.
- Als **Händler** möchte ich eine Liste meiner Einlösungen sehen und exportieren, damit ich sie in meiner Buchhaltung und Kasse erfassen kann.
- Als **Kunde** möchte ich nach jeder Einlösung eine Nachricht bekommen, damit ich sofort merke, wenn jemand meinen Code missbraucht.

## Out of Scope
- Einlösen über das Kassensystem und Erfassung im Kassenbeleg/TSE → **PROJ-34/35** (P1). Bis dahin erfasst der Händler den Verkauf in seiner eigenen Kasse.
- Eigene Zugänge für Mitarbeitende → mit **PROJ-34**; bis dahin nur das Händler-Konto
- Einlösen im Web (nur in der App)
- Einlösen ohne Internetverbindung
- PIN zusätzlich zum Code
- Geschenkkarten im Laden verkaufen oder aufladen (PROJ-45: nur online, nur digital)
- Barauszahlung von Guthaben, auch nicht bei Rückgaben
- Shop-eigene Gutscheine des Händlers
- Gesammelte (wöchentliche/monatliche) Auszahlung
- Admin-Funktionen (Sperren, Korrekturen, Stornos nach Fristablauf) → **PROJ-47**

## Acceptance Criteria

### Zugang
- [ ] Angenommen ein Händler ist freigegeben, hat sein Stripe-Konto eingerichtet und ist in „Mein Laden“, wenn er die App öffnet, dann sieht er die Aktion „Geschenkkarte einlösen“
- [ ] Angenommen ein Händler hat sein Stripe-Konto noch nicht fertig eingerichtet, wenn er „Geschenkkarte einlösen“ öffnet, dann sieht er „Bitte richte zuerst deine Auszahlungen ein“ mit Link zur Einrichtung (PROJ-9) und kann nicht einlösen
- [ ] Angenommen eine Person ohne Händler-Rolle, wenn sie versucht einzulösen (auch auf Umwegen), dann wird das vom Server abgelehnt

### Karte erfassen
- [ ] Angenommen der Händler wählt „Geschenkkarte einlösen“, wenn er den QR-Code einer Geschenkkarte (E-Mail, PDF, Kunden-App) vor die Kamera hält, dann wird die Karte erkannt
- [ ] Angenommen der QR-Code ist nicht lesbar, wenn der Händler „Code eintippen“ wählt, dann kann er den Code von Hand eingeben (Leerzeichen, Bindestriche, Klein-/Großschreibung egal)
- [ ] Angenommen der Händler hat der App keinen Kamerazugriff erlaubt, wenn er scannen will, dann sieht er einen Hinweis, wie er ihn erlaubt, und kann den Code trotzdem eintippen
- [ ] Angenommen die Karte ist gültig, wenn sie erkannt wurde, dann sieht der Händler das verfügbare Guthaben und die letzten 4 Zeichen des Codes, aber keinen Namen und keine E-Mail-Adresse
- [ ] Angenommen der Code ist ungültig, gesperrt oder hat kein Guthaben, wenn er erfasst wird, dann sieht der Händler die passende Meldung (wie in PROJ-46) und es wird nichts abgezogen
- [ ] Angenommen ein Händler erfasst in kurzer Zeit viele ungültige Codes, wenn eine Grenze erreicht ist, dann wird er vorübergehend blockiert und es entsteht ein Fall in „Zu prüfen“ (PROJ-47)

### Betrag abziehen
- [ ] Angenommen eine gültige Karte ist erfasst, wenn der Händler einen Betrag eingibt, dann ist vorgeschlagen: das Guthaben, höchstens aber der eingegebene Betrag
- [ ] Angenommen der eingegebene Betrag ist höher als das Guthaben, wenn der Händler weitergeht, dann sieht er „Guthaben reicht für X €, Restbetrag Y € bitte anders kassieren“ und es wird nur das Guthaben abgezogen
- [ ] Angenommen der Betrag ist 0 € oder leer, wenn der Händler bestätigen will, dann ist das nicht möglich
- [ ] Angenommen der Händler hat einen Betrag gewählt, wenn er auf „Einlösen“ tippt, dann sieht er eine Bestätigung mit Betrag und Restguthaben, die er dem Kunden zeigen kann. Erst nach „Bestätigen“ wird abgezogen
- [ ] Angenommen der Händler bestätigt, wenn die Einlösung gebucht ist, dann sieht er eine große Erfolgsanzeige mit Betrag, Restguthaben, Uhrzeit und einer Einlösungsnummer
- [ ] Angenommen das Guthaben hat sich zwischen Erfassen und Bestätigen verringert (z. B. gleichzeitig online eingelöst), wenn der Händler bestätigt, dann wird nichts abgezogen und er sieht das neue Guthaben

### Geld für den Händler
- [ ] Angenommen eine Einlösung wurde gebucht, wenn LOKALY den Betrag weitergibt, dann landet der volle Betrag sofort auf dem Stripe-Konto des Händlers und kommt mit seiner normalen Stripe-Auszahlung aufs Bankkonto
- [ ] Angenommen die Weitergabe an Stripe schlägt fehl, wenn das passiert, dann bleibt die Einlösung gültig, die Weitergabe wird automatisch erneut versucht, und bei dauerhaftem Fehler entsteht ein Fall in „Zu prüfen“ (PROJ-47)

### Beleg für den Kunden
- [ ] Angenommen die Karte hat eine bekannte E-Mail-Adresse (Empfänger, Käufer bei „An mich senden“ oder das Konto, in dem sie gespeichert ist), wenn eine Einlösung gebucht wird, dann geht an diese Adresse eine Nachricht mit Laden, Datum, Uhrzeit, Betrag, Restguthaben und dem Hinweis „Warst du das nicht? Melde dich beim Support“
- [ ] Angenommen eine Einlösung wird storniert oder auf die Karte zurückgebucht, wenn das passiert, dann erhält dieselbe Adresse ebenfalls eine Nachricht

### Stornieren und Rückgabe
- [ ] Angenommen eine Einlösung ist höchstens 30 Minuten alt, wenn der Händler sie in seiner Einlösungsliste storniert, dann ist der volle Betrag sofort wieder auf der Karte und LOKALY verrechnet den Betrag mit dem Händler
- [ ] Angenommen eine Einlösung ist älter als 30 Minuten, wenn der Händler sie stornieren will, dann ist das nicht möglich. Für Rückgaben gibt es „Zurück auf die Karte“
- [ ] Angenommen eine Einlösung ist höchstens 90 Tage alt, wenn der Händler „Zurück auf die Karte“ wählt und einen Betrag bis zur Höhe der Einlösung (abzüglich bereits zurückgebuchter Beträge) angibt, dann ist dieser Betrag sofort wieder auf der Karte und wird mit den nächsten Gutschriften an den Händler verrechnet
- [ ] Angenommen eine Einlösung ist älter als 90 Tage, wenn der Händler zurückbuchen will, dann ist das nicht möglich und er sieht den Hinweis, sich an den Support zu wenden
- [ ] Angenommen die Karte wurde inzwischen gesperrt oder ersetzt, wenn der Händler zurückbucht, dann wird der Betrag trotzdem gebucht (auf die Karte bzw. die Ersatzkarte) und es entsteht ein Fall in „Zu prüfen“
- [ ] Angenommen der Händler hat keine weiteren Gutschriften, mit denen verrechnet werden kann, wenn er zurückbucht, dann wird die Rückbuchung trotzdem gebucht und LOKALY holt den Betrag vom Stripe-Konto des Händlers zurück (Details klärt `/architecture`)

### Einlösungsliste
- [ ] Angenommen der Händler öffnet „Geschenkkarten-Einlösungen“, wenn die Liste lädt, dann sieht er alle Einlösungen seines Ladens mit Datum, Uhrzeit, Einlösungsnummer, Betrag, letzten 4 Zeichen und Status (eingelöst, storniert, teilweise/ganz zurückgebucht), die neuesten zuerst
- [ ] Angenommen der Händler hat noch keine Geschenkkarte eingelöst, wenn er die Liste öffnet, dann sieht er „Noch keine Einlösungen“ mit einer kurzen Erklärung, wie es geht
- [ ] Angenommen der Händler wählt einen Zeitraum, wenn er „Exportieren“ tippt, dann erhält er eine Datei (CSV) mit allen Einlösungen, Stornos und Rückbuchungen, die er teilen oder speichern kann (z. B. für Steuerberater)

### Verbindung
- [ ] Angenommen das Handy hat keine Internetverbindung, wenn der Händler einlösen will, dann sieht er sofort „Keine Internetverbindung – Einlösen ist nur online möglich“ und es wird nichts abgezogen
- [ ] Angenommen die Verbindung bricht nach „Bestätigen“ ab, wenn die App nicht weiß, ob die Einlösung gebucht wurde, dann prüft sie das beim nächsten Verbinden und zeigt das Ergebnis. Es wird nie doppelt abgezogen

## Edge Cases
- **Doppeltes Tippen auf „Bestätigen“:** Es wird nur einmal abgezogen.
- **Kunde zeigt einen Screenshot des QR-Codes:** Das funktioniert wie das Original. Der Code zählt, nicht das Medium.
- **Zwei Läden lösen gleichzeitig dieselbe Karte ein (Code kopiert):** Nur das vorhandene Guthaben wird verwendet. Wer zuerst bestätigt, bekommt es. Der Beleg geht an den Karteninhaber, der Fall kann in „Zu prüfen“ landen.
- **Händler löst immer wieder kleine Beträge derselben Karte ein (Verdacht auf Missbrauch):** Auffällige Muster (z. B. viele Einlösungen in kurzer Zeit, viele verschiedene Karten in wenigen Minuten) erzeugen einen Fall in „Zu prüfen“. Gesperrt wird nicht automatisch.
- **Händler wird während der 30-Minuten-Frist gesperrt oder verliert die Freigabe:** Stornos und Rückbuchungen sind dann nicht mehr möglich. Der Admin klärt den Fall (PROJ-47).
- **Händler verlässt LOKALY:** Bereits weitergegebene Beträge bleiben beim Händler. Rückbuchungen danach laufen über den Support.
- **Karte gehört einem Kunden, der in einem anderen Konto angemeldet ist:** Ohne Bedeutung, denn im Laden zählt der Code.
- **Kunde bezahlt mit mehreren Geschenkkarten:** Der Händler löst sie nacheinander ein, jede als eigene Einlösung.
- **Betrag mit Cent:** Beträge auf den Cent genau sind erlaubt.
- **Die Kunden-App zeigt den QR-Code einer gespeicherten Karte:** Die beschenkte Person kann ihn im Laden vorzeigen, ohne die E-Mail zu suchen (Anzeige in der Kunden-App gehört zu dieser Spec, siehe unten).

## Technical Requirements (optional)
- **Plattform:** nur App, Modus „Mein Laden“. Zusätzlich zeigt die Kunden-App bei gespeicherten Karten (PROJ-45) den QR-Code zum Vorzeigen an.
- **Geschwindigkeit:** Vom Scan bis zur Erfolgsanzeige wenige Sekunden.
- **Geld:**
  - Gleiche Regeln wie PROJ-46: Das Guthaben fällt nie unter 0 € und wird nie doppelt abgezogen.
  - Jede Einlösung, jedes Storno und jede Rückbuchung erscheint im Kartenverlauf mit Laden und Einlösungsnummer.
- **Stripe:** Jede Einlösung wird sofort an den Händler weitergegeben, die Gebühr trägt LOKALY. Verrechnung bei Storno und Rückbuchung mit späteren Gutschriften oder Rückholung vom Händlerkonto. Das ist eine Vorgabe für `/architecture` von PROJ-9 und PROJ-15.
- **Datenschutz:** Der Händler sieht keine Namen oder E-Mail-Adressen der Karteninhaber.

## Open Questions
- [ ] **Steuerberater – Umsatzsteuer:** Der Händler versteuert den Verkauf beim Einlösen (Mehrzweck-Gutschein). Wie erfasst er die Einlösung korrekt in seiner eigenen Kasse (Zahlungsart „Gutschein“)? Was muss auf seinem Kassenbon stehen?
- [ ] **Steuerberater/Kasse:** Reicht für Händler ohne LOKALY-Kasse die Einlösungsliste mit Export als Nachweis?
- [ ] **Stripe:** Wie holt LOKALY Beträge von Stornos und Rückbuchungen zurück, wenn keine weiteren Gutschriften anstehen (Rückbuchung der Weitergabe, negatives Guthaben)? → `/architecture`
- [ ] **Händlervertrag/AGB:** Pflicht zur Annahme von LOKALY-Geschenkkarten im Laden in Händlervertrag bzw. Händler-AGB aufnehmen (Anwalt)
- [ ] **Musterregeln:** Ab welchen Schwellen gilt eine Einlösung als auffällig? Startwerte festlegen.

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Einlösen im Laden schon im MVP, ohne Kassensystem, per App | Kunden erwarten „in allen Läden einlösbar“; das Kassensystem (PROJ-34) kommt erst mit P1 | 2026-12-09 |
| Sofortige Weitergabe je Einlösung an das Stripe-Konto des Händlers | Händler bekommen ihr Geld so schnell wie bei Online-Bestellungen; LOKALY trägt die Gebühr (wie PROJ-46) | 2026-12-09 |
| Nur das Händler-Konto löst ein; keine Mitarbeiter-Zugänge im MVP | Mitarbeiter-Rechte sind ein eigenes Thema und kommen mit der Kasse (PROJ-34) | 2026-12-09 |
| Code per Kamera-Scan oder Eintippen | Scan ist schnell; Eintippen als Ausweg bei schlechtem Bildschirm oder ohne Kamerarecht | 2026-12-09 |
| Beleg-E-Mail an die bekannte Adresse der Karte nach jeder Einlösung, Storno oder Rückbuchung | Missbrauch eines kopierten Codes fällt sofort auf; keine PIN nötig | 2026-12-09 |
| Händler kann 30 Minuten lang selbst stornieren | Tippfehler sofort korrigierbar, ohne Missbrauch über längere Zeit zu ermöglichen | 2026-12-09 |
| Rückgabe als „Zurück auf die Karte“ bis 90 Tage, verrechnet mit dem Händler; keine Barauszahlung | Kunden behalten LOKALY-Guthaben statt es zu verlieren; Geschenkkarten-Geld wird nie bar ausgezahlt | 2026-12-09 |
| Auffällige Muster werden gemeldet, nicht automatisch gesperrt | Fehlalarme sollen ehrliche Händler nicht blockieren | 2026-12-09 |
| Händler sieht weder Namen noch E-Mail des Karteninhabers | Datenschutz; für die Einlösung nicht nötig | 2026-12-09 |
| Einlösen nur online | Nur so ist sicher, dass Guthaben nicht doppelt verwendet wird | 2026-12-09 |
| Kunden-App zeigt den QR-Code gespeicherter Karten | Bequem im Laden; gehört zur Einlösung im Laden, nicht zum Kauf | 2026-12-09 |
| Alle Händler mit Laden müssen LOKALY-Geschenkkarten im Laden annehmen | Die Karte wird als „in allen Läden einlösbar“ beworben; Händler bekommen den vollen Betrag sofort | 2026-12-09 |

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
