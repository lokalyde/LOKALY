# PROJ-7: Ladenseite bearbeiten (Shop-Editor)

## Status: Planned
**Created:** 2026-12-14
**Last Updated:** 2026-12-14

## Dependencies
- Requires: PROJ-5 (Verkäufer:in-Antrag): Angaben, Fotos, Formate für Öffnungszeiten, Highlights, Gewerke
- Requires: PROJ-6 (Händler prüfen und freigeben): Laden-Entwurf entsteht bei der Freigabe; Laden-Zugang „aktiv/entzogen“ ist die maßgebliche Sperre; Admin-Protokoll
- Nutzt: PROJ-1 (Ablagen und Regionen), PROJ-2 (Händler-Rolle, Konto löschen), PROJ-3 (App mit Reiter „Laden“)
- Wird genutzt von: PROJ-8 (Versand und Abholung), PROJ-10 (Produkte), PROJ-12 (öffentliche Ladenseite zeigt diese Angaben), PROJ-27 (Karte)

## Zusammenfassung
Freigegebene Verkäufer:innen gestalten hier ihre **Ladenseite**. Vorbild ist der Inserate-Editor von Airbnb: eine Übersicht aller Bereiche mit kurzer Zusammenfassung, und jeder Bereich wird einzeln geöffnet, bearbeitet und gespeichert.

Beim ersten Öffnen ist alles aus dem Antrag schon da (Laden-Entwurf aus PROJ-6). Die Verkäufer:in ergänzt, was fehlt, und **veröffentlicht den Laden selbst**, sobald die Pflichtangaben vorhanden sind. LOKALY prüft dabei nicht noch einmal. Danach sind Änderungen nach dem Speichern sofort sichtbar. Ändern sich Ladenname oder Adresse, erfahren die Admins davon.

Den Editor gibt es **im Web und in der App**. In der App füllt er den Reiter „Laden“.

Die öffentliche Ladenseite selbst baut PROJ-12. PROJ-7 legt fest, **was** dort erscheinen darf.

### Bereiche des Editors
1. **Ladenname**
2. **Adresse** (bestimmt die Region)
3. **Geschichte**: wie und wo die Produkte entstehen (übernommen aus „Herstellung“ im Antrag)
4. **Fotos**: Galerie mit bis zu 10 Fotos, eines davon als Titelbild
5. **Porträt** der Inhaber:in (freiwillig)
6. **Logo** (freiwillig)
7. **Gewerk**: ein Haupt-Gewerk und bis zu zwei weitere
8. **Highlights** (freiwillig)
9. **Öffnungszeiten** (freiwillig): regulär je Wochentag, mit Hinweis
10. **Sonderzeiten** (freiwillig): abweichende Einzeltage und Urlaub
11. **Kontakt für Kund:innen** (freiwillig): öffentliche Telefonnummer und öffentliche E-Mail, je mit eigenem Schalter
12. **Sichtbarkeit**: veröffentlichen oder offline nehmen

### Was öffentlich wird und was nicht
- **Öffentlich, sobald veröffentlicht:** Name, Adresse, Region, Geschichte, Fotos, Titelbild, Porträt, Logo, Gewerk, Highlights, Öffnungszeiten, Sonderzeiten und die öffentlichen Kontaktdaten, sofern eingeschaltet.
- **Nie öffentlich:** Website und Instagram aus dem Antrag. Kund:innen sollen auf LOKALY bleiben und nicht zu externen Seiten oder fremden Webshops geführt werden. Beides bleibt gespeichert und ist nur für Admins sichtbar.
- **Nie öffentlich:** die Telefonnummer aus dem Antrag. Sie ist für LOKALY bestimmt. Die öffentliche Nummer ist ein eigenes Feld.

