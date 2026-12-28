# PROJ-10: Produktverwaltung

## Status: Planned
**Created:** 2026-12-28
**Last Updated:** 2026-12-28

## Dependencies
- Requires: PROJ-7 (Ladenseite bearbeiten): Laden, Gewerk, Regeln für „Laden veröffentlichen“, Muster des Editors
- Requires: PROJ-8 (Versand und Abholung): DHL-Stufen und -Preise, Schalter „Versand“/„Warensendung“
- Requires: PROJ-52 (Verkäufer-Startseite): Reiter „Produkte“ (bisher leerer Zustand), Liste „Erforderlich zum Veröffentlichen“ auf „Heute“
- Requires: PROJ-5 (Antrag): feste Liste der Gewerke
- Wird genutzt von: PROJ-11 (Varianten: neuer Abschnitt im Ablauf), PROJ-12 (öffentliche Produktseite), PROJ-13 (Suche, Kategorien, Filter), PROJ-14/15 (Warenkorb, Checkout, Altersbestätigung), PROJ-16 (Altersprüfung bei Versand/Abholung), PROJ-34 (Kasse: Bestandsabgleich)

## Überblick
Verkäufer:innen stellen Produkte in einem **mehrstufigen Ablauf** ein, nach Vorbild des Prototyps `LOKALY – Produkt einstellen.html` (Ordner `Documents/LOKALY/HTML-Prototypen`). Links steht eine Seitenleiste mit den Abschnitten **Fotos · Produktdaten · Versand · Überprüfen**, rechts eine Frage pro Seite mit „Weiter“ unten. Fotos lassen sich direkt mit der Handykamera aufnehmen. Am Ende stehen eine Vorschau der Produktseite (Computer, Tablet, Handy) und „Veröffentlichen“. Unter **Produkte** sieht die Verkäufer:in danach alle Produkte und kann sie bearbeiten, ausblenden, duplizieren oder löschen. Web und App (Expo) bieten dasselbe.

## User Stories
- Als **Verkäufer:in** möchte ich ein Produkt mit dem Handy in wenigen Minuten einstellen und Fotos direkt mit der Kamera aufnehmen, damit ich nicht erst Bilder auf den Computer übertragen muss.
- Als **Verkäufer:in** möchte ich Schritt für Schritt geführt werden und jederzeit „Speichern und beenden“ können, damit ich später auf einem anderen Gerät weitermachen kann.
- Als **Verkäufer:in** möchte ich vor dem Veröffentlichen sehen, wie meine Produktseite auf Computer, Tablet und Handy aussieht, damit ich sicher bin, dass alles stimmt.
- Als **Verkäufer:in** möchte ich Gewicht und Größe meines Pakets angeben und sofort sehen, welche DHL-Versandgröße und welcher Preis daraus folgen, damit Kund:innen genau den richtigen Versand zahlen.
- Als **Verkäufer:in von Lebensmitteln oder Getränken** möchte ich nur die gesetzlich nötigen Angaben gefragt werden, damit ich rechtssicher verkaufe, ohne mich selbst einlesen zu müssen.
- Als **Verkäufer:in** möchte ich meine Produkte in einer Liste sehen, den Bestand schnell ändern, Produkte ausblenden, duplizieren oder löschen, damit mein Laden aktuell bleibt.
- Als **Kund:in** möchte ich erkennen, ob ein Produkt Alkohol enthält (ab 18), ausverkauft ist oder nur noch wenige Stück da sind.

## Out of Scope
- Varianten (Farbe, Größe …) mit eigenem Preis und Bestand, Vorschläge für Merkmale, Variantentabelle → **PROJ-11** (fügt den Abschnitt „Varianten“ zwischen „Produktdaten“ und „Versand“ ein)
- Öffentliche Produktseite und Ladenseite für Kund:innen → **PROJ-12** (PROJ-10 zeigt nur die Vorschau im Ablauf)
- Suche, Filter, Kategorie-Seiten → **PROJ-13**
- Altersbestätigung im Checkout und Altersprüfung bei Versand/Abholung → **PROJ-15/16** (PROJ-10 liefert nur die Kennzeichnung)
- Admin-Ansicht und Ausblenden fremder Produkte durch Admins (z. B. bei Verstoß gegen die Kriterien) → eigenes Admin-Feature (siehe Open Questions)
- Anfertigung auf Bestellung, Personalisierung, „unbegrenzt verfügbar“ (PRD-Non-Goal)
- Mehrere Kategorien pro Produkt, Unterkategorien, freie Schlagwörter
- Rabatte, Streichpreise, Sonderangebote
- Massen-Import (z. B. aus CSV oder anderen Shops), Massen-Bearbeitung mehrerer Produkte
- Videos, 3D-Ansichten
- Eigene Artikelnummern (SKU) und Barcodes → bei Bedarf mit PROJ-11 bzw. PROJ-34
- Bestandsabgleich mit der Kasse → **PROJ-34**
- Bewertungen → **PROJ-41**

