# PROJ-8: Versand- und Abholoptionen pro Shop

## Status: Deployed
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
- [ ] Angenommen Versand ist an, wenn die Verkäufer:in „Kleine Produkte als Warensendung verschicken“ einschaltet (Standard: aus), dann gibt es zusätzlich die günstigste Stufe „Warensendung“ (Deutsche Post, bis 1 kg und 35 × 25 × 5 cm) mit dem Hinweis „Günstiger, aber ohne Sendungsverfolgung und ohne Haftung bei Verlust.“
- [ ] Angenommen „Warensendung“ ist an, wenn für ein Produkt die Stufe bestimmt wird (PROJ-10), dann wird Warensendung gewählt, sofern das Produkt hineinpasst und nicht alkoholisch ist; sonst die nächste DHL-Stufe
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
- **Warensendung und Alkohol:** Alterssichtprüfung gibt es nur bei Päckchen und Paket. Alkoholische Produkte werden nie als Warensendung berechnet, sondern mindestens als Päckchen S.
- **Warensendung an, Bestellung mit Warensendung- und Paket-Produkten:** Es gilt die Etsy-Regel: teuerste Stufe (Paket) voll, Warensendung-Produkt nur als Zuschlag.
- **Warensendung-Preis nicht verfügbar** (Zugang zur Deutsche-Post-Schnittstelle fehlt oder gestört): Der Schalter ist ausgegraut mit Hinweis; betroffene Produkte werden als Päckchen S berechnet.
- **Versandkostenfrei ab, aber Bestellung enthält Alkohol:** Auch der Zuschlag für die Altersprüfung entfällt (die Verkäufer:in trägt ihn).
- **Nur Abholung, aber Kundin wohnt weit weg:** Bestellung ist trotzdem möglich; die Kundin muss vor dem Kauf deutlich sehen „Nur Abholung in <Ort>“ (PROJ-14).
- **Gleichzeitig auf zwei Geräten bearbeitet:** wie in PROJ-7 („Dieser Bereich wurde inzwischen geändert“, neuen Stand laden oder trotzdem speichern).
- **Verkäufer:in schaltet Versand ab, es gibt aber Produkte mit DHL-Stufe:** Die Stufen bleiben am Produkt gespeichert, die Produkte sind dann nur zur Abholung bestellbar; schaltet sie Versand wieder an, gilt alles wie vorher.

## Technical Requirements (optional)
- Gleiche Regeln in Web und App, geprüft auf dem Server (nicht nur in der Oberfläche)
- DHL-Preise kommen über eine Schnittstelle von DHL / Deutsche Post (Voraussetzung, siehe Open Questions)
- Geldbeträge in Euro mit Cent, keine Rundungsfehler

## Open Questions
- [x] **Voraussetzung (geklärt 2026-12-17):** Ja – der Produktkatalog von „DHL Parcel DE Private Shipping“ liefert Bruttopreise, Höchstgewicht/-maße und Zusatzservices (Testzugang geprüft). Ursprüngliche Frage: Gibt es eine offizielle DHL-/Deutsche-Post-Schnittstelle, die aktuelle Privatkunden-Preise liefert? Gründer-Entscheidung: nur mit Schnittstelle. Falls es keine gibt → `/refine PROJ-8` (Alternative z. B. zentrale Preisliste von LOKALY gepflegt). Hinweis des Gründers: DHL bietet mindestens eine Schnittstelle zum Erstellen von Versandmarken mit ausführlicher Dokumentation und Zugangsschlüsseln (DHL-Entwicklerportal). `/architecture` prüft, ob sie oder eine andere DHL-Schnittstelle auch die Privatkunden-Preise liefert.
  - **Recherche 2026-12-17 (/architecture):** Für DHL Paket/Päckchen gibt es keine dokumentierte Preis-Schnittstelle. „Parcel DE Shipping“ (Versandmarken für Geschäftskunden) liefert nur Etikett und Sendungsnummer, keinen Preis, und rechnet über den Geschäftskundenvertrag ab. Die „Products API“ (Internetmarke) liefert Preise nur für Briefprodukte. **Kandidat:** „DHL Parcel DE Private Shipping“ (Privatkunden-Versand für Plattformen) hat einen Produktkatalog (täglich abrufen); ob er Preise enthält, ist nicht dokumentiert.
  - **Nächster Schritt (Gründer):** Registrierung im DHL-Entwicklerportal, Testzugang für „DHL Parcel DE Private Shipping“; dann prüfen, ob der Katalog Päckchen/Paket mit Preisen liefert. Danach `/architecture PROJ-8` fortsetzen. Fallback, falls nein: zentrale Preisliste, die der Gründer einmal im Jahr im Admin-Panel pflegt (Gründer muss zustimmen).