## User Stories
- Als **Verkäufer:in** möchte ich nach der Freigabe eine fast fertige Ladenseite vorfinden, in der meine Antragsangaben schon stehen, damit ich nichts doppelt eingeben muss.
- Als **Verkäufer:in** möchte ich meine Geschichte erzählen und Fotos von Laden, Werkstatt und mir selbst zeigen, damit Kund:innen wissen, wer hinter den Produkten steht.
- Als **Verkäufer:in** möchte ich meinen Laden selbst veröffentlichen, sobald alles Nötige da ist, damit ich nicht auf LOKALY warten muss.
- Als **Verkäufer:in** möchte ich Öffnungszeiten, Feiertage und Urlaub kurzfristig vom Handy aus eintragen, damit niemand vor verschlossener Tür steht.
- Als **Verkäufer:in** möchte ich selbst entscheiden, ob meine Telefonnummer und E-Mail öffentlich sind, damit ich meine private Handynummer nicht preisgeben muss.
- Als **Verkäufer:in** möchte ich meinen Laden vorübergehend offline nehmen können, ohne meine Angaben zu verlieren, damit ich zum Beispiel einen Umbau oder eine längere Pause überbrücken kann.
- Als **LOKALY-Admin** möchte ich erfahren, wenn eine Verkäufer:in Ladenname oder Adresse ändert, damit ich zum Beispiel einen Umzug aus der Region bemerke.

## Out of Scope
- Öffentliche Ladenseite und die Vorschau „So sehen Kund:innen deine Seite“ → **PROJ-12**. Der Editor bekommt dann einen Knopf „Seite ansehen“.
- Versand- und Abholoptionen → **PROJ-8**
- Stripe-Konto verbinden → **PROJ-9**
- Produkte → **PROJ-10**. Ein veröffentlichter Laden ohne Produkte ist erlaubt.
- Verkauf während des Urlaubs pausieren → **PROJ-14/15** (Warenkorb und Checkout). PROJ-7 zeigt Urlaub nur an.
- Laufende Bestellungen beim Offline-Nehmen → **PROJ-15/16/19**
- Kartenansicht der Läden → **PROJ-27**
- Website- und Instagram-Links auf der Ladenseite → bewusst nicht vorgesehen (siehe Product Decisions)
- Eigene Adresse (Slug) wählen oder ändern → bewusst nicht vorgesehen. Die Adresse entsteht automatisch und bleibt fest.
- Erneute Prüfung durch Admins vor dem Veröffentlichen oder nach Änderungen → bewusst nicht vorgesehen. Admins können über PROJ-6 den Zugang entziehen.
- Mehrere Läden pro Konto oder mehrere Bearbeiter:innen pro Laden → nicht im MVP
- Übersetzungen der Ladenseite (z. B. Englisch für Tourist:innen) → später
- Bewertungen → **PROJ-41**

## Acceptance Criteria

### Zugang und Einstieg
- [ ] Angenommen eine Verkäufer:in ist freigegeben und ihr Laden-Zugang ist aktiv, wenn sie auf der Kontoseite „Ladenseite einrichten“ wählt (Web) oder in der App den Reiter „Laden“ öffnet, dann öffnet sich der Editor mit der Übersicht aller Bereiche
- [ ] Angenommen der Editor wird zum ersten Mal geöffnet, wenn die Übersicht erscheint, dann sind alle Angaben aus dem Antrag schon eingetragen (Name, Adresse, Geschichte aus „Herstellung“, Fotos, Gewerk, Highlights, Öffnungszeiten, Antragstelefon als Vorschlag für die öffentliche Nummer), und der Laden ist „Nicht veröffentlicht“
- [ ] Angenommen ein Konto ohne Händler-Rolle oder ohne Laden, wenn es den Editor aufruft, dann wird es abgewiesen (Web: zur Kontoseite; App: Reiter „Laden“ nicht sichtbar)
- [ ] Angenommen der Laden-Zugang wurde entzogen (PROJ-6), wenn die Verkäufer:in den Editor öffnet oder speichern will, dann ist nichts änderbar, und sie sieht „Dein Zugang ist gesperrt. Bei Fragen schreib uns.“; das gilt sofort, auch wenn sie noch angemeldet ist
- [ ] Angenommen eine andere angemeldete Person (auch eine andere Verkäufer:in), wenn sie einen fremden Laden ändern will, auch an der Oberfläche vorbei, dann wird das verweigert