## Ablauf (Seiten in dieser Reihenfolge)
| Abschnitt | Seite | Pflicht |
|---|---|---|
| – | Start „Stelle dein Produkt ein“ | – |
| Fotos | Fotos hinzufügen (Kamera öffnen / Dateien auswählen) | mind. 1 Foto |
| Fotos | Deine Fotos (Galerie, Reihenfolge, Titelbild) | – |
| Produktdaten | Wie heißt dein Produkt? (Name + Beschreibung) | ja |
| Produktdaten | In welche Kategorie gehört dein Produkt? | ja |
| Produktdaten | Enthält dein Produkt Alkohol? (nur Kategorie „Getränke (auch alkoholisch)“ oder „Lebensmittel und Feinkost“) | ja, wenn gezeigt |
| Produktdaten | Angaben zu Lebensmitteln (nur Lebensmittel/Getränke) bzw. Füllmenge (Kosmetik) | siehe ACs |
| Produktdaten | Woraus besteht dein Produkt? (Material) | nein, „Überspringen“ |
| Produktdaten | Was kostet dein Produkt? (Preis + Bestand) | ja |
| Versand | Wie wird es verschickt? (nur wenn der Laden Versand anbietet) | ja, wenn gezeigt |
| Überprüfen | Alles bereit zum Veröffentlichen? (Checkliste, Vorschau) | – |
| – | Fertig | – |

## Acceptance Criteria

### Einstieg und Produktliste
- [ ] Angenommen eine freigegebene Verkäufer:in ohne Produkte öffnet „Produkte“ (Web `/mein-laden/produkte`, App-Reiter „Produkte“), dann sieht sie den leeren Zustand „Noch keine Produkte“ mit kurzer Erklärung und dem Knopf „Produkt einstellen“ (ersetzt den leeren Zustand aus PROJ-52)
- [ ] Angenommen es gibt Produkte, wenn sie „Produkte“ öffnet, dann sieht sie eine Liste mit Titelbild, Name, Preis, Bestand und Status (Entwurf, Online, Ausverkauft, Ausgeblendet), neueste zuerst, oben Knopf „Produkt einstellen“ und die Zahlen „Produkte online“ und „Stück im Bestand“
- [ ] Angenommen der Laden ist noch nicht veröffentlicht, wenn die Liste veröffentlichte Produkte enthält, dann steht ihr Status als „Bereit“ mit dem Hinweis „Sichtbar, sobald dein Laden veröffentlicht ist“
- [ ] Angenommen die Verkäufer:in klickt in der Liste auf „Produkt einstellen“, dann öffnet sich der Ablauf mit der Startseite „Stelle dein Produkt ein“ und dem Knopf „Loslegen“

### Ablauf allgemein
- [ ] Angenommen der Ablauf ist geöffnet, dann zeigt die Seitenleiste (Web ab 1024 px; darunter oben eine Zeile „Abschnitt · Schritt X von Y“) die Abschnitte Fotos, Produktdaten, Versand (nur wenn der Laden Versand anbietet) und Überprüfen; erledigte Abschnitte zeigen eine kurze Zusammenfassung (z. B. „3 Fotos“, den Produktnamen)
- [ ] Angenommen eine Pflichtangabe der aktuellen Seite fehlt oder ist ungültig, dann ist „Weiter“ ausgegraut; sobald sie stimmt, wird „Weiter“ aktiv
- [ ] Angenommen die Verkäufer:in ist mitten im Ablauf, wenn sie „Zurück“ antippt, dann kommt sie zur vorigen Seite, und alle Eingaben bleiben erhalten
- [ ] Angenommen die Verkäufer:in hat schon einen Abschnitt erreicht, wenn sie ihn in der Seitenleiste anklickt, dann springt sie dorthin
- [ ] Angenommen die Verkäufer:in tippt „Speichern und beenden“, dann wird das Produkt als **Entwurf** gespeichert, sie landet in der Produktliste, und der Entwurf lässt sich auf jedem Gerät (Web und App) weiterbearbeiten; „Weiter“ speichert ebenfalls jede Seite
- [ ] Angenommen ein Entwurf wird später geöffnet, dann geht es auf der ersten Seite weiter, auf der noch etwas fehlt