- [ ] Bei DHL nachfragen (Anfrage über das Kontaktformular gestellt am 2026-12-18, inkl. Frage zu den „PS“-Preisen; Antwort ausstehend): Darf LOKALY den Katalog von „Private Shipping“ nutzen, um Käufer:innen Versandkosten anzuzeigen, und dürfen gewerbliche Verkäufer:innen später darüber Versandmarken zu Privatkundenpreisen erstellen? (In den gefundenen Bedingungen kein Verbot für Gewerbetreibende, nur Weiterverkauf von Marken verboten; nicht ausdrücklich bestätigt.)
- [x] (geklärt, siehe Tech Design) Welche DHL-/Post-Produkte genau als Stufen (z. B. Kleinpaket/Warensendung, Päckchen S, Päckchen M, Paket 2/5/10/31,5 kg)? Abhängig davon, was die Schnittstelle liefert
- [x] (geklärt: Service „ASP“ Alterssichtprüfung ab 16/18, ein Preis, im Test 1,99 €) Preis und Name des DHL-Zusatzservice für die Altersprüfung (ab 16 / ab 18, z. B. Bier/Wein vs. Spirituosen) – ein Zuschlag für alles oder je nach Produkt?
- [ ] **Neues Feature vorschlagen:** einmalige Altersprüfung im Kundenkonto per Ausweis/Reisepass/amtlichem Dokument, danach Alkoholkauf ohne erneute Prüfung. Rechtlich zu klären: ersetzt das beim Versand die Altersprüfung an der Haustür (Jugendschutzgesetz, Versandhandel)? Darf/soll die Ausweiskopie gespeichert werden (DSGVO, Personalausweisgesetz) oder besser ein Dienst zur Altersprüfung? Bis dahin gilt im Versand immer der DHL-Zuschlag.
- [ ] Die günstigeren Varianten im Katalog mit Kürzel „PS“ (z. B. Paket 2 kg 5,99 € statt 6,19 €): Was ist die Bedingung (vermutlich Einlieferung an Packstation/Paketshop)? Bis zur Klärung gelten die Standardpreise
- [ ] Der Katalog weist für nationale Päckchen/Pakete 0 % MwSt aus. Wie wird Versand auf der Rechnung der Verkäufer:in besteuert (folgt die Umsatzsteuer der Ware)? → steuerlich klären vor PROJ-15
- [ ] Zugang zur **Deutsche Post INTERNETMARKE / Products API** beantragen (Formular deutschepost.de/formular-ima, Portokasse nötig, Freischaltung bis 24 h), um den Warensendung-Preis abzurufen. Bis dahin bleibt die Warensendung-Option ausgegraut
- [x] Livezugang („Production (Europe)“) für Private Shipping bei DHL freigeschaltet (2026-12-18, sofort aktiviert; derselbe Schlüssel wie im Test)
- [ ] Beim Live-Start (eigenes Live-Projekt) prüfen, ob die Livepreise den Testpreisen entsprechen (erster Abruf mit `DHL_API_ENV=production`)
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
| DHL-Stufe eines Produkts wird automatisch aus Gewicht und Maßen (verpackt) bestimmt, die in PROJ-10 eingetragen werden | Gründeridee: weniger Fehler als eine Auswahl von Hand; Verkäufer:innen kennen Gewicht und Größe | 2026-12-17 |
| Keine Stufen an-/abschalten im Laden; Stufe wird pro Produkt gewählt (PROJ-10) | Weniger Einstellungen; jede Stufe ist nur relevant, wenn ein Produkt sie nutzt | 2026-12-17 |
| Lieferzeit als „versandfertig in X–Y Werktagen“ + DHL-Laufzeit 1–2 Werktage | Lieferzeitangabe ist im deutschen Onlinehandel Pflicht; einheitlich und verständlich | 2026-12-17 |
| Abholung: an/aus, „abholbereit meist“, Abholfrist 3–14 Tage (Standard 7), Hinweis bis 200 Zeichen | Gründerentscheidung inkl. Bereitstellungszeit; Ort und Zeiten kommen aus PROJ-7, keine doppelte Pflege | 2026-12-17 |
| Warensendung (Deutsche Post, Umschlag bis 1 kg/5 cm) als freiwillige günstigste Stufe, Standard aus | Gründerentscheidung: kleine Produkte (Schmuck, Karten) günstig verschicken; bewusst einschalten, weil ohne Sendungsverfolgung und Haftung; Maxibrief entfällt ab 2027 | 2026-12-17 |
| Abholung immer kostenlos, nur an der Ladenadresse | Jeder Laden hat ein Ladengeschäft; einfach für Kund:innen | 2026-12-17 |
| Mindestens eine Option ist Pflicht zum Veröffentlichen; letzte Option lässt sich bei veröffentlichtem Laden nicht abschalten | Ein veröffentlichter Laden ohne Versand und Abholung wäre nicht bestellbar; gleiche Logik wie beim letzten Foto in PROJ-7 | 2026-12-17 |
| Alkohol im Versand: DHL-Zuschlag für Altersprüfung einmal pro Laden und Bestellung; Ausweis-Prüfung im Konto als eigenes Feature | Gründer möchte beides; der Ausweis-Weg braucht rechtliche Klärung und betrifft das Kundenkonto, nicht den Laden | 2026-12-17 |
| Änderungen gelten nur für neue Bestellungen | Kund:innen bekommen, was beim Kauf galt | 2026-12-17 |