### Übersicht
- [ ] Angenommen die Übersicht ist offen, wenn die Verkäufer:in sie ansieht, dann sieht sie je Bereich eine kurze Zusammenfassung (z. B. „3 Fotos“, „Mo–Fr 10–18 Uhr“) und bei fehlenden Pflichtangaben den Hinweis „Fehlt noch“, bei leeren freiwilligen Bereichen „Noch nicht ausgefüllt“
- [ ] Angenommen der Laden ist nicht veröffentlicht, wenn Pflichtangaben fehlen, dann ist „Laden veröffentlichen“ gesperrt und eine Liste nennt, was noch fehlt; ein Tipp auf einen Eintrag öffnet den Bereich

### Bereiche bearbeiten
- [ ] Angenommen ein Bereich ist geöffnet, wenn die Verkäufer:in ändert und „Speichern“ wählt, dann ist die Änderung gespeichert, die Übersicht zeigt den neuen Stand, und bei einem veröffentlichten Laden ist sie sofort öffentlich
- [ ] Angenommen ein Bereich hat ungespeicherte Änderungen, wenn die Verkäufer:in ihn verlassen will, dann wird sie gefragt, ob sie die Änderungen verwerfen möchte
- [ ] Angenommen „Ladenname“, wenn er geändert wird, dann sind 2–80 Zeichen erlaubt (Pflicht)
- [ ] Angenommen „Adresse“, wenn sie geändert wird, dann sind Straße, Hausnummer, PLZ (5 Ziffern) und Ort Pflicht, und die Region wird anhand der PLZ neu zugeordnet (unbekannte PLZ: „Außerhalb der Startregion“, Speichern trotzdem möglich)
- [ ] Angenommen Ladenname oder Adresse werden gespeichert, wenn die Änderung wirksam wird, dann entsteht ein Eintrag im Admin-Protokoll (alter und neuer Wert), und die Admin-Ansicht der Verkäufer:in (PROJ-6) zeigt den Hinweis „Name/Adresse geändert am …“
- [ ] Angenommen „Geschichte“, wenn sie geändert wird, dann sind 150–3000 Zeichen verlangt, ein Zähler zeigt den Stand, und der Text wird als reiner Text gespeichert (Internetadressen werden nicht zu Links)
- [ ] Angenommen „Fotos“, wenn die Verkäufer:in Fotos hinzufügt (Galerie oder Kamera), dann sind bis zu 10 Fotos erlaubt (JPG, PNG, WebP, HEIC, je max. 10 MB), sie sieht Vorschauen, kann die Reihenfolge ändern, einzelne entfernen und genau ein Foto als Titelbild festlegen
- [ ] Angenommen es gibt Fotos, aber kein Titelbild wurde gewählt, wenn gespeichert wird, dann ist das erste Foto das Titelbild
- [ ] Angenommen das Titelbild wird entfernt, wenn noch weitere Fotos da sind, dann wird das nächste Foto Titelbild; ist kein Foto mehr da und der Laden ist veröffentlicht, dann wird das Entfernen verweigert mit „Ein veröffentlichter Laden braucht mindestens ein Foto.“
- [ ] Angenommen „Porträt“, wenn die Verkäufer:in ein Foto hinzufügt oder entfernt, dann ist genau ein Bild erlaubt (gleiche Formate und Größe wie bei Fotos), mit Hinweis „Zeig dich gern bei der Arbeit, so lernen Kund:innen dich kennen.“
- [ ] Angenommen „Logo“, wenn die Verkäufer:in ein Bild hinzufügt oder entfernt, dann ist genau ein Bild erlaubt (JPG, PNG, WebP, max. 5 MB), und sie sieht eine Vorschau im runden bzw. quadratischen Ausschnitt
- [ ] Angenommen „Gewerk“, wenn es geändert wird, dann wählt sie genau ein Haupt-Gewerk und bis zu zwei weitere aus derselben Liste wie im Antrag; bei „Sonstiges Handwerk“ ist ein Freitext (max. 80 Zeichen) Pflicht
- [ ] Angenommen „Highlights“, wenn sie geändert werden, dann wählt sie aus derselben Liste wie im Antrag
- [ ] Angenommen „Öffnungszeiten“, wenn sie geändert werden, dann gilt dasselbe wie im Antrag: je Wochentag geschlossen oder bis zu zwei Zeitspannen, „Für alle Werktage übernehmen“, Hinweis max. 200 Zeichen; eine Zeitspanne mit Ende vor Beginn wird abgelehnt
- [ ] Angenommen „Kontakt für Kund:innen“, wenn die Verkäufer:in eine öffentliche Telefonnummer oder E-Mail einträgt, dann wird sie geprüft (gültige Nummer bzw. Adresse) und ist nur öffentlich, wenn der zugehörige Schalter „Auf der Ladenseite zeigen“ an ist (Standard: aus)
- [ ] Angenommen Website oder Instagram stehen im Antrag, wenn die Verkäufer:in den Editor ansieht, dann erscheinen sie dort nicht als öffentliche Angaben (nur für Admins gespeichert)

