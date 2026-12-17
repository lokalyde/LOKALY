# PROJ-8: Versand- und Abholoptionen pro Shop

## Status: Planned
**Created:** 2026-12-17
**Last Updated:** 2026-12-17

## Dependencies
- Requires: PROJ-7 (Ladenseite bearbeiten) – neuer Bereich im Laden-Editor (Web und App), Ladenadresse, Öffnungs- und Sonderzeiten, Regeln zum Veröffentlichen
- Wird genutzt von: PROJ-10 (jedes Produkt bekommt eine DHL-Stufe), PROJ-12 (öffentliche Ladenseite zeigt Versand und Abholung), PROJ-13 (Filter „Abholung möglich“), PROJ-14 (Warenkorb: Liefer-/Abholwahl, Versandkosten), PROJ-15 (Checkout), PROJ-16 (abholbereit, Abholfrist), PROJ-17 (Click & Collect)

## Zusammenfassung
Jede Verkäufer:in legt in ihrem Laden-Editor fest, ob sie **verschickt**, **Abholung im Laden** anbietet oder beides. Versandkosten beruhen immer auf **genau den DHL-Preisen**: Jedes Produkt bekommt später (PROJ-10) eine DHL-Stufe. Wie bei Etsy wird **pro Laden** einmal voll berechnet: Das Produkt mit der teuersten Stufe kostet den vollen DHL-Preis, jedes weitere Produkt aus demselben Laden nur einen kleinen Zuschlag, den die Verkäufer:in festlegt (Standard 0 €). Bestellt eine Kundin aus mehreren Läden, kommen mehrere Pakete, also zahlt sie den Versand je Laden. Die Verkäufer:in kann **versandkostenfrei ab einem Bestellwert** anbieten. Verschickt wird nur innerhalb Deutschlands. Für Versand gibt sie an, wie schnell sie versandfertig ist, für Abholung, wie schnell die Ware bereitliegt und wie lange sie liegen bleibt.

## User Stories
- Als **Verkäufer:in** möchte ich festlegen, ob ich verschicke, Abholung anbiete oder beides, damit Kund:innen nur bestellen können, was ich auch leisten kann.
- Als **Verkäufer:in** möchte ich mich nicht um Versandpreise kümmern müssen, weil LOKALY automatisch die aktuellen DHL-Preise nutzt.
- Als **Kund:in** möchte ich für mehrere Produkte aus demselben Laden nicht mehrfach den vollen Versand zahlen, weil sie in einem Paket kommen.
- Als **Verkäufer:in** möchte ich einen kleinen Zuschlag für jedes weitere Produkt festlegen können, falls ein größeres Paket oder mehr Verpackung nötig wird.
- Als **Verkäufer:in** möchte ich versandkostenfreie Lieferung ab einem Bestellwert anbieten, damit Kund:innen mehr auf einmal bestellen.
- Als **Verkäufer:in** möchte ich angeben, wie schnell ich versandfertig bin bzw. wann die Ware abholbereit ist, damit Kund:innen wissen, woran sie sind.
- Als **Verkäufer:in** möchte ich einen Hinweis zur Abholung geben (z. B. „Bitte an der Werkstatt-Tür klingeln“), damit die Abholung reibungslos klappt.
- Als **Kund:in** möchte ich vor dem Kauf sehen, was der Versand kostet, wie lange er dauert und ob ich im Laden abholen kann.