### Fotos
- [ ] Angenommen Seite „Füge Fotos deines Produkts hinzu“, dann gibt es „Kamera öffnen“ und „Dateien auswählen“ (mehrere auf einmal) sowie den Hinweis „Das erste Foto wird dein Titelbild.“ und den Zähler „X von 10 Fotos“
- [ ] Angenommen die Verkäufer:in tippt „Kamera öffnen“, dann öffnet sich die Kamera mit Auslöser, Kamera-Wechsel (vorne/hinten), einem Streifen der eben aufgenommenen Fotos (einzeln verwerfbar), dem Zähler „X / 10“ und „Fertig“; jedes aufgenommene Foto wird **sofort** hochgeladen
- [ ] Angenommen das Gerät erlaubt keinen direkten Kamerazugriff, wenn „Kamera öffnen“ angetippt wird, dann öffnet sich stattdessen die Kamera bzw. Fotoauswahl des Geräts mit einem kurzen Hinweis
- [ ] Angenommen Dateien werden gewählt oder auf die Fläche gezogen (Web), dann werden nur Bilder (JPG, PNG, HEIC, WebP) bis 15 MB übernommen; andere Dateien werden mit Hinweis abgelehnt
- [ ] Angenommen es sind schon 10 Fotos da, dann sind „Kamera öffnen“ und „Dateien auswählen“ ausgegraut mit „Maximum erreicht“; werden mehr gewählt, als Platz ist, werden nur so viele übernommen und ein Hinweis nennt die Zahl
- [ ] Angenommen mindestens 1 Foto ist hochgeladen, dann geht es zur Galerie „Deine Fotos“: Fotos lassen sich per Ziehen (Web) bzw. lange Drücken und Ziehen oder Menü „Nach vorne/hinten“ (App, Handy) umsortieren und einzeln entfernen; das erste ist als „Titelbild“ markiert
- [ ] Angenommen ein Foto lädt noch, dann zeigt es einen Ladezustand; schlägt der Upload fehl, zeigt es „Erneut versuchen“, und „Weiter“ bleibt möglich, solange mindestens 1 Foto fertig ist
- [ ] Angenommen das letzte Foto wird entfernt, dann geht es zurück zu „Fotos hinzufügen“

