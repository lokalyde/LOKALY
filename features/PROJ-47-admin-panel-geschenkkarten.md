# PROJ-47: Admin-Panel: Geschenkkarten

## Status: Planned
**Created:** 2026-12-09
**Last Updated:** 2026-12-09

## Dependencies
- Requires: PROJ-4 (Admin-Panel: Grundgerüst) – geschützter Admin-Bereich im Web, Navigation
- Requires: PROJ-45 (Geschenkkarten kaufen) – Karten, Guthaben-Verlauf, Sperre bei Rückbuchung
- Requires: PROJ-46 (Geschenkkarte im Checkout einlösen) – Einlösungen und Erstattungen im Verlauf
- Requires: PROJ-18 (Bestell-E-Mails) – E-Mails an Kunden und an die Admin-Adresse
- Requires: PROJ-2 (Anmeldung und Rollen) – nur die Rolle `admin` mit Zwei-Faktor
- Berührt: PROJ-25 (Admin-Panel: Kundenanfragen) – Widerrufe und Adressänderungen kommen meist als Anfrage
- Berührt: PROJ-48 (im Laden einlösen) – Einlösungen im Laden erscheinen ebenfalls im Verlauf

## Zusammenfassung
Ein Bereich „Geschenkkarten“ im Admin-Panel (nur Web). Admins können:
- Karten finden und den vollständigen Guthaben-Verlauf einsehen
- Karten sperren und entsperren
- Karten mit Restguthaben neu ausstellen, z. B. bei falscher Empfängeradresse
- den Widerruf eines Geschenkkartenkaufs abwickeln
- Guthaben mit Begründung von Hand korrigieren

Eine Liste **„Zu prüfen“** sammelt Fälle, um die sich jemand kümmern muss. Neue Fälle melden sich zusätzlich per E-Mail. Eine **Übersicht** zeigt:
- das offene Guthaben (Kundengeld)
- Verkäufe und Einlösungen je Monat
- den Abstand zur BaFin-Grenze

Ein CSV-Export liefert die Daten für die Buchhaltung. Admins sehen **nie den vollständigen Code** einer Karte. Jede Admin-Aktion braucht eine Begründung und bleibt dauerhaft im Verlauf.

## User Stories
- Als **Admin** möchte ich eine Geschenkkarte über Code, letzte Zeichen, E-Mail-Adresse oder Bestellnummer finden, damit ich Kundenanfragen schnell beantworte.
- Als **Admin** möchte ich jede Bewegung einer Karte sehen (Kauf, Einlösungen, Erstattungen, Sperren, Korrekturen), damit ich Rückfragen nachvollziehen kann.
- Als **Admin** möchte ich eine Karte sperren und wieder entsperren, damit ich bei Betrugsverdacht schnell handeln kann.
- Als **Admin** möchte ich eine Karte mit ihrem Restguthaben an eine neue Adresse neu ausstellen, wenn die beschenkte Person die E-Mail nie bekommen hat oder der Code in falsche Hände geraten ist.
- Als **Admin** möchte ich den Widerruf eines Geschenkkartenkaufs mit wenigen Klicks abwickeln, damit der Käufer sein Geld korrekt zurückbekommt.
- Als **Admin** möchte ich Guthaben aus Kulanz gutschreiben oder Fehler korrigieren können, mit nachvollziehbarer Begründung.
- Als **Gründer** möchte ich sehen, wie viel Kundengeld in offenen Guthaben steckt und wie nah wir an der BaFin-Grenze sind, und die Daten für den Steuerberater exportieren.
- Als **Gründer** möchte ich sofort erfahren, wenn eine Karte wegen Rückbuchung gesperrt wurde oder eine Geschenkkarten-E-Mail nicht zugestellt werden konnte.

