# PROJ-7: Ladenseite bearbeiten (Shop-Editor)

## Status: Deployed
**Created:** 2026-12-14
**Last Updated:** 2026-12-21

## Dependencies
- Requires: PROJ-5 (Verkäufer:in-Antrag): Angaben, Fotos, Formate für Öffnungszeiten, Highlights, Gewerke
- Requires: PROJ-6 (Händler prüfen und freigeben): Laden-Entwurf entsteht bei der Freigabe; Laden-Zugang „aktiv/entzogen“ ist die maßgebliche Sperre; Admin-Protokoll
- Nutzt: PROJ-1 (Ablagen und Regionen), PROJ-2 (Händler-Rolle, Konto löschen), PROJ-3 (App mit Reiter „Laden“)
- Neu gestaltet zusammen mit: PROJ-52 (Verkaufs-Bereich, Reiter „Laden“, Aufgaben-Liste) und PROJ-53 (Kontoeinstellungen, neuer Platz der Auszahlungen)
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

### Überarbeitung 2026-12-21: „Shop bearbeiten“ im Airbnb-Aufbau
Funktion und Regeln (Pflichtangaben, Veröffentlichen, Fotos, Sonderzeiten, Kontakt) bleiben. Neu sind **Aufbau, Optik und Übergänge** nach Vorbild des Airbnb-Inserate-Editors. Schrift, Farben, Logo, Symbole und Illustrationen bleiben LOKALY (kein Nachbau). Umgesetzt wird das zusammen mit PROJ-52 und PROJ-53.

- **Name:** überall **„Shop bearbeiten“**, in Web und App, nie „Shop Editor“.
- **Computer:** links eine Spalte mit Zurück-Pfeil (zu „Heute“), Überschrift „Shop bearbeiten“, Status darunter und Zahnrad; darunter eine scrollbare Liste von **Karten** mit kleiner Vorschau je Bereich. Rechts der geöffnete Bereich mit Überschrift, kurzer Erklärung, Inhalt und unten rechts „Speichern“ (grau, solange nichts geändert ist).
- **Reihenfolge der Karten:** „Laden fertigstellen“ bzw. „Laden veröffentlichen“ (oben), Fotos (Fotostapel mit Anzahl), Ladenname, Geschichte (gekürzt), Adresse, Über dich, Logo, Gewerk, Highlights, Öffnungszeiten, Sonderzeiten, Kontakt.
- **Reiter über der Kartenliste (seit 2026-12-22):** „Dein Shop“ (Fotos bis Sonderzeiten), „Services“ (Versand & Abholung, PROJ-8) und „Rechtliches“ (Kontakt; später die Pflichtangaben aus PROJ-56). Die Karte „Laden fertigstellen/veröffentlichen“ steht in jedem Reiter oben.
- **Zahnrad → „Einstellungen“:** Zeile mit Pfeil: **Sichtbarkeit** (veröffentlichen/offline nehmen). Versand & Abholung ist seit 2026-12-22 eine Karte im Reiter „Services“.
- **Handy-Browser und App:** erst die Kartenliste; ein Tipp öffnet den Bereich als eigene Seite von rechts, unten feste Leiste mit „Speichern“. In der App im Reiter „Laden“.
- **Auswahllisten** (Gewerk, Highlights): auf dem Handy als Blatt von unten, auf dem Computer als Fenster in der Mitte, unten „Fertig“.
- **Fotos:** Raster, oben rechts „+“ (Kamera oder Galerie), Sortieren durch Ziehen, Titelbild markiert.
- **Über dich** (ersetzt „Porträt“): rundes Porträt (ohne Foto: Anfangsbuchstabe), Vorname und „Auf LOKALY seit [Jahr]“. Der Vorname wird öffentlich. Keine Steckbrief-Fragen.
- **Fehlende Angaben:** obere Karte „Laden fertigstellen“ mit Zahl der offenen Schritte und rot „Für die Veröffentlichung erforderlich“; Klick öffnet dieselbe Liste wie die Aufgaben-Karte auf „Heute“ (PROJ-52), inklusive „Auszahlungen einrichten“ (führt in die Kontoeinstellungen, PROJ-53). Betroffene Karten mit Warnpunkt und Text, im geöffneten Bereich oben eine Leiste, was hier fehlt. Freiwillige leere Bereiche zeigen grau „Hinzufügen“.
- **Status** unter der Überschrift: „Veröffentlicht“ (grüner Punkt) oder „Nicht veröffentlicht“; Klick öffnet „Sichtbarkeit“.
- **Adressen:** jeder Bereich hat eine eigene Adresse; ohne Bereich öffnet sich auf dem Computer „Fotos“.
- **Übergänge:** gewählte Karte mit dunklem Rahmen, rechts sanftes Überblenden, Kartenliste bleibt stehen; nach dem Speichern zeigt die Karte sofort den neuen Stand und kurz „Gespeichert“. „Bewegung reduzieren“ schaltet die Animationen ab.
- **Auszahlungen** sind nicht mehr Teil von „Shop bearbeiten“ (Umzug nach PROJ-53).

### Was öffentlich wird und was nicht
- **Öffentlich, sobald veröffentlicht:** Vorname der Inhaber:in (aus dem Konto, seit 2026-12-21), Name, Adresse, Region, Geschichte, Fotos, Titelbild, Porträt, Logo, Gewerk, Highlights, Öffnungszeiten, Sonderzeiten und die öffentlichen Kontaktdaten, sofern eingeschaltet.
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
- Steckbrief-Fragen zur Inhaber:in (z. B. „Meine Arbeit“, „Wofür ich mich begeistere“) → bewusst nicht für den Start (2026-12-21)
- Vorschau-Knopf „Anzeigen“ → mit **PROJ-12**
- Auszahlungen im Editor → umgezogen nach **PROJ-53** (Kontoeinstellungen)
- Zweite Ansicht wie Airbnbs „Leitfaden zur Ankunft“ → bei LOKALY nichts Vergleichbares

## Acceptance Criteria

### Zugang und Einstieg
- [ ] Angenommen eine Verkäufer:in ist freigegeben und ihr Laden-Zugang ist aktiv, wenn sie im Verkaufs-Bereich (PROJ-52) den Reiter „Laden“ öffnet (Web und App), dann öffnet sich „Shop bearbeiten“ mit der Kartenliste aller Bereiche (überarbeitet 2026-12-21; vorher über „Ladenseite einrichten“ auf der Kontoseite, dieser Weg entfällt)
- [ ] Angenommen der Editor wird zum ersten Mal geöffnet, wenn die Übersicht erscheint, dann sind alle Angaben aus dem Antrag schon eingetragen (Name, Adresse, Geschichte aus „Herstellung“, Fotos, Gewerk, Highlights, Öffnungszeiten, Antragstelefon als Vorschlag für die öffentliche Nummer), und der Laden ist „Nicht veröffentlicht“
- [ ] Angenommen ein Konto ohne Händler-Rolle oder ohne Laden, wenn es den Editor aufruft, dann wird es abgewiesen (Web: zur Kontoseite; App: Reiter „Laden“ nicht sichtbar)
- [ ] Angenommen der Laden-Zugang wurde entzogen (PROJ-6), wenn die Verkäufer:in den Editor öffnet oder speichern will, dann ist nichts änderbar, und sie sieht „Dein Zugang ist gesperrt. Bei Fragen schreib uns.“; das gilt sofort, auch wenn sie noch angemeldet ist
- [ ] Angenommen eine andere angemeldete Person (auch eine andere Verkäufer:in), wenn sie einen fremden Laden ändern will, auch an der Oberfläche vorbei, dann wird das verweigert

### Übersicht
- [ ] Angenommen die Übersicht ist offen, wenn die Verkäufer:in sie ansieht, dann sieht sie je Bereich eine kurze Zusammenfassung (z. B. „3 Fotos“, „Mo–Fr 10–18 Uhr“) und bei fehlenden Pflichtangaben den Hinweis „Fehlt noch“, bei leeren freiwilligen Bereichen „Noch nicht ausgefüllt“
- [ ] Angenommen der Laden ist nicht veröffentlicht, wenn Pflichtangaben fehlen, dann ist „Laden veröffentlichen“ gesperrt und eine Liste nennt, was noch fehlt; ein Tipp auf einen Eintrag öffnet den Bereich

### Aufbau „Shop bearbeiten“ (Überarbeitung 2026-12-21)
- [ ] Angenommen „Shop bearbeiten“ wird auf dem Computer geöffnet, dann steht links die Spalte mit Zurück-Pfeil, Überschrift „Shop bearbeiten“, Status und Zahnrad und darunter die Kartenliste; rechts ist der gewählte Bereich offen (ohne bestimmten Bereich: „Fotos“)
- [ ] Angenommen die Kartenliste ist sichtbar, dann stehen die Karten in dieser Reihenfolge: „Laden fertigstellen“ bzw. „Laden veröffentlichen“, Fotos, Ladenname, Geschichte, Adresse, Über dich, Logo, Gewerk, Highlights, Öffnungszeiten, Sonderzeiten, Kontakt; jede mit kleiner Vorschau (z. B. Fotostapel mit „6 Fotos“, gekürzte Geschichte, Adresse)
- [ ] Angenommen eine Karte wird angeklickt, dann bekommt sie einen dunklen Rahmen, rechts blendet der Bereich sanft über, die Kartenliste bleibt an ihrer Stelle, und die Adresse im Browser zeigt den Bereich
- [ ] Angenommen die Adresse eines Bereichs wird direkt geöffnet (z. B. aus einer Aufgaben-Karte), dann ist genau dieser Bereich offen
- [ ] Angenommen ein Bereich ist offen und nichts wurde geändert, dann ist „Speichern“ grau und nicht klickbar
- [ ] Angenommen eine Änderung wurde gespeichert, dann zeigt die Karte sofort den neuen Stand und kurz „Gespeichert“
- [ ] Angenommen das Zahnrad wird geklickt, dann erscheint die Liste „Einstellungen“ mit der Zeile „Sichtbarkeit“; der Zurück-Pfeil führt zur Kartenliste
- [ ] Angenommen „Shop bearbeiten“ ist offen, wenn ein Reiter „Dein Shop“, „Services“ oder „Rechtliches“ gewählt wird, dann zeigt die Liste nur dessen Karten; ist ein Bereich geöffnet (z. B. über einen Link zu „Kontakt“), ist sein Reiter ausgewählt
- [ ] Angenommen jemand öffnet die alte Adresse `/mein-laden/shop/einstellungen/versand`, dann landet er bei `/mein-laden/shop/versand` im Reiter „Services"
- [ ] Angenommen der Status unter der Überschrift wird geklickt, dann öffnet sich „Sichtbarkeit“
- [ ] Angenommen „Shop bearbeiten“ wird auf dem Handy (Browser oder App) geöffnet, dann erscheint zuerst nur die Kartenliste; ein Tipp öffnet den Bereich als eigene Seite von rechts mit fester Leiste „Speichern“ unten
- [ ] Angenommen Gewerk oder Highlights werden bearbeitet, dann öffnet sich die Auswahl auf dem Handy als Blatt von unten und auf dem Computer als Fenster in der Mitte, jeweils mit „Fertig“
- [ ] Angenommen „Fotos“ ist offen, dann sieht die Verkäufer:in ein Raster mit markiertem Titelbild und oben rechts „+“ zum Hinzufügen (Kamera oder Galerie)
- [ ] Angenommen „Über dich“, dann zeigt die Karte das runde Porträt (ohne Foto den Anfangsbuchstaben), den Vornamen und „Auf LOKALY seit [Jahr]“; der Vorname wird in den Kontoeinstellungen (PROJ-53) geändert
- [ ] Angenommen Pflichtangaben oder Auszahlungen fehlen, dann steht oben die Karte „Laden fertigstellen“ mit der Zahl offener Schritte und rot „Für die Veröffentlichung erforderlich“; ein Klick öffnet dieselbe Liste wie auf „Heute“ (PROJ-52), „Auszahlungen einrichten“ führt in die Kontoeinstellungen
- [ ] Angenommen alle Schritte sind erledigt und der Laden ist nicht veröffentlicht, dann heißt die obere Karte „Laden veröffentlichen“
- [ ] Angenommen in einem Bereich fehlt eine Pflichtangabe, dann trägt seine Karte einen Warnpunkt mit Text (z. B. „Mindestens 1 Foto fehlt“, „Noch 40 Zeichen“), und im geöffneten Bereich steht oben eine Leiste, was fehlt
- [ ] Angenommen ein freiwilliger Bereich ist leer, dann zeigt seine Karte grau „Hinzufügen“ ohne Warnpunkt
- [ ] Angenommen das Gerät ist auf „Bewegung reduzieren“ gestellt, dann erscheinen Bereiche ohne Gleit- und Überblend-Animation
- [ ] Angenommen „Shop bearbeiten“ ist offen (Web oder App), dann steht nirgends „Shop Editor“ oder ein Punkt „Auszahlungen“