### Produktdaten
- [ ] Angenommen Seite „Wie heißt dein Produkt?“, dann ist der Name Pflicht (3–80 Zeichen) und die Beschreibung Pflicht (30–2.000 Zeichen, mit Zähler) mit dem Platzhalter „Beschreibe dein Produkt: Wie entsteht es und was macht es besonders?“
- [ ] Angenommen Seite „In welche Kategorie gehört dein Produkt?“, dann stehen die Gewerke aus dem Antrag als Kacheln mit Symbol zur Wahl (aktive Einträge der Gewerke-Liste), das Gewerk des Ladens ist vorausgewählt, genau eine Kategorie ist Pflicht
- [ ] Angenommen die Kategorie ist „Getränke (auch alkoholisch)“ oder „Lebensmittel und Feinkost“, dann folgt die Pflichtfrage „Enthält dein Produkt Alkohol?“ mit „Ja“/„Nein“; bei anderen Kategorien entfällt die Frage, und das Produkt gilt als nicht alkoholisch
- [ ] Angenommen die Kategorie ist „Getränke (auch alkoholisch)“ oder „Lebensmittel und Feinkost“, dann folgt die Seite „Angaben zu Lebensmitteln“ mit: Füllmenge mit Einheit (g, kg, ml, l; Pflicht), Zutaten (Pflicht, 3–1.000 Zeichen), Allergene (die 14 Hauptallergene zum Ankreuzen oder „Enthält keine der Hauptallergene“; eine Wahl Pflicht) und bei Alkohol der Alkoholgehalt in % vol (Pflicht, 0,1–80)
- [ ] Angenommen die Kategorie ist „Kerzen, Seifen und Naturkosmetik“, dann folgt die Seite „Füllmenge“ (freiwillig, „Überspringen“) mit dem Hinweis „Bei Cremes, Ölen oder Seifen nach Gewicht oder Inhalt bitte angeben.“
- [ ] Angenommen eine Füllmenge ist angegeben, dann berechnet LOKALY den **Grundpreis** (pro 1 kg bzw. 1 l) aus Preis und Füllmenge und zeigt ihn auf der Preis-Seite, in der Vorschau und in der Liste (z. B. „5,90 € · 23,60 €/kg“)
- [ ] Angenommen Seite „Woraus besteht dein Produkt?“, dann ist das Material freiwillig (bis 60 Zeichen), mit Beispiel „Steinzeug, Eiche oder Merinowolle“ und „Überspringen“
- [ ] Angenommen Seite „Was kostet dein Produkt?“, dann ist der Preis Pflicht (0,50–10.000,00 €, Komma oder Punkt, 2 Nachkommastellen) und der Bestand Pflicht (ganze Zahl 0–9.999, Standard 1); Preise verstehen sich als Endpreis inkl. USt.

### Versand
- [ ] Angenommen der Laden bietet Versand an (PROJ-8), dann folgt die Seite „Wie wird es verschickt?“ mit Gewicht in g und Maßen L × B × H in cm, jeweils **verpackt** (alle Pflicht, ganze Zahlen > 0)
- [ ] Angenommen Gewicht und Maße sind eingegeben, dann zeigt die Seite sofort die passende DHL-Stufe mit aktuellem DHL-Preis (z. B. „Päckchen M · 5,19 € – das zahlen Kund:innen für den Versand“), nach den Regeln von PROJ-8 (Warensendung nur, wenn im Laden eingeschaltet, das Produkt hineinpasst und nicht alkoholisch ist; Alkohol mindestens Päckchen S)
- [ ] Angenommen das Produkt ist größer oder schwerer als die größte DHL-Stufe (31,5 kg bzw. Höchstmaße), dann erscheint „Zu groß für den Versand mit DHL. Das Produkt ist nur zur Abholung bestellbar.“, und „Weiter“ bleibt möglich, wenn der Laden auch Abholung anbietet, sonst nicht
- [ ] Angenommen der Laden bietet nur Abholung an, dann entfällt die Seite und der Abschnitt „Versand“

### Überprüfen und Veröffentlichen
- [ ] Angenommen Seite „Alles bereit zum Veröffentlichen?“, dann zeigt eine Checkliste mit ✓ bzw. „fehlt“: Fotos (Anzahl), Name, Kategorie, Preis (mit Grundpreis, falls vorhanden), Bestand, Lebensmittel-Angaben (falls nötig), Versand (Stufe, falls nötig), daneben eine Karte mit Titelbild, Name, Kategorie, Preis und ggf. „Ab 18“
- [ ] Angenommen „Vorschau ansehen“ wird angetippt, dann öffnet sich die Vorschau der Produktseite mit Umschalter Computer / Tablet / Handy (Fotos, Name, Preis, Grundpreis, Verfügbarkeit, Beschreibung, Kategorie, Material, Lebensmittel-Angaben, „Ab 18“); Knöpfe darin sind ohne Wirkung
- [ ] Angenommen alle Pflichtangaben sind erfüllt, wenn „Veröffentlichen“ angetippt wird, dann wird das Produkt veröffentlicht, und die Seite „Fertig“ zeigt bei veröffentlichtem Laden „Dein Produkt ist online“, sonst „Dein Produkt ist bereit. Sichtbar wird es, sobald dein Laden veröffentlicht ist.“, jeweils mit „Zu meinen Produkten“ und „Weiteres Produkt einstellen“
- [ ] Angenommen eine Pflichtangabe fehlt, dann ist „Veröffentlichen“ ausgegraut, und ein Antippen eines „fehlt“-Punkts springt zur passenden Seite