## Out of Scope
- Geschenkkarten kaufen und einlösen → **PROJ-45**, **PROJ-46**, **PROJ-48**
- Admin-Bereich in der App (laut PRD nur im Web)
- Vollständigen Code anzeigen oder aufdecken
- Vier-Augen-Freigabe für Korrekturen (erst sinnvoll mit mehreren Admins)
- Feinere Admin-Rechte (z. B. „nur lesen“) – alle Admins haben dieselben Rechte
- Motive verwalten oder austauschen (zum Start fest mitgeliefert)
- Geschenkkarten von Hand ohne Kauf ausstellen (z. B. für Gewinnspiele oder Marketing)
- Kennzahlen-Dashboard über alle Bereiche → **PROJ-37** (P1); freie Auswertungen → **PROJ-43** (P2)
- Bearbeitung der Kundenanfrage selbst (Antworten, Nachverfolgen) → **PROJ-25**
- Händler-Auszahlungen verwalten oder ändern (laufen automatisch, PROJ-15/46)

## Acceptance Criteria

### Zugang
- [ ] Angenommen eine Person ohne Admin-Rolle oder ohne zweiten Faktor, wenn sie den Bereich „Geschenkkarten“ aufruft, dann wird ihr der Zugang verweigert (wie im übrigen Admin-Panel, PROJ-4)
- [ ] Angenommen ein Admin ist angemeldet, wenn er das Admin-Panel öffnet, dann sieht er den Menüpunkt „Geschenkkarten“ und daneben die Anzahl offener Fälle „Zu prüfen“

### Suchen und Ansehen
- [ ] Angenommen ein Admin gibt einen vollständigen Code ein, wenn er sucht, dann findet er genau diese Karte (Leerzeichen, Bindestriche und Klein-/Großschreibung egal)
- [ ] Angenommen ein Admin gibt die letzten 4 Zeichen eines Codes, eine E-Mail-Adresse (Käufer oder Empfänger) oder eine Bestellnummer ein, wenn er sucht, dann sieht er alle passenden Karten
- [ ] Angenommen die Suche findet nichts, wenn die Ergebnisliste erscheint, dann steht dort „Keine Geschenkkarte gefunden“ mit Hinweis auf die Suchmöglichkeiten
- [ ] Angenommen ein Admin öffnet eine Karte, wenn die Detailseite erscheint, dann sieht er:
  - die letzten 4 Zeichen des Codes, nie den vollständigen Code
  - Status (aktiv, gesperrt, ersetzt, widerrufen)
  - Ausgangsbetrag und aktuelles Guthaben
  - Kaufdatum
  - Käufer, Empfänger, Versanddatum und Versandstatus
  - das Konto, in dem die Karte gespeichert ist (falls vorhanden)
- [ ] Angenommen ein Admin öffnet eine Karte, wenn er den Verlauf ansieht, dann sieht er jede Bewegung mit:
  - Datum und Uhrzeit
  - Art (Kauf, Einlösung online, Einlösung im Laden, Erstattung, Sperre, Entsperrung, Korrektur, Neuausstellung, Widerruf)
  - Betrag und Guthaben danach
  - Bezug (Bestellnummer, Laden, Admin-Name) und Begründung
- [ ] Angenommen ein Eintrag im Verlauf existiert, wenn ein Admin ihn ändern oder löschen will, dann ist das nicht möglich

### Sperren und Entsperren
- [ ] Angenommen eine Karte ist aktiv, wenn ein Admin „Sperren“ wählt und eine Begründung eingibt, dann ist die Karte sofort gesperrt. Einlösen und Guthabenabfrage zeigen den Sperrhinweis aus PROJ-45
- [ ] Angenommen eine Karte ist gesperrt, wenn ein Admin „Entsperren“ wählt und eine Begründung eingibt, dann ist sie wieder nutzbar
- [ ] Angenommen ein Admin sperrt oder entsperrt eine Karte, wenn die Aktion ausgeführt wird, dann erhält der Kunde keine E-Mail (Betrugsfälle sollen nicht gewarnt werden)
- [ ] Angenommen ein Admin lässt das Begründungsfeld leer, wenn er eine Aktion ausführen will, dann ist die Aktion nicht möglich