### Technical Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| DHL-Preise aus dem Produktkatalog von „DHL Parcel DE Private Shipping“ (Testzugang geprüft: Bruttopreise, Maße, Services) | Einzige DHL-Schnittstelle mit Privatkundenpreisen; „Parcel DE Shipping“ liefert keine Preise, „Products API“ nur Briefprodukte | 2026-12-17 |
| Zentrale Preisliste mit Verlauf, täglich von einem Supabase-Hintergrund-Dienst aktualisiert | DHL empfiehlt tägliches Zwischenspeichern; schnell, ausfallsicher; Schlüssel bleibt auf dem Server | 2026-12-17 |
| Warensendung über die Products API der Deutschen Post (zweite Anbindung, eigener Zugang mit Portokasse) | Briefprodukte stehen nicht im DHL-Katalog; die Products API liefert Preise mit Gültigkeitsdatum | 2026-12-17 |
| Sieben Stufen: Päckchen S/M, Paket 2/5/10/20/31,5 kg (Standardpreise, ohne PS-, Express-, XS-Varianten) | Deckt alle normalen Sendungen ab; PS-Bedingungen ungeklärt, Express zu teuer, XS ohne Sendungsverfolgung | 2026-12-17 |
| Stufe = günstigste, in die Gewicht und Maße (gedreht verglichen) passen | Automatisch und nachvollziehbar; Maße kommen aus dem DHL-Katalog | 2026-12-17 |
| Versandrechnung als gemeinsamer, getesteter Baustein (shared) | Web, App und Bezahlung rechnen gleich | 2026-12-17 |
| Beträge in Cent | Keine Rundungsfehler | 2026-12-17 |
| Neuer Bereich im PROJ-7-Editor, gleiche Speichern-/Konflikt-/Sperr-Logik | Wiederverwendung, einheitliche Bedienung | 2026-12-17 |

---

## Tech Design (Solution Architect)

### Überblick
Die Verkäufer:in stellt Versand und Abholung im Laden-Editor ein, als **neuer 13. Bereich „Versand und Abholung“** (Web und App), nach demselben Muster wie die übrigen Bereiche aus PROJ-7: dieselben Datenbank-Funktionen prüfen bei jedem Speichern Inhaber:in, aktiven Zugang und alle Regeln.

Die DHL-Preise holt LOKALY **einmal täglich automatisch** aus dem Produktkatalog von **„DHL Parcel DE Private Shipping“**, den Preis der **Warensendung** aus der **„Products API“ der Deutschen Post** (Briefprodukte), und speichert sie in einer **zentralen DHL-Preisliste**. Alle Läden, der spätere Warenkorb und die App lesen nur diese Liste – nie direkt bei DHL. Fällt DHL einmal aus, gelten einfach die zuletzt gespeicherten Preise.

Die **Berechnung der Versandkosten** (teuerste Stufe voll, jedes weitere Stück Zuschlag, Gratis-Grenze, Alterssichtprüfung) und die **Wahl der Stufe aus Gewicht und Maßen** werden jetzt schon als gemeinsame Rechenregel für Web, App und Server gebaut und getestet. Benutzt werden sie ab PROJ-10 (Produkte) und PROJ-14/15 (Warenkorb, Checkout).

### A) Bildschirme und Bausteine

```
Laden-Editor (Web und App), Übersicht
+-- neue Karte „Versand und Abholung“ (Gruppe „Verkauf“)
|   Zusammenfassung: „Versand (DHL) und Abholung“ / „Nur Versand“ / „Nur Abholung“ / „Fehlt noch“
+-- „Fehlt noch“-Liste und „Laden veröffentlichen“ berücksichtigen den neuen Pflichtbereich

Bereich „Versand und Abholung“
+-- Abschnitt Versand
|   +-- Schalter „Versand mit DHL“
|   +-- „Versandfertig in [von] bis [bis] Werktagen“ (1–10)
|   |   Vorschau für Kund:innen: „Lieferung in 2–4 Werktagen“
|   +-- Schalter „Kleine Produkte als Warensendung verschicken“ (Hinweis: ohne Sendungsverfolgung;
|   |   ausgegraut, solange kein Warensendung-Preis vorliegt)
|   +-- „Jedes weitere Produkt“: Betrag 0–5 € (Standard 0 €) mit Erklärung
|   +-- Schalter „Versandkostenfrei ab“ + Betrag 10–500 €
|   +-- Info-Tabelle „Aktuelle DHL-Preise“ (nur lesen): Stufe, Größe/Gewicht, Preis,
|   |   darunter „Alterssichtprüfung bei Alkohol: 1,99 €“, Stand-Datum
|   +-- Hinweis „Wir liefern zurzeit nur innerhalb Deutschlands.“
+-- Abschnitt Abholung
|   +-- Schalter „Abholung im Laden“ (Hinweis: für Kund:innen kostenlos)
|   +-- Adresse und Öffnungszeiten aus der Ladenseite (nur lesen, Links zu den Bereichen;
|   |   Hinweis, falls keine Öffnungszeiten eingetragen sind)
|   +-- „Abholbereit meist“: Auswahl am selben Tag … nach 10 Werktagen
|   +-- „Abholfrist“: 3–14 Tage (Standard 7)
|   +-- „Hinweis zur Abholung“ (max. 200 Zeichen, mit Zähler)
+-- Fußleiste „Speichern“, Rückfrage bei ungespeicherten Änderungen,
    Konflikt-Hinweis bei Änderung auf anderem Gerät (wie PROJ-7)

Admin-Panel (kleine Ergänzung)
+-- Startübersicht: „DHL-Preise zuletzt aktualisiert am …“, Warnung, wenn die
    Aktualisierung länger als 2 Tage nicht geklappt hat
```

**Wiederverwendet:** Bereichsrahmen, Speicherleiste, Konflikt-Hinweis, Schalter und Eingabefelder aus PROJ-7 (Web: shadcn/ui Switch, Input, Select, Table; App: die vorhandenen Bausteine).

### B) Daten