### Bereiche bearbeiten
- [ ] Angenommen ein Bereich ist geöffnet, wenn die Verkäufer:in ändert und „Speichern“ wählt, dann ist die Änderung gespeichert, die Übersicht zeigt den neuen Stand, und bei einem veröffentlichten Laden ist sie sofort öffentlich
- [ ] Angenommen ein Bereich hat ungespeicherte Änderungen, wenn die Verkäufer:in ihn verlassen will, dann wird sie gefragt, ob sie die Änderungen verwerfen möchte
- [ ] Angenommen „Ladenname“, wenn er geändert wird, dann sind 2–80 Zeichen erlaubt (Pflicht)
- [ ] Angenommen „Adresse“, wenn sie geändert wird, dann sind Straße, Hausnummer, PLZ (5 Ziffern) und Ort Pflicht, und die Region wird anhand der PLZ neu zugeordnet (unbekannte PLZ: „Außerhalb der Startregion“, Speichern trotzdem möglich)
- [ ] Angenommen Ladenname oder Adresse werden gespeichert, wenn die Änderung wirksam wird, dann entsteht ein Eintrag im Admin-Protokoll (alter und neuer Wert), und die Admin-Ansicht der Verkäufer:in (PROJ-6) zeigt den Hinweis „Name/Adresse geändert am …“
- [ ] Angenommen „Geschichte“, wenn sie geändert wird, dann sind 150–3000 Zeichen verlangt, ein Zähler zeigt den Stand, und der Text wird als reiner Text gespeichert (Internetadressen werden nicht zu Links)
- [ ] Angenommen „Fotos“, wenn die Verkäufer:in Fotos hinzufügt (Galerie oder Kamera), dann sind bis zu 10 Fotos erlaubt (JPG, PNG, WebP, HEIC, je max. 10 MB), sie sieht Vorschauen, kann die Reihenfolge ändern, einzelne entfernen und genau ein Foto als Titelbild festlegen
- [ ] Angenommen es gibt mehrere Fotos, wenn die Verkäufer:in ein Foto an eine andere Stelle zieht (Web mit Maus, Finger oder Tastatur; App mit dem Finger; auf Handy, Tablet und Computer), dann steht es danach dort, und die neue Reihenfolge ist gespeichert; die Knöpfe „nach vorn/nach hinten“ führen zum selben Ergebnis
- [ ] Angenommen es gibt Fotos, aber kein Titelbild wurde gewählt, wenn gespeichert wird, dann ist das erste Foto das Titelbild
- [ ] Angenommen das Titelbild wird entfernt, wenn noch weitere Fotos da sind, dann wird das nächste Foto Titelbild; ist kein Foto mehr da und der Laden ist veröffentlicht, dann wird das Entfernen verweigert mit „Ein veröffentlichter Laden braucht mindestens ein Foto.“
- [ ] Angenommen „Über dich“ (vorher „Porträt“), wenn die Verkäufer:in ein Foto hinzufügt oder entfernt, dann ist genau ein Bild erlaubt (gleiche Formate und Größe wie bei Fotos), mit Hinweis „Zeig dich gern bei der Arbeit, so lernen Kund:innen dich kennen.“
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
- [ ] Illustrationen/Vorschaubilder für leere Karten (z. B. Logo, Über dich): vorhandene Symbole oder eigene LOKALY-Illustrationen? (2026-12-21)
- [ ] Bestehende Tests (E2E Web und App) müssen nach der Neugestaltung angepasst werden; im Tech Design der Überarbeitung einplanen (2026-12-21)
- [ ] Kurzbiografie auf „Über dich“ (neu 2026-12-22): öffentlich auf der Ladenseite (PROJ-12)? Annahme: ja, unter dem Vornamen. Speichern braucht /backend (neue Spalte, max. 900 Zeichen, + `shop_save_section`).
- [ ] Interessen auf „Über dich“ (neu 2026-12-22): Sind sie öffentlich auf der Ladenseite (PROJ-12) zu sehen? Annahme: ja, neben dem Vornamen. Speichern braucht /backend (neue Spalte + `shop_save_section`).
- [ ] Vor dem Live-Start: Vercel Hobby ist laut Vercel nur für nicht-kommerzielle Nutzung gedacht. Für den Live-Betrieb prüfen, ob ein Wechsel auf Vercel Pro nötig ist (betrifft auch die Bild-Auslieferung über die Website).

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Verkäufer:innen veröffentlichen selbst, sobald Pflichtangaben da sind; keine erneute Admin-Prüfung | Geprüft wurde bei der Freigabe (PROJ-6); kein Warten, weniger Arbeit für Admins; Eingriff bleibt über „Zugang entziehen“ | 2026-12-14 |
| Pflicht zum Veröffentlichen: Name, Adresse, Gewerk, Geschichte (mind. 150 Zeichen), mind. ein Foto als Titelbild | Fast alles kommt aus dem Antrag; genug für eine glaubwürdige Seite; Porträt, Logo, Öffnungszeiten, Highlights bleiben freiwillig | 2026-12-14 |
| Veröffentlichen ohne Produkte und ohne Stripe erlaubt | Läden können früh sichtbar werden; Produkte und Zahlung kommen mit eigenen Features. **Teilweise ersetzt durch PROJ-9 (2026-12-18): Veröffentlichen erst mit eingerichteten Auszahlungen.** | 2026-12-14 |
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
| Neugestaltung als „Shop bearbeiten“ nach Airbnb-Inserate-Editor: Kartenliste links, Bereich rechts; Handy: Liste, dann Bereich von rechts | Wunsch des Gründers (Video 2026-12-21); bewährter, ruhiger Aufbau; Regeln bleiben unverändert | 2026-12-21 |
| Name überall „Shop bearbeiten“, nie „Shop Editor“ | Verständlich und deutsch, Wunsch des Gründers | 2026-12-21 |
| Zahnrad → „Einstellungen“ mit Sichtbarkeit und Versand & Abholung | Selten genutzte Einstellungen getrennt von der Gestaltung, wie bei Airbnb. **Geändert 2026-12-22:** Versand & Abholung ist jetzt eine Karte im Reiter „Services“. | 2026-12-21 |
| Drei Reiter „Dein Shop · Services · Rechtliches“ über der Kartenliste | Vorbild: HTML-Prototyp des Gründers; die lange Kartenliste wird übersichtlicher, Platz für spätere Services und die Pflichtangaben | 2026-12-22 |
| Versand & Abholung unter „Services“, Kontakt unter „Rechtliches“; Zahnrad behält nur „Sichtbarkeit“ | Entscheidung des Gründers; Pflichtangaben der Verkäufer:innen (Impressum, Steuern, Widerruf) kommen als eigene Spec PROJ-56 | 2026-12-22 |
| Auswahllisten als Blatt (Handy) bzw. Fenster (Computer) mit „Fertig“ | Lange Listen bleiben übersichtlich; Vorbild Airbnb „Interessen“ | 2026-12-21 |
| „Porträt“ wird „Über dich“ mit Vorname und „Auf LOKALY seit“; Vorname öffentlich; keine Steckbrief-Fragen | Zeigt den Menschen hinter dem Laden (Vision); Geschichte erzählt schon genug; Steckbrief später möglich | 2026-12-21 |
| Fehlende Angaben in drei Stufen: obere Karte (gleiche Liste wie „Heute“), Warnpunkt auf Karten, Leiste im Bereich | Man sieht sofort, was fehlt und wo; eine gemeinsame Aufgaben-Liste für PROJ-52 und PROJ-7 | 2026-12-21 |
| Einstieg nur noch über den Reiter „Laden“ im Verkaufs-Bereich; „Ladenseite einrichten“ auf der Kontoseite entfällt | Ein klarer Weg, passend zu PROJ-52 | 2026-12-21 |
| Jeder Bereich mit eigener Adresse; ohne Bereich auf dem Computer „Fotos“ | Direkte Sprünge aus Aufgaben-Karten und E-Mails; Fotos sind das Wichtigste, wie bei Airbnb | 2026-12-21 |
| „Über dich“ bekommt Interessen (max. 20, feste Liste) wie bei Airbnb | Wunsch des Gründers; macht den Menschen hinter dem Laden greifbar, ohne freie Steckbrief-Texte | 2026-12-22 |
| „Über dich“ bekommt eine Kurzbiografie (max. 900 Zeichen, reiner Text) | Wunsch des Gründers; ergänzt die Ladengeschichte um die Person; 900 Zeichen reichen für ein paar Sätze und bleiben auf dem Handy lesbar | 2026-12-22 |
| Das erste Foto ist automatisch das Titelbild | Wunsch des Gründers; ein Prinzip statt zwei (Reihenfolge und Titelbild-Markierung), wie bei Airbnb | 2026-12-22 |
| Seitenleisten ohne Abdunklung, schieben den Inhalt nach links; „Fertig“ in Ink, nie volle Breite; keine Knöpfe in Markenfarbe | Wunsch des Gründers nach Airbnb-Vorbild: ruhiger, der Inhalt bleibt sichtbar | 2026-12-22 |

### Technical Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Neue vertrauliche Bildablage `shop-media` (nur Bilder, max. 10 MB), Ordner je Konto | Die vorhandene öffentliche Ablage zeigt jedes Bild jedem mit Link; „erst ab Veröffentlichung“ und „sofort weg beim Offline-Nehmen“ lassen sich dort nicht sicher umsetzen | 2026-12-14 |
| Öffentliche Bilder über eine eigene Bild-Adresse der Website, die bei jedem Abruf prüft, ob der Laden veröffentlicht und aktiv ist; kurze Zwischenspeicherung (wenige Minuten) | Eine einzige Wahrheit (die Datenbank), keine Kopien, die synchron gehalten werden müssen; Sperren wirkt binnen Minuten; App und Web nutzen dieselben Adressen | 2026-12-14 |
| Antragsfotos werden beim ersten Öffnen des Editors in `shop-media` kopiert | Antragsdateien bleiben unverändert als Nachweis bei der Prüfung; der Laden hat danach eigene, unabhängige Bilder | 2026-12-14 |
| Alle Änderungen über Datenbank-Funktionen (je Bereich eine), die Inhaber:in, aktiven Zugang und alle Regeln selbst prüfen | Web und App (die keinen eigenen Server hat) nutzen dieselbe Schnittstelle; Regeln gelten auch an der Oberfläche vorbei; Muster aus PROJ-5/6 | 2026-12-14 |
| Gleichzeitiges Bearbeiten: Beim Speichern schickt das Gerät mit, wie der Bereich beim Öffnen aussah; weicht der aktuelle Stand ab, kommt „inzwischen geändert“ | Schützt pro Bereich, ohne andere Bereiche zu blockieren; keine zusätzlichen Zeitstempel je Bereich nötig | 2026-12-14 |
| Öffentliche Laden-Daten nur über eine eigene, schmale Leseschnittstelle mit ausschließlich öffentlichen Feldern; Nutzer:innen ohne Anmeldung lesen die Laden-Tabelle nicht mehr direkt | Behebt BUG-3 aus PROJ-6; Antragstelefon, Website, Instagram, Konto-ID und Ablagepfade können nie öffentlich werden | 2026-12-14 |
| Sonderzeiten als eigene Liste (Einzeltag oder Urlaub) statt im Öffnungszeiten-Feld | Einfach zu prüfen (Überschneidung, max. 30 kommende), abgelaufene Einträge lassen sich ausblenden, PROJ-12/13 können „heute geöffnet?“ berechnen | 2026-12-14 |
| Laden-Adresse (Slug) erzeugt die Datenbank beim ersten Veröffentlichen, eindeutig und unveränderlich | Keine doppelten Adressen, auch wenn zwei Läden gleichzeitig veröffentlichen | 2026-12-14 |
| Name-/Adressänderung, Veröffentlichen und Offline-Nehmen landen im **Verlauf** der Verkäufer:in im Admin-Panel (PROJ-6), dazu ein Hinweis in der Liste und im Antrag | Das Admin-Protokoll zeichnet Handlungen von Admins auf; Handlungen der Verkäufer:in gehören in ihren Verlauf, dort sehen Admins sie im Zusammenhang | 2026-12-14 |
| Fotos per Ziehen sortierbar (Drag and Drop) im Web und in der App, auf allen Geräten (Maus, Finger, Tastatur); zusätzlich Knöpfe „nach vorn/nach hinten“ und „Als Titelbild“ | Wunsch des Gründers: natürliches Sortieren wie bei Airbnb; Knöpfe bleiben für Screenreader und als Ausweichweg | 2026-12-14 |
| Web: `@dnd-kit/react` für das Ziehen | Unterstützt Maus, Touch und Tastatur, Raster-Sortierung, aktiv gepflegt | 2026-12-14 |
| App: `react-native-sortables` für das Ziehen im Raster | Baut auf den schon installierten Reanimated 4 und Gesture Handler 3 auf, ruckelfrei auf iOS und Android | 2026-12-14 |
| Bilder werden vor dem Hochladen auf dem Gerät verkleinert und als JPG gespeichert (wie PROJ-5); Logo behält PNG, wenn es transparent ist | Schnelle Uploads über Mobilfunk, HEIC überall lesbar; Logos mit transparentem Hintergrund bleiben sauber | 2026-12-14 |
| App: Bildauswahl und Kamera mit expo-image-picker, Verkleinern mit expo-image-manipulator | Bewährte Expo-Bausteine, schon in PROJ-5 vorgesehen | 2026-12-14 |

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)

### Überblick
Der Editor ist im Web eine eigene Seite im Konto der Verkäufer:in, in der App der Reiter „Laden“. Beide sprechen mit **denselben Datenbank-Funktionen**. Diese prüfen bei jedem Speichern, dass die Person Inhaber:in ist, ihr Zugang aktiv ist und alle Regeln der Spec eingehalten sind. So gelten die Regeln überall gleich, auch an der Oberfläche vorbei.

Bilder liegen in einer neuen **vertraulichen Bildablage**. Öffentlich werden sie nur über eine Bild-Adresse der Website, die bei jedem Abruf nachsieht, ob der Laden gerade veröffentlicht und aktiv ist. Wird der Laden offline genommen, gesperrt oder gelöscht, sind die Bilder nach wenigen Minuten nicht mehr abrufbar.

### A) Bildschirme und Bausteine