### Neu ausstellen
- [ ] Angenommen eine Karte ist aktiv oder gesperrt und hat Guthaben, wenn ein Admin „Neu ausstellen“ wählt, Empfängername, E-Mail-Adresse und Begründung angibt und bestätigt, dann:
  - wird die alte Karte dauerhaft auf „ersetzt“ gesetzt, mit Guthaben 0 €
  - entsteht eine neue Karte mit neuem Code und genau dem Restguthaben
  - erhält der neue Empfänger die Geschenkkarten-E-Mail mit dem ursprünglichen Motiv und der ursprünglichen Nachricht
- [ ] Angenommen eine Karte wurde neu ausgestellt, wenn ein Admin eine der beiden Karten öffnet, dann ist die jeweils andere verlinkt
- [ ] Angenommen eine Karte wurde neu ausgestellt, wenn der Käufer ein Konto hat, dann sieht er dort den neuen Empfänger, aber nicht den Code
- [ ] Angenommen eine Karte hat 0 € Guthaben oder ist „ersetzt“ bzw. „widerrufen“, wenn ein Admin sie neu ausstellen will, dann ist das nicht möglich

### Widerruf des Geschenkkartenkaufs
- [ ] Angenommen ein Admin öffnet eine Karte, wenn er „Kauf widerrufen“ wählt, dann sieht er:
  - Kaufdatum und Tage seit dem Kauf
  - ob die 14-Tage-Frist noch läuft
  - den Erstattungsbetrag, also das aktuelle Restguthaben
- [ ] Angenommen die Frist läuft noch, wenn der Admin den Widerruf mit Begründung bestätigt, dann:
  - wird das Restguthaben auf das ursprüngliche Zahlungsmittel des Käufers erstattet
  - wird die Karte dauerhaft auf „widerrufen“ gesetzt, mit Guthaben 0 €
  - erhält der Käufer eine Bestätigungs-E-Mail mit dem Erstattungsbetrag
- [ ] Angenommen die 14-Tage-Frist ist abgelaufen, wenn der Admin den Widerruf trotzdem ausführen will, dann muss er ausdrücklich „Aus Kulanz“ bestätigen, und das wird im Verlauf vermerkt
- [ ] Angenommen das Restguthaben ist 0 €, wenn ein Admin den Kauf widerrufen will, dann ist das nicht möglich (es gibt nichts zu erstatten)
- [ ] Angenommen die Erstattung beim Zahlungsanbieter schlägt fehl, wenn der Admin bestätigt, dann bleibt die Karte unverändert und der Admin sieht eine verständliche Fehlermeldung

### Guthaben korrigieren
- [ ] Angenommen eine Karte ist aktiv oder gesperrt, wenn ein Admin „Guthaben korrigieren“ wählt, dann kann er einen Betrag gutschreiben oder abziehen und muss eine Begründung angeben
- [ ] Angenommen ein Admin will mehr abziehen, als Guthaben vorhanden ist, wenn er bestätigt, dann wird das abgelehnt und das Guthaben fällt nie unter 0 €
- [ ] Angenommen ein Admin will Guthaben gutschreiben, wenn er bestätigt, dann erscheint vorher ein Bestätigungsdialog mit dem Hinweis, dass das echtes Geld ist. Erst danach wird die Gutschrift gebucht
- [ ] Angenommen eine Gutschrift würde das Guthaben über 250 € bringen, wenn der Admin bestätigt, dann erscheint eine Warnung, die er ausdrücklich bestätigen muss

### Zu prüfen
- [ ] Angenommen eine Karte wird nach einer Rückbuchung automatisch gesperrt (PROJ-45), wenn das passiert, dann entsteht ein Fall in „Zu prüfen“ und eine E-Mail geht an support@lokaly.de
- [ ] Angenommen auf eine gesperrte Karte wird eine Erstattung gebucht (PROJ-46), wenn das passiert, dann entsteht ein Fall in „Zu prüfen“ und eine E-Mail geht an support@lokaly.de
- [ ] Angenommen eine Geschenkkarten-E-Mail an die beschenkte Person kann nicht zugestellt werden, wenn das gemeldet wird, dann entsteht ein Fall in „Zu prüfen“ und eine E-Mail geht an support@lokaly.de
- [ ] Angenommen ein Fall ist offen, wenn ein Admin ihn öffnet, dann sieht er den Grund, die betroffene Karte (verlinkt) und den Zeitpunkt
- [ ] Angenommen ein Admin hat den Fall bearbeitet, wenn er „Erledigt“ mit einer Notiz wählt, dann verschwindet der Fall aus der offenen Liste, bleibt aber unter „Erledigt“ mit Notiz und Admin-Name sichtbar
- [ ] Angenommen es gibt keine offenen Fälle, wenn ein Admin „Zu prüfen“ öffnet, dann sieht er „Alles erledigt – keine offenen Fälle“