**Zentrale DHL-Preisliste** (eine für alle Läden, lesbar für alle, schreibbar nur durch die tägliche Aktualisierung)
- Je Stufe: DHL-Kürzel (z. B. `PAK05`), Anzeigename („Paket bis 5 kg“), Bruttopreis in Cent, Höchstgewicht (g), Höchstmaße (Länge × Breite × Höhe in cm), Reihenfolge
- Zusatz: Preis der Alterssichtprüfung (`ASP`)
- Zeitpunkt der letzten erfolgreichen Aktualisierung
- **Preisverlauf:** Ändert sich ein Preis, bleibt der alte Eintrag mit „gültig bis“ erhalten. So ist später nachvollziehbar, welcher Preis zu einem Zeitpunkt galt (Bestellungen speichern ihren Preis ohnehin selbst, PROJ-15).

**Stufen (Auswahl aus dem DHL-Katalog, Standardpreise ohne „PS“-Varianten)**

| Stufe | DHL-Kürzel | Höchstens (laut Katalog) | Testpreis |
|---|---|---|---|
| Warensendung (nur wenn eingeschaltet, nicht für Alkohol) | Deutsche Post, Products API | 1 kg, 35 × 25 × 5 cm | noch offen |
| Päckchen S | PAECKS | 1 kg, 35 × 25 × 5 cm | 4,49 € |
| Päckchen M | PAECK | 1 kg, 60 × 30 × 15 cm | 5,19 € |
| Paket bis 2 kg | PAK02 | 2 kg, 60 × 30 × 15 cm | 6,19 € |
| Paket bis 5 kg | PAK05 | 5 kg, 120 × 60 × 60 cm | 7,69 € |
| Paket bis 10 kg | PAK10 | 10 kg, 120 × 60 × 60 cm | 11,49 € |
| Paket bis 20 kg | PAK20 | 20 kg, 120 × 60 × 60 cm | 19,99 € |
| Paket bis 31,5 kg | PAK31 | 31,5 kg, 120 × 60 × 60 cm | 24,99 € |

Nicht aufgenommen: ExpressEasy (teuer, eigenes Thema), Päckchen XS (keine Sendungsverfolgung), Sperrgut (Zuschlag 28,99 €; Produkte, die größer sind als 120 × 60 × 60 cm, sind nicht verschickbar).

**Einstellungen am Laden** (ergänzt die Laden-Daten aus PROJ-7)
- Versand an/aus, Warensendung an/aus, versandfertig von/bis (Werktage), Zuschlag je weiteres Produkt (Cent), versandkostenfrei ab (Cent oder leer)
- Abholung an/aus, abholbereit nach (0–10 Werktage), Abholfrist (3–14 Tage), Hinweis zur Abholung (≤ 200 Zeichen)
- Zeitpunkt der letzten Änderung des Bereichs (für den Konflikt-Hinweis, wie PROJ-7)

**Rechenregeln (gemeinsam für Web, App, Server)**
- *Stufe aus Gewicht und Maßen:* die günstigste Stufe (Warensendung nur, wenn im Laden eingeschaltet und das Produkt nicht alkoholisch ist), deren Höchstgewicht und Höchstmaße passen (Maße gedreht verglichen: längste Seite mit längster Seite). Passt keine: „zu groß für den Versand“.
- *Versand eines Ladens:* teuerste Stufe im Warenkorb voll + (Stückzahl − 1) × Zuschlag; + Alterssichtprüfung einmal, wenn Alkohol enthalten ist; 0 €, wenn der Warenwert die Gratis-Grenze erreicht. Mehrere Läden: Summe der einzelnen Läden.
- *Lieferzeit:* versandfertig von + 1 bis versandfertig bis + 2 Werktage.

### C) Abläufe
1. **Täglich (nachts):** Ein Hintergrund-Dienst ruft den DHL-Katalog ab, liest Preise und Maße der sieben DHL-Stufen und den ASP-Preis, dazu den Warensendung-Preis aus der Products API der Deutschen Post (sobald der Zugang da ist), vergleicht mit der gespeicherten Liste und schreibt nur Änderungen (mit Verlauf). Klappt der Abruf nicht, bleibt die Liste unverändert; die Admin-Übersicht zeigt das nach 2 Tagen an.
2. **Bereich öffnen:** Editor lädt die Einstellungen des Ladens und die aktuelle Preisliste.
3. **Speichern:** Datenbank-Funktion prüft Inhaber:in, aktiven Zugang, alle Grenzen (1–10, 0–5 €, 10–500 €, 3–14 …), dass bei veröffentlichtem Laden mindestens eine Option an bleibt, und den Konflikt-Stand. Antwort und Fehlermeldungen wie in PROJ-7.
4. **Veröffentlichen:** Die bestehende Prüfung aus PROJ-7 bekommt die Bedingung „Versand oder Abholung ist eingerichtet“ dazu.
5. **Öffentlich (für PROJ-12/14):** Die öffentlichen Laden-Daten werden um Versand (an/aus, Lieferzeit, Gratis-Grenze, Zuschlag) und Abholung (an/aus, abholbereit, Frist, Hinweis) ergänzt.