```
Web: Konto → „Ladenseite einrichten“  (Seite „Meine Ladenseite“)
App: Reiter „Laden“
+-- Kopf: Ladenname, Status-Plakette („Nicht veröffentlicht“ / „Veröffentlicht seit …“)
|   +-- Laden-Adresse (z. B. lokaly.de/laden/toepferei-holm), sobald einmal veröffentlicht
+-- Hinweisleiste „Das fehlt noch zum Veröffentlichen“ (Liste, Tipp öffnet den Bereich)
+-- Übersicht: 12 Bereichs-Karten mit Zusammenfassung
|   („3 Fotos“, „Mo–Fr 10–18 Uhr“, „Fehlt noch“, „Noch nicht ausgefüllt“)
+-- Bereichs-Bearbeitung (Web: eigene Seite bzw. Seitenbereich; App: eigener Bildschirm)
|   +-- Ladenname                      (Textfeld, 2–80 Zeichen)
|   +-- Adresse                        (Straße, Nr., PLZ, Ort; Region wird angezeigt)
|   +-- Geschichte                     (Textfeld mit Zähler 150–3000)
|   +-- Fotos                          (Raster mit Vorschau, per Ziehen sortierbar mit Maus,
|   |                                   Finger oder Tastatur; zusätzlich „Als Titelbild“,
|   |                                   nach vorn/hinten, Entfernen; Hinzufügen: Galerie oder
|   |                                   Kamera, Fortschritt, „Erneut versuchen“)
|   +-- Porträt                        (ein Bild, Hinweistext)
|   +-- Logo                           (ein Bild, Vorschau rund/quadratisch)
|   +-- Gewerk                         (Kacheln wie im Antrag)
|   +-- Highlights                     (Kacheln wie im Antrag)
|   +-- Öffnungszeiten                 (Baustein aus dem Antrag wiederverwendet)
|   +-- Sonderzeiten                   (Liste kommender Einträge, „Einzeltag hinzufügen“,
|   |                                   „Urlaub hinzufügen“, Bearbeiten/Löschen)
|   +-- Kontakt für Kund:innen         (Telefon + Schalter, E-Mail + Schalter)
|   +-- Fußleiste: „Speichern“ / „Abbrechen“; Rückfrage bei ungespeicherten Änderungen
|   +-- Hinweis „Dieser Bereich wurde inzwischen geändert“ (Neu laden / Trotzdem speichern)
+-- Sichtbarkeit: „Laden veröffentlichen“ bzw. „Laden offline nehmen“ (mit Bestätigung)
+-- Gesperrt-Ansicht: „Dein Zugang ist gesperrt. Bei Fragen schreib uns.“

Admin-Panel (PROJ-6, kleine Ergänzung)
+-- Verlauf der Verkäufer:in: „Laden veröffentlicht“, „Offline genommen“,
|   „Name geändert: alt → neu“, „Adresse geändert: alt → neu“
+-- Hinweis „Name/Adresse geändert am …“ in Liste und Antragsansicht
```

**Wiederverwendet** aus PROJ-5: Öffnungszeiten-Baustein, Gewerk- und Highlight-Kacheln, Foto-Hochlader mit Verkleinern, Prüfregeln (Telefon, PLZ, Zeitspannen), gemeinsame Listen und Formate (Web und App teilen sie bereits).

### B) Daten

**Laden** (vorhanden aus PROJ-6, wird ergänzt)
- Neu: Laden-Adresse (Slug, ab erster Veröffentlichung, unveränderlich), „veröffentlicht seit“, „zuerst veröffentlicht am“
- Neu: öffentliche Telefonnummer + Schalter „zeigen“, öffentliche E-Mail + Schalter „zeigen“
- Neu: „Name/Adresse zuletzt geändert am“ (für den Admin-Hinweis)
- Geschichte darf jetzt bis 3000 Zeichen lang sein
- Website, Instagram und Antragstelefon bleiben gespeichert, werden aber nie öffentlich ausgeliefert
- Die Verweise auf die Antragsfotos werden durch die eigenen Laden-Bilder ersetzt

**Laden-Bilder** (neu)
- Laden, Art (Galerie, Porträt oder Logo), Ablagepfad, Reihenfolge, „ist Titelbild“, Größe, Zeitpunkt
- Galerie höchstens 10, Porträt und Logo höchstens je 1, genau ein Titelbild sobald es Fotos gibt
- Dateien in der neuen vertraulichen Ablage `shop-media`, Ordner je Konto (so findet die Kontolöschung sie)

**Sonderzeiten** (neu)
- Laden, Art (Einzeltag oder Urlaub), Von-Datum, Bis-Datum (beim Einzeltag gleich), geschlossen oder bis zu zwei Zeitspannen, Hinweis (max. 80 Zeichen)
- Höchstens 30 kommende Einträge, keine Überschneidungen, Vergangenes wird ausgeblendet

**Verlauf der Verkäufer:in** (vorhanden aus PROJ-6, neue Ereignisarten)
- Laden veröffentlicht, Laden offline genommen, Name geändert (alt/neu), Adresse geändert (alt/neu)

**Öffentliche Leseschnittstelle** (neu, ersetzt den direkten öffentlichen Lesezugriff auf die Laden-Tabelle)
- Liefert nur veröffentlichte und aktive Läden und nur öffentliche Felder: Name, Laden-Adresse, Anschrift, Region, Geschichte, Gewerke, Highlights, Öffnungs- und Sonderzeiten, Bild-Adressen, öffentlicher Kontakt nur wenn eingeschaltet
- Wird von PROJ-12 (öffentliche Ladenseite) und PROJ-13 (Suche) genutzt

### C) Abläufe

1. **Erstes Öffnen:** Die Datenbank kopiert die Antragsfotos in `shop-media`, legt sie als Galerie an (erstes Foto = Titelbild) und übernimmt die Antragstelefonnummer als Vorschlag für die öffentliche Nummer (Schalter aus). Das passiert nur einmal.
2. **Bereich speichern:** Das Gerät schickt die neuen Werte und den Stand beim Öffnen. Die Datenbank prüft Inhaber:in, aktiven Zugang, Regeln und ob sich der Bereich inzwischen geändert hat. Ist der Laden veröffentlicht, gilt eine Pflichtangabe als unlöschbar.
3. **Name oder Adresse geändert:** Region wird aus der PLZ neu bestimmt, Verlaufseintrag mit altem und neuem Wert, Zeitpunkt für den Admin-Hinweis.
4. **Bild hinzufügen:** Das Gerät verkleinert das Bild, lädt es direkt in den eigenen Ordner der vertraulichen Ablage (nur bei aktivem Zugang erlaubt) und meldet es dann bei der Datenbank an, die Anzahl und Art prüft. Halb hochgeladene oder nicht angemeldete Dateien räumt die tägliche Aufräumarbeit weg.
5. **Bild entfernen:** Eintrag weg, Datei wird gelöscht. Das Titelbild rückt nach; beim veröffentlichten Laden ist das letzte Foto nicht entfernbar.
6. **Veröffentlichen:** Die Datenbank prüft die Pflichtangaben, vergibt beim ersten Mal die feste Laden-Adresse, setzt „veröffentlicht“ und schreibt den Verlauf.
7. **Offline nehmen:** sofort nicht mehr in der öffentlichen Leseschnittstelle; Bilder sind nach Ablauf der kurzen Zwischenspeicherung (wenige Minuten) nicht mehr abrufbar.
8. **Öffentlicher Bildabruf:** Die Bild-Adresse der Website prüft, ob das Bild zu einem veröffentlichten, aktiven Laden gehört, und liefert es dann aus; sonst „nicht gefunden“.
9. **Zugang entzogen (PROJ-6):** wirkt sofort auf Editor, Leseschnittstelle und Bildabruf, ohne weitere Schritte.
10. **Konto gelöscht (PROJ-2):** Laden, Bild-Einträge und Sonderzeiten verschwinden mit dem Konto; die bestehende Kontolöschung löscht zusätzlich den Ordner in `shop-media`.

### D) Technische Entscheidungen (warum)
- **Eigene vertrauliche Bildablage statt der öffentlichen:** Die öffentliche Ablage gibt jedes Bild an jeden heraus, der die Adresse kennt, und lässt sich nicht nachträglich sperren. Die Spec verlangt aber „erst ab Veröffentlichung“ und „sofort weg beim Offline-Nehmen“.
- **Bild-Adresse über die Website statt Kopien:** Kopien in eine öffentliche Ablage müssten bei jeder Änderung, jedem Offline-Nehmen und jeder Sperre nachgezogen werden, was fehleranfällig ist. So entscheidet immer die Datenbank. Kurze Zwischenspeicherung hält die Last gering.
- **Datenbank-Funktionen als gemeinsame Schnittstelle:** Die App hat keinen eigenen Server. Mit Funktionen in der Datenbank gelten für Web und App dieselben Regeln, und niemand kann sie über die Schnittstelle umgehen. Das ist dasselbe Muster wie in PROJ-5 und PROJ-6.
- **Schmale öffentliche Leseschnittstelle:** Statt die ganze Laden-Tabelle öffentlich lesbar zu lassen, gibt es nur die öffentlichen Felder heraus. Das behebt BUG-3 aus PROJ-6 und schützt vor künftigen Versehen, wenn neue interne Felder dazukommen.
- **Verlauf statt Admin-Protokoll für Handlungen der Verkäufer:in:** Das Admin-Protokoll aus PROJ-4 zeichnet auf, was Admins tun. Was Verkäufer:innen tun, gehört in deren Verlauf, den Admins in PROJ-6 ohnehin sehen. (Abweichung von der Spec-Formulierung „Admin-Protokoll“, inhaltlich gleich.)
- **Fotos sortieren per Ziehen und per Knopf:** Ziehen ist der natürliche Weg (Web: Maus, Finger, Tastatur; App: Finger). Die Knöpfe bleiben für Screenreader und als Ausweichweg. Die neue Reihenfolge wird erst beim Loslassen gespeichert.

### E) Pakete
- **App:** `expo-image-picker` (Kamera und Galerie), `expo-image-manipulator` (Verkleinern und Umwandeln), `react-native-sortables` (Fotos per Ziehen sortieren)
- **Web:** `@dnd-kit/react` (Fotos per Ziehen sortieren; Maus, Touch, Tastatur). Sonst nichts Neues: Foto-Verkleinern, Formulare und Telefonprüfung sind vorhanden

### F) Arbeitspakete
1. **/frontend (Web):** Seite „Meine Ladenseite“ mit Übersicht, allen Bereichen, Sonderzeiten, Sichtbarkeit; Knopf „Ladenseite einrichten“ auf der Kontoseite aktivieren; kleine Ergänzungen im Admin-Panel (Verlauf, Hinweis)
2. **/frontend (App):** Reiter „Laden“ mit denselben Bereichen, Kamera und Galerie
3. **/backend:** neue Ablage `shop-media` mit Zugriffsregeln, Ergänzungen der Laden-Tabelle, Laden-Bilder, Sonderzeiten, Datenbank-Funktionen je Bereich, Veröffentlichen/Offline, öffentliche Leseschnittstelle (ersetzt öffentlichen Tabellenzugriff, **Änderung der Zugriffsregeln, braucht deine Zustimmung**), Bild-Adresse der Website, Erweiterung der Kontolöschung und der täglichen Aufräumarbeit

### G) Manuelle Schritte für den Gründer
- Datenbank-Änderungen, die löschen oder Zugriffsregeln ändern, führst du wie bisher im SQL-Editor aus (Anleitung kommt in /backend).
- Danach einmal in der App testen: Kamera-Zugriff erlauben, wenn das Handy fragt.

### Tech Design der Überarbeitung (2026-12-21)
Gemeinsam mit PROJ-52 und PROJ-53 geplant: siehe **PROJ-52 → Tech Design**. Kurz: „Shop bearbeiten“ zieht nach `/mein-laden/shop/…` (alte Adressen leiten weiter), bekommt ein neues Gerüst (Kartenliste links, Bereich rechts, Zahnrad-Liste), die Formulare der Bereiche bleiben. Die öffentliche Laden-Schnittstelle liefert zusätzlich Vorname und „Auf LOKALY seit“. Auszahlungen ziehen in die Kontoeinstellungen.

### Umsetzung der Überarbeitung (Website, 2026-12-21)
- „Shop bearbeiten“ unter `/mein-laden/shop`, `/mein-laden/shop/[bereich]`, `/mein-laden/shop/einstellungen/[bereich]`; Gerüst `EditorShell` (Kartenliste mit Fotostapel, „Über dich“ mit Porträt/Anfangsbuchstabe, Warnpunkten; Zahnrad-Liste), rechter Teil `SectionFrame` neu (Hinweisleiste, nur „Speichern“)
- Gewerk und Highlights: Auswahl als Fenster (Computer) bzw. Blatt (Handy) mit „Fertig“
- „Über dich“ zeigt Vorname (Kontoeinstellungen) und „Auf LOKALY seit“
- Alte Übersicht entfernt; alte Adressen leiten weiter
- App folgt als eigener Schritt

### Feinschliff nach Airbnb-Aufnahmen (Website, 2026-12-22)
Grundlage: drei Bildschirmaufnahmen des Gründers aus dem Airbnb-Inserate-Editor (Ausstattung, Fotorundgang, Gastgeber-Profil). Muster übernommen, bewusst abgewandelt (Farben, Schrift, Logo bleiben LOKALY).
- Laden-Zustände: drei pulsierende Punkte im rechten Teil beim Wechseln eines Bereichs (`loading.tsx` in `/mein-laden`, Bereichen und Kontoeinstellungen); Bilder blenden nach dem Laden ein (`FadeImage`).
- Fenster (alle Dialoge): weicherer Schleier (50 %), gleiten 8 px von unten herein und beim Schließen leicht nach unten weg.
- Kartenliste links schmaler (380 px), feinere Schrift; Highlights- und Gewerk-Karte zeigen bis zu drei Einträge mit Symbol.
- Knöpfe neben der Überschrift (`SectionFrame` → `actions`): rundes „+“ bzw. Pille „Bearbeiten“.
- Fotos: Raster statt großer Wahlflächen; „+“ öffnet „Fotos hinzufügen“ mit Ablagefläche und „Durchsuchen“ (Handy: „Foto aufnehmen“ / „Aus Galerie wählen“), Vorschau der gewählten Fotos, „Hochladen“; hochladende Fotos erscheinen blass mit Punkten. Leerzustand mit Symbol und Knopf.
- Highlights: gewählte Einträge als Zeilen mit Symbol (Entfernen per ×); „+“ öffnet eine Liste mit Gruppen-Pillen (Alle, Gemeinschaft, Zugang, Herstellung, Im Laden), „+“ wird sofort zum Haken. **Abweichung von Airbnb:** Liste gleitet als Seitenfenster herein (Handy: von unten) statt die Seite umzubauen; gespeichert wird beim Schließen mit „Fertig“, ohne „Speichern“-Leiste.
- Gewerk: gewählte Gewerke als Zeilen („Haupt-Gewerk“), „Bearbeiten“ öffnet die Kachel-Auswahl im Seitenfenster, Speichern beim Schließen.
- Über dich und Logo: großes rundes Bild mit Pille „Hinzufügen“/„Ändern“ (öffnet dasselbe Upload-Fenster), darunter Zeilen „Dein Vorname“ (→ Kontoeinstellungen), „Auf LOKALY seit / Neu auf LOKALY“, „… entfernen“.