### Sonderzeiten
- [ ] Angenommen „Sonderzeiten“, wenn die Verkäufer:in einen Einzeltag hinzufügt, dann wählt sie ein Datum ab heute und „geschlossen“ oder bis zu zwei abweichende Zeitspannen, dazu optional einen Hinweis (max. 80 Zeichen, z. B. „Feiertag“, „Verkaufsoffener Sonntag“)
- [ ] Angenommen „Sonderzeiten“, wenn sie einen Urlaub hinzufügt, dann wählt sie ein Von- und Bis-Datum (Bis nicht vor Von, Von nicht in der Vergangenheit) und optional einen Hinweis (max. 80 Zeichen)
- [ ] Angenommen für ein Datum gibt es schon einen Einzeltag oder es liegt in einem Urlaub, wenn ein weiterer Eintrag dasselbe Datum betrifft, dann wird er abgelehnt mit Hinweis auf den bestehenden Eintrag
- [ ] Angenommen Sonderzeiten liegen in der Vergangenheit, wenn die Verkäufer:in die Liste öffnet, dann erscheinen sie dort nicht mehr (abgelaufene Urlaube und Tage zählen nicht mehr)
- [ ] Angenommen es gibt höchstens 30 kommende Sonderzeiten, wenn ein 31. Eintrag angelegt werden soll, dann wird er mit verständlichem Hinweis abgelehnt

### Veröffentlichen und offline nehmen
- [ ] Angenommen alle Pflichtangaben sind da (Ladenname, Adresse, Gewerk, Geschichte mit mind. 150 Zeichen, mind. ein Foto als Titelbild), wenn die Verkäufer:in „Laden veröffentlichen“ wählt, dann ist der Laden veröffentlicht, die Übersicht zeigt „Veröffentlicht seit …“, und es entsteht ein Eintrag im Admin-Protokoll
- [ ] Angenommen der Laden wird zum ersten Mal veröffentlicht, wenn das geschieht, dann bekommt er eine feste Adresse aus dem Ladennamen (z. B. `toepferei-holm`, bei Gleichheit mit Ort ergänzt, z. B. `toepferei-holm-eutin`), die sich auch bei späterer Namensänderung nicht mehr ändert, und die Verkäufer:in sieht sie im Editor
- [ ] Angenommen der Laden wird veröffentlicht, wenn das geschieht, dann werden die Fotos, das Porträt und das Logo öffentlich abrufbar; vorher sind sie es nicht
- [ ] Angenommen der Laden ist veröffentlicht, wenn die Verkäufer:in „Laden offline nehmen“ wählt und bestätigt, dann ist er sofort nicht mehr öffentlich (auch die Bilder nicht), alle Angaben bleiben erhalten, es entsteht ein Eintrag im Admin-Protokoll, und sie kann ihn jederzeit wieder veröffentlichen
- [ ] Angenommen der Laden ist veröffentlicht, wenn eine Pflichtangabe gelöscht oder unter die Mindestlänge gekürzt werden soll, dann wird das Speichern verweigert mit Hinweis, was nötig ist