### D) Technische Entscheidungen (warum)
- **DHL-Katalog statt eigener Preisliste:** Gründer-Vorgabe „nur mit Schnittstelle“; der Katalog liefert genau die Privatkundenpreise und die Maße, die wir für die automatische Stufenwahl brauchen.
- **Täglich zwischenspeichern statt bei jeder Anfrage fragen:** DHL empfiehlt das ausdrücklich; der Warenkorb bleibt schnell und funktioniert auch, wenn DHL kurz nicht erreichbar ist.
- **Hintergrund-Dienst in Supabase mit täglichem Zeitplan:** dasselbe Muster wie die bestehenden Aufräum-Dienste; der DHL-Schlüssel liegt nur dort als Geheimnis, nie im Browser oder in der App.
- **Rechenregeln als gemeinsamer Baustein:** Web, App und später die Bezahlung rechnen garantiert gleich; jetzt schon mit Unit-Tests abgesichert, obwohl Warenkorb und Produkte erst später kommen.
- **Beträge in Cent:** keine Rundungsfehler.
- **Neuer Bereich im bestehenden Editor statt eigener Seite:** gleiche Bedienung, gleiche Regeln (Konflikt, Sperre, Rückfrage) ohne Neubau.

### E) Pakete
Keine neuen Pakete. Der Abruf bei DHL ist eine einfache Web-Anfrage.

### F) Arbeitspakete
1. **/backend:** Preisliste mit Verlauf, Einstellungen am Laden, Speichern-Funktion, Ergänzung von Veröffentlichen und „Fehlt noch“, öffentliche Felder, täglicher DHL-Abruf, Admin-Hinweis.
2. **/frontend:** Bereich „Versand und Abholung“ in Web und App, Karte in der Übersicht, gemeinsame Rechenregeln mit Unit-Tests.

### G) Manuelle Schritte für den Gründer
- Zugang zur Deutsche Post INTERNETMARKE-Schnittstelle (inkl. Products API) beantragen: Formular deutschepost.de/formular-ima, Portokasse anlegen; im DHL-Portal „Post DE Internetmarke“ zur App „LOKALY“ hinzufügen.
- DHL-Schlüssel als Geheimnis im Supabase-Testprojekt hinterlegen (Anleitung kommt in /backend) und in `.env.local.example` den Namen `DHL_API_KEY` dokumentieren.
- Vor dem Live-Start: Livezugang bei DHL beantragen.

## Implementation Notes (Frontend, 2026-12-17)

**Gemeinsame Bausteine (`shared/shop-editor/`)**
- `shipping.ts` (neu): Einstellungen des Ladens, Grenzen (1–10 Werktage, 0–5 €, 10–500 €, abholbereit 0–10, Abholfrist 3–14, Hinweis ≤ 200), Rechenregeln:
  - `tierFor`: günstigste passende Stufe, Maße gedreht verglichen, Warensendung nur wenn eingeschaltet und nicht Alkohol; fehlt der Warensendung-Preis, greift automatisch Päckchen S; `null` = zu groß.
  - `shopShippingCost`: teuerste Stufe voll + (Stückzahl − 1) × Zuschlag + Alterssichtprüfung einmal; 0 € ab Gratis-Grenze (auch ohne ASP); `null`, wenn Alkohol dabei ist, aber kein ASP-Preis bekannt. `orderShippingCost` summiert die Läden.
  - Lieferzeit-Texte („Lieferung in 2–4 Werktagen“), Euro-Eingabe ↔ Cent (`parseEuro`, `euroInput`, `formatEuro`), Formular-Umwandlung `shippingForm`/`shippingFromForm` (gleich in Web und App).
- `shop.ts`: neuer Bereich `versand` („Versand und Abholung“, Pflicht) in neuer Gruppe „Verkauf“; `Shop` hat jetzt `shipping` und `rates`; „Fehlt noch: Versand oder Abholung“ und Zusammenfassung („Versand (DHL) und Abholung“ / „Nur Versand (DHL)“ / „Nur Abholung“).
- `schemas.ts`: `shippingSchema` (Zod) als `sectionSchemas.versand`, Beträge in Cent; abgeschaltete Optionen behalten ihre Werte.
- `state.ts`: liest die neuen Felder aus `shop_editor_state` (alle optional, fehlen sie, ist alles aus) und die Preisliste `shipping_rates`; Konflikt-Stand für `versand`; neues Fehlerwort `needs_option` → „Ein veröffentlichter Laden braucht Versand oder Abholung.“
- Unit-Tests: `shipping.test.ts` (neu, 25 Tests inkl. Spec-Beispiel Vase/Schale/Tassen), Ergänzungen in `shop.test.ts` und `state.test.ts`.

**Web:** `src/components/shop-editor/shipping-section.tsx` (shadcn Switch, Select, Table, Textarea; bestehendes Feld, Rahmen, Speicherleiste, Konflikt-Hinweis aus PROJ-7). Vorschau „Kund:innen sehen: Lieferung in …“. Abholung zeigt Adresse und Öffnungszeiten mit Link „Ändern“, Hinweis bei fehlenden Öffnungszeiten.

**App:** `mobile/src/components/shop-editor/shipping-section.tsx`, gleiche Regeln. Abweichung: Zahlen werden mit einem „− Zahl +“-Regler gewählt statt mit einer Auswahlliste (die App hat keine Auswahlliste, kein neues Paket nötig); für Screenreader als „einstellbar“ bedienbar.