### Bearbeiten
- [ ] Angenommen die Verkäufer:in tippt in der Liste auf ein Produkt bzw. „Bearbeiten“, dann öffnet sich der Produkt-Editor mit Bereichen wie bei „Shop bearbeiten“ (Fotos, Name und Beschreibung, Kategorie, Lebensmittel-Angaben falls nötig, Material, Preis und Bestand, Versand falls nötig, Sichtbarkeit), jeder Bereich mit eigenem „Speichern“ und denselben Prüfregeln wie im Ablauf
- [ ] Angenommen ein Bereich hat ungespeicherte Änderungen, wenn die Verkäufer:in ihn verlassen will, dann fragt LOKALY „Änderungen verwerfen?“
- [ ] Angenommen ein Online-Produkt wird geändert, wenn gespeichert wird, dann sehen Kund:innen die Änderung sofort; eine Pflichtangabe kann bei einem Online-Produkt nicht geleert werden
- [ ] Angenommen die Verkäufer:in ändert in der Liste den Bestand direkt (Zahlenfeld bzw. − / +), dann wird er gespeichert; bei 0 wechselt der Status auf „Ausverkauft“

### Ausblenden, Duplizieren, Löschen
- [ ] Angenommen ein Produkt ist online, wenn „Ausblenden“ gewählt wird, dann sehen Kund:innen es nicht mehr, der Status ist „Ausgeblendet“, und „Einblenden“ macht es wieder sichtbar
- [ ] Angenommen „Duplizieren“ wird gewählt, dann entsteht ein **Entwurf** „Kopie von …“ mit allen Angaben und Fotos außer dem Bestand (auf 1 gesetzt), und der Editor des neuen Entwurfs öffnet sich
- [ ] Angenommen „Löschen“ wird gewählt, dann fragt LOKALY „Produkt löschen? Das lässt sich nicht rückgängig machen.“; nach Bestätigung verschwindet es aus Liste und Laden

### Bestand und Kennzeichnungen für Kund:innen (Daten für PROJ-12/14)
- [ ] Angenommen der Bestand eines Online-Produkts ist 0, dann gilt es als „Ausverkauft“: Kund:innen sehen es weiter, können es aber nicht in den Warenkorb legen; auf „Heute“ erscheint für die Verkäufer:in der Hinweis „X Produkte ausverkauft“ mit Sprung zur Liste
- [ ] Angenommen der Bestand ist 1–5, dann ist das Produkt für Kund:innen mit „Nur noch X verfügbar“ gekennzeichnet
- [ ] Angenommen das Produkt ist als alkoholisch markiert, dann trägt es überall (Vorschau, Liste, später Produktseite und Warenkorb) den Hinweis „Ab 18“

### Laden veröffentlichen (Ergänzung PROJ-7/52)
- [ ] Angenommen der Laden ist nicht veröffentlicht und hat kein veröffentlichtes Produkt, dann steht in „Erforderlich zum Veröffentlichen“ (auf „Heute“ und in „Shop bearbeiten“) der neue Punkt „Erstes Produkt einstellen“ mit „Fehlt noch“, der zum Ablauf springt; mit dem ersten veröffentlichten Produkt wird er „Erledigt ✓“
- [ ] Angenommen ein Laden ist schon veröffentlicht, wenn sein letztes veröffentlichtes Produkt gelöscht, ausgeblendet oder zum Entwurf wird, dann bleibt der Laden online, und „Heute“ zeigt den Hinweis „Dein Laden hat gerade keine sichtbaren Produkte.“

### Zugang und Sperre
- [ ] Angenommen jemand ist nicht angemeldet oder hat keinen freigegebenen Laden, wenn er die Produkt-Seiten öffnet, dann gilt dieselbe Weiterleitung wie im übrigen Verkaufs-Bereich (PROJ-52)
- [ ] Angenommen der Zugang des Ladens ist gesperrt oder die Freigabe entzogen, dann sehen Kund:innen keine Produkte des Ladens, und die Verkäufer:in sieht ihre Liste nur zum Ansehen mit dem Sperr-Hinweis; Einstellen, Bearbeiten, Duplizieren, Ausblenden und Löschen sind nicht möglich
- [ ] Angenommen eine Verkäufer:in versucht, ein Produkt eines anderen Ladens zu öffnen oder zu ändern (z. B. per geänderter Adresse), dann wird das abgelehnt, und sie sieht „Dieses Produkt gibt es nicht.“