### Konto und Daten
- [ ] Angenommen das Händler-Konto wird gelöscht (PROJ-2), wenn die Löschung erfolgt, dann werden Laden, Fotos, Porträt und Logo gelöscht und sind nicht mehr abrufbar
- [ ] Angenommen der Zugang wird entzogen (PROJ-6), wenn der Laden veröffentlicht war, dann ist er sofort nicht mehr öffentlich, auch die Bilder nicht; nach dem Wieder-Freischalten ist er im vorherigen Zustand

### App
- [ ] Angenommen eine Verkäufer:in nutzt die App, wenn sie den Reiter „Laden“ öffnet, dann hat sie dieselben Bereiche und Regeln wie im Web und kann Fotos, Porträt und Logo direkt mit der Kamera aufnehmen oder aus der Galerie wählen
- [ ] Angenommen eine Änderung wurde im Web gespeichert, wenn die Verkäufer:in danach die App öffnet (oder umgekehrt), dann sieht sie den neuen Stand

## Edge Cases
- **Gleichzeitig auf zwei Geräten bearbeitet:** Wurde ein Bereich seit dem Öffnen auf einem anderen Gerät geändert, erscheint beim Speichern „Dieser Bereich wurde inzwischen geändert“. Man kann den neuen Stand laden oder die eigene Änderung trotzdem speichern.
- **Upload bricht ab (schlechtes Netz im Laden):** Das Foto zeigt „Erneut versuchen“. Bereits gespeicherte Angaben bleiben erhalten, ein halb hochgeladenes Foto erscheint nicht.
- **Zugang wird entzogen, während der Editor offen ist:** Das nächste Speichern wird mit dem Hinweis zur Sperre abgelehnt, die Eingabe geht nicht verloren (bleibt im Formular sichtbar).
- **Zwei Läden mit gleichem Namen im selben Ort:** Die Adresse bekommt eine laufende Nummer (`toepferei-holm-eutin-2`).
- **Ladenname mit Umlauten oder Sonderzeichen:** Die Adresse wird lesbar umgeschrieben (ä→ae, ß→ss, Sonderzeichen entfallen).
- **Umzug aus der Region:** Speichern geht, Region wird „Außerhalb der Startregion“, Admins sehen den Hinweis und das Protokoll und entscheiden selbst.
- **Laden veröffentlicht, aber noch keine Produkte:** Erlaubt. Wie die öffentliche Seite das zeigt, regelt PROJ-12.
- **Text enthält Internetadressen oder Werbung für einen externen Shop:** Wird als reiner Text gezeigt, nicht verlinkt. Bei Missbrauch kann ein Admin über PROJ-6 den Zugang entziehen.
- **HTML oder Skript im Text:** Wird als Text angezeigt, nie ausgeführt.
- **Urlaub läuft gerade:** Er ist in der Liste weiter sichtbar, bis er vorbei ist, und lässt sich vorzeitig beenden (Bis-Datum auf heute).
- **Konto wird gelöscht, während der Laden veröffentlicht ist:** Laden und Bilder verschwinden sofort.
- **Sehr große Handyfotos oder HEIC:** werden vor dem Hochladen verkleinert und umgewandelt, wie in PROJ-5.

## Technical Requirements (optional)
- **Sicherheit:** Nur die Inhaber:in mit aktivem Laden-Zugang darf ändern; geprüft in der Datenbank (Regel aus PROJ-6), nicht nur in der Oberfläche.
- **Datenschutz:** Bilder sind erst ab dem Veröffentlichen öffentlich und beim Offline-Nehmen, Entziehen oder Löschen sofort nicht mehr. Antragstelefon, Website und Instagram werden nie öffentlich ausgeliefert. Damit ist auch BUG-3 aus PROJ-6 (öffentliche Laden-Daten mit internen Spalten) hier zu lösen.
- **Mobil zuerst:** Alle Bereiche lassen sich auf 375 px Breite und in der App bequem bedienen.
- **Leistung:** Übersicht lädt in unter 2 Sekunden, Speichern eines Bereichs in unter 1 Sekunde (ohne Foto-Upload).
- **Browser:** Chrome, Firefox, Safari (auch iOS).