**Erwartungen an /backend (Datenformat):**
- `shop_editor_state` liefert in `shop` die Felder `ship_enabled, ship_warensendung, ship_ready_from, ship_ready_to, ship_extra_item_cents, ship_free_from_cents, pickup_enabled, pickup_ready_days, pickup_hold_days, pickup_note` und daneben `shipping_rates: { tiers: [{ code, name, price_cents, max_weight_g, max_length_cm, max_width_cm, max_height_cm }], age_check_cents, updated_at }` (Warensendung mit `code = 'WARENSENDUNG'`, sobald es einen Preis gibt).
- `shop_save_section('versand', …)` bekommt die Werte in camelCase und Cent (wie `shippingSchema`), vergleicht `p_before` mit denselben Schlüsseln und meldet `needs_option`, wenn ein veröffentlichter Laden beide Optionen abschalten will.
- `shop_publish` muss „Versand oder Abholung“ prüfen (sonst `missing`).

**Bis /backend fertig ist:** Der Bereich wird angezeigt, Speichern wird aber noch abgelehnt; die Preistabelle zeigt „Die DHL-Preise werden gerade abgerufen …“. Weil „Versand oder Abholung“ jetzt im Editor als fehlend gilt, ist „Laden veröffentlichen“ in der Oberfläche bis dahin gesperrt (betrifft auch die PROJ-7-E2E-Tests zum Veröffentlichen; sie brauchen ab /backend eine eingerichtete Option im Test-Laden).

## Implementation Notes (Backend, 2026-12-17)

**Migration `supabase/migrations/20261217100000_shipping_and_pickup.sql`** (im Testprojekt eingespielt, ohne Lösch-Befehle, keine neuen RLS-Regeln):
- **Preisliste `shipping_rates`** mit Verlauf (`valid_from`/`valid_to`, je Code höchstens eine aktuelle Zeile): sieben DHL-Stufen mit Bruttopreis in Cent und Höchstgewicht/-maßen, dazu `ASP` als Zusatzservice. RLS an, keine Rechte für Besucher oder angemeldete Konten; gelesen wird nur über Funktionen.
- **`private.shipping_rate_status`**: letzter erfolgreicher Abruf, letzter Versuch, letzter Fehler.
- **Spalten am Laden** (`shops`): `ship_enabled`, `ship_warensendung`, `ship_ready_from/to` (1–10), `ship_extra_item_cents` (0–500), `ship_free_from_cents` (1000–50000 oder leer), `pickup_enabled`, `pickup_ready_days` (0–10), `pickup_hold_days` (3–14, Standard 7), `pickup_note` (≤ 200). Dazu Prüfregeln in der Tabelle (Versand an → von/bis gesetzt, „bis“ ≥ „von“, Abholung an → „abholbereit“ gesetzt). Neue und bestehende Läden: alles aus.
- **`shop_save_section('versand', …)`**: prüft Typen und alle Grenzen auf dem Server (Hilfsfunktion `private.json_int`), Konflikt-Stand wie PROJ-7, `needs_option` bei veröffentlichtem Laden ohne Option, Warensendung nur einschaltbar, wenn ein Warensendung-Preis vorliegt. Abgeschaltete Optionen behalten ihre Werte.
- **`shop_editor_state`** liefert die neuen Felder und `shipping_rates` (Format wie in den Frontend-Notizen). **`shop_publish`** verlangt Versand oder Abholung (`missing`). Bereits veröffentlichte Läden bleiben veröffentlicht.
- **Öffentlich:** `public_shop` liefert `shipping` (Lieferzeit, Zuschlag, Gratis-Grenze, Warensendung) und `pickup` (abholbereit, Frist, Hinweis), jeweils `null`, wenn aus. Neu: `public_shipping_rates()` für alle (Produktseiten, Warenkorb).
- **Täglicher Abruf:** `shipping_rates_apply(p_rates)` schreibt nur Änderungen (alte Zeile bekommt `valid_to`), `shipping_rates_failed(p_message)` notiert Fehler; beide nur mit geheimem Schlüssel. `cron.job` „fetch-shipping-rates-daily“ um 02:30 UTC.
- **Admin:** `admin_shipping_rates_status()` (nur Admins) für die Startseite.

**Edge Function `supabase/functions/fetch-shipping-rates`** (im Testprojekt veröffentlicht, `verify_jwt = false`, Schutz über `x-cleanup-token` wie die Aufräum-Dienste):
- Ruft `GET /catalog/current/products` von „DHL Parcel DE Private Shipping“ auf (Testkatalog; Livekatalog mit Secret `DHL_API_ENV=production`), liest die sieben Stufen (Preis für Region `DEU`, `maxWeight`, `maxLength`, `maxWidth`, `maxDepth`) und den ASP-Preis. Fehlt etwas, wird nichts geschrieben (zuletzt bekannte Preise bleiben).
- Eigene Anzeigenamen („Paket bis 5 kg“ statt „DHL Paket“). Auswertung in `rules.ts` mit Unit-Tests (`rules.test.ts`), gegen den echten Testkatalog geprüft (Preise wie in der Tabelle oben).
- Secret `DHL_API_KEY` im Testprojekt eingetragen (2026-12-17). Von Hand ausgelöst: DHL antwortet, alle 8 Preise gelesen, keine Änderung gegenüber der Liste (Status ok). Fehlerfälle ebenfalls geprüft: fehlender Schlüssel und falscher Schlüssel (DHL 401) werden notiert, die Preisliste bleibt unverändert.

**Admin-Startseite:** Zeile „DHL-Preise zuletzt aktualisiert am …“; nach 2 Tagen ohne erfolgreichen Abruf eine Warnung mit letztem Fehler (`src/components/admin/shipping-rates-status.tsx`, `src/lib/admin/shipping-rates.ts`).