## Out of Scope
- DHL-Stufe pro Produkt festlegen, alkoholische Produkte markieren → **PROJ-10**
- Anzeige auf der öffentlichen Ladenseite → **PROJ-12**; Filter „Abholung möglich“ → **PROJ-13**
- Berechnung im Warenkorb und Checkout, Wahl Versand/Abholung durch Kund:innen → **PROJ-14/15** (hier nur die Regeln)
- Status „abholbereit“, Ablauf der Abholfrist, Versandstatus, Sendungsnummer → **PROJ-16**; Abholung per QR-Code → **PROJ-17**
- Versandmarken über DHL erstellen oder buchen (DHL hat dafür eine Schnittstelle; mögliches späteres Feature, z. B. zusammen mit PROJ-16)
- Andere Versanddienste (Hermes, DPD, GLS, eigene Kurierfahrten, lokale Lieferung)
- Versand ins Ausland (EU, Schweiz)
- Eigene Preise der Verkäufer:in für die DHL-Stufen, Geschäftskundenpreise (einzige Ausnahme: Zuschlag für jedes weitere Produkt)
- Gemeinsamer Versand mehrerer Läden in einem Paket
- Ausweis-Upload zur einmaligen Altersprüfung im Kundenkonto → eigenes Feature (siehe Open Questions)
- Abholung an einem anderen Ort als der Ladenadresse, Abhol-Zeitfenster buchen

## Acceptance Criteria

### Bereich im Laden-Editor
- [ ] Angenommen eine freigegebene Verkäufer:in mit aktivem Zugang öffnet den Laden-Editor (Web oder App), wenn sie die Übersicht ansieht, dann gibt es einen Bereich „Versand und Abholung“ mit einer kurzen Zusammenfassung (z. B. „Versand (DHL) und Abholung“, „Nur Abholung“) bzw. „Fehlt noch“
- [ ] Angenommen der Bereich wird zum ersten Mal geöffnet, wenn er erscheint, dann sind Versand und Abholung aus, und es gibt keine Vorbelegung
- [ ] Angenommen die Verkäufer:in ändert etwas und speichert, wenn das gelingt, dann zeigt die Übersicht den neuen Stand, bei einem veröffentlichten Laden gilt er sofort für neue Bestellungen
- [ ] Angenommen es gibt ungespeicherte Änderungen, wenn sie den Bereich verlassen will, dann wird sie gefragt, ob sie die Änderungen verwerfen möchte (wie in PROJ-7)
- [ ] Angenommen der Zugang ist gesperrt oder eine andere Person will den Bereich ändern, wenn gespeichert wird, dann wird das verweigert (wie in PROJ-7)

### Versand
- [ ] Angenommen die Verkäufer:in schaltet „Versand mit DHL“ an, wenn sie den Bereich ansieht, dann sieht sie die DHL-Stufen mit den aktuellen DHL-Preisen nur zur Information (nicht änderbar) und den Hinweis „Du legst bei jedem Produkt fest, in welcher Größe es verschickt wird. Kund:innen zahlen genau den DHL-Preis pro Produkt.“
- [ ] Angenommen Versand ist an, wenn sie speichert, dann ist „Versandfertig in … bis … Werktagen“ Pflicht (ganze Zahlen von 1 bis 10, „bis“ nicht kleiner als „von“)
- [ ] Angenommen Versand ist an, wenn Kund:innen später die Lieferzeit sehen, dann wird sie als Versandfertig-Zeit plus DHL-Laufzeit (1–2 Werktage) angezeigt, z. B. „versandfertig in 1–2 Werktagen“ → „Lieferung in 2–4 Werktagen“
- [ ] Angenommen Versand ist an, wenn die Verkäufer:in „Jedes weitere Produkt“ einträgt, dann ist ein Betrag von 0 bis 5 € erlaubt (Euro mit Cent, Standard 0 €), mit Hinweis „Das teuerste Produkt kostet den DHL-Preis, jedes weitere aus deinem Laden nur diesen Betrag.“
- [ ] Angenommen Versand ist an, wenn die Verkäufer:in „Versandkostenfrei ab“ einschaltet, dann ist ein Betrag zwischen 10 und 500 € Pflicht (Euro mit Cent); Standard ist aus
- [ ] Angenommen Versand ist an, wenn sie den Bereich ansieht, dann steht dort „Wir liefern zurzeit nur innerhalb Deutschlands.“