## Open Questions
- [ ] Texte der Hinweise im Editor (z. B. zum Porträt) sind Entwürfe. Endgültige Formulierungen vor dem Start festlegen.
- [ ] Sollen Admins zusätzlich eine Mail bekommen, wenn Name oder Adresse geändert werden, oder reicht der Hinweis im Admin-Panel? Für den Start: nur Hinweis und Protokoll.
- [ ] Brauchen Verkäufer:innen später eine Möglichkeit, Website oder Instagram trotzdem zu zeigen (z. B. nur Instagram ohne Link)? Für den Start: nein.

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Verkäufer:innen veröffentlichen selbst, sobald Pflichtangaben da sind; keine erneute Admin-Prüfung | Geprüft wurde bei der Freigabe (PROJ-6); kein Warten, weniger Arbeit für Admins; Eingriff bleibt über „Zugang entziehen“ | 2026-12-14 |
| Pflicht zum Veröffentlichen: Name, Adresse, Gewerk, Geschichte (mind. 150 Zeichen), mind. ein Foto als Titelbild | Fast alles kommt aus dem Antrag; genug für eine glaubwürdige Seite; Porträt, Logo, Öffnungszeiten, Highlights bleiben freiwillig | 2026-12-14 |
| Veröffentlichen ohne Produkte und ohne Stripe erlaubt | Läden können früh sichtbar werden; Produkte und Zahlung kommen mit eigenen Features | 2026-12-14 |
| Änderungen sind nach dem Speichern sofort live, Bereich für Bereich (Airbnb-Vorbild) | Einfach und schnell, wichtig z. B. für kurzfristig geänderte Öffnungszeiten | 2026-12-14 |
| Sonderzeiten: Einzeltage (geschlossen oder andere Zeiten) und Urlaub von–bis, nur Anzeige | Deckt Feiertage, verkaufsoffene Sonntage und Betriebsferien ab; Verkauf pausieren gehört zu Warenkorb/Checkout | 2026-12-14 |
| Name und Adresse frei änderbar, Admins werden über Protokoll und Hinweis informiert | Keine Wartezeit, aber ein Umzug aus der Region oder ein neuer Name fallen auf | 2026-12-14 |
| Bilder: Galerie (bis 10) mit Titelbild, Porträt und Logo | Zeigt die Menschen hinter den Produkten (Vision), Logo für Wiedererkennung | 2026-12-14 |
| Laden offline nehmen jederzeit selbst möglich, Angaben bleiben | Für Umbau, Pause, Aufgabe; kein Umweg über das LOKALY-Team | 2026-12-14 |
| Vorschau „So sehen Kund:innen deine Seite“ erst mit PROJ-12 | Die öffentliche Seite wird dort gebaut; keine doppelte Arbeit | 2026-12-14 |
| Web und App beide in PROJ-7 | Plan: Händlerfunktionen in beiden; Handy-first für Händler:innen | 2026-12-14 |
| Feste Laden-Adresse automatisch aus dem Namen, ändert sich nie | Links, QR-Codes und Flyer bleiben gültig; kein Missbrauch mit fremden Namen | 2026-12-14 |
| Öffentlicher Kontakt: eigene Telefonnummer und E-Mail, je freiwillig und standardmäßig aus | Antragstelefon ist für LOKALY; private Handynummern nicht ungefragt öffentlich | 2026-12-14 |
| Website und Instagram nie öffentlich, nur für Admins gespeichert | Kund:innen bleiben auf LOKALY und werden nicht zu externen Seiten oder fremden Webshops geführt | 2026-12-14 |
| Geschichte 150–3000 Zeichen, reiner Text ohne Links | Untergrenze wie „Herstellung“ im Antrag; mehr Raum für die Ladengeschichte; keine Links nach außen | 2026-12-14 |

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