### Feinschliff Runde 2 (Website, 2026-12-22)
Wünsche des Gründers nach Durchsicht von Runde 1:
- **Seitenleiste ohne Abdunklung** (`SidePanel`): Auf dem Computer gleitet sie von rechts herein (440 px, 0,4 s) und schiebt den Inhalt nach links; die Kartenliste klappt dabei ein. Auf dem Handy füllt sie den Bildschirm und gleitet von rechts herein. Escape schließt, der Fokus springt zurück.
- **„Fertig“-Knöpfe** immer #222222 (Ink) und nur so breit wie nötig. **Keine Knöpfe in Markenfarbe mehr**: Die Variante `brand` und der Haupt-Knopf mit Lichtschein sind jetzt auf der ganzen Website Ink (auch bei der Anmeldung).
- **Größere Ecken** bei schwebenden Elementen: Fenster 32 px (Handy 28 px), Blätter 28 px, Menüs 16 px.
- **Eingabefelder** weiß statt grau, mit mehr Innenabstand (Textfelder 20 px, Felder 60 px hoch).
- **Drei Punkte beim Bereichswechsel** im rechten Teil, mindestens etwa 0,45 s lang, damit jeder Wechsel gleich wirkt (nicht bei ungespeicherten Änderungen).
- **„Über dich“: Interessen** wie bei Airbnb: Fenster „Was interessiert dich?“ mit Pillen, „Alle anzeigen“ mit Suche und Häkchen-Liste, höchstens 20. Die Liste (46 Interessen mit Symbolen) liegt in `shared/shop-editor/interests.ts` und ist für Web und App gleich.
- Etwas mehr Weißraum (Überschriften, Abstände, Kartenliste 400 px).
- Höhe der Seitenleiste und der Kartenliste berücksichtigt in der Testumgebung den Hinweisstreifen oben (sonst war „Fertig“ unten abgeschnitten).
- Der Schritte-Dialog auf „Heute“ ist auf dem Computer jetzt ein mittiges Fenster.
- **Übergangslösung:** Interessen werden bis /backend nur im Browser-Tab gemerkt (sessionStorage), nicht in der Datenbank.

### Feinschliff Runde 3 (Website, 2026-12-22)
- Schließen-Kreuze überall (Seitenleisten, Fenster, Blätter, Menü): 40 px rund, ohne Hintergrund, beim Hover #F7F7F7; mehr Abstand zum Rand.
- Gewerk-Seitenleiste: Liste in **einer Spalte** (Symbol links, Name rechts, „+“ → Haken, Haupt-Gewerk mit Pille „Haupt“). Der Antrag (PROJ-5) behält die Kacheln.
- Highlights-Seitenleiste: Gruppen-Pillen stehen fest über der Liste (`SidePanel` → `toolbar`), die Liste scrollt nicht mehr darunter durch. Oben zunächst **zwei Reihen**; beim Scrollen nach unten gleiten sie weich in **eine Reihe** (waagerecht scrollbar, Ausblenden nach rechts), ganz oben wieder zwei Reihen (`PillFilter`, jede Pille wandert an ihren neuen Platz).
- **„Über dich“: Kurzbiografie** (neu): höchstens 900 Zeichen, reiner Text, bearbeitet in einer Seitenleiste von rechts mit Zeichenzähler und „Fertig“. Regeln in `shared/shop-editor/bio.ts` (mit Tests). **Übergangslösung:** bis /backend nur im Browser-Tab gemerkt (sessionStorage), wie die Interessen.
- Seitenleiste und Kartenliste docken in der Testumgebung unter dem Hinweisstreifen an (auch beim Scrollen).

### Titelbild = erstes Foto (Website, 2026-12-22)
- Das erste Foto der Reihe ist immer das Titelbild (Abzeichen „Titelbild“ auf dem ersten Foto). „Als Titelbild“ im Foto-Menü schiebt das Foto nach vorn.
- **Übergangslösung bis /backend:** Die Datenbank führt das Titelbild noch als eigenen Vermerk. Die Seite setzt ihn nach jedem Sortieren, Hinzufügen oder Entfernen auf das erste Foto. /backend: Sortier- und Lösch-Funktion setzen den Vermerk selbst.

### Handy und Tablet: alles gleitet von unten (Website, 2026-12-22)
- Unter 1024 px (Handy, iPad hochkant) steigen Seitenleisten von „Shop bearbeiten“, das Menü und die Konto-Leisten als Blatt von unten auf; dazu ein leichter Schleier (25 %), die Seite dahinter sackt 14 px nach unten, dahinter ist es schwarz. Alles in 250 ms (Schließen 200 ms). Dialoge: gleicher Schleier und gleiches Absacken. Auf dem Computer bleibt alles wie gehabt.
- Umsetzung: neue Sheet-Seite `right-lg` (rechts ab 1024 px, sonst unten), `data-sink` an allen Schleiern, Regel in `globals.css`, Hülle `data-app-root` im Root-Layout. Geprüft auf 390 px und 820 px (Seite sackt 14 px, danach wieder 0).

