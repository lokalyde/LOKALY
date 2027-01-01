# PROJ-10: Produktverwaltung

## Status: Deployed
**Created:** 2026-12-28
**Last Updated:** 2026-12-29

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
- Mehrere Kategorien pro Produkt, Unterkategorien (freie Schlagwörter gibt es seit 2026-12-30 als „Tags“, siehe ACs)
- Suche nach Tags für Kund:innen → **PROJ-13** (PROJ-10 speichert und zeigt die Tags nur)
- Rabatte, Streichpreise, Sonderangebote
- Massen-Import (z. B. aus CSV oder anderen Shops); Name, Beschreibung, Fotos, Kategorie und Versand mehrerer Produkte auf einmal ändern (die Sammelbearbeitung seit 2026-12-30 deckt Preis, Bestand, Sichtbarkeit, Tags und Löschen ab)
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
| Produktdaten | Welche Tags passen zu deinem Produkt? (bis 10 Tags) | nein, „Überspringen“ |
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

- [ ] Angenommen Seite „Welche Tags passen zu deinem Produkt?“, dann kann die Verkäufer:in bis zu 10 Tags vergeben (je 1–24 Zeichen, ohne „#“, Komma und spitze Klammern): eintippen und mit Enter oder Komma hinzufügen, Rücktaste entfernt den letzten, „×“ entfernt einen; der erste Buchstabe wird groß, ein führendes „#“ entfällt; Zähler „X von 10 Tags“; die Seite ist freiwillig („Überspringen“)
- [ ] Angenommen ein Tag gibt es schon (Groß-/Kleinschreibung egal) oder es sind schon 10, wenn ein weiterer hinzugefügt wird, dann erscheint unten der Hinweis „Diesen Tag gibt es schon.“ bzw. „Maximal 10 Tags pro Produkt.“
- [ ] Angenommen die Tags-Seite ist offen, dann stehen unter „Vorschläge“ passende Tags zum Antippen (Wörter der Kategorie, Handgemacht, Regional, Nachhaltig, Ostholstein, Geschenkidee und das Material), ohne die schon gewählten

### Versand
- [ ] Angenommen der Laden bietet Versand an (PROJ-8), dann folgt die Seite „Wie wird es verschickt?“ mit dem Knopf „Maße und DHL-Größe wählen“ (beim ersten Mal öffnet er sich von selbst): kurze Anleitung „So misst du dein Paket“, dann je eine Seite für Länge, Breite, Höhe (1–120 cm) und Gewicht (0,1–31,5 kg) mit Drehrad (Ziehen, Scrollen, Klicken, Pfeiltasten oder Zahl eintippen, abschaltbarer Klickton) und einem Paket, das mitwächst; alles **verpackt** gemessen, alles Pflicht
- [ ] Angenommen die Maße sind gewählt, dann zeigt die letzte Seite die empfohlene (günstigste passende) DHL-Größe mit Preis, weitere passende Größen und unter „Passt nicht“ die übrigen mit Grund; „Zerbrechlich“ rechnet 4 cm Polster je Maß dazu; nach „Fertig“ steht auf der Seite die Zusammenfassung (z. B. „30 × 20 × 10 cm · 0,5 kg“, Stufe, Preis) mit „Ändern“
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

### Auswahl und Sammelbearbeitung (Ergänzung 2026-12-30, nach Airbnb „Inserate bearbeiten“)
- [ ] Angenommen die Liste ist länger als der Bildschirm, wenn die Verkäufer:in scrollt, dann bleiben „Deine Produkte“, die Filter-Chips und die Spaltenüberschriften oben stehen; die Überschriften schließen links und rechts bündig mit Titel und Knöpfen ab
- [ ] Angenommen die Verkäufer:in fährt am Computer über eine Zeile, dann erscheint links ein Auswahlkästchen; ein Rechtsklick auf die Zeile öffnet dasselbe Menü wie „…“
- [ ] Angenommen sie nutzt Handy oder Tablet, wenn sie eine Zeile nach links wischt, dann erscheinen dahinter „Ausblenden“ bzw. „Einblenden“, „Duplizieren“ und „Löschen“ (bei Entwürfen ohne Ausblenden); nur eine Zeile ist offen, Tippen daneben schließt sie
- [ ] Angenommen sie wischt eine Zeile nach rechts, dann wird das Produkt ausgewählt bzw. abgewählt; zusätzlich gibt es neben den Filter-Chips den Knopf „Auswählen“ (danach „Fertig“), mit dem alle Zeilen Kästchen bekommen und ein Tippen auf eine Zeile sie auswählt statt sie zu öffnen; auch „…“ → „Auswählen“ ist möglich
- [ ] Angenommen ein Produkt ist angekreuzt, wenn sie mit gedrückter Umschalttaste ein weiteres ankreuzt, dann werden alle Zeilen dazwischen mit angekreuzt; die Überschrift zeigt „N ausgewählt“ und ein Kästchen für „Alle angezeigten auswählen“; Esc hebt die Auswahl auf
- [ ] Angenommen Produkte sind ausgewählt, dann erscheint am Computer rechts „N Produkte bearbeiten“ (am Handy und Tablet eine Leiste „N ausgewählt · Bearbeiten“, die dasselbe als Blatt öffnet) mit Preis, Bestand, „Online oder ausgeblendet“, Tags und „N Produkte löschen“; jeder Eintrag zeigt den gemeinsamen Wert oder „Verschieden“
- [ ] Angenommen „Preis“, dann kann sie einen neuen Preis setzen oder um Prozent bzw. Betrag erhöhen oder senken, wahlweise auf ,90 oder volle Euro gerundet; Grenzen 0,50 € bis 10.000 €
- [ ] Angenommen „Bestand“, dann kann sie den Bestand auf eine Anzahl setzen (auch „Als ausverkauft markieren (0)“) oder Stück dazu bzw. weg nehmen, nie unter 0; Entwürfe werden übersprungen
- [ ] Angenommen „Online oder ausgeblendet“, dann kann sie die Auswahl online zeigen oder ausblenden; Entwürfe und Produkte, die schon so sind, werden übersprungen
- [ ] Angenommen „Tags“, dann kann sie Tags hinzufügen und vorhandene entfernen (mit Anzahl der Produkte je Tag); Produkte, die dann mehr als 10 Tags hätten, werden übersprungen
- [ ] Angenommen eine Änderung ist eingestellt, dann zeigt eine Vorschau je Produkt alt → neu bzw. den Grund fürs Überspringen, und der Knopf nennt die Zahl („3 Preise ändern“); ohne Änderung ist er grau
- [ ] Angenommen die Änderung ist gespeichert, dann meldet LOKALY „N Produkte geändert · M übersprungen“ mit „Rückgängig“, das die vorherigen Werte wiederherstellt
- [ ] Angenommen „N Produkte löschen“, dann fragt LOKALY nach (Namen der Produkte, „nicht rückgängig“) und löscht nach Bestätigung alle ausgewählten
- [ ] Angenommen die Verkäufer:in öffnet das Zahnrad „Spalten anpassen“, dann kann sie bis zu 5 Spalten wählen (Kategorie, Preis, Bestand, Status, Material, Tags, Versand, Geändert); die Wahl bleibt auf dem Gerät gespeichert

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
| Höchstens 500 Produkte pro Laden (gelöschte zählen nicht) | Schutz vor Missbrauch, weit über dem Bedarf eines kleinen Ladens; leicht erhöhbar | 2026-12-29 |
| Design nach dem neuen HTML-Prototyp „Produkt einstellen“ (dunkle, einklappbare Seitenleiste, Frage links und Antwort rechts, Fortschritt in Abschnitten, Drehräder für die Maße, neigbare Vorschaukarte), Größen aber nach Airbnb-Maß (Überschriften 26–32 px, Text 15–16 px) | Gründerentscheidung 2026-12-30: der Prototyp sieht gut aus und hat interaktive Funktionen, die nicht fehlen dürfen; die ersten Größen wirkten zu groß („Riesenbaby“) | 2026-12-30 |
| Produktliste wie die Inseratsliste von Airbnb: oben Aufgaben-Karten, „Deine Produkte“ mit Suche, Ansicht Liste/Kacheln und „+“, Filter-Chips nach Status, Tabelle bzw. Kacheln | Gründerentscheidung 2026-12-30 (Screenshot der Airbnb-Inserate) | 2026-12-30 |
| Tags jetzt (bis 10 je Produkt, freiwillig), Varianten bleiben in PROJ-11 | Gründerentscheidung 2026-12-30: Tags helfen später bei der Suche (PROJ-13); die Varianten-Seiten des Prototyps kommen mit PROJ-11 im gleichen Design | 2026-12-30 |
| Bei den DHL-Größen wählt LOKALY immer die günstigste passende; andere passende werden nur gezeigt | Kund:innen zahlen am wenigsten, und die Stufe bleibt berechnet statt gespeichert (Technische Entscheidung oben); der Prototyp-Schalter „Sendungsverfolgung“ kommt mit den Versandmarken (PROJ-50) | 2026-12-30 |
| Sammelbearbeitung wie Airbnb („N Inserate bearbeiten“) für Preis, Bestand, Online/Ausblenden, Tags und Löschen, mit Vorschau und „Rückgängig“; dazu Spalten wählbar (Zahnrad) und Umschalt-Klick | Gründerwunsch 2026-12-30: häufige Änderungen sollen schneller gehen; Vorschau und Rückgängig verhindern teure Versehen bei vielen Produkten auf einmal | 2026-12-30 |
| Was bei einem Produkt nicht passt (Entwurf, schon ausgeblendet, kein Preis, über 10 Tags), wird übersprungen und genannt, nie erzwungen | Eine Sammeländerung darf kein Produkt in einen ungültigen Zustand bringen | 2026-12-30 |
| Verlangt eine neue Kategorie (oder „Enthält Alkohol“) bei einem veröffentlichten Produkt neue Pflichtangaben, wird es wieder Entwurf und „Produkt einstellen“ öffnet an der fehlenden Stelle | Kund:innen sehen nie ein Lebensmittel ohne Zutaten, Allergene oder Alkoholgehalt; im Editor gäbe es den passenden Bereich sonst erst nach dem Speichern | 2026-12-29 |

### Technical Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Produkte in eigener Tabelle, Fotos in eigener Tabelle, Dateien in der vorhandenen vertraulichen Ablage `shop-media` (Unterordner „produkte“ im Ordner des Kontos) | Gleiches Muster wie die Laden-Fotos (PROJ-7); Kontolöschung und tägliche Aufräumarbeit greifen ohne neue Ablage | 2026-12-29 |
| Öffentliche Produktbilder über eine eigene Bild-Adresse der Website (`/produkt-bilder/…`), die bei jedem Abruf prüft: Produkt online, Laden veröffentlicht und aktiv | Wie `/laden-bilder` (PROJ-7): Ausblenden, Löschen und Sperre wirken nach wenigen Minuten auch auf Bilder | 2026-12-29 |
| Alle Regeln in Datenbank-Funktionen (Anlegen, Speichern je Seite bzw. Bereich, Veröffentlichen, Ausblenden, Duplizieren, Löschen, Bestand), Web und App rufen dieselben auf | Die App hat keinen eigenen Server; Regeln gelten überall gleich und lassen sich nicht umgehen (Muster PROJ-5/7/8) | 2026-12-29 |
| DHL-Stufe wird nicht gespeichert, sondern bei Bedarf aus Gewicht, Maßen und der aktuellen DHL-Preisliste berechnet (vorhandene Rechenregel aus PROJ-8, gemeinsam für Web, App und Server) | Ändert DHL Preise oder Grenzen, stimmt die Stufe sofort; keine Nacharbeit an allen Produkten | 2026-12-29 |
| Grundpreis wird berechnet (Preis ÷ Füllmenge, je 1 kg bzw. 1 l), nicht gespeichert | Kann nie veralten, wenn Preis oder Füllmenge geändert werden | 2026-12-29 |
| Entwurf ab dem ersten hochgeladenen Foto in der Datenbank; jede Seite speichert beim „Weiter“ | Weitermachen auf jedem Gerät; kein leerer Entwurf beim Abbruch vor dem ersten Foto | 2026-12-29 |
| Gleichzeitiges Bearbeiten: Stand beim Öffnen wird mitgeschickt, die Datenbank meldet „inzwischen geändert“ | Wie „Shop bearbeiten“ (PROJ-7); schützt auch den Bestand, wenn später Käufe ihn ändern | 2026-12-29 |
| Löschen markiert das Produkt als gelöscht (unsichtbar für alle), statt den Eintrag zu entfernen | Spätere Bestellungen (PROJ-15/16) können auf den Kaufzeitpunkt verweisen; Fotos werden mit dem Eintrag nicht mehr ausgeliefert | 2026-12-29 |
| Kamera im Web direkt im Browser (Live-Bild im Fenster), Ausweich auf die Kamera des Geräts; in der App `expo-camera` für mehrere Fotos am Stück | Prototyp-Ablauf mit Auslöser und Foto-Streifen; die Bildauswahl der App kann nur ein Foto pro Aufruf aufnehmen | 2026-12-29 |
| HEIC-Fotos: zuerst der Browser selbst, nur falls er sie nicht öffnen kann, wird ein Umwandler nachgeladen | iPhone-Safari wandelt selbst um; Chrome/Firefox am Computer können HEIC nicht öffnen; der Umwandler ist groß und wird nur bei Bedarf geladen | 2026-12-29 |
| Pflichtpunkt „Erstes Produkt einstellen“ in der vorhandenen Prüfung „Laden veröffentlichen“ und in den Aufgaben auf „Heute“ | Eine einzige Stelle für Veröffentlichungsregeln (Datenbank) und Aufgaben-Karten (gemeinsame Liste Web/App) | 2026-12-29 |
| Beim Löschen eines Produkts werden seine Fotoeinträge entfernt; die tägliche Aufräumarbeit löscht die Dateien nach einem Tag | Keine Fotos von gelöschten Produkten in der Ablage; Bestellungen (PROJ-15) speichern ihr eigenes Bild bzw. ihre Angaben | 2026-12-29 |
| Produktzahlen (online, ausverkauft, ohne Versandangaben) kommen mit dem Laden-Lesen (`shop_editor_state`) | „Heute“, „Shop bearbeiten“ und die App bekommen sie ohne zusätzliche Abfrage | 2026-12-29 |
| App: „Produkt einstellen“ liegt als Vollbild über den Reitern, der Editor im Reiter „Produkte“ | Ein Ablauf mit „Zurück“/„Weiter“ unten verträgt keine Reiterleiste darunter; der Editor gehört wie „Laden“ in seinen Reiter | 2026-12-29 |
| Tags als Liste von Texten am Produkt (Spalte `tags`), gespeichert über die Seite „tags“ von `product_save`; geprüft in Web, App und Datenbank (höchstens 10, 1–24 Zeichen, keine doppelten, kein „#“) | Kein eigenes Verzeichnis nötig, solange Tags frei sind; die Prüfung in der Datenbank verhindert Umgehen (wie alle Produktregeln) | 2026-12-30 |
| Gewicht im Versand-Assistenten in 0,1-kg-Schritten (gespeichert weiter in g, vorhandene Werte werden auf die nächste 0,1 kg aufgerundet) | Drehrad wie im Prototyp; Aufrunden wählt nie eine zu kleine DHL-Stufe | 2026-12-30 |
| Sammelbearbeitung als eine Server-Aktion (`bulkEditProducts`): sie liest die Produkte frisch, rechnet die Regel je Produkt (gemeinsame Rechenregeln `shared/products/bulk.ts`) und ruft die vorhandenen Datenbank-Funktionen auf; „Rückgängig“ schickt die gemerkten alten Werte zurück | Keine neue Datenbank-Funktion und keine RLS-Änderung; Prozent-Änderungen rechnen vom aktuellen Preis, nicht von einem veralteten Stand im Browser; die Seite wird nur einmal neu geladen | 2026-12-30 |
| App: `expo-camera` wird erst beim Öffnen der Kamera geladen, mit Ausweich auf die Handy-Kamera | Eine ältere App-Version ohne das neue Kamera-Modul stürzt so nicht ab | 2026-12-29 |

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)

### Überblick
Produkte bekommen eigene Einträge in der Datenbank, ihre Fotos liegen in derselben vertraulichen Bildablage wie die Laden-Fotos. Web und App sprechen mit **denselben Datenbank-Funktionen**, die bei jedem Schritt prüfen: Inhaber:in, aktiver Zugang, alle Regeln der Spec. Die Seiten des Ablaufs und die Bereiche des Editors nutzen dieselben Prüfregeln aus einer gemeinsamen Datei für Web und App. Die Versandgröße rechnet die vorhandene Regel aus PROJ-8 aus, der Grundpreis wird ebenfalls berechnet. Für Kund:innen sind Bilder nur über eine prüfende Bild-Adresse der Website erreichbar, genau wie bei den Laden-Fotos.

### A) Bildschirme und Bausteine

```
Web: Verkaufs-Bereich → Reiter „Produkte“        App: Reiter „Produkte“
/mein-laden/produkte
+-- Leerer Zustand „Noch keine Produkte“ + „Produkt einstellen“
+-- Kopf: „Produkte online“, „Stück im Bestand“, Knopf „Produkt einstellen“
+-- Produktliste (neueste zuerst)
|   +-- Zeile: Titelbild, Name, Preis (+ Grundpreis), Bestand (− / Zahl / +),
|   |          Status-Plakette (Entwurf · Online · Bereit · Ausverkauft · Ausgeblendet),
|   |          „Ab 18“, Hinweis „Versandangaben fehlen“
|   +-- Menü „…“: Bearbeiten · Ausblenden/Einblenden · Duplizieren · Löschen (mit Rückfrage)
+-- Gesperrt-Ansicht: Liste nur zum Ansehen + Sperr-Hinweis

/mein-laden/produkte/neu und /mein-laden/produkte/<id>/einstellen   (Ablauf, Vollbild)
+-- Seitenleiste (ab 1024 px; darunter Zeile „Abschnitt · Schritt X von Y“)
|   Fotos · Produktdaten · [Varianten: PROJ-11] · Versand (nur bei Versand) · Überprüfen
|   „Speichern und beenden“, Seitenleiste ein-/ausklappen
+-- Kopf: Zurück, Abschnitt + Schritt
+-- Seite (eine Frage):
|   Start · Fotos hinzufügen (Kamera-Fenster mit Auslöser, Wechsel, Foto-Streifen) ·
|   Galerie (Ziehen, Titelbild, Entfernen, Lade-/Fehlerzustand je Foto) ·
|   Name & Beschreibung · Kategorie-Kacheln · Alkohol Ja/Nein · Lebensmittel-Angaben
|   (Füllmenge, Zutaten, 14 Allergene, Alkoholgehalt) bzw. Füllmenge Kosmetik ·
|   Material · Preis & Bestand (Grundpreis-Anzeige) · Versand (Gewicht, Maße →
|   DHL-Stufe mit Preis) · Überprüfen (Checkliste + Karte) · Fertig
+-- Fußleiste: links „Überspringen“/„Tipps“, rechts „Weiter“ / „Veröffentlichen“
+-- Vorschau-Fenster: Umschalter Computer / Tablet / Handy, Produktseite ohne Wirkung

/mein-laden/produkte/<id>  und  /<id>/<bereich>   (Editor nach Muster „Shop bearbeiten“)
+-- Kartenliste links: Fotos · Name & Beschreibung · Kategorie · Lebensmittel-Angaben ·
|   Material · Preis & Bestand · Versand · Sichtbarkeit (je mit Zusammenfassung, Warnpunkt)
+-- Bereich rechts: Formular wie im Ablauf, „Speichern“, Rückfrage bei Ungespeichertem,
    Hinweis „inzwischen geändert – Neu laden?“

Ergänzungen an Vorhandenem
+-- „Heute“ (PROJ-52): Pflichtpunkt „Erstes Produkt einstellen“; Hinweise „X Produkte
|   ausverkauft“, „X Produkte brauchen Versandangaben“, „Dein Laden hat gerade keine
|   sichtbaren Produkte.“
+-- „Shop bearbeiten“ (PROJ-7): Liste „Erforderlich zum Veröffentlichen“ mit demselben Punkt
```

**Wiederverwendet:** Gerüst und Formular-Rahmen von „Shop bearbeiten“, Foto-Raster mit Ziehen (Web `@dnd-kit/react`, App `react-native-sortables`), Foto-Verkleinern, Gewerke-Kacheln, Fenster/Blätter, Lade-Punkte, Euro-Format und DHL-Rechenregel (PROJ-8), Aufgaben-Karten (PROJ-52).

### B) Daten

**Produkt** (neu)
- Laden, Status (Entwurf, Online, Ausgeblendet), „gelöscht am“ (sonst leer)
- Name (3–80), Beschreibung (30–2.000), Kategorie (Verweis auf die Gewerke-Liste), Material (bis 60, freiwillig)
- Preis in Cent (50–1.000.000), Bestand (0–9.999)
- Alkohol: ja / nein / nicht gefragt; Alkoholgehalt in % vol (nur bei ja)
- Lebensmittel-Angaben: Füllmenge mit Einheit (g, kg, ml, l), Zutaten (3–1.000), Allergene (Auswahl aus 14) oder „keine Hauptallergene“
- Versand: Gewicht in g, Länge, Breite, Höhe in cm (verpackt)
- Zuletzt erreichte Seite des Ablaufs (für „weitermachen“), „zuerst veröffentlicht am“, angelegt/geändert am
- Nicht gespeichert, sondern berechnet: DHL-Stufe und Preis, Grundpreis, „Ausverkauft“, „Nur noch X“, „Bereit“ (online, aber Laden nicht veröffentlicht)

**Produktfoto** (neu)
- Produkt, Ablagepfad, Reihenfolge (erstes = Titelbild), Größe, Bildart, Zeitpunkt
- Höchstens 10 je Produkt; ein Online-Produkt behält immer mindestens 1
- Dateien in `shop-media`, Ordner des Kontos → Unterordner „produkte“

**Feste Liste der 14 Hauptallergene** (in der gemeinsamen Datei für Web und App, nicht in der Datenbank – sie ist gesetzlich festgelegt)

**Öffentliche Leseschnittstelle für Produkte** (neu, schmal)
- Liefert nur Produkte, die online und nicht gelöscht sind, aus veröffentlichten, aktiven Läden, und nur öffentliche Felder; dazu die Bild-Adressen
- Wird von PROJ-12 (Produktseite) und PROJ-13 (Suche) genutzt; PROJ-10 nutzt sie nur für die Bild-Adresse

### C) Abläufe
1. **Neues Produkt:** Erst wenn das erste Foto hochgeladen ist, legt die Datenbank einen Entwurf an. Bricht die Verkäufer:in vorher ab, entsteht nichts.
2. **Foto hinzufügen:** Das Gerät verkleinert das Foto (lange Kante 2.048 px, JPG), lädt es in den eigenen Ordner und meldet es bei der Datenbank an, die Anzahl und Zugang prüft. Nicht angemeldete Dateien räumt die vorhandene tägliche Aufräumarbeit weg.
3. **Weiter / Speichern:** Das Gerät schickt die Werte der Seite bzw. des Bereichs und den Stand beim Öffnen. Die Datenbank prüft die Regeln (auch die Abhängigkeiten von der Kategorie) und meldet „inzwischen geändert“, falls nötig. Bei einem Online-Produkt lassen sich Pflichtangaben nicht leeren.
4. **Veröffentlichen:** Die Datenbank prüft alle Pflichtangaben (Versandangaben nur, wenn der Laden Versand anbietet), setzt „Online“ und beim ersten Mal „zuerst veröffentlicht am“.
5. **Kategorie wechseln:** Fallen Lebensmittel- bzw. Alkohol-Angaben weg, leert die Datenbank sie nach der Rückfrage im Gerät; kommen neue Pflichtangaben hinzu, verlangt sie sie vor dem Speichern eines Online-Produkts.
6. **Ausblenden / Einblenden, Bestand ändern:** eigene kleine Funktionen, sofort wirksam.
7. **Duplizieren:** Die Datenbank legt einen Entwurf „Kopie von …“ an und kopiert die Foto-Dateien in neue Einträge (damit das Löschen des Originals die Kopie nicht trifft); Bestand 1.
8. **Löschen:** Das Produkt wird als gelöscht markiert und verschwindet überall; Bild-Adressen antworten „nicht gefunden“.
9. **Laden veröffentlichen (PROJ-7):** Die vorhandene Prüfung bekommt die Bedingung „mindestens 1 Produkt online“; die gemeinsame Aufgaben-Liste für „Heute“ den Punkt „Erstes Produkt einstellen“ und die Hinweise.
10. **Öffentlicher Bildabruf:** `/produkt-bilder/<id>` fragt die Datenbank, ob das Foto zu einem Online-Produkt eines veröffentlichten, aktiven Ladens gehört; nur dann liefert die Website es aus (kurze Zwischenspeicherung).
11. **Eigene Fotos im Ablauf und Editor:** werden der Inhaber:in über kurzlebige, signierte Adressen gezeigt (wie die Laden-Fotos im Editor).
12. **Sperre / Freigabe entzogen (PROJ-6):** Funktionen lehnen Änderungen ab, Leseschnittstelle und Bild-Adresse liefern nichts mehr, ohne weitere Schritte.
13. **Konto gelöscht (PROJ-2):** Produkte und Fotoeinträge verschwinden mit dem Laden; die vorhandene Kontolöschung leert den ganzen Ordner in `shop-media`, also auch die Produktfotos.

### D) Technische Entscheidungen (warum)
- **Gleiche Bausteine wie „Shop bearbeiten“:** Verkäufer:innen kennen die Bedienung schon, und vieles ist fertig und getestet (Fotos, Ziehen, Rückfragen, „inzwischen geändert“).
- **Prüfende Bild-Adresse statt öffentlicher Ablage:** Ausgeblendete, gelöschte oder gesperrte Produkte sollen auch keine Bilder mehr zeigen. Eine öffentliche Ablage könnte das nicht.
- **Versandgröße und Grundpreis berechnen statt speichern:** Beides hängt von Werten ab, die sich ändern (DHL-Preise, Preis, Füllmenge). Berechnet ist es immer richtig.
- **Gelöscht markieren statt entfernen:** Ab PROJ-15 verweisen Bestellungen auf Produkte. Ein echtes Entfernen würde diese Verweise kaputt machen.
- **Entwurf erst ab dem ersten Foto:** So bleiben keine leeren Entwürfe in der Liste zurück, wenn jemand nur kurz hineinschaut.
- **Kamera-Fenster im Browser:** Damit sind mehrere Fotos am Stück wie im Prototyp möglich. Wo der Browser das nicht erlaubt, öffnet sich die normale Kamera bzw. Fotoauswahl.
- **Neue Tabellen mit eigenen Zugriffsregeln:** Die Inhaber:in darf nur ihre eigenen Produkte lesen. Ändern geht nur über die Datenbank-Funktionen. Kund:innen lesen nur über die schmale Leseschnittstelle. **Diese neuen Zugriffsregeln brauchen deine Zustimmung**, bestehende Regeln ändern sich nicht.

### E) Pakete
- **Web:** `heic-to`, um iPhone-Fotos (HEIC) am Computer zu öffnen. Es wird nur geladen, wenn der Browser das Foto selbst nicht öffnen kann.
- **App:** `expo-camera`, um mehrere Fotos am Stück mit Auslöser und Foto-Streifen aufzunehmen. Vorhanden und wiederverwendet: `expo-image-picker` (Galerie), `expo-image-manipulator` (Verkleinern), `react-native-sortables` (Ziehen).
- Sonst nichts Neues.

### F) Arbeitspakete
1. **/frontend (Web):** Produktliste, Ablauf mit allen Seiten und Vorschau, Kamera-Fenster, Editor mit Bereichen, Ergänzungen auf „Heute“ und in „Shop bearbeiten“
2. **/frontend (App):** Reiter „Produkte“ mit Liste, Ablauf, Editor, Kamera
3. **/backend:**
   - Tabellen für Produkte und Produktfotos mit Zugriffsregeln (**braucht deine Zustimmung**)
   - Datenbank-Funktionen für Anlegen, Speichern, Veröffentlichen, Ausblenden, Duplizieren, Löschen und Bestand
   - schmale öffentliche Leseschnittstelle und Bild-Adresse `/produkt-bilder`
   - Ergänzung von „Laden veröffentlichen“ und der Aufgaben
   - Erweiterung der täglichen Aufräumarbeit

### G) Manuelle Schritte für den Gründer
- Datenbank-Änderungen, die Zugriffsregeln anlegen, bestätigst du wie bisher; was der Verbindungsweg ablehnt, führst du im SQL-Editor aus (Anleitung kommt in /backend).
- Danach in der App einmal den Kamera-Zugriff erlauben, wenn das Handy fragt.
- Offene Rechtsfragen (Lebensmittel, Kosmetik, Steuersatz) siehe Open Questions. Sie ändern das Design nicht, höchstens die Felder.

## Implementation Notes (Frontend, Web) – 2026-12-29

**Gebaut (Web, noch ohne Datenbank-Anschluss):**
- **Produktliste** `/mein-laden/produkte` (ersetzt den Platzhalter aus PROJ-52): Titelbild, Name, Preis mit Grundpreis, Status-Plakette (Entwurf · Online · Bereit · Ausverkauft · Ausgeblendet), „Ab 18“, „Versandangaben fehlen“, Bestand direkt mit − / Zahl / +, Menü Bearbeiten · Ausblenden/Einblenden · Duplizieren · Löschen (mit Rückfrage). Oben „Produkte online“ und „Stück im Bestand“. Leerer Zustand „Noch keine Produkte“, Fehlerzustand mit „Erneut versuchen“. Gesperrter Laden: Liste nur zum Ansehen.
- **„Produkt einstellen“** `/mein-laden/produkte/einstellen/<schritt>?id=…` als Vollbild nach dem Prototyp: Abschnitte links (Fotos · Produktdaten · Versand · Überprüfen), eine Frage pro Seite, „Zurück“/„Weiter“/„Überspringen“, „Speichern und beenden“. Seiten: Start, Fotos (Kamera im Browser, Dateien, Ziehen), Deine Fotos (sortieren per Ziehen oder Menü, Titelbild), Name/Beschreibung, Kategorie (Haupt-Gewerk vorausgewählt), Alkohol, Lebensmittel-Angaben, Füllmenge (Kosmetik, optional), Material (optional), Preis und Bestand, Versand (nur wenn der Laden versendet, mit DHL-Stufe), Überprüfen (Checkliste, Vorschau Computer/Tablet/Handy), Fertig.
- **Fotos:** sofortiges Hochladen nacheinander, Verkleinern auf 2048 px JPG, HEIC über `heic-to` (nur bei Bedarf geladen); das erste Foto legt den Entwurf an.
- **Produkt-Editor** `/mein-laden/produkte/<id>` (Übersicht der Bereiche mit Kurzfassung und roten Punkten für Fehlendes, „Vorschau ansehen“) und `/mein-laden/produkte/<id>/<bereich>`: nutzt dieselben Fragen wie „Produkt einstellen“, je Bereich „Speichern“; Fotos und Sichtbarkeit (Ausblenden/Einblenden, Löschen) werden sofort gespeichert; „Änderungen verwerfen?“ beim Verlassen mit ungespeicherten Änderungen. Entwürfe öffnen „Produkt einstellen“ an der ersten offenen Stelle.
- Gemeinsamer Code für Web und App in `shared/products/` (Regeln, Prüfungen, Anschluss an die Datenbank-Funktionen); Web-Serveraktionen in `src/lib/products/actions.ts`.
- Unit-Tests: `shared/products/product.test.ts`, `shared/products/schemas.test.ts` (26 Tests).

**Vertrag für /backend (Datenbank-Funktionen, siehe Kopf von `shared/products/client.ts`):**
`product_list`, `product_state`, `product_create`, `product_save` (mit Vorher-Werten für Konflikte und `p_force`), `product_add_image`, `product_remove_image`, `product_reorder_images`, `product_publish`, `product_set_hidden`, `product_set_stock`, `product_duplicate` (Fotos werden vorher kopiert), `product_delete`. Ablehnungen als Wörter (P0001): gesperrt, not_found, conflict, invalid, invalid_file, photos_full, needs_photo, required, missing. Dateien unter `shop-media/<user>/produkte/<id>.jpg`.

**Abweichungen / verschoben:**
- Die Ladendaten (Versand, Veröffentlicht, Haupt-Gewerk) kommen aus dem bestehenden Laden-Lesen, nicht aus den Produkt-Funktionen. Die Produkt-Funktionen liefern nur Produkte.
- Pflichtpunkt „Erstes Produkt einstellen“ und die Hinweise auf „Heute“ (ausverkauft, Versandangaben fehlen, keine sichtbaren Produkte) werden in **/backend** gebaut: Sie brauchen Produktzahlen aus der Datenbank und ändern gemeinsamen Code von Web und App (PROJ-52).
- Im Editor tragen die Bereiche die Fragen-Überschriften aus „Produkt einstellen“ (z. B. „Wie heißt dein Produkt?“), damit beides gleich aussieht und nur einmal gepflegt wird.
- App (Expo) folgt nach /backend.

## Implementation Notes (Redesign nach Prototyp, Web) – 2026-12-30

**Gebaut:**
- **Produktliste** wie die Airbnb-Inseratsliste: graues Band mit Aufgaben-Karten („Produkt fertig einstellen“, „Versandangaben ergänzen“), „Deine Produkte“ mit Zahlen, runde Knöpfe Suche (klappt zum Suchfeld auf), Ansicht Liste/Kacheln (gemerkt auf dem Gerät) und „+“, Filter-Chips nach Status, Tabelle mit Spalten Produkt · Kategorie · Preis · Bestand · Status bzw. Kacheln; Bestand auch per Mausrad.
- **Rahmen „Produkt einstellen“**: dunkle Seitenleiste am Computer (eingeklappt nur Kacheln, ausgeklappt mit Namen und Zusammenfassung; erledigte Abschnitte zeigen Titelbild bzw. Kategorie-Symbol), Seite als abgerundete weiße Fläche; oben runder „Zurück“-Knopf, Abschnitt mit „Schritt X von Y“, „Speichern und beenden“; unten Fortschritt in Segmenten, „Tipps erhalten“ auf der Fotoseite, „Weiter“ mit Ladepunkten; kurze Hinweise über shadcn Sonner.
- **Seiten** zweispaltig (Frage links, Antwort rechts; am Handy und im Editor untereinander): Start mit neigbarer Karte, Fotos mit „Zwischenablage“, Galerie mit großem Titelbild und „Platz N“ beim Ziehen, Name groß mit aufklappender Beschreibung, Kategorie-Kacheln, großes Preisfeld, Bestand mit Mausrad und „+N“-Blase, neue Seite **Tags**, Versand-Assistent (`flow/shipping-wizard.tsx`) mit Drehrädern, 3D-Paket und DHL-Ergebnis, Überprüfen mit Checkliste und neigbarer Karte.
- **Tags im Backend**: Migration `20261230100000_product_tags.sql` (Spalte, Speichern, Ausgabe, Duplizieren, öffentliche Produktdaten), angewendet auf die Testdatenbank; RLS unverändert. Editor-Bereich „Tags“ (Web und App), einfache Tags-Seite in der App (volles Design folgt mit dem App-Umbau).
- Bewegungen ohne Farbe (nur Bewegung und Deckkraft), keine Inline-Styles in JSX (Winkel und Paketmaße über CSS-Variablen am Element).

**Abweichungen:** DHL-Größe nicht frei wählbar (siehe Decision Log); Schalter „Sendungsverfolgung und Haftung“ des Prototyps entfällt bis PROJ-50; Gerätenamen der Vorschau bleiben „Computer, Tablet, Handy“.

**Ergänzung Liste (2026-12-30, Nachmittag):**
- Kopfbereich „Deine Produkte“ mit Filter-Chips (jetzt immer sichtbar) und Spaltenüberschriften klebt unter der Kopfleiste; Chips mit leichtem Glas-Effekt; Aufgaben-Leiste schmal wie Airbnbs „Weiter erkunden“.
- Auswahl mit Kästchen (Hover, Umschalt-Klick, „Alle angezeigten“, Esc, am Handy über „Auswählen“), Seitenleiste `bulk-panel.tsx` (Computer rechts fest, darunter als Blatt), Vorschau alt → neu, Hinweis mit „Rückgängig“ (Sonner).
- Spalten über das Zahnrad (bis 5, gespeichert auf dem Gerät); bei offener Seitenleiste bzw. schmalem Bildschirm bleiben die wichtigsten (Status, Bestand, Preis …). Tablet: Preis · Bestand · Status.
- Handy/Tablet: Zeile nach links wischen öffnet die Aktionen, nach rechts wählt sie aus (`use-row-swipe.ts`, nur Fingerbewegungen, senkrechtes Scrollen bleibt); Knopf „Auswählen“/„Fertig“ bei den Filter-Chips; am Computer Rechtsklick = Menü „…“.
- Behoben: doppeltes Bestandsfeld je Zeile; seitliches Scrollen bei 768 px; Drehrad übernahm beim schnellen Tippen Zwischenwerte.

**Ergänzung (2026-12-31):**
- Ausprobierte Umbauten des Ablaufs (Live-Vorschau, Karten-Reise) wieder verworfen; Ablauf steht wieder genau nach dem HTML-Prototyp des Gründers (Maße und Schriftgrößen aus dessen CSS übernommen), Vorschau erst in „Überprüfen“.
- Fotos ziehen: ein Foto wird auf ein anderes gezogen; erst beim Loslassen tauschen die beiden die Plätze (und damit ggf. die Rolle Titelbild) und gleiten weich dorthin. Während des Ziehens bleibt alles an seinem Platz, das Ziel zeigt „Tauschen“ bzw. „Als Titelbild tauschen“. Eigener E2E-Test.
- Fortschrittsbalken: starten leer, füllen sich weich nacheinander (kein voller Balken beim Laden, keine Ecken-Reste).
- Liste: Bestand ohne Plus/Minus, nur Zahlenfeld (Tippen, Mausrad).
- Aufgaben-Leiste: Hintergrund #f7f7f7, nur noch eine Meldung „Produkt fertig einstellen“ zum zuletzt bearbeiteten Entwurf; „Versandangaben ergänzen“ steht nicht mehr oben (Markierung in der Liste bleibt).
- PROJ-10-Tests in Chrome: 31/31 bestanden.

**Offen:** Sammelbearbeitung in der App; App im neuen Design; erneute QA (`/qa PROJ-10`).

## Implementation Notes (Backend) – 2026-12-29

**Datenbank (Migration `20261229100000_products.sql`, im Test-Projekt eingespielt):**
- Tabellen `products` und `product_images` mit Zugriffsregeln (vom Gründer freigegeben): Lesen nur Inhaber:in bei aktivem Zugang und Admins; Schreiben nur über die Funktionen.
- Bildablage: neue Regel zum Hochladen in `shop-media/<konto>/produkte/`; die Lösch-Prüfung und die tägliche Aufräumarbeit kennen jetzt auch Produktfotos.
- Funktionen für Verkäufer:innen: `product_list`, `product_state`, `product_create`, `product_save`, `product_add_image`, `product_remove_image`, `product_reorder_images`, `product_publish`, `product_set_hidden`, `product_set_stock`, `product_duplicate`, `product_delete`. Alle Regeln der Spec werden dort geprüft (Längen, Preis, Bestand, Kategorie aus der Gewerke-Liste, 14 Allergene, Füllmenge je Einheit, Alkoholgehalt, Versandmaße, DHL-Größe, 10 Fotos, 500 Produkte, „inzwischen geändert“).
- Für Kund:innen: `public_product` (schmale Leseschnittstelle für PROJ-12/13) und `public_product_image`; neue Bild-Adresse `/produkt-bilder/<id>`.
- `shop_publish` verlangt mindestens 1 Produkt online; `shop_editor_state` liefert `products` (online, ausverkauft, ohne Versandangaben).

**Anschluss Web und App:**
- „Heute“: Pflichtpunkt „Erstes Produkt einstellen“ im Band „Deine nächsten Schritte“ und in „Laden fertigstellen“; bei veröffentlichtem Laden Karten „Keine sichtbaren Produkte“, „Ausverkauft“, „Versandangaben fehlen“ (führen zur Produktliste).
- „Shop bearbeiten“ (Web und App): „Mindestens ein Produkt online“ in der Liste der fehlenden Punkte, führt zur Produktliste bzw. zum Reiter „Produkte“ der App.
- Kontolöschung (Website und App-Funktion `delete-account`, Version 9) entfernt auch die Produktfotos.
- Editor: Wird ein Produkt durch eine neue Kategorie wieder Entwurf, öffnet sich „Produkt einstellen“ an der fehlenden Stelle.
- Fehler beim Bauen gefunden und behoben: Die Seite eines Editor-Bereichs rief eine reine Browser-Hilfsfunktion auf dem Server auf (jetzt in `editor/areas.ts`).

**Tests:**
- `src/lib/products/products.db.test.ts`: 14 Tests gegen die Test-Datenbank (eigene Produkte, fremde Produkte, Ordner-Regel, Regeln, Konflikt, Lebensmittel, Veröffentlichen, Versand, Fotos inkl. Obergrenze, Ausblenden, Bestand, Duplizieren, öffentliche Bilder, Laden-Veröffentlichung, gesperrter Laden) – alle bestanden.
- Laden-Tests PROJ-7/8/9 angepasst (Test-Läden bekommen ein Online-Produkt): 31 bestanden.
- Unit-Tests: alle bestanden (inkl. neuer Tests für Pflichtpunkt und Hinweise).
- Ganzer Ablauf im Browser (Foto → Name → Kategorie → Material → Preis → Versand → Überprüfen → Veröffentlichen → Liste → Editor → Preis ändern) erfolgreich. Dabei entstand im Test-Laden „Töpferei Holm (Test)“ das Produkt „QA Becher Nordsee“.

**Offen für die App:** Reiter „Produkte“ mit Liste, Ablauf, Editor und Kamera (`expo-camera`) – erledigt, siehe unten.

## Implementation Notes (Frontend, App) – 2026-12-29

**Gebaut (Expo-App, `mobile/`):**
- Reiter „Produkte“ (ersetzt den Platzhalter aus PROJ-3): Liste wie im Web mit Titelbild, Name, Preis, Grundpreis, Status, „Ab 18“, „Versandangaben fehlen“, Bestand mit − / + direkt in der Liste, Menü (Bearbeiten bzw. Weiter einstellen, Ausblenden/Einblenden, Duplizieren, Löschen mit Rückfrage), Zahlen „online“ und „Stück im Bestand“, leerer Zustand, Ladefehler mit „Erneut versuchen“, Herunterziehen zum Aktualisieren. Gesperrter Laden: Liste nur zum Ansehen.
- „Produkt einstellen“ als Vollbild über den Reitern (`/produkt-einstellen/<schritt>?id=…`): oben Abschnitt und „Schritt x von y“ mit Fortschrittsbalken und „Speichern und beenden“, unten „Zurück“ und „Weiter“/„Überspringen“/„Veröffentlichen“. Dieselben Fragen, Texte und Prüfregeln wie im Web (gemeinsamer Code in `shared/products/`).
- Kamera: eigener Kamera-Bildschirm mit `expo-camera` – mehrere Fotos am Stück, jedes wird sofort hochgeladen, Foto-Streifen mit Verwerfen, Kamera wechseln, Zähler „x von 10 Fotos“, „Fertig“. Fotos aus der Galerie (Mehrfachauswahl). Fotos werden auf dem Handy auf 2048 px verkleinert (JPG).
- Fotos sortieren: gedrückt halten und ziehen, oder Menü „Als Titelfoto“, „Nach vorn“, „Nach hinten“, „Entfernen“ (auch für Bildschirmleser).
- Vorschau als Produktseite fürs Handy (Fotos zum Wischen, Preis, Verfügbarkeit, Beschreibung, Angaben).
- Editor (`/produkte/<id>` und `/produkte/<id>/<bereich>`): Bereiche mit Kurzangaben, rote Punkte bei fehlenden Angaben, „Speichern“ je Bereich, Rückfrage „Änderungen verwerfen?“, Fotos und Sichtbarkeit werden sofort gespeichert. Entwürfe öffnen sich in „Produkt einstellen“ an der ersten fehlenden Stelle.
- Kamera-Berechtigung in der App-Einstellung ergänzt (Text erwähnt jetzt auch Produkte).

**Abweichungen und Entscheidungen:**
- Die Liste der Editor-Bereiche liegt jetzt gemeinsam für Web und App in `shared/products/areas.ts`.
- Der App-Editor vergleicht beim Speichern mit dem Stand, den das Formular zeigt. Kommt ein neuerer Stand an, solange noch nichts eingetippt ist (z. B. Bestand gerade in der Liste geändert), zeigt das Formular ihn sofort. Nach „inzwischen geändert“ zeigt es den neuen Stand. So überschreibt ein altes Formular nie neuere Angaben.
- Die Kamera wird erst beim Öffnen geladen. Fehlt sie in einer älteren App-Version, öffnet sich stattdessen die Kamera des Handys (ein Foto pro Aufruf).

**Geprüft:**
- `npx tsc --noEmit` und `npx expo lint`: sauber. Website: Typprüfung, Lint (0 Fehler), Unit-Tests (350) bestanden.
- Zwei vollständige Durchläufe in der App-Vorschau im Handyformat (Playwright, Test-Projekt, Konten danach gelöscht), beide bestanden:
  1. Keramik: Foto → Name → Kategorie vorausgewählt → Material → Preis → Überprüfen → Vorschau → Veröffentlichen → Liste („Bereit“) → Bestand + → Editor → Preis ändern mit Rückfrage → Duplizieren → Kopie löschen.
  2. Getränk mit Alkohol: Alkohol-Frage → Lebensmittel-Angaben (Füllmenge, Zutaten, Sulfite, 18 % vol) → Material überspringen → Preis mit Grundpreis 29,00 €/l → „Speichern und beenden“ → Entwurf mit „Ab 18“ in der Liste → öffnet an der richtigen Stelle.
- Dabei gefunden und behoben: Auswahlfelder meldeten „ausgewählt“ in der Web-Vorschau nicht an Bildschirmleser; nach dem Wechsel zu „Getränke“ sprang „Weiter“ zurück statt vor; der Editor konnte direkt nach einer Bestandsänderung einen älteren Stand zeigen.
- **Nur auf einem echten Handy prüfbar (für /qa):** Kamera-Bildschirm, Galerie-Auswahl, Ziehen zum Sortieren, Zurück-Wischgeste. Dafür braucht die App einen neuen Entwicklungs-Build, weil `expo-camera` neu ist.

## QA Test Results

**Tested:** 2026-12-29
**App URL:** http://localhost:3000 (Entwicklungsserver, Supabase-Testprojekt) und App-Vorschau im Browser (http://localhost:8099, Handyformat)
**Tester:** QA Engineer (AI)
**Browser:** Chrome (Computer) und Safari (iPhone 13, WebKit); Firefox nicht geprüft
**Bildschirmbreiten:** 375, 768 und 1440 px – Liste, Ablauf und Editor ohne seitliches Scrollen (E2E)

### Automatische Tests
- **Unit-Tests:** gesamte Vitest-Suite 350 bestanden, 45 übersprungen (Datenbank-Tests nur mit `DB_TESTS=1`)
- **Datenbank-Tests:** `src/lib/products/products.db.test.ts` 14/14 bestanden
- **Neue E2E-Tests Web:** `tests/PROJ-10-produktverwaltung.spec.ts` – 29 Tests, davon 6 als bekannte Fehler markiert (`test.fail`, melden sich, sobald behoben). Chrome 29/29, Safari (iPhone) 25/25 (4 nur am Computer: Kamera, Seitenleiste, Breiten)
- **Neue E2E-Tests App:** `tests/app/PROJ-10-produktverwaltung.spec.ts` – 4/4 (Keramik-Ablauf mit Liste, Bestand, Editor, Duplizieren, Löschen; Getränk mit Alkohol; gesperrter Laden; Änderung von außen nach Neuladen sichtbar)
- **Kamera im Web:** mit Ersatz-Kamera in Chrome geprüft (Auslöser, Wechsel, Streifen, Verwerfen, sofortiges Hochladen)
- **Regression:** siehe unten

### Acceptance Criteria Status

#### Einstieg und Produktliste (3/4)
- [x] Leerer Zustand „Noch keine Produkte“ mit Erklärung und „Produkt einstellen“ (Web und App)
- [ ] Liste mit Titelbild, Name, Preis, Bestand, Status, neueste zuerst, Knopf oben – alles da, aber „Produkte online“ zählt auch Produkte, die nur „Bereit“ sind → BUG-3
- [x] Unveröffentlichter Laden: Status „Bereit“ mit „Sichtbar, sobald dein Laden veröffentlicht ist“
- [x] „Produkt einstellen“ öffnet die Startseite „Stelle dein Produkt ein“ mit „Loslegen“

#### Ablauf allgemein (5/6)
- [x] Seitenleiste ab 1024 px (Fotos · Produktdaten · Versand nur bei Versand · Überprüfen) mit Kurzfassung („1 Foto“); darunter Zeile „Abschnitt · Schritt X von Y“
- [ ] „Weiter“ ist nicht ausgegraut, wenn eine Pflichtangabe fehlt → BUG-1 (gespeichert wird trotzdem nichts Falsches)
- [x] „Zurück“ behält alle Eingaben
- [x] Abschnitt in der Seitenleiste anklicken springt dorthin
- [x] „Speichern und beenden“ speichert einen Entwurf, Liste zeigt „Entwurf“; Weitermachen in Web und App
- [x] Ein Entwurf öffnet auf der ersten Seite, auf der noch etwas fehlt

#### Fotos (6/8, 1 nicht automatisch prüfbar)
- [x] „Kamera öffnen“, „Dateien auswählen“, „Das erste Foto wird dein Titelbild.“, Zähler „X von 10 Fotos“
- [x] Kamera im Browser: Auslöser, Kamera wechseln, Streifen mit Verwerfen, Zähler, „Fertig“; jedes Foto lädt sofort hoch (Chrome mit Ersatz-Kamera). App-Kamera (`expo-camera`) nur am Handy prüfbar
- [ ] Nicht automatisch geprüft: Ausweichen auf die Geräte-Kamera ohne Kamerazugriff und „Erneut versuchen“ bei abgebrochenem Upload (Code vorhanden) → bitte einmal am iPhone probieren
- [x] Nur Bilder: eine Textdatei wird mit Hinweis abgelehnt, das Foto übernommen; 15-MB-Grenze per Unit-Test
- [x] 10 Fotos: Knöpfe ausgegraut, „Maximum erreicht“
- [ ] Mit mindestens 1 Foto geht es zur Galerie – mit „Dateien auswählen“ ja, nach „Fertig“ in der Kamera nicht → BUG-2
- [x] Galerie: „Titelbild“, Umsortieren per Menü, Entfernen (Ziehen im Web nur von Hand geprüft)
- [x] Letztes Foto entfernt → zurück zu „Fotos hinzufügen“

#### Produktdaten (6/8)
- [x] Name 3–80 und Beschreibung 30–2.000 Pflicht; zu kurz wird nicht gespeichert, Meldung erscheint
- [x] Kategorie-Kacheln, Gewerk des Ladens vorausgewählt
- [x] Alkohol-Frage nur bei Getränken und Lebensmitteln; sonst gilt das Produkt als nicht alkoholisch
- [x] Lebensmittel-Angaben: Füllmenge, Zutaten, Allergene, Alkoholgehalt 0,1–80 (90 wird abgelehnt)
- [ ] Naturkosmetik: Seite „Wie viel ist drin?“ mit Hinweis – aber ohne Knopf „Überspringen“ → BUG-1
- [x] Grundpreis auf Preis-Seite, in Überprüfen und Liste („14,50 € · 29,00 €/l“)
- [ ] Material freiwillig – aber ohne Knopf „Überspringen“ → BUG-1
- [x] Preis 0,50–10.000 € („0“, „5,999“, „abc“ werden nicht gespeichert, „5“ wird 5,00 €), Bestand Standard 1

#### Versand (4/4)
- [x] Seite „Wie wird es verschickt?“ mit Gewicht und Maßen (verpackt)
- [x] Sofort DHL-Stufe mit Preis und „Das zahlen Kund:innen für den Versand.“ (Regeln wie PROJ-8)
- [x] Zu groß für DHL: Hinweis „nur zur Abholung bestellbar“, „Weiter“ möglich, da der Laden auch Abholung anbietet
- [x] Nur Abholung: kein Abschnitt und keine Seite „Versand“

#### Überprüfen und Veröffentlichen (3/4)
- [x] Checkliste mit Fotos, Name, Kategorie, Preis mit Grundpreis, Bestand, Alkohol, Versandstufe, daneben Karte mit „Ab 18“
- [x] Vorschau mit Computer / Tablet / Handy, inkl. Material, Verfügbarkeit („Nur noch 1 verfügbar“), Alkoholgehalt, Allergene
- [x] „Veröffentlichen“ → „Dein Produkt ist bereit. Sichtbar wird es, sobald …“ (bzw. „ist online“), mit „Zu meinen Produkten“ und „Weiteres Produkt einstellen“
- [ ] Fehlt etwas, ist „Veröffentlichen“ nicht ausgegraut (ein Klick bewirkt nichts) → BUG-1

#### Bearbeiten (3/4)
- [ ] Editor mit Bereichen und eigenem „Speichern“ – bei Lebensmitteln und Getränken fehlt der Bereich „Material“, obwohl der Ablauf danach fragt → BUG-5
- [x] „Änderungen verwerfen?“ beim Verlassen mit Ungespeichertem
- [x] Online-Produkt: Änderung sofort gespeichert; leerer Name lässt sich nicht speichern
- [x] Bestand in der Liste mit − / + und Zahlenfeld; bei 0 „Ausverkauft“

#### Ausblenden, Duplizieren, Löschen (3/3)
- [x] Ausblenden → „Ausgeblendet“, für Kund:innen weg (auch die Bild-Adresse), Einblenden macht es wieder sichtbar
- [x] Duplizieren → Entwurf „Kopie von …“ mit eigenen Foto-Kopien und Bestand 1, öffnet sich sofort
- [x] Löschen mit „Produkt löschen? Das lässt sich nicht rückgängig machen.“, danach weg (als gelöscht markiert)

#### Bestand und Kennzeichnungen (3/3)
- [x] Bestand 0: „Ausverkauft“; „Heute“ zeigt „1 Produkt ist ausverkauft …“
- [x] Bestand 1–5: „Nur noch X verfügbar“ (Vorschau)
- [x] Alkohol: „Ab 18“ in Überprüfen, Karte, Vorschau und Liste (Web und App)

#### Laden veröffentlichen (2/2)
- [x] „Erstes Produkt einstellen“ fehlt ohne Produkt (Veröffentlichen wird abgelehnt) und ist mit dem ersten Produkt „Erledigt“
- [x] Veröffentlichter Laden ohne sichtbares Produkt bleibt online, „Heute“ zeigt „Dein Laden hat gerade keine sichtbaren Produkte.“

#### Zugang und Sperre (2/3)
- [x] Abgemeldet → Anmeldung; ohne freigegebenen Laden wie im übrigen Verkaufs-Bereich
- [x] Gesperrt: Liste nur zum Ansehen mit Sperr-Hinweis, kein „Produkt einstellen“, keine Aktionen, Bestand gesperrt; Editor und Ablauf führen zur Liste; Kund:innen sehen nichts (Web und App)
- [ ] Fremdes Produkt per Adresse: wird abgelehnt (nichts gezeigt, nichts geändert), aber die Website leitet still zur Liste statt „Dieses Produkt gibt es nicht.“ zu zeigen (die App zeigt die Meldung) → BUG-4

#### App (1/1 in der Vorschau)
- [x] Gleicher Ablauf, gleiche Liste, gleicher Editor; Änderungen von außen nach dem Neuladen sichtbar
- [ ] Nur am echten Handy prüfbar (neuer Entwicklungs-Build wegen `expo-camera`): Kamera-Bildschirm, Galerie-Auswahl, Ziehen zum Sortieren, Zurück-Wischgeste

**Gesamt:** 41 von 50 Kriterien bestanden, 8 mit Fehlern, 1 nicht automatisch prüfbar.

### Edge Cases Status
- [x] Zwei Geräte bearbeiten dasselbe: „Das Produkt wurde inzwischen geändert …“, nichts wird überschrieben
- [x] Kategorie gewechselt (Lebensmittel → Keramik): Rückfrage, danach sind Lebensmittel- und Alkohol-Angaben weg
- [x] Preis mit 3 Nachkommastellen, negativ, „0“ oder Text: abgelehnt (Oberfläche und Datenbank)
- [x] Name nur aus Leerzeichen: abgelehnt; HTML/Skript im Namen wird als reiner Text gespeichert und angezeigt (kein `dangerouslySetInnerHTML`)
- [x] Abbrechen auf der Startseite oder vor dem ersten Foto: kein Entwurf
- [x] DHL-Preise nicht abrufbar, Laden schaltet Versand später ein: Regeln per Unit-Test („Preis gerade nicht verfügbar“, „Versandangaben fehlen“)
- [x] Deaktiviertes Gewerk: die Datenbank nimmt nur aktive Gewerke an (Datenbank-Test); Hinweis in der Oberfläche nicht geprüft
- [ ] Nicht automatisch geprüft: Verbindung bricht beim Upload ab, sehr große HEIC-Fotos vom iPhone (Ausrichtung) → bitte einmal am iPhone probieren
- [ ] Erst mit PROJ-15/16 prüfbar: Produkt mit Bestellungen löschen, Bestand sinkt durch einen Kauf

### Security Audit Results
- [x] Abgemeldet: Seiten leiten zur Anmeldung, Funktionen `product_*` für Gäste gesperrt (42501), Tabellen nicht lesbar
- [x] Kund:in ohne Laden: `no_shop` bzw. `not_found`, sieht keine Produkte
- [x] Fremde Produkte: alle 10 Funktionen (lesen, speichern, Bestand, ausblenden, veröffentlichen, duplizieren, löschen, Foto hinzufügen, entfernen, sortieren) antworten `not_found`
- [x] Direkte Tabellen-Zugriffe (anlegen, ändern, löschen) abgelehnt (42501); signierte Adresse für fremde Foto-Dateien nicht erhältlich
- [x] Dateien: fremde, bereits benutzte und zu tiefe Pfade abgelehnt (`invalid_file`), auch beim Duplizieren; HTML als Bild getarnt wird schon beim Hochladen abgelehnt
- [x] Bild-Adresse `/produkt-bilder/<id>` liefert nur Fotos online sichtbarer Produkte veröffentlichter, aktiver Läden (200 → 404 nach Ausblenden)
- [x] Eingaben: Grenzen für Preis, Bestand, Kategorie, Allergene und Seiten werden in der Datenbank geprüft
- [x] Supabase-Sicherheitshinweise: nichts Neues zu PROJ-10 (Funktionen mit Inhaber-Prüfung sind gewollt)
- [ ] Keine Mengenbremse: 60 Bestandsänderungen in 0,8 Sekunden gingen alle durch → BUG-6 (Low)

### Bugs Found

#### BUG-1: „Weiter“ und „Veröffentlichen“ nicht ausgegraut, „Überspringen“ fehlt (Web)
- **Severity:** Medium
- **Steps to Reproduce:**
  1. „Produkt einstellen“ → Foto → Seite „Wie heißt dein Produkt?“, Name „A“ eingeben
  2. Expected: „Weiter“ ausgegraut. Actual: „Weiter“ aktiv; ein Klick zeigt die Meldung, speichert aber nichts
  3. Ebenso: „Enthält dein Produkt Alkohol?“ ohne Wahl (Klick bewirkt nichts), „Überprüfen“ mit fehlender Angabe („Veröffentlichen“ aktiv, Klick bewirkt nichts), Material und Füllmenge (Kosmetik) zeigen „Weiter“ statt „Überspringen“
- **Ursache:** Der Rahmen des Ablaufs setzt beim Seitenwechsel „bereit“ wieder auf ja, nachdem die Seite selbst „nicht bereit“ gemeldet hat. Die App ist nicht betroffen.
- **Priority:** Fix before deployment
- **Behoben (2026-12-29):** Der Rahmen setzt „bereit“ jetzt direkt beim Seitenwechsel zurück (während des Renderns statt in einem nachlaufenden Effekt). Die Tests „Weiter ausgegraut“ und „Überspringen“ laufen in Chrome und Safari normal durch.

#### BUG-2: Nach „Fertig“ in der Kamera bleibt die Seite auf „Fotos hinzufügen“
- **Severity:** Medium
- **Steps to Reproduce:**
  1. „Produkt einstellen“ → „Loslegen“ → „Kamera öffnen“ → Foto aufnehmen → „Fertig“
  2. Expected: Galerie „Deine Fotos“. Actual: Die Seite „Füge Fotos hinzu“ bleibt, das Foto ist nicht zu sehen, nur „1 von 10 Fotos“ und „Weiter“
- **Screenshot:** `/private/tmp/claude-501/s/138893827978/scratchpad/p10qa-kamera-fertig.png`
- **Ursache:** Die Seite merkt sich die Fotozahl auch, während die Kamera offen ist. Die App hat dieselbe Logik (am Handy bestätigen).
- **Priority:** Fix before deployment (Kamera ist der Hauptweg am Handy)
- **Behoben (2026-12-29):** Solange die Kamera offen ist, zählt die Seite die Fotos nicht mit; nach „Fertig“ geht es zur Galerie. Web und App gleich geändert. Test mit Kamera (Chrome) besteht; die App muss noch am iPhone mit neuem Entwicklungs-Build geprüft werden.

#### BUG-3: „Produkte online“ zählt Produkte, die noch niemand sieht
- **Severity:** Low
- **Steps to Reproduce:** Laden nicht veröffentlicht, 2 veröffentlichte Produkte → Liste zeigt „2 Produkte online“, die Zeilen aber „Bereit“. Expected: 0 online (bzw. „2 bereit“). Web und App.
- **Priority:** Fix in next sprint

#### BUG-4: Fremdes Produkt per Adresse ohne Meldung (Web)
- **Severity:** Low
- **Steps to Reproduce:** Als Verkäufer:in B `/mein-laden/produkte/<id von A>` öffnen → still zur eigenen Liste. Expected: „Dieses Produkt gibt es nicht.“ (wie in der App). Sicherheit ist nicht betroffen.
- **Priority:** Nice to have

#### BUG-5: Editor ohne Bereich „Material“ bei Lebensmitteln und Getränken
- **Severity:** Low
- **Steps to Reproduce:** Lebensmittel mit Material „Glas mit Schraubdeckel“ einstellen → Editor zeigt „Lebensmittel-Angaben“, aber kein „Material“. Expected: wie im Ablauf änderbar. Web und App (gemeinsame Liste der Bereiche).
- **Priority:** Fix in next sprint

#### BUG-6: Keine Mengenbremse für die Produkt-Funktionen
- **Severity:** Low
- **Steps to Reproduce:** 60 Aufrufe `product_set_stock` in 0,8 Sekunden → alle angenommen. Obergrenzen (10 Fotos, 500 Produkte) begrenzen den Schaden; unbenutzte Uploads räumt die tägliche Aufräumarbeit weg. Wie PROJ-9 BUG-3 gemeinsam lösen.
- **Priority:** Fix in next sprint

#### BUG-7: Ältere E2E-Tests veröffentlichen Läden ohne Produkt (Regressions-Suite rot)
- **Severity:** High (blockiert die Freigabe, weil die Regressions-Suite nicht grün ist; das Verhalten der Website ist richtig)
- **Steps to Reproduce:** `npm run test:e2e` → PROJ-7/8/9/52-Tests scheitern bei `shop_publish` mit `missing` bzw. finden „Laden veröffentlichen“ nicht
- **Fix:** In den Test-Helfern vor dem Veröffentlichen ein Produkt online stellen (wie in den Datenbank-Tests aus /backend)
- **Priority:** Fix before deployment
- **Behoben (2026-12-29):** Neuer Helfer `tests/support/products.ts` (`addOnlineProduct`), aufgerufen in `makeSeller` von PROJ-7, PROJ-8, PROJ-9, PROJ-52 (Web) und PROJ-7 (App). PROJ-52 „Reiter“ erwartet jetzt die Produktliste statt „Noch keine Produkte“. Ergebnis Chrome: 62/63 (übrig nur das wackelige Foto-Sortieren, siehe BUG-8); App PROJ-7, PROJ-8, PROJ-10: alle bestanden.

#### BUG-8: Safari-Handy-Tests von „Shop bearbeiten“ scheitern (Ursache offen)
- **Severity:** Medium (vermutlich älter als PROJ-10; Website am Computer und in Chrome in Ordnung)
- **Steps to Reproduce:** `npx playwright test tests/PROJ-7-ladenseite-bearbeiten.spec.ts tests/PROJ-8-versand-und-abholung.spec.ts --project="Mobile Safari" --workers=1` → u. a. Karte „Versand & Abholung“ nach dem Speichern nicht sichtbar, Reiter „Rechtliches“ nicht klickbar, Datumsfeld nicht ausfüllbar
- **Priority:** Fix before deployment klären (Test veraltet oder echter Fehler am iPhone)
- **Geklärt (2026-12-29): Tests veraltet, kein Fehler durch PROJ-10.** Seit PROJ-52 (443ec50, 25.12.) zeigt „Shop bearbeiten“ am Handy entweder die Liste der Karten oder einen offenen Bereich, nicht beides. Die älteren Tests klicken am Handy aber auf Karten bzw. prüfen Karten, während ein Bereich offen ist. Das Speichern selbst klappt („Gespeichert“ erscheint). Stand nach BUG-7: Safari 23/31 in PROJ-7 und PROJ-8. Es scheitern Ladenname, Geschichte, Foto-Sortieren, Sonderzeiten (PROJ-7) sowie Versand, Abholung, Rückfrage und „Laden schon veröffentlicht“ (PROJ-8). Der Laden-Editor im Web ist durch PROJ-10 unverändert.
- **Foto-Sortieren per Tastatur:** wackelt auch in Chrome (von 2 Läufen 1 bestanden). Der Test drückt die Tasten wohl zu früh.
- **Nächster Schritt:** Die 8 Tests an die Handy-Ansicht anpassen (vor dem Prüfen der Karten „Zurück zu Shop bearbeiten“ tippen) und den Foto-Test stabil machen. Das blockiert PROJ-10 nicht.
- **Behoben (2026-12-30):**
  - Am Handy tippen die Tests auf den Pfeil „Zurück zu Shop bearbeiten“ und, wo nötig, auf den Reiter „Services“. Am Computer klicken sie wie bisher direkt auf die Karte.
  - Die Rückfrage beim Verlassen wird am Handy über den Pfeil geprüft. Auch der Pfeil fragt bei ungespeicherten Änderungen nach.
  - Drei Tests versuchen es erneut, wenn ein Tippen kurz nach dem Laden verloren geht: Sonderzeiten nach dem Neuladen, Reiterwechsel nach dem Zurück und Admin-Anmeldung in PROJ-8.
  - Der Foto-Test wartet, bis das Titelfoto feststeht, und drückt die Tasten mit kleinen Pausen.
  - Ergebnis Safari: PROJ-7 und PROJ-8 31/31. Das ergibt sich aus einem Lauf mit 30/31 und einer Wiederholung der übrigen Tests. Foto-Test Chrome: 3/3.

### Regression
- **Gesamte Web-Suite** (Chrome + Safari, 390 Tests, 1,1 h): 269 bestanden, 29 fehlgeschlagen, 47 übersprungen, 45 nicht gelaufen (Folge-Tests in Gruppen). Die 29 Fehlschläge erneut einzeln: 25 bleiben.
  - **Durch PROJ-10 (BUG-7):** Ältere Tests veröffentlichen einen Laden ohne Produkt, was seit PROJ-10 gewollt abgelehnt wird (`missing`): PROJ-7 „Veröffentlichen“, „Gleicher Name“, „Zugang entzogen“, „Konto gelöscht“; PROJ-8 „Veröffentlichen mit einer Option“; PROJ-9 „Stripe braucht etwas“; PROJ-52 „Heute: alles erledigt“ – jeweils in Chrome und Safari. In der App ebenso PROJ-7 „Sonderzeiten … Veröffentlichen“.
  - **Nicht durch PROJ-10 geänderter Code** (PROJ-10 hat dort nur zwei Textzeilen ergänzt; am alten Stand nicht nachgeprüft): Safari am Handy in „Shop bearbeiten“ (PROJ-7 Ladenname, Geschichte, Sonderzeiten; PROJ-8 Versand, Abholung, Rückfrage, „Laden schon veröffentlicht“), PROJ-7 Foto-Sortieren per Tastatur (beide Browser), PROJ-4 „Falsche Zugangsdaten“ und PROJ-5 „Konto löschen“ (Safari). → eigene Prüfung nötig, siehe BUG-8
  - Einmalig, beim zweiten Lauf bestanden: PROJ-2 (2 Tests), PROJ-10 „Bestand“ (Safari), Zeitüberschreitungen bei langer Laufzeit
- **Gesamte App-Suite** (35 Tests, 1,5 h): 31 bestanden, 2 fehlgeschlagen (PROJ-7 Veröffentlichen → BUG-7; PROJ-8 Netzwerkfehler beim Anlegen des Testkontos), 2 danach nicht gelaufen

### Nach den Korrekturen (2026-12-29)
- **PROJ-10 Web:** Chrome 29/29, Safari 25/25 (4 Kamera-Tests nur in Chrome). BUG-1- und BUG-2-Tests laufen normal; BUG-3 bis BUG-5 bleiben als bekannte Fehler markiert.
- **Ältere Web-Tests PROJ-7/8/9/52 (Chrome):** 62/63. Übrig ist nur das wackelige Foto-Sortieren (BUG-8).
- **App:** PROJ-7, PROJ-8 und PROJ-10 bestanden (10 Tests). Im App-Test zu PROJ-10 öffnete der Test den Editor, bevor die Antwort auf „Einen mehr“ da war. Daraus folgte die Meldung „inzwischen geändert“. Der Test wartet jetzt darauf. Echte Nutzer:innen sehen das höchstens bei sehr schnellem Tippen; das Formular zeigt dann den neuen Stand und speichert beim zweiten Mal.

### Summary
- **Acceptance Criteria:** 41/50 bestanden (8 mit Fehlern, 1 nicht automatisch prüfbar)
- **Bugs Found:** 8 total (0 critical, 1 high, 3 medium, 4 low)
- **Security:** Pass (nur fehlende Mengenbremse, Low)
- **Production Ready:** NO – BUG-7 (Regressions-Suite rot); dazu treffen BUG-1 und BUG-2 den Hauptablauf am Handy
- **Recommendation:** BUG-7, BUG-1 und BUG-2 beheben, BUG-8 klären, danach `/qa PROJ-10` erneut; App einmal am iPhone mit neuem Entwicklungs-Build prüfen

## QA Test Results – 2. Durchlauf (nach dem Redesign)

**Tested:** 2026-12-31
**Stand:** Commit 1681aac (Redesign nach Prototyp, Tags, Sammelbearbeitung, Wischen, Foto-Tauschen, sanftes Scrollen auf der ganzen Website, gleitende Linie im Hauptmenü)
**Browser:** Chrome (Computer), Safari (iPhone 13, WebKit), App-Vorschau im Browser; Firefox nicht eingerichtet und nicht geprüft
**Bildschirmbreiten:** 375, 768, 1440 px (E2E „Breiten“), dazu Bildschirmfotos 1440 px

### Automatische Tests
- **Unit-Tests (Vitest):** 363 bestanden, 45 übersprungen (Datenbank-Tests nur mit `DB_TESTS=1`); darin `shared/products/bulk.test.ts` (Preis-, Bestand-, Tag-Regeln der Sammelbearbeitung)
- **PROJ-10 Web:** Chrome 32/32, Safari 27/27 (5 nur am Computer: Kamera, Seitenleiste, Foto ziehen). Neu: „Foto auf ein anderes ziehen tauscht beide erst beim Loslassen“. BUG-3, BUG-4, BUG-5 weiter als bekannte Fehler markiert (`test.fail`)
- **Regression Web (Chrome) PROJ-7, 8, 9, 52:** 45/48 im Lauf; einzeln wiederholt 47/48. Übrig: PROJ-8 „Admin-Startseite … DHL-Preise“ – kein Fehler der Website, siehe Hinweis unten
- **App PROJ-10:** 0/4 – der erste Test scheitert, die drei folgenden laufen danach nicht → BUG-10

### Acceptance Criteria Status (nur was sich seit dem 1. Durchlauf geändert hat)
- [x] Liste mit Titelbild, Name, Kategorie, Preis, Bestand, Status, neueste zuerst; Kacheln (Radius 24 px), Status als Frost-Etikett ohne Punkt
- [x] Bestand in der Liste: Zahlenfeld mit Tippen und Mausrad, ohne − / + (bewusst geändert am 2026-12-31; das Kriterium sprach noch von − / +). Bei 0 „Ausverkauft“
- [x] Aufgaben-Leiste: genau eine Meldung zum zuletzt geänderten Entwurf
- [x] Ablauf nach Prototyp: Seitenleiste mit Abschnitten, „Schritt X von Y“, „Weiter“ ausgegraut solange etwas fehlt (BUG-1 bleibt behoben), „Überspringen“ auf freiwilligen Seiten inkl. Tags
- [x] Fotos: Galerie mit Titelbild; Ziehen tauscht zwei Fotos erst beim Loslassen (Rolle Titelbild bleibt während des Ziehens), Menü „Als Titelbild / Nach vorn / Nach hinten / Entfernen“; nach „Fertig“ in der Kamera zur Galerie (BUG-2 bleibt behoben)
- [x] Tags: bis 10, je 1–24 Zeichen, ohne „#“, keine doppelten (Oberfläche und Datenbank)
- [x] Sammelbearbeitung: Preis (+10 % auf ,90 mit Vorschau), Rückgängig, Ausblenden überspringt Entwürfe, Löschen fragt nach
- [ ] „Produkte online“ zählt auch „Bereit“ → BUG-3 (offen)
- [ ] Fremdes Produkt per Adresse ohne Meldung → BUG-4 (offen)
- [ ] Editor ohne „Material“ bei Lebensmitteln → BUG-5 (offen)
- [ ] App im neuen Design (Foto tauschen, Sammelbearbeitung, Prototyp-Layout): noch nicht umgebaut, nicht Teil dieses Durchlaufs

### Security Audit Results (neue Teile)
- [x] Tags: nur über `product_save` mit Inhaber-Prüfung; Prüfung von Anzahl, Länge, Zeichen und Doppelten in der Datenbank; Anzeige als reiner Text. RLS unverändert
- [x] Sammelbearbeitung: liest nur eigene Produkte (`readOwnProducts`), jede Änderung läuft über die geprüften `product_*`-Funktionen; fremde IDs landen unter „Nicht mehr vorhanden“
- [x] Foto-Tauschen speichert über `product_reorder_images` (Inhaber-Prüfung wie bisher)
- [ ] Eine gebastelte Anfrage „werte“ mit IDs ohne passende Werte bricht die Funktion mit einem Serverfehler ab → BUG-11 (Low, nichts wird geändert)
- [ ] Keine Mengenbremse → BUG-6 (Low, unverändert offen)

### Bugs Found (neu)

#### BUG-9: Seite scrollt hinter offenem Menü und Fenstern mit
- **Severity:** Medium (ganze Website)
- **Steps to Reproduce:**
  1. Am Computer `/mein-laden/produkte` öffnen, oben rechts „Menü“ anklicken (oder „…“ → „Löschen“)
  2. Mit der Maus über dem abgedunkelten Bereich das Mausrad drehen
  3. Expected: Die Seite dahinter bleibt stehen. Actual: Sie scrollt um 500 px mit
- **Ursache:** Das neue sanfte Scrollen (Lenis) scrollt die Seite selbst und beachtet die Scroll-Sperre der Fenster (shadcn/Radix) nicht. Vor dem sanften Scrollen war die Seite gesperrt.
- **Screenshot:** `/private/tmp/claude-501/s/138893827978/scratchpad/shots/qa-menu-wheel.png`
- **Priority:** Fix before deployment
- **Behoben (2027-01-01):** Das sanfte Scrollen pausiert, solange ein Fenster die Seite sperrt (Radix setzt `data-scroll-locked` an `<body>`). Neuer E2E-Test „BUG-9“ (Menü und Lösch-Rückfrage, danach scrollt die Seite wieder) besteht in Chrome.

#### BUG-10: App-Test „Produkt einstellen“ kennt die neue Seite „Tags“ nicht (App-Suite rot)
- **Severity:** High (blockiert die Freigabe, weil die Regressions-Suite nicht grün ist; die App selbst verhält sich richtig)
- **Steps to Reproduce:** `npx playwright test -c playwright.app.config.ts tests/app/PROJ-10-produktverwaltung.spec.ts --workers=1` → nach „Preis“ kommt „Welche Tags passen zu deinem Produkt?“ mit „Überspringen“; der Test erwartet direkt „Alles bereit zum Veröffentlichen?“. Die drei weiteren App-Tests laufen danach nicht.
- **Fix:** Im Test auf der Tags-Seite „Überspringen“ tippen
- **Priority:** Fix before deployment
- **Behoben (2027-01-01):** Der Test tippt auf der Tags-Seite „Überspringen“. App PROJ-10: 4/4 bestanden.

#### BUG-11: Sammelbearbeitung „werte“ mit unpassenden IDs ergibt Serverfehler
- **Severity:** Low (nur mit gebastelter Anfrage; die Oberfläche schickt immer passende Werte)
- **Steps to Reproduce:** Server-Funktion `bulkEditProducts([A, B], { kind: 'werte', items: [{ id: A, … }] })` aufrufen → für B ist kein Wert da, der Aufruf bricht ab statt B unter „failed“ zu melden
- **Priority:** Fix in next sprint

#### BUG-12: Hinweis verdeckt am Handy kurz den Knopf „Weiter“
- **Severity:** Low
- **Steps to Reproduce:** Am iPhone auf „Tags“ einen Tag doppelt eingeben („Diesen Tag gibt es schon.“), sofort weiter → der Hinweis liegt einige Sekunden über „Weiter“ der nächsten Seite. Gefunden, weil der Safari-Test daran hängen blieb.
- **Behoben (2027-01-01):** Hinweise im Ablauf erscheinen über der unteren Leiste (Abstand 104 px, am Handy 96 px). Ablauf-Test Safari und Chrome bestanden.

### Nach den Korrekturen (2027-01-01)
- Lauf über Nacht: viele Zeitüberschreitungen und „fetch failed“, weil der Rechner stark ausgelastet war (Last 10–13). Einzeln wiederholt: alle Chrome-Tests bestanden, Safari alle bis auf den Ablauf-Test (→ BUG-12, danach bestanden).
- **PROJ-10 Web:** alle Tests in Chrome und Safari bestanden (aus dem Lauf und den Wiederholungen zusammengesetzt), inkl. neuem Test BUG-9
- **PROJ-52 (Menü, Heute):** 18/18 Chrome
- **App PROJ-10:** 4/4

### Hinweise
- **DHL-Preise (PROJ-8, nicht PROJ-10):** Die tägliche Aktualisierung scheitert seit dem 29.12. mit „DHL answered 504“ (letzter Erfolg 29.12., 09:06 Uhr). Die Admin-Startseite warnt deshalb zu Recht, und der Test „DHL-Preise zuletzt aktualisiert“ scheitert. Läden nutzen weiter die letzten Preise. Bitte im Blick behalten; wenn es anhält, den DHL-Zugang prüfen.
- **Nicht geprüft:** Firefox; das neue Design auf einem echten iPhone; App-Kamera und Ziehen in der App (neuer Entwicklungs-Build nötig).

### Summary
- **Acceptance Criteria:** alle geänderten Kriterien erfüllt; offen bleiben BUG-3, BUG-4, BUG-5 aus dem 1. Durchlauf
- **Bugs:** 4 neu (0 critical, 1 high, 1 medium, 2 low); BUG-9, BUG-10, BUG-12 behoben. Offen nur Low: BUG-3, 4, 5, 6, 11
- **Security:** Pass (nur Low-Funde: BUG-6, BUG-11)
- **Production Ready:** nach den Korrekturen keine Critical/High-Fehler mehr offen; für die Freigabe `/qa PROJ-10` einmal in einem ruhigen Lauf bestätigen
- **Recommendation:** App-Umbau auf das neue Design als eigener Schritt

## QA Test Results – 3. Durchlauf (Bestätigung)

**Tested:** 2027-01-01, 08:10–08:35 Uhr, am Stück (Mac wach; der Lauf in der Nacht davor war ungültig, weil der Mac eingeschlafen war)
**Stand:** Commit 9e28107

### Automatische Tests
- **Unit-Tests:** 363 bestanden, 45 übersprungen
- **PROJ-10 Web Chrome:** 32/33 im Lauf; der eine Fehlschlag („zu groß für DHL“) bestand bei der Wiederholung → BUG-13
- **PROJ-10 Web Safari (iPhone):** 27/27 (6 nur am Computer)
- **App PROJ-10:** 4/4
- **Regression Chrome PROJ-7, 8, 9, 52:** 60/63 (1 nicht gelaufen, weil in einer Gruppe nach einem Fehlschlag)
  - PROJ-8 „DHL-Preise zuletzt aktualisiert“: scheitert wegen der echten DHL-Störung seit 29.12. („DHL answered 504“), kein Fehler der Website
  - PROJ-9 „Bildschirmbreiten“: 13–24 px Überlauf bei 375 px direkt nach dem Verkleinern des Fensters; bei 3 Wiederholungen jedes Mal bestanden. Wackeliger Test (Fenster wird in 300 ms von 1280 auf 375 px gesetzt), nicht durch PROJ-10

### Bugs Found (neu)

#### BUG-13: Erste getippte Ziffer im Versand-Drehrad geht gelegentlich verloren
- **Severity:** Low
- **Steps to Reproduce:** Versand-Assistent öffnen, „Los geht’s“, sofort „120“ in „Länge“ tippen → selten steht „20“ da (1 von 2 Läufen am 01.01., sonst immer bestanden). Vermutlich geht ein Tastendruck verloren, während der Schritt noch hereinfährt.
- **Priority:** Fix in next sprint

### Summary
- **Acceptance Criteria:** alle geänderten Kriterien erfüllt; offen bleiben nur Low-Fehler (BUG-3, 4, 5, 6, 11, 13)
- **Security:** Pass
- **Production Ready:** YES – keine Critical- oder High-Fehler offen
- **Hinweis:** Die App hat das neue Design noch nicht (eigener Schritt); der DHL-Preisabruf (PROJ-8) sollte beobachtet werden

## Deployment
**Umgebung:** Testumgebung (Website; die App hat das neue Design noch nicht)
**Deployed:** 2027-01-01
**Shop:** https://test.lokaly.de/mein-laden/produkte
**Backend:** Supabase-Projekt „LOKALY Test“ (`qtmkqdovskvviccecucg`)
**Commit:** `cd07f71` auf `main` (Vercel baut jeden Push auf `main` automatisch)

**Vor der Bereitstellung geprüft**
- `npm run build` ohne Fehler; `npm run lint` 0 Fehler (2 alte Warnungen).
- QA bestanden (Approved, 3. Durchlauf 2027-01-01), keine Critical/High-Bugs.
- Keine Geheimnisse in den neuen Commits; keine neuen Umgebungsvariablen (neues Paket `lenis` ohne Schlüssel).
- Migrationen `products` und `product_tags` im Testprojekt eingespielt.
- Mitgeliefert: sanftes Scrollen auf der ganzen Website und die gleitende Linie im Hauptmenü (PROJ-52-Bereich).

**Nach der Bereitstellung geprüft**
- Test-Seite angemeldet als Test-Verkäufer:in: Produktliste im neuen Design („Deine Produkte“ 32 px, Status-Etiketten ohne Punkt), sanftes Scrollen aktiv, „Produkt einstellen“ öffnet „Stelle dein Produkt ein“.
- Browser-Konsole: nur `favicon.ico` 404 (älter, harmlos). Vercel-Funktionslogs nicht eingesehen (kein Zugang von hier).

**Offen:** App im neuen Design; Low-Bugs BUG-3, 4, 5, 6, 11, 13; DHL-Preisabruf (PROJ-8) scheitert seit 29.12. mit 504.