**Kein eigener API-Endpunkt:** Wie in PROJ-7 laufen alle Änderungen über Datenbank-Funktionen, die Inhaber:in, aktiven Zugang und Regeln selbst prüfen; Web und App nutzen sie direkt.

**Tests:**
- `src/lib/shop-editor/shipping.db.test.ts` (neu, 8 Tests gegen das Testprojekt, `DB_TESTS=1`): Preisliste nur durch den Abruf schreibbar, gleiche Preise ändern nichts, Startwerte, Speichern mit Konflikt, 19 ungültige Eingaben, Veröffentlichen nur mit Option, `needs_option`, öffentliche Felder, Alt-Laden ohne Option, Sperre/fremde Konten.
- Preisverlauf zusätzlich von Hand geprüft (in einer zurückgerollten Transaktion: alte Zeile mit `valid_to`, neue aktuell).
- PROJ-7-Tests angepasst: Test-Läden haben jetzt Abholung eingeschaltet, damit Veröffentlichen weiter klappt (`shop-editor.db.test.ts`, beide PROJ-7-E2E-Dateien).

**Vor dem Live-Start:** im Live-Projekt `DHL_API_KEY` (Livezugang) und `DHL_API_ENV=production` als Secrets eintragen.

## QA Test Results

**Getestet:** 2026-12-17 · **Umgebung:** lokal (Next.js-Dev-Server, Expo Web), Supabase-Testprojekt · **Ergebnis:** bereit für /deploy (keine Critical/High-Bugs)

### Acceptance Criteria

| Bereich | Kriterium | Ergebnis | Nachweis |
|---|---|---|---|
| Editor | Bereich in der Übersicht mit Zusammenfassung bzw. „Fehlt noch“ | ✅ | E2E Web 1–3, App 1 |
| Editor | Erstes Öffnen: beide aus, keine Vorbelegung | ✅ | E2E Web 1, App 1 |
| Editor | Speichern → Übersicht zeigt neuen Stand, öffentlich sofort gültig | ✅ | E2E Web 2, 3, 5 (`public_shop`) |
| Editor | Ungespeicherte Änderungen → Rückfrage | ✅ | E2E Web 4 |
| Editor | Gesperrter Zugang / fremde Person → verweigert | ✅ | E2E Web 8, 9; DB-Test |
| Versand | DHL-Stufen nur lesend mit Hinweis, Stand-Datum | ✅ | E2E Web 2, App 1 |
| Versand | Versandfertig 1–10, „bis“ ≥ „von“, Pflicht | ✅ | E2E Web 2, App 1; DB-Test (ungültige Werte) |
| Versand | Lieferzeit-Vorschau (z. B. 1–2 → 2–4 Werktage) | ✅ | E2E Web 2, 6, App 1 |
| Versand | Warensendung-Schalter mit Hinweis | ⚠️ teilweise | Schalter ist korrekt ausgegraut, solange kein Deutsche-Post-Preis vorliegt (Internetmarke-Zugang fehlt noch). Einschalten erst testbar, wenn der Preis da ist |
| Versand | Warensendung-Auswahl pro Produkt | ➖ | gehört zu PROJ-10 |
| Versand | „Jedes weitere Produkt“ 0–5 € mit Hinweis | ✅ | E2E Web 2, App 1 |
| Versand | „Versandkostenfrei ab“ 10–500 € | ✅ | E2E Web 2 (leer, 9,99 € abgelehnt; 49,90 € gespeichert) |
| Versand | Hinweis „nur innerhalb Deutschlands“ | ✅ | E2E Web 2 |
| Versandkosten-Regeln | Berechnung im Warenkorb/Checkout | ➖ | gehört zu PROJ-14/15; Preisverlauf (alte Preise bleiben erhalten) per Transaktion geprüft |
| Abholung | Adresse/Öffnungszeiten nur lesend mit Links, Hinweis kostenlos | ✅ | E2E Web 3, App 1 |
| Abholung | „Abholbereit meist“ Pflicht | ✅ | E2E Web 3, App 1 |
| Abholung | Abholfrist 3–14, vorbelegt 7 | ✅ | E2E Web 3, App 1; DB-Test |
| Abholung | Hinweis ≤ 200 Zeichen, reiner Text | ✅ | E2E Web 3 (HTML/Script wird als Text gezeigt, nicht ausgeführt) |
| Pflicht | Ohne Option „Fehlt noch“, Veröffentlichen gesperrt | ✅ | E2E Web 1; RPC liefert `missing` |
| Pflicht | Letzte Option bei veröffentlichtem Laden abschalten → verweigert | ✅ | E2E Web 5 (Meldung + `needs_option`) |
| Pflicht | Vor PROJ-8 veröffentlichter Laden bleibt veröffentlicht | ✅ | E2E Web 6; DB-Test |
| App | Gleicher Bereich, Änderungen geräteübergreifend sichtbar | ✅ | E2E App 1, 2 |

**Ergebnis:** 19 von 19 prüfbaren Kriterien bestanden, 1 teilweise (Warensendung, wartet auf externen Zugang), 3 gehören zu späteren Features.

### Edge Cases
- ✅ DHL-Preise nicht abrufbar: zuletzt bekannte Preise bleiben, Admin-Startseite zeigt „DHL-Preise sind nicht aktuell“ mit letztem Fehler (von Hand geprüft, Stand danach per Abruf wiederhergestellt)
- ✅ Abholung ohne Öffnungszeiten: Speichern geht, Hinweis mit Link wird gezeigt
- ✅ Gleichzeitig auf zwei Geräten bearbeitet: Konfliktmeldung und „Neuen Stand laden“
- ✅ Warensendung-Preis nicht verfügbar: Schalter ausgegraut mit Hinweis
- ➖ Warenkorb-/Bestell-Fälle (mehrere Läden, Alkohol, versandkostenfrei, laufende Bestellungen): erst in PROJ-14/15/16 prüfbar