### Regeln für Versandkosten (umgesetzt in PROJ-14/15)
- [ ] Angenommen eine Bestellung enthält mehrere Produkte eines Ladens, wenn die Versandkosten dieses Ladens berechnet werden, dann kostet das Produkt mit der teuersten DHL-Stufe den vollen DHL-Preis, und jedes weitere Stück aus diesem Laden kostet nur den Zuschlag „Jedes weitere Produkt“ – egal ob es ein anderes Produkt oder ein weiteres Stück desselben Produkts ist (z. B. 1 × Vase in Paket 2 kg + 1 × Schale in Päckchen M + 2 × Tasse in Päckchen S bei 1 € Zuschlag = DHL-Preis Paket 2 kg + 3 €)
- [ ] Angenommen eine Bestellung enthält Produkte aus mehreren Läden, wenn die Versandkosten berechnet werden, dann wird jeder Laden für sich berechnet (eigenes Paket), und die Kundin sieht die Versandkosten getrennt je Laden; die Summe ist der gesamte Versand
- [ ] Angenommen „Versandkostenfrei ab“ ist an, wenn der Warenwert dieses Ladens in der Bestellung den Betrag erreicht oder übersteigt, dann kostet der Versand aus diesem Laden 0 €, einschließlich eines Zuschlags für die Altersprüfung
- [ ] Angenommen eine Bestellung enthält ein als alkoholisch markiertes Produkt (PROJ-10) und wird verschickt, wenn die Versandkosten berechnet werden, dann kommt einmal pro Laden der DHL-Zuschlag für die Altersprüfung zum exakten DHL-Preis hinzu
- [ ] Angenommen DHL ändert seine Preise, wenn der neue Preis gilt, dann nutzen alle Läden ihn automatisch für neue Bestellungen; schon bezahlte Bestellungen behalten ihren Preis
- [ ] Angenommen die Lieferadresse liegt nicht in Deutschland, wenn bestellt werden soll, dann ist Versand nicht möglich (Hinweis „Wir liefern zurzeit nur innerhalb Deutschlands.“)

### Abholung
- [ ] Angenommen die Verkäufer:in schaltet „Abholung im Laden“ an, wenn sie den Bereich ansieht, dann sieht sie Adresse und Öffnungszeiten aus ihrer Ladenseite (nur lesend, mit Link zum jeweiligen Bereich) und den Hinweis, dass Abholung für Kund:innen kostenlos ist
- [ ] Angenommen Abholung ist an, wenn sie speichert, dann ist „Abholbereit meist“ Pflicht (Auswahl: „am selben Tag“, „nach 1 Werktag“ … „nach 10 Werktagen“)
- [ ] Angenommen Abholung ist an, wenn sie speichert, dann ist die Abholfrist Pflicht (3 bis 14 Tage nach „abholbereit“, vorbelegt mit 7)
- [ ] Angenommen Abholung ist an, wenn sie einen Hinweis zur Abholung einträgt, dann sind höchstens 200 Zeichen erlaubt; er wird als reiner Text gespeichert

### Pflicht und Veröffentlichen
- [ ] Angenommen weder Versand noch Abholung ist an, wenn die Verkäufer:in die Übersicht ansieht, dann steht „Versand und Abholung“ unter „Fehlt noch“, und „Laden veröffentlichen“ ist gesperrt
- [ ] Angenommen der Laden ist veröffentlicht und nur eine Option ist an, wenn sie diese abschalten will, dann wird das verweigert mit „Ein veröffentlichter Laden braucht Versand oder Abholung.“
- [ ] Angenommen ein Laden war schon vor PROJ-8 veröffentlicht, wenn PROJ-8 live geht, dann bleibt er veröffentlicht und zeigt „Fehlt noch: Versand und Abholung“, bis eine Option eingerichtet ist

### App
- [ ] Angenommen die Verkäufer:in nutzt die App, wenn sie den Reiter „Laden“ öffnet, dann hat sie denselben Bereich mit denselben Regeln wie im Web, und Änderungen auf einem Gerät sind auf dem anderen nach dem Neuladen sichtbar