- **Nachtrag 2026-12-22:** Unter 1024 px sehen alle Fenster (Foto-Upload, Rückfragen, weitere Dialoge, Menü) genau aus wie die Seitenleiste: fast bildschirmhohes Blatt von unten, gleiche Überschrift und Schaltflächenleiste. Bewegung geschmeidiger: 300 ms hinein / 250 ms hinaus mit Kurve `cubic-bezier(0.32,0.72,0,1)` (schneller Start, weiches Ankommen). Technisch: Markierung `data-sheet` (Regeln in `globals.css`); die Wisch-Schublade (vaul) wird in `ResponsivePanel` nicht mehr genutzt. Das Ablagefeld im Foto-Upload ist dort höher (bis 440 px).
- **Nachtrag 2 (2026-12-22):** Die Blätter sind nur noch **zwei Drittel des Bildschirms hoch** und haben oben eine **Griffleiste** (`SheetGrabber`): Herunterziehen um mehr als ein Viertel der Höhe oder kurzes Wischen nach unten schließt, sonst federt das Blatt zurück. Nur unter 1024 px. Bewegung langsamer: 500 ms hinein, 400 ms hinaus (gleiche Kurve). Ablagefeld im Foto-Upload passt sich dem kleineren Blatt an.
- **Nachtrag 3 (2026-12-22):** Die Seitenleiste von „Shop bearbeiten“ (Highlights, Gewerk …) nutzt auf Handy/Tablet jetzt dieselbe Bewegung wie alle anderen Fenster (gleiche Keyframes über `data-sheet` + `data-state`); vorher setzte die gemeinsame Regel ihr Hereingleiten versehentlich außer Kraft. Gemessen: Highlights und Foto-Upload laufen gleich. **Das Absacken der Seite und der schwarze Hintergrund sind gestrichen** (`data-sink`, `data-app-root` entfernt); der leichte Schleier bleibt.
- **Nachtrag 4 (2026-12-22):** Fenster „Was interessiert dich?“ zeigt unter 1024 px nur **6 Vorschläge** (bereits gewählte Interessen immer zusätzlich), damit „Alle anzeigen“ ohne Scrollen sichtbar bleibt; Kopf dort kompakter (Kreuz rechts neben der Überschrift). Geprüft auf 375×667, 390×844 und 820×1180.
- **Nachtrag 5 (2026-12-23):** Der Zurück-Pfeil zu „Heute“ oben in der Kartenliste entfällt; zurück geht es über die Bereichs-Reiter oben (Computer) bzw. die untere Leiste (Handy). Der Zurück-Pfeil innerhalb eines geöffneten Bereichs auf dem Handy (zur Kartenliste) und in den Einstellungen bleibt.
- **Nachtrag 6 (2026-12-23):** Foto-Stapel links in der Kartenliste („N Fotos“ mit drei Vorschaubildern): Nach dem Umsortieren per Ziehen tauschen die Karten sichtbar die Plätze wie ein Kartenstapel. Die neue Titelbild-Karte hebt sich kurz an und schiebt sich nach vorn in die Mitte, die anderen tauchen kurz ab und gleiten hinter sie (600 ms, leichte Feder). Der Tausch startet, sobald die neue Reihenfolge gespeichert ist (etwa eine halbe Sekunde nach dem Loslassen). Bei „Bewegung reduzieren“ entfällt die Animation.
- **Nachtrag 7 (2026-12-23):** Persönliche Interessen: Wird ein Interesse gewählt oder abgewählt, gleiten alle Chips im Fenster „Was interessiert dich?“ weich an ihren neuen Platz (gewählte reihen sich vorn ein; 520 ms mit leichter Feder), statt zu springen. Neu sichtbare Chips blenden sanft ein. Dasselbe gilt für die Liste „Deine Interessen“ nach dem Speichern. Technisch: kleiner Hook `useFlip` (FLIP-Technik); bei „Bewegung reduzieren“ ohne Animation.
- **Nachtrag 8 (2026-12-23):** (a) Ein frisch gewähltes Interesse ploppt kurz auf (bis 114 %, 420 ms), während es nach vorn gleitet. (b) Neuer Block **„Mein Profil“** auf „Über dich“ (zwischen Vorname/Mitglied-seit und Kurzbiografie), nach Airbnb-Vorbild in zwei Spalten (Handy: eine), 11 freiwillige Fragen: So lange besitze ich mein Geschäft (Jahre, 0–150), Geburtsjahrzehnt (1940er–2000er, Anzeige „Geboren in den 60ern“), Lieblingsort zum lokalen Einkaufen, Einsame Insel, Lieblingsessen, Freizeit, Lieblingssong, Haustiere, Unnütze Fakten, Was ich mir wünsche, Davon kann ich nicht genug haben (Freitext, höchstens 40 Zeichen). Jede Frage öffnet ein eigenes Fenster (unter 1024 px als Blatt von unten) mit „Leeren“ und „Speichern“; leer speichern entfernt die Antwort. Unbeantwortete Fragen stehen grau ohne Antwort. Logik in `shared/shop-editor/profile-questions.ts` (mit Tests). **Vorläufig nur im Browser-Tab gespeichert** wie Kurzbiografie und Interessen; `/backend` muss eine Spalte für die Antworten ergänzen (und die öffentliche Anzeige kommt mit PROJ-12).
- **Nachtrag 9 (2026-12-23):** „So lange besitze ich mein Geschäft“ hat statt eines Eingabefelds ein **Zahlenrad**: große Zahl (60 px, Semibold) mit Minus links und Plus rechts, Schritte von **0,5 Jahren** (0 bis 150; Anzeige z. B. „1,5 Jahre“, „Ein halbes Jahr“, 0 = „Weniger als ein halbes Jahr“). Ändern geht auch per Mausrad/Trackpad über der Zahl, per Wischen nach oben/unten (Handy) und mit den Pfeiltasten (Bedienhilfe: `spinbutton`). Jede Änderung spielt ein **leises Klick-Geräusch** wie ein Rädchen, im Browser erzeugt (Web Audio, keine Tondatei); der Ton wird beim Antippen der Frage freigeschaltet, wie es Browser verlangen. Auf dem iPhone ist er im Stumm-Modus nicht zu hören.
- **Nachtrag 10 (2026-12-23):** In der Kartenliste bleiben jetzt **Überschrift „Shop bearbeiten“, Status und Zahnrad zusammen mit den Reitern** beim Scrollen oben stehen (ein gemeinsamer Sticky-Kopf; Handy: direkt unter der Kopfzeile, Computer: oben in der linken Spalte).
- **Nachtrag 11 (2026-12-23):** Foto-Stapel in der Rubrik „Fotos“: jedes Foto im Seitenverhältnis **100 breit : 94 hoch** (160 × 150 px); die Anzahl („6 Fotos“) steht als Glas-Etikett oben auf dem vorderen Foto, im selben Liquid-Glass-Stil wie das Etikett in der Galerie (`GLASS_LABEL` in `src/components/three-d.ts`). **Begriff überall „Titelfoto“ statt „Titelbild“** (Etikett, Menü „Als Titelfoto (nach vorn)“, Hinweise, Pflichtangabe „Mindestens ein Foto als Titelfoto“; Web, App und E2E-Tests angepasst). Nachtrag: Die Stapel-Fotos haben größere Ecken (20 px) und leichte 3D-Kanten (helle Oberkante, zarter Schatten an der Unterkante, kurzer weicher Schlagschatten), deutlich leichter als die übrigen 3D-Kanten (`PHOTO_EDGES_*` in `three-d.ts`).
- **Nachtrag 12 (2026-12-23):** Rechts oben in „Fotos“ steht links neben „+“ ein Knopf **„Fotos sortieren“** (gleicher Stil wie „+“). Er ist vorerst nur ein Platzhalter ohne Funktion; die automatische Anordnung/Gruppierung ist zurückgestellt.
- **Nachtrag 13 (2026-12-23):** Neue Rubrik-Karte **„Angaben zur Barrierefreiheit“** (Reiter „Dein Shop“, nach Highlights; Airbnb-Vorbild), weil LOKALY auch Menschen mit Einschränkung Einkauf und Workshops ermöglichen möchte. Rechts eine Liste von 8 Merkmalen (Behindertenparkplatz, Stufenfreier Zugang, Eingang breiter als 90 cm, Beleuchteter Weg bis zum Eingang, Barrierefreies WC, Unterfahrbare Arbeitsplätze im Workshop, Sitzgelegenheiten im Laden, Assistenzhunde willkommen) mit „+“ bzw. Stift. Ein Klick öffnet die Seitenleiste: Erklärung, Auswahlkarten „Mein Laden hat dieses Merkmal nicht / hat dieses Merkmal“, bei „hat“ Foto-Tipps und bis zu 5 Fotos; unten „Abbrechen“ und „Speichern“ (erst nach einer Wahl aktiv). Das geöffnete Merkmal hebt sich als weiße Karte ab. Die Karte links zeigt „N Merkmale vorhanden“. Liste und Texte in `shared/shop-editor/accessibility.ts` (mit Tests). **Vorläufig:** Antworten nur im Browser-Tab, Fotos nur als Vorschau (gehen beim Verlassen der Rubrik verloren); `/backend` braucht eine Spalte für die Antworten, Foto-Speicherung und – wie bei Airbnb angekündigt – eine Prüfung der Fotos durch LOKALY (Admin). In der App ist die Rubrik noch ausgeblendet. Entschieden (2026-12-23): Die Rubrik ersetzt das Highlight „Barrierefrei“ – es ist aus der Liste im Code entfernt, in der Datenbank abgeschaltet (`is_active = false`, Migration `20261223100000_retire_highlight_barrierefrei.sql`) und aus gespeicherten Läden und Anträgen entfernt; ein alter Eintrag fällt beim Laden still heraus.
- **Nachtrag 14 (2026-12-23):** Neue Rubrik-Karte **„Team“** (Reiter „Dein Shop“, direkt nach „Über dich“; Vorbild Airbnb-Co-Gastgeber:innen und die Entwürfe des Gründers). Links: solange niemand eingetragen ist, ein heller Kasten mit Symbol, Text „Hol dir Unterstützung …“ und dunklem Pfeil; danach überlappende Profilbilder und „N Mitarbeiter:innen“. Rechts leer zwei Auswahlkarten „Lade eine Person ein, die du kennst“ (mit Zugang) und „Zeig eine Person ohne Zugang“ (nur Profil); mit Personen Überschrift „Mitarbeiter:innen“, Knopf „Mitarbeiter:in hinzufügen“ und Karten (Bild, Vorname, Aufgabe, „Eingeladen · 2 Rechte“ bzw. „Ohne Zugang“, „Bearbeiten“). Die Inhaber:in steht immer zuerst („Du · Alle Rechte“, Link zu „Über dich“). Fenster „Bearbeiten“/„Mitarbeiter:in hinzufügen“: Profilkarte mit Foto (wird quadratisch auf 192 px verkleinert), Vorname, Aufgabe im Laden, „Über …“ (300 Zeichen), „So lange ist … schon Teil des Teams“ (dasselbe Zahlenrad wie bei „Über dich“), Schalter „Öffentlich“; Schalter „Zugang zu LOKALY“ mit E-Mail und 7 Rechten (Bestellungen, Produkte, Shop, Workshops, Nachrichten, Kasse, Umsätze ansehen; Auszahlungen, Rechtliches und Team bleiben bei der Inhaber:in); „Aus dem Team entfernen“ mit Rückfrage; unten „Abbrechen“ und „Einladen“/„Hinzufügen“/„Speichern“. Höchstens 20 Personen. Logik in `shared/shop-editor/team.ts` (mit Tests). **Vorläufig:** alles nur im Browser-Tab, es werden noch keine Einladungen verschickt und keine Rechte geprüft – das ist PROJ-54 (Team-Center: Einladung, eigene Anmeldung, Rechteprüfung, öffentliche Profile auf der Ladenseite). In der App ist die Rubrik noch ausgeblendet.
- **Nachtrag 15 (2026-12-23):** „Team“ kompakter und näher an Airbnb: Leer zwei schlichte Auswahlkarten (Symbol, Titel, eine Zeile); mit Team eine Liste statt großer Karten (Bild 48 px, Name, Zeile „Verkäufer · Eingeladen · 2 Rechte“, Pfeil), „+“ als runder Knopf neben der Überschrift. Das Fenster ist jetzt ein Ablauf in Schritten mit Fortschrittsbalken unten und „Zurück“/„Weiter“: 1 „Wer gehört zu deinem Team?“ (Vorname, Aufgabe), 2 „Stell … vor“ (Foto, Text, „Auf der Ladenseite zeigen“), 3 „Wie lange ist … schon dabei?“ (Zahlenrad, „Keine Angabe“), 4 „Bekommt … einen eigenen Zugang?“ (Auswahlkarten, E-Mail), 5 „Was darf …?“ (7 Rechte; entfällt ohne Zugang, dann 4 Schritte). Jeder Schritt wird beim „Weiter“ geprüft. Beim Bearbeiten kann man aus jedem Schritt speichern; „Aus dem Team entfernen“ steht in Schritt 1. Die 7 Rechte sind vom Gründer bestätigt.
- **Nachtrag 16 (2026-12-24):** Das Fenster „Mitarbeiter:in hinzufügen“ hat jetzt **6 kurze Schritte** mit viel Weißraum im Airbnb-Stil (große Frage, eine Zeile Erklärung, ein Eingabeelement; durchgehender Fortschrittsbalken unten; „Schritt X von 6“ nur für Bildschirmleser): 1 „Wie heißt die Person?“, 2 „Was macht … bei dir?“ (Eingabe plus Vorschläge Verkauf, Werkstatt, Auszubildende:r, Aushilfe, Mitinhaber:in), 3 „Füge ein Foto von … hinzu“ (großer runder Bereich, „Foto hochladen“), 4 „Erzähl etwas über …“ (Text, „Auf der Ladenseite zeigen“), 5 „Wie lange ist … schon dabei?“ (Zahlenrad), 6 „Bekommt … einen eigenen Zugang?“ (Auswahlkarten, E-Mail, Zeile „Befugnisse · 2 Rechte“). Die **Befugnisse** öffnen sich als eigenes Fenster mit eigenem dunklem Hintergrund über dem Schritte-Fenster (auf dem Handy als zweites Blatt), mit „Alle auswählen“ und „Übernehmen“. Fehlen Rechte, springt „Einladen“ zu Schritt 6 und zeigt den Hinweis.
- **Nachtrag 17 (2026-12-24):** Das Befugnisse-Fenster ist am Computer schmaler und höher (440 statt 560 px breit, bis 760 px hoch; neue Option `narrow` am gemeinsamen Fenster-Baustein). Jedes Recht hat ein Symbol (Paket, Preisschild, Laden, Kalender, Sprechblase, Karte, Säulen), ebenso die Vorschläge in Schritt 2 (Einkaufstasche, Hammer, Doktorhut, helfende Hand, Händedruck).
- **Nachtrag 18 (2026-12-24):** Die Symbole bei Gewerk, Highlights, Barrierefreiheit und Interessen spielen beim Darüberfahren (oder mit Tastatur-Fokus) kurz nach, wofür sie stehen: Farbkleckse erscheinen nacheinander auf der Palette, nur in ihrer Originalgröße (ohne Farbe, in der Symbolfarbe – Wunsch der Gründerin/des Gründers: Animationen nie farbig), der Hammer hämmert zweimal, im Buch blättert eine Seite um, die Tür schwingt zu und auf, die Glühbirne pulsiert mit Strahlen, der Hund stellt die Ohren auf und lässt sie wieder herunterfallen (Nachtrag 19), die Flamme flackert, der Kaffee dampft, die Klappe der Filmklappe schlägt zu, der Globus dreht sich, das Auto fährt aus und wieder ein usw. Umsetzung: `withMotion` in `src/components/motion-icon.tsx` hängt an die Lucide-Symbole ein `data-motion`-Merkmal (plus versteckte Zusatzteile wie Buchseite, Strahlen, Funkeln); die Bewegungen stehen als eigener Abschnitt „Motion icons“ in `src/app/globals.css`. Bei „Bewegung reduzieren“ bewegt sich nichts.
- **Nachtrag 19 (2026-12-24):** Sieben Bewegungen nach Wunsch geschärft: Getränke – die gewellte Wasserlinie läuft im Glas von links nach rechts und wieder zurück (eine längere Wellenlinie, nur innerhalb des Glases sichtbar; das Glas bleibt stehen); Wohnen und Deko – die Lampe hat jetzt dauerhaft einen kleinen Ziehschalter, der gezogen wird, danach leuchtet sie; Keramik und Töpferei – die Vase baut sich langsam auf (Boden, Wände von unten nach oben, Henkel, Rand); Inklusiver Betrieb – das Symbol ist in seine zwei Hände zerlegt (linke Herzhälfte mit den umgreifenden Fingern, rechte Herzhälfte mit der greifenden Hand); zwei offene Hände gleiten von links und rechts aufeinander zu, dann schließen sich die Finger umeinander (sie zeichnen sich ein) und die Hände schütteln sich kurz; Vegan – die Pflanze wächst aus dem Boden, das zweite Blatt entfaltet sich; Plastikfrei verpackt – die beiden Deckelklappen (geteilt entlang des Klebebands) klappen über ihre Kanten nach außen auf und wieder zu, perspektivisch passend zum Karton; Werkstatt zum Zuschauen – das Auge schaut zur Seite und zwinkert; Hund – das Kopf-Symbol ist in linkes Ohr, Stirn und rechtes Ohr zerlegt, die Ohren stellen sich auf und fallen mit kurzem Nachwippen wieder herunter; darunter liegt die Kopfseite, die eine mitdrehende Maske genau dort verdeckt, wo das Ohr gerade ist – so hat der Kopf nie eine Lücke und keine Linien überschneiden sich; Bus – zwei Scheibenwischer wischen zweimal über die Frontscheibe; Parken – eine sich drehende Münze wird von oben eingeworfen, verschwindet durch die Oberkante ins Schild, das kurz einrastet. Alles ohne Farbe.
- **Nachtrag 20 (2026-12-25): „Ort“ statt „Adresse“ (nach dem Airbnb-Bereich „Ort“, an LOKALY angepasst).** Die Karte links und die Seite heißen jetzt „Ort“. Oben steht eine Karte mit einer schwarzen Laden-Stecknadel und eigenen Plus/Minus-Knöpfen. Mit „Anpassen“ verschiebt die Verkäuferin oder der Verkäufer die Karte unter der Stecknadel. Die Stecknadel muss in einem gestrichelten Kreis von 150 m um die gefundene Adresse bleiben, sonst lässt sich nicht speichern. Darunter folgen Zeilen mit Pfeil, die jeweils eine Leiste rechts öffnen (Abbrechen/Speichern; die offene Zeile ist grau hinterlegt):
  - **Adresse:** zusammenhängendes Feld mit Straße und Hausnummer, PLZ und Ort, dazu der Hinweis zur Region.
  - **Rund um den Laden:** Schalter mit Beschreibung, z. B. Altstadt, Fußgängerzone, Marktplatz, am Wasser, Hof, Hinterhof, Einkaufsstraße, Gastronomie in der Nähe, Ladestation, Wohnmobil-Stellplatz.
  - **Beschreibung der Nachbarschaft:** Freitext, höchstens 500 Zeichen.
  - **Anfahrt:** Freitext, höchstens 500 Zeichen (Eingang, Parken, Haltestelle).
  - **Ausflugsziele in der Nähe:** Häkchen, z. B. Ostseestrand, See, Hafen, Altstadt, Schloss, Museum, Wald, Radweg, Wochenmarkt.

  „Speichern“ schließt die Leiste sofort (Wunsch der Gründerin/des Gründers). Gespeichert wird im Hintergrund, die Zeile zeigt so lange „Wird gespeichert …“. Klappt es nicht, erscheint über den Zeilen ein Hinweis. Nur offensichtliche Fehler (z. B. eine vierstellige PLZ) halten die Leiste offen, der Hinweis steht dann am Feld.
  Die Karte links zeigt eine kleine Kartenvorschau mit der Adresse. Sie sucht die Adresse auch selbst, wenn noch keine Position gespeichert ist (z. B. nach einer Adressänderung, ohne dass die Seite „Ort“ geöffnet wurde). Karte und Seite teilen sich dabei eine Suche und speichern nur einmal. Der ganze Editor hat mehr Weißraum (Desktop): linke Spalte 440 bzw. 500 px breit (ab 1280 px), Inhalt 328 bzw. 380 px; rechts höchstens 548 px Inhalt, Überschrift 32 px, größere Abstände zwischen den Karten.

  **Entscheidungen der Gründerin/des Gründers:**
  - Erst einmal eine freie Karte: OpenStreetMap-Daten, Kacheln von OpenFreeMap, Darstellung mit MapLibre GL. Ein späterer Wechsel zu Google Maps ist möglich.
  - Alles wird gleich mit „Speichern“ in der Datenbank gesichert.
  - Der Laden wird immer genau gezeigt, es gibt keine Standortfreigabe.

  **Technik:**
  - Die Adresse wird über eine eigene Server-Route `/api/geocode` gesucht. Sie ist nur für Angemeldete, nutzt Nominatim mit einem neutralen Kennzeichen und merkt sich Ergebnisse einen Tag lang. Gesucht wird nur einmal pro Adresse. Ändert sich die Adresse, setzt die Datenbank die Koordinaten zurück, und die Suche läuft neu.
  - Datenbank: Migration `20261225100000_shop_location.sql`. Neue Spalten an `shops`: Stecknadel, Kreismitte, Umgebung, Ausflugsziele, Nachbarschaft, Anfahrt. Neue Bereiche in `shop_save_section`, die dort geprüft werden: Deutschland-Grenzen, höchstens 155 m Abstand, nur bekannte Einträge, Texte bis 500 Zeichen. Die Regeln für den Zugriff (RLS) bleiben unverändert.
  - Daten und Prüfregeln: `shared/shop-editor/location.ts` mit Tests.

  **Noch offen:**
  - Vor dem Start eine Kontaktadresse für Nominatim hinterlegen oder einen eigenen bzw. bezahlten Geocoder nutzen.
  - In die Datenschutzerklärung (PROJ-26) aufnehmen, dass die Kartenkacheln von OpenFreeMap geladen werden.
  - Anzeige auf der öffentlichen Ladenseite: kommt mit PROJ-12.
  - In der App bleibt die Adresse vorerst das alte Formular; die neuen Angaben gibt es dort noch nicht.

  **Eingespielt:** am 2026-12-25 im Testprojekt („LOKALY Test“). Die Sicherheitsprüfung von Supabase zeigt keine neuen Hinweise. Im Browser geprüft: Die Stecknadel wird automatisch gespeichert, die Mini-Karte erscheint links, und eine Angabe aus „Rund um den Laden“ wird gespeichert und angezeigt.