### Übersicht und Export
- [ ] Angenommen ein Admin öffnet die Übersicht, wenn sie lädt, dann sieht er:
  - das offene Guthaben aller aktiven und gesperrten Karten zusammen
  - Anzahl und Betrag verkaufter und eingelöster Karten je Monat (letzte 12 Monate)
  - die Anzahl gesperrter Karten
- [ ] Angenommen ein Admin öffnet die Übersicht, wenn er die BaFin-Grenze ansieht, dann sieht er die verkaufte Summe der letzten 12 Monate im Verhältnis zu 1 Mio. €. Ab 800.000 € erscheint eine deutliche Warnung mit dem Hinweis, die BaFin-Anzeige vorzubereiten
- [ ] Angenommen ein Admin wählt einen Zeitraum, wenn er „CSV exportieren“ klickt, dann erhält er eine Datei mit allen Bewegungen im Zeitraum. Jede Zeile enthält:
  - Datum
  - Art
  - Betrag
  - Kartenkennung (letzte 4 Zeichen und interne Nummer)
  - Bestellnummer
  - Laden
  - Begründung
- [ ] Angenommen der Export enthält Bewegungen, wenn die Datei geöffnet wird, dann enthält sie keine vollständigen Codes und keine Zahlungsdaten

## Edge Cases
- **Zwei Admins bearbeiten dieselbe Karte gleichzeitig:** Jede Aktion arbeitet mit dem aktuellen Guthaben. Hat sich die Karte inzwischen geändert (z. B. eingelöst oder neu ausgestellt), wird die zweite Aktion abgelehnt und der aktuelle Stand gezeigt.
- **Kunde löst die Karte gerade ein, während der Admin sie neu ausstellt oder sperrt:** Nur eines von beidem greift. Das Guthaben wird nie doppelt verwendet und nie negativ.
- **Widerruf, nachdem schon ein Teil eingelöst wurde:** Erstattet wird nur das Restguthaben (Regel aus PROJ-45).
- **Widerruf einer bereits neu ausgestellten Karte:** Der Widerruf läuft über die neue Karte. Die Erstattung geht an das Zahlungsmittel des ursprünglichen Käufers.
- **Rückbuchung auf eine Karte, die schon neu ausgestellt wurde:** Die neue Karte wird ebenfalls automatisch gesperrt, weil das Geld aus derselben Zahlung stammt. Es entsteht ein Fall „Zu prüfen“.
- **Zahlungsmittel des Käufers existiert nicht mehr (Karte abgelaufen):** Das regelt der Zahlungsanbieter. Schlägt die Erstattung fehl, bleibt die Karte unverändert (siehe oben) und der Admin klärt die Erstattung außerhalb des Systems.
- **Admin sucht nach einer E-Mail-Adresse mit sehr vielen Karten (Firmenkunde):** Die Ergebnisliste ist seitenweise und nach Kaufdatum sortiert.
- **Gesperrte Karte ist im Konto einer Person gespeichert:** Sie bleibt dort sichtbar, mit Status „gesperrt“.
- **Admin-Konto wird übernommen:** Ohne vollständigen Code kann der Angreifer keine Guthaben einlösen. Neu ausgestellte Karten und Gutschriften bleiben im Verlauf mit Admin-Name sichtbar und lassen sich nachvollziehen.
- **Export über einen sehr langen Zeitraum:** Der Export klappt auch bei vielen tausend Bewegungen und bricht nicht ab.