## Edge Cases
- **DHL-Preise nicht abrufbar** (Schnittstelle gestört): Es gelten die zuletzt bekannten Preise; der Bereich zeigt sie weiter an. Bestellungen werden dadurch nicht blockiert.
- **DHL ändert Preise, während jemand im Warenkorb ist:** Maßgeblich ist der Preis beim Bezahlen; ändert er sich vorher, sieht die Kundin den neuen Preis vor dem Kauf (Details PROJ-14/15).
- **Verkäufer:in ändert Versand oder Abholung, während Bestellungen laufen:** Laufende Bestellungen behalten ihre Versandart, Kosten, Lieferzeit und Abholfrist; die Änderung gilt nur für neue Bestellungen.
- **Abholung an, aber Laden hat im Moment Urlaub (Sonderzeiten aus PROJ-7):** Abholung bleibt möglich; Kund:innen sehen den Urlaub (PROJ-12/14). Die Abholfrist beginnt erst mit „abholbereit“ (PROJ-16).
- **Abholung an, aber keine Öffnungszeiten eingetragen:** Speichern geht; der Bereich zeigt den Hinweis „Trag deine Öffnungszeiten ein, damit Kund:innen wissen, wann sie abholen können.“ mit Link.
- **Mehrere Läden, nur einer versandkostenfrei:** Die Grenze gilt je Laden; der andere Laden berechnet seinen Versand normal.
- **Das teuerste Produkt kommt mehrfach vor (z. B. 3 × dieselbe Vase):** Das erste Stück kostet den vollen DHL-Preis, die beiden weiteren je den Zuschlag.
- **Versandkostenfrei ab, aber Bestellung enthält Alkohol:** Auch der Zuschlag für die Altersprüfung entfällt (die Verkäufer:in trägt ihn).
- **Nur Abholung, aber Kundin wohnt weit weg:** Bestellung ist trotzdem möglich; die Kundin muss vor dem Kauf deutlich sehen „Nur Abholung in <Ort>“ (PROJ-14).
- **Gleichzeitig auf zwei Geräten bearbeitet:** wie in PROJ-7 („Dieser Bereich wurde inzwischen geändert“, neuen Stand laden oder trotzdem speichern).
- **Verkäufer:in schaltet Versand ab, es gibt aber Produkte mit DHL-Stufe:** Die Stufen bleiben am Produkt gespeichert, die Produkte sind dann nur zur Abholung bestellbar; schaltet sie Versand wieder an, gilt alles wie vorher.

## Technical Requirements (optional)
- Gleiche Regeln in Web und App, geprüft auf dem Server (nicht nur in der Oberfläche)
- DHL-Preise kommen über eine Schnittstelle von DHL / Deutsche Post (Voraussetzung, siehe Open Questions)
- Geldbeträge in Euro mit Cent, keine Rundungsfehler