### Security Audit
- ✅ Andere Verkäufer:innen können per RPC nur ihren eigenen Laden ändern; direkte Tabellen-Updates werden abgelehnt
- ✅ Nicht angemeldete Besucher können nicht speichern, keine Preise schreiben (`shipping_rates_apply`) und die Tabelle `shipping_rates` nicht direkt lesen; nur `public_shipping_rates()` (Stufen + Preis für die Altersprüfung)
- ✅ Edge Function `fetch-shipping-rates`: GET → 405; ohne Token, mit falschem Token oder mit dem öffentlichen Schlüssel → 401; keine Geheimnisse in Antworten
- ✅ Eingaben werden in der Datenbank geprüft (CHECK-Regeln + Prüfung im RPC), XSS im Abholhinweis wird nicht ausgeführt
- ✅ DHL-Schlüssel nur als Supabase-Secret, nicht im Code
- ✅ Supabase-Advisors: nur die erwarteten Hinweise (Security-Definer-Funktionen; `shipping_rates` mit RLS ohne Policies = gewollt)

### Regression
- `npm test`: 198 bestanden (DB-Tests separat mit `DB_TESTS=1`: 21 bestanden)
- `npm run lint`: 0 Fehler, 1 alte Warnung in `src/hooks/use-toast.ts` (shadcn, nicht PROJ-8)
- PROJ-7-E2E (Laden-Editor, Chromium): 21/21 bestanden. Im Gesamtlauf scheiterten zeitweise einzelne Tests an Zeitüberschreitungen (Rechner stark ausgelastet); einzeln wiederholt bestanden alle, kein Fehler im Code

### Browser und Bildschirmgrößen
- Chromium: 10/10 Web-Tests (inkl. Admin-Startseite) · Mobile Safari (WebKit): 9/9 · App (Expo Web, Telefon): 2/2
- 375 px, 768 px: kein seitliches Scrollen, Layout in Ordnung; 1440 px im Frontend geprüft
- Firefox: nicht getestet (kein Playwright-Projekt eingerichtet)

### Automatisierte Tests (neu)
- `tests/PROJ-8-versand-und-abholung.spec.ts` – 10 Tests (Web + Admin-Startseite)
- `tests/app/PROJ-8-versand-und-abholung.spec.ts` – 2 Tests (App)
- Unit-/DB-Tests bereits aus Backend: `src/lib/shop-editor/shipping.db.test.ts`, `src/lib/admin/shipping-rates.test.ts`

### Bugs

| # | Schwere | Beschreibung | Schritte |
|---|---|---|---|
| BUG-1 | Low | App: Die Bildschirmleser-Beschriftung der Übersichtskarte ist doppelt („Versand und Abholung: fehlt noch, Fehlt noch“). Gleiches Muster schon bei den PROJ-7-Karten | App → Reiter „Laden“ → Karte „Versand und Abholung“ mit VoiceOver/TalkBack ansteuern |

**Production-ready:** JA — keine Critical- oder High-Bugs. Vor dem Live-Start: Livezugang bei DHL und Secrets `DHL_API_KEY` / `DHL_API_ENV=production` im Live-Projekt.

## Deployment
**Umgebung:** Testumgebung
**Deployed:** 2026-12-18
**Shop:** https://test.lokaly.de (Bereich unter `/konto/laden/versand`)
**Backend:** Supabase-Projekt „LOKALY Test“ (`qtmkqdovskvviccecucg`)
**Commit:** `f2d7c64` auf `main` (Vercel baut jeden Push auf `main` automatisch)

**Vor der Bereitstellung geprüft**
- `npm run build` ohne Fehler; `npm run lint` 0 Fehler (1 alte Warnung in einer shadcn-Datei).
- QA bestanden (Approved), keine Critical/High-Bugs.
- Keine Geheimnisse im Repository. Der DHL-Schlüssel liegt nur als Supabase-Secret (`DHL_API_KEY`); Vercel braucht keine neue Umgebungsvariable.
- Migration `shipping_and_pickup` eingespielt, Edge Function `fetch-shipping-rates` bereitgestellt, nächtlicher Abruf (`fetch-shipping-rates-daily`) aktiv; letzter erfolgreicher Abruf 2026-12-18 03:30 Uhr, 8 aktuelle Preise.

**Nach der Bereitstellung geprüft**
- test.lokaly.de lädt; `/konto/laden/versand` leitet ohne Anmeldung zur Anmeldung.
- PROJ-8-E2E-Tests direkt gegen test.lokaly.de, Chrome und Mobile Safari: 18/18 bestanden. Testkonten danach gelöscht.

**Hinweise**
- Die Testumgebung nutzt den DHL-Testzugang (Sandbox). Der Livezugang ist bei DHL freigeschaltet (2026-12-18); im künftigen Live-Projekt `DHL_API_KEY` und `DHL_API_ENV=production` als Secrets eintragen.
- DHL-Anfrage zur Nutzung durch einen Marktplatz gestellt (2026-12-18), Antwort ausstehend.
- BUG-1 (Low) offen, siehe QA.