## Technical Requirements (optional)
- **Plattform:** nur Web (Admin-Panel), Desktop zuerst.
- **Zugriff:** nur Rolle `admin` mit Zwei-Faktor. Die Rechte prüft der Server, nicht nur die Oberfläche.
- **Unveränderlicher Verlauf:** Bewegungen und Admin-Aktionen lassen sich nicht nachträglich ändern oder löschen, auch nicht von Admins.
- **Codes:** Weder Oberfläche noch Export noch Protokolle zeigen einen vollständigen Code. Die Suche per vollständigem Code ist trotzdem möglich.
- **Geld:** Gutschriften, Abzüge, Neuausstellungen und Widerrufe halten die Regel „nie unter 0 €, nie doppelt“ ein (wie PROJ-46).

## Open Questions
- [ ] **Steuerberater:** Welche Spalten braucht der CSV-Export genau? Reicht CSV, oder braucht er ein bestimmtes Format (z. B. DATEV)?
- [ ] **Steuerberater:** Wie werden Kulanz-Gutschriften verbucht (Marketingkosten)? Zählen sie zur BaFin-Grenze?
- [ ] **Anwalt:** Ist die Regel richtig, dass ein Widerruf nach Ablauf der Frist nur aus Kulanz und mit Restguthaben geht?
- [ ] **Anwalt:** Darf LOKALY eine Karte bei Betrugsverdacht ohne Benachrichtigung sperren? Was muss in die Geschenkkarten-AGB?

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Admins dürfen Guthaben von Hand korrigieren, nur mit Pflicht-Begründung, Bestätigung und unveränderlichem Verlauf | Kulanz und Fehlerkorrektur sind im Support nötig; Begründung und Verlauf machen jeden Eingriff nachvollziehbar | 2026-12-09 |
| Admins sehen nie den vollständigen Code, nur die letzten 4 Zeichen | Selbst ein übernommenes Admin-Konto kann keine Guthaben stehlen; wer einen neuen Code braucht, bekommt eine neu ausgestellte Karte | 2026-12-09 |
| Suche über vollständigen Code, letzte 4 Zeichen, E-Mail-Adresse oder Bestellnummer | Deckt die üblichen Supportfälle ab, ohne Codes anzuzeigen | 2026-12-09 |
| Übersicht mit offenem Guthaben, Verkäufen/Einlösungen je Monat, gesperrten Karten, BaFin-Grenze (Warnung ab 800.000 €) und CSV-Export | Offene Guthaben sind Kundengeld (Buchhaltung, Steuerberater); die BaFin-Grenze muss rechtzeitig auffallen | 2026-12-09 |
| Liste „Zu prüfen“ plus E-Mail an die Admin-Adresse bei neuen Fällen | Rückbuchungen und unzustellbare Karten dürfen nicht unbemerkt bleiben | 2026-12-09 |
| Neu ausstellen statt Adresse ändern: alte Karte wird „ersetzt“, neue Karte mit neuem Code | Der alte Code könnte schon bei jemandem liegen; so wird er sicher wertlos | 2026-12-09 |
| Sperren und Entsperren lösen keine Kunden-E-Mail aus | Bei Betrugsverdacht soll der Täter nicht gewarnt werden | 2026-12-09 |
| Widerruf nach Ablauf von 14 Tagen nur ausdrücklich „aus Kulanz“ | Die Frist ist im System sichtbar; Ausnahmen bleiben möglich, sind aber markiert | 2026-12-09 |
| Alle Admins haben dieselben Rechte; keine Vier-Augen-Freigabe | Zum Start gibt es nur den Gründer als Admin; nachrüstbar | 2026-12-09 |
| Bei Rückbuchung wird auch eine neu ausgestellte Folgekarte gesperrt | Das Guthaben stammt aus derselben angefochtenen Zahlung | 2026-12-09 |
| Hinweise auf neue Fälle gehen an support@lokaly.de | Gründerentscheidung; dort laufen auch die übrigen Supportanfragen zusammen | 2026-12-09 |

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