- **Nachtrag 21 (2026-12-25):** Die weiße Pille der Reiter „Dein Shop · Services · Rechtliches“ federt nicht mehr über den Rand der Leiste hinaus. Sie gleitet ohne Überschwingen. Beim Ankommen gibt ihre nachlaufende Innenseite kurz nach (sie staucht sich um etwa 6 % zur Außenkante hin und federt zurück); die Außenkante bleibt stehen. Gemessen: Die Außenkante bleibt immer innerhalb des 5-px-Rands. Bei „Bewegung reduzieren“ springt die Pille ohne Animation.
- **Nachtrag 22 (2026-12-25): Suche in „Shop bearbeiten“.** Neben dem Einstellungsrädchen sitzt eine runde Lupe. Ein Klick lässt sie zu einer Suchleiste aufgehen (400 ms, nach links bis zum Rädchen), „Shop bearbeiten“ und der Status blenden dabei weich aus.
  - **Vorschläge:** Ohne Eingabe zeigt die Liste „Häufig gesucht“: Öffnungszeiten, Sonderzeiten, Versand & Abholung, Titelfoto, Sichtbarkeit, Auszahlungen.
  - **Treffer:** Beim Tippen erscheinen passende Treffer mit Ort darunter (z. B. „Dein Shop · Ort“). Fett ist genau der Teil, der mit dem Suchbegriff übereinstimmt.
  - **Alltagswörter:** Die Suche kennt auch Alltagswörter, dann steht das passende Wort fett unter dem Titel (z. B. „**Ur**laub · Dein Shop“ bei Sonderzeiten; „Parkplatz“ → Anfahrt; „IBAN“ → Auszahlungen).
  - **Reihenfolge:** Titel vor Alltagswort, Wortanfang vor Treffer mitten im Wort.
  - **Bedienung:** Pfeiltasten wählen, Enter öffnet, Escape oder ✕ oder ein Klick daneben schließt. Ein Treffer öffnet den Bereich, ungespeicherte Änderungen werden wie bei jedem Link abgefragt.
  - **Ohne Treffer:** ein Hinweis mit Beispielwörtern.
  - **Technik:** `shared/shop-editor/search.ts` (Suchliste, Rangfolge, Fettschrift-Teile; mit Tests), `src/components/shop-editor/editor-search.tsx` (Suchleiste als Combobox für Screenreader).
- **Nachtrag 23 (2026-12-25): „Vorschau“** (bei Airbnb „Anzeigen“; bei uns bewusst „Vorschau“ mit Augen-Symbol).
  - **Knopf:** Eine schwarze Pille schwebt unten mittig über der Kartenliste; auf dem Handy über der unteren Leiste. Sie bleibt immer an derselben Stelle unten, auch bei kurzen Reitern wie „Services“: Am Computer ist die linke Spalte dafür immer voll hoch, auf dem Handy ist der Knopf fest verankert, und die Liste hat unten genug Platz, damit die letzte Karte nicht verdeckt wird. Abstand zum unteren Rand am Computer etwa 40 px (wie bei Airbnb).
  - **Öffnen und Schließen:** Ein Klick öffnet eine Vollbild-Ansicht. Sie blendet weich auf und gleitet leicht nach oben (400 ms). Schließen mit ✕ oder Escape geht denselben Weg zurück.
  - **Umschalter:** Oben mittig sitzt der Umschalter „Desktop / Mobil“. Ein schwarzer Kreis gleitet zur gewählten Ansicht, und derselbe weiße Rahmen verwandelt sich fließend in Breite, Höhe und Ecken (550 ms). Die Inhalte blenden über und verschieben sich dabei nicht.
  - **Nur am Computer:** Die Desktop-Ansicht gibt es nur am Computer (ab 1024 px). Auf Handy und Tablet zeigt die Vorschau nur die mobile Ansicht, ohne Umschalter.
  - **Inhalt:** Weil das Layout der Ladenseite noch nicht steht (PROJ-12), ist der Inhalt ein Platzhalter mit echten Angaben und grauen Flächen:
    - Kopfzeile mit LOKALY-Logo, Suchfeld, Profilbild und Menü-Knopf;
    - Ladenname, „Teilen“ und „Merken“, Fotoflächen;
    - Gewerk und Ort, „Ein Laden von {Vorname}“ mit Porträt und „Auf LOKALY seit …“;
    - ein ausgegrauter Knopf „Zum Sortiment“; ist der Laden nicht veröffentlicht, steht darunter „Dein Laden ist noch nicht für alle sichtbar.“
  - **Technik:** `src/components/shop-editor/shop-preview.tsx` (Radix-Dialog: Fokus bleibt in der Vorschau). Wird mit PROJ-12 durch die echte Ladenseite ersetzt.
- **Nachtrag 24 (2026-12-26): Linke Spalte einklappbar** (nur am Computer, ab 1024 px; Wunsch der Gründerin/des Gründers).
  - **Knopf:** Ein runder weißer Knopf mit Pfeil sitzt auf dem rechten Rand der Spalte, auf Höhe der Überschrift. Ein Klick klappt die Spalte in 500 ms auf eine 104 px schmale Leiste ein; der Pfeil dreht sich dabei um. Ein zweiter Klick klappt sie wieder aus. Der Zustand bleibt in diesem Browser gespeichert. Die Einstellungen-Liste hinter dem Zahnrad bleibt immer breit.
  - **Eingeklappt:** oben das Zahnrad; darunter, solange der Laden nicht veröffentlicht ist, eine Kachel mit der Zahl der offenen Schritte (öffnet die Liste „Erforderlich zum Veröffentlichen“) bzw. einem Haken. Danach eine 56-px-Kachel pro Bereich, nach den Reitern gruppiert und durch feine Linien getrennt. Unten bleibt ein runder Vorschau-Knopf mit Auge.
  - **Was eine Kachel zeigt:** Fotos → das Titelfoto, sonst eine Kamera. Ort → ein winziger Kartenausschnitt mit Punkt, sonst ein Karten-Pin. Über dich → das Porträt, sonst ein Personen-Symbol. Logo → das Logo, sonst ein Bild-Symbol. Gewerk und Highlights → das Symbol des Haupt-Gewerks bzw. des ersten Highlights. Alle anderen Bereiche zeigen ihr Symbol (Laden, Schriftrolle, Personen, Rollstuhl, Uhr, Kalender, Lieferwagen, Kontaktkarte).
  - **Weitere Hinweise:** Ein roter Punkt oben rechts heißt „fehlt noch“. Der geöffnete Bereich hat einen schwarzen Ring. Beim Darüberfahren erscheint der Name rechts daneben; Bildschirmleser lesen den Namen vor, gegebenenfalls mit „fehlt noch“.
  - **Technik:** `editor-shell.tsx` (`useFolded`, `MiniList`, `MiniPicture`, `MiniPublish`); `CardMap` mit `tiny` (`shop-map-view.tsx`: Punkt statt Pin, Zoom 13); `PreviewButton compact`.
- **Nachtrag 25 (2026-12-26): Rechte Seitenleiste bleibt beim Wechsel stehen** (Computer; Wunsch der Gründerin/des Gründers).
  - Ist eine Seitenleiste offen und wird ohne Speichern ein anderer Punkt gewählt (z. B. im Bereich „Ort“ von „Adresse“ zu „Rund um den Laden“), gleitet die Leiste nicht mehr neu von rechts herein. Sie bleibt stehen, nur ihr Inhalt wechselt und blendet kurz ein. Die bisherige Leiste verschwindet sofort statt hinauszugleiten. Ungespeicherte Eingaben der alten Leiste werden wie bei „Abbrechen“ verworfen.
  - Normales Öffnen und Schließen gleitet weiter wie bisher (500 ms). Der Fokus springt in die neue Leiste und beim Schließen auf den zuletzt gewählten Punkt.
  - **Technik:** `side-panel.tsx`: eine kleine Übergabe im `SidePanelHost` (`claim`/`release`). Öffnet eine Leiste innerhalb von 80 ms, nachdem eine andere geschlossen hat, oder während eine andere noch offen ist, erscheint sie ohne Übergang. Die doppelte Probe-Ausführung von React im Entwicklungsmodus zählt nicht als Wechsel. Nachgemessen: beim Wechsel durchgehend 440 px, beim normalen Öffnen 1 → 440 px.
  - **Fehler behoben (2026-12-26):** Am Computer erschien die Seitenleiste beim Öffnen für einen Augenblick unten in voller Breite (als Handy-Fenster), bevor sie rechts auftauchte. Grund: Die Bildschirmbreite wurde erst nach dem ersten Anzeigen gelesen. Jetzt liest `useWide` sie sofort (`useSyncExternalStore`). Nachgeprüft bei „Adresse“ und „Highlights“: kein Handy-Fenster mehr.
- **Nachtrag 26 (2026-12-27): Adress-Suche begrenzt** (BUG-3 aus dem PROJ-52-Test). Die Suche für die Karte im Bereich „Ort“ erlaubt je Konto 10 Suchen pro Minute und 60 pro Tag, fragt den Kartendienst höchstens einmal pro Sekunde und merkt sich gefundene Adressen einen Tag lang. Wird gebremst, zeigt die Karte den bekannten Hinweis „gerade nicht erreichbar“ und sucht beim nächsten Öffnen erneut. Technik: `src/lib/geocode/limit.ts`, `src/app/api/geocode/route.ts`.

### Seitenleisten-Ablauf und Tailwind-Fehler (Website, 2026-12-22)
- Seitenleiste am Computer: Die ganze Leiste samt Inhalt gleitet in 500 ms weich an- und auslaufend (`cubic-bezier(0.4,0,0.2,1)`, vorher 400 ms mit ruckartigem Start) vom rechten Rand herein, gleichzeitig schiebt sich der Inhalt nach links (keine Verzögerung; die kurz eingebaute 120-ms-Verzögerung wurde auf Wunsch wieder entfernt). Vorher: nur 48 px Versatz mit Einblenden.
- Gefundener Fehler: Seit der Installation von `tailwindcss-animate` wurden alle Klassen der Form `duration-[…]`, `delay-[…]`, `ease-[…]` stillschweigend weggelassen (doppeldeutig), dadurch liefen Seitenleiste, Kartenspalte und Reiter-Pille nur 150 ms. Alle 18 Stellen auf `[transition-duration:…]` usw. umgestellt; nachgemessen (Leiste 0,4 s mit 0,12 s Verzögerung).

### Reiter „Dein Shop · Services · Rechtliches“ (Website, 2026-12-22)
- Graue Reiter-Leiste unter der Überschrift, aktiver Reiter als reinweiße Pille mit Schatten, die beim Wechsel hinübergleitet (450 ms; seit 2026-12-25 ohne Überschwingen über den Rand – beim Ankommen gibt stattdessen die innere Seite der Pille kurz nach, siehe Nachtrag 21); die Karten des neuen Reiters gleiten kurz herein. Die Leiste bleibt beim Scrollen oben stehen (Computer: oben in der linken Spalte, Handy: unter der Kopfzeile). Gebaut mit den shadcn-Tabs.
- Zuordnung in `shared/seller/editor-cards.ts` (`EDITOR_TABS`, `cardsOfTab`, `tabOf`), mit Tests; gilt später auch für die App.
- Versand & Abholung wohnt jetzt unter `/mein-laden/shop/versand`; die alte Adresse unter `…/einstellungen/versand` leitet dauerhaft weiter. Der Zurück-Pfeil im Bereich führt zur Kartenliste.

## Implementation Notes (Frontend, Web)
**Stand 2026-12-15, vom Gründer abgenommen („passt alles“).**