### App
- [ ] Angenommen die Verkäufer:in nutzt die App, dann gibt es denselben Ablauf, dieselbe Liste und denselben Editor wie im Web, mit Kamera des Geräts, Fotoauswahl aus der Galerie und Seiten als Vollbild; Änderungen im Web sind nach dem Neuladen in der App zu sehen und umgekehrt

## Edge Cases
- **Verbindung bricht beim Foto-Upload ab:** Das Foto bleibt mit „Erneut versuchen“ in der Galerie stehen; bereits hochgeladene Fotos sind sicher. Verlässt die Verkäufer:in den Ablauf, gehen nur nicht hochgeladene Fotos verloren (mit Rückfrage).
- **Sehr große Fotos oder HEIC vom iPhone:** werden angenommen (bis 15 MB) und für die Anzeige verkleinert; die Ausrichtung des Fotos stimmt.
- **Zwei Geräte bearbeiten denselben Entwurf:** Es gilt das zuletzt Gespeicherte; beim Speichern einer veralteten Fassung im Editor kommt der Hinweis „Das Produkt wurde inzwischen geändert. Neu laden?“ (wie in „Shop bearbeiten“).
- **Kategorie wird später gewechselt** (z. B. von Lebensmitteln auf Keramik): Lebensmittel-Angaben und Alkohol-Kennzeichnung entfallen nach Rückfrage; umgekehrt werden die neuen Pflichtangaben verlangt, und ein Online-Produkt kann erst mit ihnen gespeichert werden.
- **Laden schaltet Versand später ein:** Produkte ohne Gewicht/Maße sind nur zur Abholung bestellbar; Liste und „Heute“ zeigen „X Produkte brauchen Versandangaben“. Schaltet der Laden Versand ab, bleiben die Angaben gespeichert (PROJ-8).
- **DHL-Preise gerade nicht abrufbar:** Die Stufe wird trotzdem aus Gewicht und Maßen bestimmt; statt des Preises steht „Preis gerade nicht verfügbar“. Veröffentlichen bleibt möglich.
- **Gewerk wird von Admins deaktiviert:** Bestehende Produkte behalten ihre Kategorie; bei neuen Produkten und beim Bearbeiten steht sie nicht mehr zur Wahl (Hinweis, eine andere zu wählen).
- **Produkt mit Bestellungen wird gelöscht:** Für Kund:innen und die Liste ist es weg; für bestehende Bestellungen bleiben Name, Foto und Preis zum Zeitpunkt des Kaufs erhalten (Details mit PROJ-15/16).
- **Bestand sinkt durch einen Kauf, während die Verkäufer:in ihn bearbeitet:** Beim Speichern gilt der Hinweis auf eine geänderte Fassung (Details mit PROJ-15).
- **Preis mit mehr als 2 Nachkommastellen, negativ, „0“ oder Text:** wird abgelehnt mit klarer Meldung; „5“ wird als 5,00 € übernommen.
- **Name oder Beschreibung nur aus Leerzeichen bzw. mit HTML/Skript:** Leerzeichen zählen nicht; Text wird als reiner Text gespeichert und angezeigt.
- **Abbrechen auf der Startseite oder vor dem ersten Foto:** Es entsteht kein leerer Entwurf.

## Technical Requirements (optional)
- Fotos laden auf einer mittleren Handyverbindung je Foto in unter 5 Sekunden hoch; die Liste mit 200 Produkten lädt in unter 2 Sekunden.
- Nur die Inhaber:in des Ladens kann ihre Produkte anlegen und ändern (auch auf dem Server geprüft); Kund:innen sehen nur veröffentlichte, nicht ausgeblendete Produkte veröffentlichter, nicht gesperrter Läden.
- Barrierefrei: alle Schritte per Tastatur bedienbar, Fotos umsortierbar auch ohne Ziehen, Fehlermeldungen werden vorgelesen.
- Breiten 375, 768, 1440 px ohne seitliches Scrollen; Chrome, Safari (auch iPhone), Firefox.