## Open Questions
- [ ] **Voraussetzung:** Gibt es eine offizielle DHL-/Deutsche-Post-Schnittstelle, die aktuelle Privatkunden-Preise liefert? Gründer-Entscheidung: nur mit Schnittstelle. Falls es keine gibt → `/refine PROJ-8` (Alternative z. B. zentrale Preisliste von LOKALY gepflegt). Hinweis des Gründers: DHL bietet mindestens eine Schnittstelle zum Erstellen von Versandmarken mit ausführlicher Dokumentation und Zugangsschlüsseln (DHL-Entwicklerportal). `/architecture` prüft, ob sie oder eine andere DHL-Schnittstelle auch die Privatkunden-Preise liefert.
- [ ] Welche DHL-/Post-Produkte genau als Stufen (z. B. Kleinpaket/Warensendung, Päckchen S, Päckchen M, Paket 2/5/10/31,5 kg)? Abhängig davon, was die Schnittstelle liefert
- [ ] Preis und Name des DHL-Zusatzservice für die Altersprüfung (ab 16 / ab 18, z. B. Bier/Wein vs. Spirituosen) – ein Zuschlag für alles oder je nach Produkt?
- [ ] **Neues Feature vorschlagen:** einmalige Altersprüfung im Kundenkonto per Ausweis/Reisepass/amtlichem Dokument, danach Alkoholkauf ohne erneute Prüfung. Rechtlich zu klären: ersetzt das beim Versand die Altersprüfung an der Haustür (Jugendschutzgesetz, Versandhandel)? Darf/soll die Ausweiskopie gespeichert werden (DSGVO, Personalausweisgesetz) oder besser ein Dienst zur Altersprüfung? Bis dahin gilt im Versand immer der DHL-Zuschlag.
- [ ] Rechtstexte: Lieferzeitangabe und Versandkosten-Hinweis passend zu PROJ-26 (AGB) formulieren

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Versandkosten über DHL-Stufen (Paketgrößen) statt Pauschale | Gründerentscheidung: realistische Kosten statt Mischkalkulation | 2026-12-17 |
| Stufen und Preise exakt nach DHL, Verkäufer:in kann Preise nicht ändern | Gründerentscheidung: einheitlich, transparent, kein Pflegeaufwand für Händler | 2026-12-17 |
| Preise nur über DHL-Schnittstelle, keine von LOKALY gepflegte Liste | Gründerentscheidung: kein manueller Pflegeaufwand; falls keine Schnittstelle existiert, wird neu entschieden | 2026-12-17 |
| Mehrere Produkte eines Ladens wie bei Etsy: teuerste Stufe zum vollen DHL-Preis, jedes weitere Stück nur Zuschlag (0–5 €, Standard 0 €, einer pro Laden) | Gründerentscheidung nach Vergleich mit Etsy: eine Lieferung soll nicht mehrfach voll kosten; der Zuschlag deckt größeres Paket/Verpackung (zuerst „pro Produkt einzeln“ gewählt, verworfen) | 2026-12-17 |
| Mehrere Läden: Versand je Laden getrennt berechnet und angezeigt | Jeder Laden verschickt sein eigenes Paket (z. B. Lübeck und Eutin); so macht es auch Etsy | 2026-12-17 |
| „Versandkostenfrei ab“ optional (10–500 €), deckt auch den Alterszuschlag | Ausgleich für teure Summen bei mehreren Produkten; für Kund:innen einfach: „frei“ heißt ganz frei | 2026-12-17 |
| Nur Lieferung innerhalb Deutschlands | Ausland bringt andere Preise, Zoll und Umsatzsteuer-Regeln; Touristen kommen überwiegend aus Deutschland | 2026-12-17 |
| Keine Stufen an-/abschalten im Laden; Stufe wird pro Produkt gewählt (PROJ-10) | Weniger Einstellungen; jede Stufe ist nur relevant, wenn ein Produkt sie nutzt | 2026-12-17 |
| Lieferzeit als „versandfertig in X–Y Werktagen“ + DHL-Laufzeit 1–2 Werktage | Lieferzeitangabe ist im deutschen Onlinehandel Pflicht; einheitlich und verständlich | 2026-12-17 |
| Abholung: an/aus, „abholbereit meist“, Abholfrist 3–14 Tage (Standard 7), Hinweis bis 200 Zeichen | Gründerentscheidung inkl. Bereitstellungszeit; Ort und Zeiten kommen aus PROJ-7, keine doppelte Pflege | 2026-12-17 |
| Abholung immer kostenlos, nur an der Ladenadresse | Jeder Laden hat ein Ladengeschäft; einfach für Kund:innen | 2026-12-17 |
| Mindestens eine Option ist Pflicht zum Veröffentlichen; letzte Option lässt sich bei veröffentlichtem Laden nicht abschalten | Ein veröffentlichter Laden ohne Versand und Abholung wäre nicht bestellbar; gleiche Logik wie beim letzten Foto in PROJ-7 | 2026-12-17 |
| Alkohol im Versand: DHL-Zuschlag für Altersprüfung einmal pro Laden und Bestellung; Ausweis-Prüfung im Konto als eigenes Feature | Gründer möchte beides; der Ausweis-Weg braucht rechtliche Klärung und betrifft das Kundenkonto, nicht den Laden | 2026-12-17 |
| Änderungen gelten nur für neue Bestellungen | Kund:innen bekommen, was beim Kauf galt | 2026-12-17 |

### Technical Decisions
| Decision | Rationale | Date |
|----------|-----------|------|

---

## Tech Design (Solution Architect)
_To be added by /architecture_

## QA Test Results
_To be added by /qa_

## Deployment
_To be added by /deploy_