**Gebaut**
- Seiten: `/konto/laden` (Übersicht) und `/konto/laden/[bereich]` (ein Bereich, z. B. `/konto/laden/fotos`). Ohne Anmeldung → Anmeldung, ohne Händler-Rolle → Kontoseite, Händler-Rolle aber kein lesbarer Laden → Gesperrt-Ansicht.
- Kontoseite: „Ladenseite einrichten“ ist aktiv und führt zum Editor.
- Übersicht: Name, Status-Plakette („Nicht veröffentlicht“ / „Veröffentlicht seit …“), feste Laden-Adresse, Band „Das fehlt noch zum Veröffentlichen“ (Einträge öffnen den Bereich), 12 Bereichs-Karten in 5 Gruppen mit Zusammenfassung, „Fehlt noch“ / „Noch nicht ausgefüllt“, Vorschaubild bei Fotos, Porträt, Logo.
- Bereich: Computer mit Bereichsliste links (wie Airbnb), Handy nur der Bereich mit Zurück-Knopf; Fußleiste „Abbrechen/Zur Übersicht“ + „Speichern“ bzw. „Fertig“; „Gespeichert“-Hinweis; Rückfrage „Änderungen verwerfen?“ bei ungespeicherten Änderungen (Links im Editor, Tab schließen/neu laden); Hinweis „inzwischen geändert“ mit „Neuen Stand laden“ / „Trotzdem speichern“; Sperr-Hinweis, Eingaben bleiben stehen.
- Formular-Bereiche: Name, Adresse (Region nach dem Speichern), Geschichte (Zähler 150–3000), Gewerk, Highlights, Öffnungszeiten, Kontakt (Telefon/E-Mail je mit Schalter, Hinweis zu Website/Instagram).
- Bilder: Fotos (bis 10, Ziehen mit Maus/Finger/Tastatur über `@dnd-kit/react`, Menü „Als Titelbild“, „Nach vorn“, „Nach hinten“, „Entfernen“, Kamera oder Galerie, „Erneut versuchen“), Porträt, Logo (Vorschau rund und quadratisch). Jeder Schritt wird sofort gespeichert.
- Sonderzeiten: Einzeltag oder Urlaub im Dialog, Prüfung auf Vergangenheit, Überschneidung, höchstens 30; „Urlaub heute beenden“; Löschen mit Rückfrage.
- Sichtbarkeit: „Laden veröffentlichen“ (gesperrt, solange etwas fehlt), „Laden offline nehmen“ mit Bestätigung.
- Admin-Panel: neue Verlaufsarten (Laden veröffentlicht, offline genommen, Name/Adresse geändert mit alt → neu) und Hinweis „Name/Adresse geändert am …“ in Liste und Antrag. Wird sichtbar, sobald /backend die Daten liefert.
- Gemeinsame Regeln für Web und App: `shared/shop-editor/shop.ts` (Typen, fehlende Angaben, Zusammenfassungen, Sonderzeiten, Slug) und `schemas.ts` (Prüfregeln je Bereich), mit Unit-Tests.
- Wiederverwendung: Öffnungszeiten, Gewerk- und Highlight-Auswahl aus PROJ-5 in `src/components/seller-application/editors.tsx` ausgelagert; der Antrag nutzt dieselben Bausteine (keine sichtbare Änderung).

**Übergangslösung bis /backend**
- `src/lib/shop-editor/mock.ts`: Änderungen liegen im Speicher des Servers (weg nach Neustart), im Live-Betrieb verweigert. Startwerte kommen aus dem echten Laden-Entwurf (PROJ-6), Fotos sind Platzhalter.
- Bilder gehen als verkleinerte Daten-Adresse an den Server. /backend: Upload in `shop-media`, dann Anmelden per Datenbank-Funktion.
- `data.ts` / `actions.ts` behalten ihre Form; /backend tauscht nur die Quelle.

**Abweichungen und Erkenntnisse**
- Fotoliste wird nach jedem Verschieben neu aufgebaut: sonst ordnen Zieh-Bibliothek und React die Liste gleichzeitig um, und ein Foto erschien doppelt.
- Gesperrt-Ansicht verweist mangels Kontaktadresse vorerst auf die Kontoeinstellungen (Kontakt kommt mit PROJ-24).
- Zurück-Knopf des Browsers fragt nicht nach ungespeicherten Änderungen (Next.js bietet dafür keinen Haken).
- **App-Reiter „Laden“ kommt nach /backend** (Entscheidung 2026-12-15): Die App spricht direkt mit der Datenbank; eine Übungsversion wäre Wegwerfarbeit.

**Nebenbei geändert (Wunsch des Gründers)**
- Zwei-Faktor-Code im Shop (Anmelden, Einrichten, Ausschalten) in 6 einzelnen Kästchen (shadcn `input-otp`), springt weiter, schickt beim Anmelden und Einrichten nach der letzten Ziffer selbst ab. Admin-Panel bleibt beim großen Feld. Design-System ergänzt.

## Implementation Notes (Backend)
Stand 2026-12-15. Migration `supabase/migrations/20261215100000_shop_editor.sql` (Teil 1 per Supabase-Tool, Teil 2 vom Gründer im SQL-Editor, Zugriffsregeln am 2026-12-15 freigegeben).

**Datenbank**
- `shops` ergänzt: `slug` (fest ab erster Veröffentlichung), `published_since`, `first_published_at`, `public_phone`/`show_phone`, `public_email`/`show_email`, `name_address_changed_at`, `images_initialized_at`; Geschichte bis 3000 Zeichen.
- Neue Tabellen `shop_images` (Galerie ≤ 10 mit genau einem Titelbild, je ein Porträt und Logo) und `shop_special_days`. Lesen: Inhaber:in mit aktivem Zugang und Admins. Schreiben nur über Funktionen.
- Funktionen (prüfen jedes Mal Inhaber:in und aktiven Zugang, gesperrt → `gesperrt`): `shop_editor_state`, `shop_init_images`, `shop_save_section` (Stand-beim-Öffnen-Vergleich je Bereich, `p_force` für „Trotzdem speichern“), `shop_add_image`, `shop_remove_image`, `shop_reorder_images`, `shop_set_cover`, `shop_save_special_day`, `shop_delete_special_day`, `shop_publish`, `shop_unpublish`.
- Öffentlich: `public_shop(slug)` (nur öffentliche Felder, Kontakt nur bei Schalter an) und `public_shop_image(id)` für veröffentlichte, aktive Läden. Für PROJ-12/13.
- **BUG-3 (PROJ-6) behoben:** öffentliche Leseregel auf `shops` entfernt, `anon` hat keinen Tabellenzugriff mehr.
- Verlauf: neue Arten `laden_veroeffentlicht`, `laden_offline`, `laden_name_geaendert`, `laden_adresse_geaendert` (mit „alt → neu“). Admin-Liste und -Antrag liefern `name_address_changed_at`.
- Bildablage `shop-media` (privat, JPG/PNG/WebP, 10 MB): Hochladen nur in den eigenen Ordner und nur mit aktivem Zugang; Löschen nur von Dateien, die kein Bild mehr nutzt. Größe und Typ nimmt die Datenbank aus der Ablage, nicht vom Gerät.

**Website**
- `src/lib/shop-editor/data.ts`: liest über `shop_editor_state`, zeigt Bilder über signierte Adressen (1 h). Beim ersten Öffnen werden die Antragsfotos per Speicher-Kopie in `shop-media` übernommen und angemeldet (einmalig; Antragstelefon als Vorschlag).
- `actions.ts`: Server-Aktionen rufen die Funktionen auf; Fehlerwörter werden in `shared/shop-editor/state.ts` in Meldungen übersetzt (gemeinsam mit der App).
- Bilder: Browser verkleinert (Fotos 2048 px, Logo 1024 px) und lädt direkt in `shop-media/<Konto>/<Zufalls-ID>`; danach `addImage`. Ersetzte oder entfernte Dateien werden sofort gelöscht.
- `/laden-bilder/<id>`: öffentliche Bild-Adresse, prüft bei jedem Abruf, Zwischenspeicher 5 Minuten.
- Übungsspeicher `mock.ts` entfernt.
- Kontolöschung (Web und App-Funktion `delete-account`) löscht den Ordner in `shop-media`; tägliche Aufräumarbeit (`cleanup-trade-documents`) entfernt ungenutzte Dateien älter als einen Tag (`shop_media_orphans`). Beide Funktionen in der Testumgebung eingespielt.

**Tests**
- `shared/shop-editor/state.test.ts` (Unit).
- `src/lib/shop-editor/shop-editor.db.test.ts`: 13 Prüfungen gegen die Testdatenbank (`DB_TESTS=1 npx vitest run src/lib/shop-editor`): erstes Öffnen, Konflikt, Prüfregeln, Bilder, Ablage-Regeln, Sonderzeiten, höchstens 30, Veröffentlichen mit Adresse, öffentliche Felder, gesperrter Zugang, fremde Konten.
- PROJ-6-Tests angepasst: öffentliche Sichtbarkeit wird jetzt über `public_shop` geprüft (alter Tabellenzugriff ist mit BUG-3 abgeschafft).

**Abweichungen**
- Gleichzeitiges Bearbeiten: statt eines Textabbilds schickt das Gerät die Werte des Bereichs beim Öffnen (`sectionBase`); die Datenbank vergleicht sie.
- Ersetztes Porträt/Logo bekommt eine neue ID, damit zwischengespeicherte öffentliche Kopien nicht alt bleiben.

## Implementation Notes (Frontend, App)
Stand 2026-12-15.

**Gemeinsame Logik Web und App**
- `shared/shop-editor/client.ts`: Laden des eigenen Ladens (inkl. Übernahme der Antragsfotos beim ersten Öffnen, signierte Bild-Adressen) und alle Änderungen (`editorApi`: Prüfen mit Zod, Datenbank-Funktion aufrufen, Ablehnung erklären, neuen Stand lesen). Das Web (`data.ts`, `actions.ts`) ist jetzt nur noch eine dünne Hülle darum; die App ruft dieselben Funktionen direkt mit ihrer Anmeldung auf.
- `shared/shop-editor/texts.ts` (Überschriften der Bereiche), `shopImageProblem` in `schemas.ts` (Bildregeln), `normalizeTime` in `shop.ts` (getippte Uhrzeiten), mit Unit-Tests.

**App (Reiter „Laden“)**
- Seiten: `mobile/src/app/(laden)/laden/index.tsx` (Übersicht „Meine Ladenseite“) und `laden/[bereich].tsx` (ein Bereich pro Bildschirm). Gleiche Bereiche, Texte, Zusammenfassungen, Pflichtangaben und Meldungen wie im Web.
- Bausteine in `mobile/src/components/shop-editor/`: Rahmen mit „Abbrechen/Speichern“ bzw. „Fertig“ und Rückfrage „Änderungen verwerfen?“ beim Verlassen; Formulare; Gewerk- und Highlight-Kacheln; Öffnungszeiten; Fotos, Porträt, Logo; Sonderzeiten mit eigenem kleinen Kalender; Sichtbarkeit mit Rückfrage beim Offline-Nehmen; gesperrte Ansicht.
- Daten: `mobile/src/lib/shop-editor.ts` hält den Laden im Daten-Zwischenspeicher der App; jede Antwort ersetzt ihn. Nach unten ziehen lädt neu (Änderungen aus dem Web erscheinen). Ohne Internet kommt sofort die bekannte Meldung.
- Bilder: `mobile/src/lib/shop-image.ts`: Kamera oder Galerie (`expo-image-picker`, mehrere Fotos auf einmal), Prüfung wie im Web, Verkleinern auf dem Handy (`expo-image-manipulator`, Fotos 2048 px, Logo 1024 px; PNG/WebP-Logo bleibt PNG), Hochladen in `shop-media`, „Erneut versuchen“.
- Fotos sortieren: gedrückt halten und ziehen (`react-native-sortables`), zusätzlich Menü je Foto mit „Als Titelbild“, „Nach vorn“, „Nach hinten“, „Entfernen“.
- Neue Pakete: `expo-image-picker`, `expo-image-manipulator`, `react-native-sortables`, `libphonenumber-js`. Kamera-/Foto-Hinweistexte in `app.config.ts`. Die App ist jetzt in `GestureHandlerRootView` eingebettet (nötig fürs Ziehen).

**Abweichungen**
- Uhrzeiten werden in der App getippt statt mit einem Uhrzeit-Rad gewählt (funktioniert gleich auf iOS, Android und in der Web-Vorschau für Tests): „930“ wird zu 09:30, „18“ zu 18:00.
- Datum für Sonderzeiten über einen eigenen kleinen Monatskalender statt des Systemauswählers (aus demselben Grund).
- Die Sonderzeiten-Eingabe ist ein eigener Schritt im Bildschirm statt eines Dialogs.

**Geprüft**
- Typprüfung und Lint (App und Web) fehlerfrei; 155 Unit-Tests und 13 Datenbank-Tests bestanden.
- Durchlauf in der Web-Vorschau der App mit Test-Verkäuferin: Übersicht, Antragsfoto übernommen, Name speichern mit Rückfrage beim Verlassen, Öffnungszeiten, Sonderzeit mit Kalender, Foto aus Galerie, Titelbild und „Nach vorn“, Veröffentlichen mit Adresse, gesperrte Ansicht nach Entzug. Temporäre Konten und Dateien wieder gelöscht.
- Noch offen (nur auf echtem Handy prüfbar, braucht neuen Entwicklungs-Build wegen der neuen Bausteine): Kamera, Fotoauswahl, Ziehen zum Sortieren.

## QA Test Results

**Getestet:** 2026-12-15
**App-URL:** http://localhost:3000 (Web), Expo-Web-Vorschau Port 8099 (App)
**Tester:** QA Engineer (AI)
**Umgebung:** Test-Projekt `qtmkqdovskvviccecucg`; alle Testkonten, Läden und Dateien danach gelöscht (geprüft: 0 Läden, 0 Dateien)

### Automatische Tests
- **Unit-Tests (Vitest):** 155 bestanden, dazu 13 Datenbank-Tests (`DB_TESTS=1`); neu: `normalizeTime`
- **E2E Web** `tests/PROJ-7-ladenseite-bearbeiten.spec.ts` (21 Tests, ein Test je Kriterium-Gruppe): Chrome 21/21, Safari (iPhone 13) 21/21, Firefox 21/21
- **E2E App** `tests/app/PROJ-7-ladenseite-bearbeiten.spec.ts` (4 Tests, Expo-Web-Vorschau): 4/4
- **Breiten 375 / 768 / 1440 px:** Übersicht, Fotos, Öffnungszeiten, Kontakt, Sonderzeiten je Breite bestanden (18/18) und per Bildschirmfoto geprüft; ein Darstellungsfehler bei 375 px (BUG-2)
- **Regression** (`npx playwright test`, alle Features): 155 bestanden, 4 im Gesamtlauf rot (PROJ-2 Zwei-Faktor, PROJ-4 Konto ohne Admin-Rolle, PROJ-5 zwei Tests in Safari); alle 4 einzeln wiederholt grün → Wackler unter Last, keine Regression. Ebenso „Fotos“ und „Laufender Urlaub“ aus PROJ-7: unter hoher Parallelität (22 gleichzeitig) einmal rot, einzeln grün
- **Typprüfung und Lint** (Web und App): fehlerfrei (eine alte Web-Warnung `actionTypes`, nicht aus PROJ-7)