## Open Questions
- [ ] Pflichtangaben Lebensmittel: rechtlich prüfen lassen, ob Zutaten, 14 Allergene, Füllmenge, Alkoholgehalt und Grundpreis für die Startkategorien reichen (z. B. Name/Anschrift des Lebensmittelunternehmers, Mindesthaltbarkeit, Nährwerte bei vorverpackter Ware, Pfand bei Flaschen)
- [ ] Kosmetik: Reicht die freiwillige Füllmenge, oder braucht es weitere Pflichtangaben (z. B. Inhaltsstoffe nach INCI)?
- [ ] Admins müssen ein Produkt ausblenden können, das gegen die Kriterien verstößt (z. B. Wiederverkaufsware) → eigenes Admin-Feature mit `/write-spec`
- [ ] USt-Satz je Produkt (7 % für Lebensmittel, 19 % sonst) wird für Rechnungen und Provision gebraucht → mit PROJ-56 bzw. PROJ-51 klären

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Mehrstufiger Ablauf nach dem Prototyp „LOKALY – Produkt einstellen“ (Seitenleiste, eine Frage pro Seite, Vorschau, „Veröffentlichen“) | Gründerentscheidung; am Handy schnell, passt zum Antrag (PROJ-5) im Airbnb-Stil | 2026-12-28 |
| Varianten bleiben in PROJ-11; PROJ-10 ohne Abschnitt „Varianten“ | Einzeln test- und auslieferbar; Produkte mit einer Ausführung sind früher fertig | 2026-12-28 |
| Kategorien = Liste der Gewerke aus dem Antrag, Gewerk des Ladens vorausgewählt | Eine Liste für Antrag, Produkte und Suche; Admins pflegen sie an einer Stelle | 2026-12-28 |
| „Veröffentlichen“ immer möglich; sichtbar erst mit veröffentlichtem Laden | Verkäufer:innen können den Laden schon vorher füllen; die Abschluss-Seite sagt ehrlich, wann es sichtbar wird | 2026-12-28 |
| Laden veröffentlichen erst mit mindestens 1 veröffentlichten Produkt; bereits veröffentlichte Läden bleiben online | Keine leeren Läden auf LOKALY; bestehende Läden werden nicht plötzlich offline genommen | 2026-12-28 |
| Fotos: 1 bis 10, jedes Foto lädt sofort hoch (keine Zwischenablage mit Mindestzahl wie im Prototyp) | Am Handy schnell; kein Foto geht verloren | 2026-12-28 |
| Versandgröße über Gewicht und Maße (verpackt) in eigenem Schritt, nur wenn der Laden Versand anbietet | Folgt PROJ-8 (Stufe automatisch); bei reiner Abholung unnötig | 2026-12-28 |
| Alkohol-Frage nur bei „Getränke“ und „Lebensmittel und Feinkost“ | Deckt auch Liköre und Rumtopf in Feinkost ab, ohne Töpfereien zu fragen | 2026-12-28 |
| Gesetzliche Angaben (Füllmenge, Grundpreis, Zutaten, Allergene, Alkoholgehalt) in PROJ-10, nur bei passender Kategorie | Jedes Produkt ist von Anfang an rechtssicher; kein zweites Feature vor dem Start nötig | 2026-12-28 |
| Liste mit Bearbeiten, Ausblenden, Duplizieren, Löschen; Bestand direkt in der Liste änderbar | Laden schnell aktuell halten; Duplizieren spart Zeit bei ähnlichen Stücken | 2026-12-28 |
| Bestand ist immer eine Zahl; bei 0 „Ausverkauft“ sichtbar, bei 1–5 „Nur noch X verfügbar“ | Kund:innen sehen das Sortiment weiter; kein „unbegrenzt“, weil Anfertigung auf Bestellung ausgeschlossen ist | 2026-12-28 |
| Beschreibung Pflicht, 30–2.000 Zeichen | Kern von LOKALY: wer hat es wie gemacht; Platz für Pflegehinweise und Maße | 2026-12-28 |
| Entwürfe im Konto (geräteübergreifend), Preis 0,50–10.000 €, Bestand 0–9.999 | Weitermachen auf jedem Gerät; Mindestbetrag für Kartenzahlung, Obergrenze gegen Tippfehler | 2026-12-28 |

### Technical Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| _To be added by /architecture_ | | |

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)
_To be added by /architecture_

## QA Test Results
_To be added by /qa_

## Deployment
_To be added by /deploy_