### Acceptance Criteria Status

#### Zugang und Einstieg
- [x] „Ladenseite einrichten“ (Web) und Reiter „Laden“ (App) öffnen die Übersicht
- [x] Beim ersten Öffnen sind alle Antragsangaben übernommen (Name, Adresse, Geschichte, Fotos, Gewerk, Highlights, Öffnungszeiten, Antragstelefon als Vorschlag), Status „Nicht veröffentlicht“
- [x] Web: ohne Anmeldung zur Anmeldung, ohne Händler-Rolle zur Kontoseite
- [ ] App: Konto mit Händler-Rolle, aber ohne Laden sieht den Reiter „Laden“ mit Platzhalter „Noch kein Laden“ statt keinen Reiter (BUG-4, Low; im normalen Freigabe-Ablauf nicht erreichbar)
- [x] Gesperrter Zugang: Hinweis „Dein Zugang ist gesperrt …“, Speichern sofort abgelehnt (Web und App)
- [x] Fremder Laden: andere Verkäufer:in und Kund:in können nichts ändern, auch nicht direkt über die Datenbank-Funktionen und den Speicher

#### Übersicht
- [x] Zusammenfassung je Bereich, „Fehlt noch“ bzw. „Noch nicht ausgefüllt“
- [x] „Laden veröffentlichen“ gesperrt mit Liste der fehlenden Angaben; Eintrag öffnet den Bereich

#### Bereiche bearbeiten
- [x] Speichern wirkt sofort, Übersicht zeigt neuen Stand, bei veröffentlichtem Laden sofort öffentlich
- [x] Rückfrage „Änderungen verwerfen?“ beim Verlassen (Web und App)
- [x] Ladenname 2–80 Zeichen
- [x] Adresse: Pflichtfelder, PLZ 5 Ziffern, Region aus PLZ, außerhalb trotzdem speicherbar
- [x] Name/Adresse: Protokoll mit alt/neu und Admin-Hinweis „geändert am …“
- [x] Geschichte 150–3000 Zeichen mit Zähler, reiner Text, keine Links
- [x] Fotos: bis 10, falsches Format abgelehnt, Vorschau, Entfernen, genau ein Titelbild
- [x] Reihenfolge: Web per Tastatur und Menü „Nach vorn/Nach hinten“; App per Menü (Ziehen mit dem Finger nur auf echtem Handy prüfbar, siehe unten)
- [x] Ohne gewähltes Titelbild ist das erste Foto Titelbild
- [x] Titelbild entfernt → nächstes rückt nach; letztes Foto bei veröffentlichtem Laden wird verweigert
- [x] Porträt: genau ein Bild, Hinweistext
- [x] Logo: genau ein Bild, HEIC und > 5 MB abgelehnt, runde und quadratische Vorschau
- [x] Gewerk: ein Haupt-Gewerk plus höchstens zwei; „Sonstiges“ braucht Text
- [x] Highlights aus der Antragsliste
- [x] Öffnungszeiten: zwei Spannen, Ende vor Beginn abgelehnt, „Für alle Werktage übernehmen“, Hinweis bis 200 Zeichen; App: Eingabe „930“ wird zu 09:30, ungültige Zeiten werden abgelehnt
- [x] Kontakt: Nummer und E-Mail geprüft, nur mit Schalter öffentlich
- [x] Website und Instagram aus dem Antrag erscheinen nicht öffentlich

#### Sonderzeiten
- [x] Einzeltag ab heute, geschlossen oder abweichende Zeiten, Hinweis bis 80 Zeichen
- [x] Urlaub: Bis vor Von abgelehnt, Von nicht in der Vergangenheit
- [x] Überschneidung abgelehnt mit Hinweis auf den bestehenden Eintrag
- [x] Vergangene Einträge erscheinen nicht mehr
- [x] 31. Eintrag abgelehnt mit verständlichem Hinweis

#### Veröffentlichen und offline nehmen
- [x] Veröffentlichen mit allen Pflichtangaben, „Veröffentlicht seit …“, Protokolleintrag
- [x] Feste Adresse aus dem Namen (Umlaute: `toepferei-groesse-soehne`), bleibt bei Umbenennung
- [x] Bilder erst nach Veröffentlichen abrufbar (404 → 200)
- [x] Offline nehmen mit Rückfrage: sofort nicht öffentlich, Bilder wieder 404, Angaben bleiben, Protokoll
- [x] Pflichtangabe kürzen oder löschen bei veröffentlichtem Laden wird verweigert

#### Konto und Daten
- [x] Konto gelöscht → Laden, Fotos, Porträt, Logo weg
- [x] Zugang entzogen → sofort nicht öffentlich, Bilder 404; nach Freischalten wie vorher

#### App
- [x] Gleiche Bereiche und Regeln wie im Web; Fotos aus der Galerie (Expo-Web-Vorschau)
- [x] Änderung im Web ist nach Neuladen in der App sichtbar
- [ ] Kamera, Fotoauswahl am Handy und Ziehen zum Sortieren: **nicht geprüft**, braucht einen neuen Entwicklungs-Build auf einem echten Handy (vor `/deploy` von Hand testen)

### Edge Cases Status
- [x] Gleichzeitig auf zwei Geräten: Hinweis, neuen Stand laden oder trotzdem speichern
- [x] Upload bricht ab (Netz im Test gekappt): Foto zeigt „Erneut versuchen“, nichts Halbes gespeichert; nach Wiederholen ist es da (Web, einmaliger Zusatztest)
- [x] Zugang entzogen während der Editor offen ist (Web): Speichern abgelehnt, Eingabe bleibt im Formular
- [ ] Zugang entzogen während der Editor offen ist (App): die App ersetzt das Formular durch den Sperr-Hinweis, die Eingabe ist weg (BUG-3, Low)
- [x] Zwei Läden mit gleichem Namen: `…`, `…-eutin`, `…-eutin-2`
- [x] Umlaute und Sonderzeichen in der Adresse lesbar umgeschrieben
- [x] Umzug aus der Region: speicherbar, „Außerhalb der Startregion“
- [x] Internetadressen und HTML/Skript im Text: reiner Text, nichts ausgeführt
- [x] Laufender Urlaub sichtbar und heute beendbar
- [x] Konto gelöscht bei veröffentlichtem Laden: Laden und Bilder sofort weg
- [ ] Sehr große Handyfotos / HEIC-Umwandlung: Logik aus PROJ-5 übernommen, mit echten Handyfotos nicht geprüft (zusammen mit dem Handy-Test)

### Security Audit Results
- [x] Anmeldung: ohne Login kein Zugriff (Web-Weiterleitung, anonyme Datenbank-Aufrufe abgelehnt)
- [x] Berechtigung: keine Schreibrechte auf `shops`, `shop_images`, `shop_special_days`; Änderungen nur über geprüfte Datenbank-Funktionen; RLS-Lesen nur für die Besitzer:in mit aktivem Laden
- [x] Fremde Verkäufer:in kann keinen fremden Laden ändern, keine fremden Dateien hochladen, lesen, löschen oder fremde Pfade eintragen
- [x] Gesperrter Zugang wirkt sofort auf dem Server, nicht nur in der Oberfläche
- [x] XSS: HTML im Text wird als Text gezeigt, kein Skript läuft
- [x] Öffentliche Daten enthalten nie Antragstelefon, Website oder Instagram; Telefon/E-Mail nur mit Schalter
- [x] Bilder nur bei veröffentlichtem, aktivem Laden abrufbar
- [x] Keine Schlüssel oder Geheimnisse in Browser oder App
- Hinweis (Low): keine eigene Mengenbegrenzung für Anfragen, es gelten die Standard-Grenzen von Supabase; der Schaden ist begrenzt (eigener Laden, max. 10 Fotos, max. 30 Sonderzeiten)
- Hinweis (Low): Hochgeladene Dateien werden nur am angegebenen Dateityp erkannt, nicht am Inhalt; Auslieferung mit `nosniff`, daher kein Risiko für Besucher:innen

### Bugs Found

#### BUG-1: „Entfernen“ während ein neues Porträt/Logo hochlädt
- **Severity:** Low
- **Steps to Reproduce:**
  1. Bereich „Logo“ (oder „Porträt“) mit vorhandenem Bild öffnen
  2. Neues Bild wählen und, während es noch hochlädt, „Entfernen“ tippen
  3. Erwartet: Entfernen ist gesperrt, bis das neue Bild fertig ist
  4. Tatsächlich: Meldung „Dieses Bild gibt es nicht mehr.“ (Web und App)
- **Priority:** Nice to have

#### BUG-2: Speicherleiste läuft bei 375 px über — BEHOBEN (2026-12-15)
- **Severity:** Low
- **Fix:** Auf schmalen Bildschirmen nur das Häkchen (Text „Gespeichert“ für Screenreader), Link bricht nicht um, Knopf etwas schmaler; App gleich angepasst. Nachgetestet bei 375 px (Web) und in der App-Vorschau
- **Steps to Reproduce:**
  1. Web, Handybreite 375 px, z. B. „Öffnungszeiten“ oder „Kontakt“ öffnen
  2. Etwas ändern und speichern
  3. Erwartet: „Zur Übersicht“, „Gespeichert“ und „Speichern“ passen in eine Zeile
  4. Tatsächlich: „Zur Übersicht“ bricht um, der Knopf „Speichern“ ragt rechts über den Rand
- **Priority:** Fix before deployment (sichtbar auf vielen Handys)

#### BUG-3: App verliert Eingaben, wenn der Zugang während der Bearbeitung entzogen wird
- **Severity:** Low
- **Steps to Reproduce:**
  1. App, Bereich öffnen und etwas eintippen
  2. Admin entzieht den Zugang (PROJ-6)
  3. Speichern
  4. Erwartet (Edge Case der Spec): Hinweis zur Sperre, Eingabe bleibt sichtbar
  5. Tatsächlich: Die ganze Ansicht wechselt zum Sperr-Hinweis, die Eingabe ist weg (im Web bleibt sie)
- **Priority:** Fix in next sprint

#### BUG-4: App zeigt den Reiter „Laden“ für Händler-Rolle ohne Laden
- **Severity:** Low
- **Steps to Reproduce:**
  1. Konto mit Händler-Rolle, aber ohne Laden (nur außerhalb des normalen Freigabe-Ablaufs möglich)
  2. App öffnen
  3. Erwartet: kein Reiter „Laden“
  4. Tatsächlich: Reiter da, mit Platzhalter „Noch kein Laden“
- **Priority:** Nice to have

#### Weitere Beobachtungen (kein Fehler im engeren Sinn)
- App: Bild-Links gelten 1 Stunde; bleibt die App länger auf einem Bildschirm, laden Bilder erst nach Aktualisieren (Ziehen nach unten) wieder
- App: Zeitfelder öffnen unter Android die normale Tastatur statt der Zifferntastatur
- Web: nach dem Entfernen eines Fotos meldet die Browser-Konsole manchmal eine 404 für das gerade entfernte Bild; für Nutzer:innen unsichtbar

### Summary
- **Acceptance Criteria:** 36/38 voll bestanden; 1 im Web bestanden, in der App mit Low-Bug (BUG-4); 1 in der Vorschau bestanden, Kamera/Fotoauswahl/Ziehen nur auf echtem Handy prüfbar
- **Bugs Found:** 4 total (0 critical, 0 high, 0 medium, 4 low); BUG-2 behoben, BUG-1, BUG-3, BUG-4 offen
- **Security:** bestanden
- **Production Ready:** YES (keine Critical/High-Bugs)
- **Recommendation:** Deploy möglich (BUG-2 bereits behoben); Handy-Test von Kamera, Fotoauswahl und Ziehen vor dem Deploy nachholen

## Deployment
**Umgebung:** Testumgebung
**Deployed:** 2026-12-16
**Shop:** https://test.lokaly.de (Editor unter `/konto/laden`)
**Backend:** Supabase-Projekt „LOKALY Test“ (`qtmkqdovskvviccecucg`)
**Commit:** `f9a05c6` auf `main` (Vercel baut jeden Push auf `main` automatisch)

**Vor der Bereitstellung geprüft**
- `npm run build` ohne Fehler; `npm run lint` 0 Fehler (1 alte Warnung in einer shadcn-Datei).
- QA bestanden (Approved), keine Critical/High-Bugs; BUG-2 vorher behoben.
- Keine neuen Umgebungsvariablen, keine Geheimnisse im Repository.
- Migration `shop_editor` im Testprojekt vollständig: Teil 1 in der Migrationsliste, Teil 2 (Zugriffsregeln) direkt geprüft: öffentliche Leseregel auf `shops` entfernt, Lese-/Hochlade-/Löschregeln für `shop-media` aktiv. Lösch- und Aufräumfunktionen schon im Backend-Schritt eingespielt.

**Nach der Bereitstellung geprüft**
- test.lokaly.de lädt; `/konto/laden` und Unterseiten leiten ohne Anmeldung zur Anmeldung; `/laden-bilder/<unbekannt>` liefert 404.
- PROJ-7-E2E-Tests direkt gegen test.lokaly.de, Chrome und Mobile Safari: Einstieg, Fotos, Kontakt, Veröffentlichen, Zugang entzogen – 12/12 bestanden. Testkonten und Dateien danach gelöscht.

**Offen**
- App: Der Reiter „Laden“ braucht einen neuen Entwicklungs-Build (neue Bausteine für Kamera, Fotoauswahl und Sortieren). Damit auf einem echten Handy Kamera, Fotoauswahl und Ziehen prüfen.
- BUG-1, BUG-3, BUG-4 (alle Low) offen, siehe QA.
- Supabase-Geheimschlüssel des Testprojekts austauschen, bevor echte Verkäufer:innen die Testseite nutzen.
