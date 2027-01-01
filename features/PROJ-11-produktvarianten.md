# PROJ-11: Produktvarianten

## Status: Deployed
**Created:** 2027-01-01
**Last Updated:** 2027-01-01

## Dependencies
- Requires: PROJ-10 (Produktverwaltung): Ablauf „Produkt einstellen“, Editor, Produktliste, Sammelbearbeitung, Fotos, Versand-Assistent
- Requires: PROJ-8 (Versand und Abholung): DHL-Stufen und -Preise
- Wird genutzt von: PROJ-12 (öffentliche Produktseite: Variante wählen), PROJ-14/15 (Warenkorb und Checkout je Variante), PROJ-16 (Bestellungen zeigen die Variante), PROJ-34 (Kasse: Bestand je Variante)

## Überblick
Verkäufer:innen können ein Produkt in mehreren **Ausführungen** anbieten, z. B. einen Becher in drei Farben und zwei Größen. Dafür kommt im Ablauf „Produkt einstellen“ der Abschnitt **Varianten** zwischen „Produktdaten“ und „Versand“ dazu, genau wie im Prototyp `LOKALY___Produkt_einstellen.html` (Ordner `Documents/LOKALY/HTML-Prototypen`):

1. **„Gibt es dein Produkt in mehreren Ausführungen?“**: „Nein, nur eine Ausführung“ oder „Ja, mit Varianten“.
2. **„Welche Ausführungen gibt es?“**: Merkmale (z. B. Farbe, Größe, Duft) mit ihren Werten, mit Vorschlägen. Aus allen Kombinationen entstehen die Varianten.
3. **„Lege Preis und Bestand fest“**: Tabelle mit allen Varianten, je Variante Preis, Bestand, Artikelnummer und Schalter „aktiv“.

Dazu kommen: ein Foto je Wert (z. B. je Farbe), ein Paket je Variante (Standard plus Abweichungen), eine Füllmenge je Variante bei Lebensmitteln, Getränken und Naturkosmetik sowie Varianten im Editor und in der Produktliste. Web und App (Expo) bieten dasselbe.

## User Stories
- Als **Verkäufer:in** möchte ich ein Produkt in mehreren Farben oder Größen einstellen, statt für jede Ausführung ein eigenes Produkt anzulegen, damit Kund:innen alles an einer Stelle finden.
- Als **Verkäufer:in** möchte ich Vorschläge für passende Merkmale und Werte bekommen, damit ich schnell fertig bin und nichts vergesse.
- Als **Verkäufer:in** möchte ich für jede Variante Preis und Bestand festlegen, aber auch einen Grundpreis mit Aufpreisen nutzen, damit ich bei vielen Varianten nicht alles einzeln eintippen muss.
- Als **Verkäufer:in** möchte ich jeder Farbe ein passendes Foto zuordnen, damit Kund:innen sehen, was sie bekommen.
- Als **Verkäufer:in** möchte ich für große Varianten ein anderes Paket angeben, damit die Versandkosten stimmen.
- Als **Verkäufer:in von Lebensmitteln** möchte ich z. B. Honig in 250 g und 500 g anbieten und den richtigen Grundpreis zeigen, damit ich die Preisangabenverordnung einhalte.
- Als **Verkäufer:in** möchte ich den Bestand einzelner Varianten schnell in der Produktliste ändern, damit mein Laden aktuell bleibt.
- Als **Verkäufer:in** möchte ich einzelne Varianten ausschalten, ohne sie zu löschen, z. B. wenn eine Glasur gerade nicht lieferbar ist.

## Out of Scope
- Variante auf der Produktseite auswählen, „ab“-Preis und ausverkaufte Werte für Kund:innen → **PROJ-12** (PROJ-11 zeigt Varianten nur in der Vorschau im Ablauf)
- Varianten im Warenkorb und Checkout, Bestand sinkt beim Kauf einer Variante → **PROJ-14/15**
- Variante in Bestellungen und Bestell-E-Mails → **PROJ-16/18**
- Bestand je Variante in der Kasse, Barcodes → **PROJ-34**
- Personalisierung und Anfertigung auf Bestellung (z. B. Freitext „Gravur“) → PRD-Non-Goal
- Mehr als 4 Merkmale oder mehr als 100 Varianten je Produkt
- Eigene Fotos je einzelner Variante (z. B. nur „Blau · Groß“) → nur je Wert eines Merkmals
- Eigener Alkoholgehalt, eigene Zutaten oder Allergene je Variante → bleiben Angaben des Produkts (siehe Open Questions)
- Eigene Tags, Kategorie oder Beschreibung je Variante
- Varianten in der Sammelbearbeitung einzeln auswählen (die Sammelbearbeitung wirkt auf ganze Produkte, siehe ACs)
- Vorschläge aus „ähnlichen Inseraten“ anderer Läden (Prototyp-Text) → erst, wenn es genug Produkte gibt; zum Start nur feste Vorschläge je Kategorie

## Ablauf (neuer Abschnitt „Varianten“)
| Abschnitt | Seite | Pflicht |
|---|---|---|
| Produktdaten | … Preis … Tags (wie PROJ-10) | |
| Varianten | Gibt es dein Produkt in mehreren Ausführungen? | ja (eine Wahl) |
| Varianten | Welche Ausführungen gibt es? (nur bei „Ja“) | mind. 1 Merkmal mit mind. 2 Werten |
| Varianten | Lege Preis und Bestand fest (nur bei „Ja“) | jede aktive Variante mit Preis und Bestand |
| Versand | Wie wird es verschickt? (Standard-Paket; bei Varianten dazu Abweichungen) | ja, wenn gezeigt |
| Überprüfen | Alles bereit zum Veröffentlichen? | – |

Die Seite „Was kostet dein Produkt?“ bleibt: Bei einem Produkt mit Varianten ist ihr Preis der **Grundpreis** und ihr Bestand wird nicht gefragt (Bestand je Variante).

## Acceptance Criteria

**Format:** Angenommen [Vorbedingung] / Wenn [Aktion] / Dann [Ergebnis]

### Abschnitt und erste Frage
- [ ] Angenommen eine Verkäufer:in stellt ein Produkt ein, wenn sie die Seitenleiste ansieht, dann steht dort „Fotos · Produktdaten · Varianten · Versand (nur bei Versand) · Überprüfen“; erledigt zeigt „Varianten“ die Kurzfassung „Keine Varianten“ bzw. „12 Varianten“
- [ ] Angenommen die Seite „Gibt es dein Produkt in mehreren Ausführungen?“ ist offen, wenn noch nichts gewählt ist, dann ist „Weiter“ ausgegraut; die Seite erklärt „Zum Beispiel in verschiedenen Farben, Größen oder Düften.“
- [ ] Angenommen die Verkäufer:in wählt „Nein, nur eine Ausführung“, wenn sie „Weiter“ tippt, dann geht es direkt zum Versand (bzw. Überprüfen) und das Produkt verhält sich genau wie in PROJ-10
- [ ] Angenommen die Verkäufer:in wählt „Ja, mit Varianten“, wenn sie „Weiter“ tippt, dann öffnet sich „Welche Ausführungen gibt es?“

### Merkmale und Werte
- [ ] Angenommen „Welche Ausführungen gibt es?“ ist offen, wenn noch kein Merkmal angelegt ist, dann zeigt die Seite eine **Empfehlung** passend zur Kategorie und zum Material (z. B. Keramik: „Farbe/Glasur“ und „Größe“ mit typischen Werten, mit kurzem „Passt, weil …“) und „Empfehlung übernehmen“; danach ist alles anpassbar
- [ ] Angenommen die Verkäufer:in tippt „＋ Attribut hinzufügen“ oder einen Schnell-Vorschlag („＋ Farbe“), wenn sie einen Namen und Werte eingibt (Vorschläge zum Antippen, eigene Werte per Eingabe und Enter oder Komma), dann erscheint das Merkmal als Karte mit „N Werte“ und „Ergibt N Varianten“
- [ ] Angenommen es gibt schon 4 Merkmale, wenn die Verkäufer:in ein weiteres anlegen will, dann erscheint „Mehr als 4 Attribute sind nicht möglich.“
- [ ] Angenommen ein Merkmal heißt schon „Farbe“, wenn ein zweites „farbe“ angelegt wird, dann erscheint „Dieses Attribut gibt es schon.“; doppelte Werte in einem Merkmal werden ebenso abgelehnt (Groß-/Kleinschreibung egal)
- [ ] Angenommen Merkmalnamen und Werte werden eingegeben, wenn sie leer, länger als 30 Zeichen oder mit „<“, „>“ oder „#“ sind, dann werden sie nicht übernommen, mit Hinweis
- [ ] Angenommen die Merkmale ergeben mehr als 30 Varianten, wenn die Seite das anzeigt, dann erscheint „Das sind viele Varianten. Weniger Werte machen dein Angebot übersichtlicher.“; über 100 Varianten ist „Weiter“ ausgegraut mit „Höchstens 100 Varianten“
- [ ] Angenommen unter den Merkmalen steht die Vorschau „N Varianten entstehen“, wenn es mehr als 8 sind, dann zeigt sie die ersten 8 („Blau · Klein“ …) und „+N weitere“
- [ ] Angenommen kein Merkmal hat mindestens 2 Werte, wenn die Verkäufer:in „Weiter“ tippen will, dann ist „Weiter“ ausgegraut (ein Produkt mit Varianten braucht mindestens 2 Varianten)
- [ ] Angenommen Merkmale und Werte stehen fest, wenn die Verkäufer:in die Reihenfolge der Merkmale oder Werte ändert (Ziehen oder Menü „Nach vorn/Nach hinten“), dann übernehmen Tabelle und spätere Produktseite diese Reihenfolge

### Foto je Wert
- [ ] Angenommen ein Merkmal hat Werte, wenn die Verkäufer:in bei einem Wert „Foto wählen“ tippt, dann wählt sie eines der schon hochgeladenen Produktfotos (kein neues Hochladen); der Wert zeigt das Foto als kleines Vorschaubild
- [ ] Angenommen Fotos wurden Werten zugeordnet, wenn das bei einem zweiten Merkmal versucht wird, dann ist das nicht möglich mit Hinweis „Fotos kannst du den Werten eines Merkmals zuordnen, z. B. der Farbe.“ (Wechsel des Merkmals mit Rückfrage, danach sind die Zuordnungen weg)
- [ ] Angenommen ein zugeordnetes Foto wird in „Fotos“ entfernt, wenn die Verkäufer:in danach die Werte ansieht, dann hat der Wert kein Foto mehr (kein Fehler, freiwillige Angabe)

### Preis und Bestand je Variante
- [ ] Angenommen „Lege Preis und Bestand fest“ ist offen, wenn die Tabelle erscheint, dann hat sie die Spalten „Variante · Preis (€) · Bestand · Artikelnummer · Aktiv“; bei 2 oder mehr Merkmalen ist sie nach dem ersten Merkmal gruppiert („Farbe: Blau · 4 Varianten · Alle an/aus“)
- [ ] Angenommen ein Grundpreis ist gesetzt, wenn die Verkäufer:in bei Werten einen **Aufpreis** einträgt (z. B. „Groß“ +6 €), dann ergibt sich der Preis jeder Variante aus Grundpreis plus Aufpreisen (als grauer Vorschlag im Preisfeld); ein eingetragener Preis in der Tabelle überschreibt den Vorschlag für diese Variante
- [ ] Angenommen viele Varianten, wenn die Verkäufer:in bei „Für alle setzen“ Preis und/oder Bestand eingibt und „Anwenden“ tippt, dann gilt der Wert für alle Varianten (Hinweis „Werte auf alle Varianten angewendet.“)
- [ ] Angenommen eine aktive Variante hat keinen Bestand, wenn die Tabelle angezeigt wird, dann ist das Feld markiert, die Zusammenfassung zeigt „⚠ N ohne Bestand“ und „Weiter“ ist ausgegraut, bis jede aktive Variante Preis und Bestand hat
- [ ] Angenommen die Tabelle ist ausgefüllt, wenn die Verkäufer:in die Zusammenfassung ansieht, dann steht dort „N Varianten · N aktiv · 12,00 € – 18,00 € · Bestand gesamt: N“
- [ ] Angenommen Preis und Bestand je Variante, wenn Werte außerhalb der Regeln aus PROJ-10 liegen (Preis 0,50–10.000 €, zwei Nachkommastellen; Bestand 0–9.999, ganze Zahl), dann werden sie nicht gespeichert, mit Hinweis
- [ ] Angenommen eine Variante wird mit „Aktiv“ ausgeschaltet, wenn das Produkt online ist, dann sehen Kund:innen diese Variante nicht; sie bleibt mit Preis und Bestand gespeichert und lässt sich wieder einschalten
- [ ] Angenommen alle Varianten sind ausgeschaltet, wenn die Verkäufer:in „Weiter“ oder „Veröffentlichen“ tippen will, dann ist das nicht möglich mit Hinweis „Mindestens eine Variante muss aktiv sein.“
- [ ] Angenommen die Spalte „Artikelnummer“, wenn die Tabelle erscheint, dann ist jede Artikelnummer mit einem Vorschlag aus Produktname und Werten vorbelegt (z. B. „BEC-BLA-KL“), freiwillig und änderbar; dieselbe Artikelnummer zweimal im selben Laden wird abgelehnt („Diese Artikelnummer gibt es in deinem Laden schon.“); höchstens 40 Zeichen

### Füllmenge je Variante (Lebensmittel, Getränke, Naturkosmetik)
- [ ] Angenommen das Produkt gehört zu einer Kategorie mit Füllmenge, wenn die Tabelle erscheint, dann hat sie zusätzlich die Spalte „Füllmenge“, vorbelegt mit der Füllmenge des Produkts; die Einheit bleibt die des Produkts
- [ ] Angenommen Varianten haben unterschiedliche Füllmengen, wenn Preis und Füllmenge einer Variante feststehen, dann zeigt die Tabelle den Grundpreis je Variante (z. B. „500 g · 9,90 € · 19,80 €/kg“); Überprüfen und Vorschau zeigen ihn ebenso
- [ ] Angenommen bei Lebensmitteln und Getränken ist die Füllmenge Pflicht (PROJ-10), wenn eine aktive Variante keine Füllmenge hat, dann ist „Weiter“ ausgegraut; bei Naturkosmetik bleibt sie freiwillig

### Versand (Paket je Variante)
- [ ] Angenommen das Produkt hat Varianten und der Laden bietet Versand, wenn „Wie wird es verschickt?“ erscheint, dann gibt die Verkäufer:in zuerst das **Standard-Paket** an (wie PROJ-10); darunter steht „Alle Varianten nutzen dieses Paket. Weicht eine Variante ab?“ mit der Liste der Varianten
- [ ] Angenommen eine Variante braucht ein anderes Paket, wenn die Verkäufer:in bei ihr „Eigenes Paket“ wählt und Maße und Gewicht angibt, dann zeigt die Variante ihre eigene DHL-Stufe mit Preis; alle anderen zeigen die Stufe des Standard-Pakets
- [ ] Angenommen eine Variante ist für DHL zu groß, wenn der Laden auch Abholung anbietet, dann steht bei ihr „nur zur Abholung bestellbar“ (wie PROJ-10); bietet der Laden nur Versand, ist „Weiter“ ausgegraut mit Hinweis bei dieser Variante
- [ ] Angenommen ein eigenes Paket wird wieder entfernt, wenn die Verkäufer:in „Standard-Paket verwenden“ tippt, dann gilt für die Variante wieder das Standard-Paket

### Überprüfen, Vorschau und Fertig
- [ ] Angenommen das Produkt hat Varianten, wenn „Alles bereit zum Veröffentlichen?“ erscheint, dann zeigt die Checkliste „12 Varianten (10 aktiv)“ und den Preis als „ab 12,00 €“ bzw. „12,00 € – 18,00 €“; die Karte rechts zeigt „ab 12,00 €“ und „· 12 Varianten“
- [ ] Angenommen die Vorschau ist offen, wenn das Produkt Varianten hat, dann kann man die Werte antippen, Preis, Verfügbarkeit („Nur noch 2 verfügbar“, „Ausverkauft“) und ggf. Foto wechseln passend zur gewählten Variante
- [ ] Angenommen das Produkt mit Varianten wird veröffentlicht, wenn die Seite „Fertig“ erscheint, dann steht dort „… ist jetzt auf LOKALY sichtbar und in N Varianten bestellbar.“ (bzw. „bereit“, solange der Laden nicht veröffentlicht ist)

### Editor (Produkt bearbeiten)
- [ ] Angenommen ein Produkt wird bearbeitet, wenn der Editor erscheint, dann gibt es den Bereich „Varianten“ mit Kurzfassung („Keine Varianten“ bzw. „Farbe, Größe · 12 Varianten“); darin lassen sich Merkmale, Werte, Fotos je Wert, Preise, Bestände, Artikelnummern, Füllmengen und „Aktiv“ ändern und mit „Speichern“ sichern
- [ ] Angenommen ein Produkt ist online, wenn ein Wert entfernt wird, dann fragt eine Rückfrage „N Varianten werden entfernt“; nach dem Bestätigen behalten alle anderen Varianten Preis und Bestand
- [ ] Angenommen ein Produkt ist online, wenn ein neuer Wert hinzukommt, dann entstehen die neuen Varianten mit Bestand 0, Preis aus Grundpreis plus Aufpreisen und aktiv; die Verkäufer:in sieht sie in der Tabelle markiert („neu“)
- [ ] Angenommen ein Produkt ist online, wenn ein ganzes Merkmal hinzukommt oder entfernt wird, dann fragt eine Rückfrage „Alle Varianten werden neu gebildet. Preise und Bestände legst du danach neu fest.“; bis Preise und Bestände vollständig sind, ist das Produkt ein Entwurf (wie bei einer neuen Kategorie in PROJ-10)
- [ ] Angenommen ein Produkt ohne Varianten, wenn die Verkäufer:in im Editor auf „Ja, mit Varianten“ umstellt, dann wird der bisherige Preis zum Grundpreis und der bisherige Bestand ist nicht mehr gültig (Rückfrage); umgekehrt („Nein, nur eine Ausführung“) fragt eine Rückfrage, alle Varianten werden entfernt und Preis und Bestand sind danach neu festzulegen
- [ ] Angenommen zwei Geräte bearbeiten die Varianten desselben Produkts, wenn das zweite speichert, dann erscheint „Das Produkt wurde inzwischen geändert …“ wie in PROJ-10; nichts wird überschrieben

### Produktliste und Sammelbearbeitung
- [ ] Angenommen ein Produkt hat Varianten, wenn es in der Liste steht, dann zeigt die Zeile (und Kachel) „12 Varianten“, den Preis als „ab 12,00 €“ und den **Gesamtbestand** der aktiven Varianten
- [ ] Angenommen ein Produkt hat Varianten, wenn die Verkäufer:in auf den Bestand tippt, dann öffnet sich eine kleine Liste mit jeder aktiven Variante und ihrem Zahlenfeld (Tippen und Mausrad wie in PROJ-10); Änderungen speichern sofort
- [ ] Angenommen einzelne aktive Varianten haben Bestand 0, wenn die Zeile angezeigt wird, dann steht dort z. B. „2 Varianten ausverkauft“; das Produkt ist erst „Ausverkauft“, wenn alle aktiven Varianten 0 haben; „Heute“ zählt es dann als ausverkauft
- [ ] Angenommen Produkte mit Varianten sind ausgewählt, wenn die Sammelbearbeitung „Preis“ angewendet wird (z. B. +10 %), dann ändert sie Grundpreis und den Preis jeder Variante nach derselben Regel, mit Vorschau „alt → neu“ als Spanne und „Rückgängig“
- [ ] Angenommen Produkte mit Varianten sind ausgewählt, wenn die Sammelbearbeitung „Bestand“ angewendet wird, dann werden sie übersprungen mit Grund „Varianten: Bestand je Variante ändern“
- [ ] Angenommen ein Produkt mit Varianten wird dupliziert, wenn die Kopie entsteht, dann hat sie dieselben Merkmale, Werte, Fotos je Wert, Preise, Füllmengen und eigenen Pakete, aber Bestand 1 je aktiver Variante und keine Artikelnummern (Vorschläge neu)

### Zugang und Sperre
- [ ] Angenommen ein gesperrter Laden, wenn die Verkäufer:in Varianten ansieht, dann ist alles nur zum Ansehen (wie PROJ-10); Kund:innen sehen nichts
- [ ] Angenommen eine fremde Verkäufer:in, wenn sie Varianten eines fremden Produkts lesen oder ändern will, dann wird das abgelehnt (wie alle Produktfunktionen in PROJ-10)

## Edge Cases
- **Grundpreis fehlt, Aufpreise da:** Ohne Grundpreis gibt es keinen Vorschlag; jede Variante braucht dann einen eigenen Preis.
- **Aufpreis negativ** (z. B. „Klein“ −2 €): erlaubt, solange der Preis jeder Variante im Bereich 0,50–10.000 € bleibt; sonst Hinweis an der Variante.
- **Wert umbenennen** („Sand“ → „Sandbeige“): Preis, Bestand, Foto und Artikelnummer bleiben erhalten (Umbenennen ist kein Entfernen).
- **Merkmal mit nur einem Wert** neben einem mit mehreren: erlaubt (z. B. „Material: Steinzeug“), ergibt keine zusätzlichen Kombinationen.
- **Nutzer:in wechselt in „Fotos“ die Reihenfolge:** Zuordnungen je Wert bleiben am Foto, nicht an der Position.
- **Entwurf mit halb ausgefüllter Tabelle, „Speichern und beenden“:** alles Eingetragene bleibt; beim Weitermachen öffnet sich die Tabelle (erste offene Seite).
- **Produkt mit Varianten in einer Kategorie ohne Füllmenge → Wechsel zu Lebensmitteln:** Rückfrage wie in PROJ-10; danach fehlt die Füllmenge je Variante und das Produkt wird Entwurf.
- **Sehr lange Variantennamen** (4 Merkmale): in Tabelle und Liste gekürzt mit „…“, vollständig beim Tippen bzw. als Tooltip.
- **Laden bietet später Versand an:** Das Standard-Paket fehlt wie in PROJ-10 („Versandangaben fehlen“); eigene Pakete bleiben freiwillig.
- **Bestellungen auf eine Variante, die danach entfernt wird:** erst mit PROJ-15/16 prüfbar; dort gilt: eine Variante mit Bestellungen wird beim Entfernen nur ausgeblendet, damit die Bestellung lesbar bleibt (siehe Open Questions).
- **Netzwerkfehler beim Speichern der Tabelle:** Hinweis, Eingaben bleiben auf dem Gerät erhalten; erneutes Speichern möglich.

## Technical Requirements (optional)
- Gleiche Regeln in Web, App und Datenbank (Grenzen für Preis, Bestand, Anzahl Merkmale/Werte/Varianten, Artikelnummer).
- Tabelle mit 100 Varianten bleibt flüssig bedienbar, auch am Handy.
- Sicherheit: nur die Inhaber:in des Ladens ändert Varianten; Kund:innen sehen nur aktive Varianten sichtbarer Produkte (ab PROJ-12).

## Open Questions
- [ ] Varianten mit Bestellungen entfernen: nur ausblenden statt löschen? → klären mit PROJ-15/16
- [ ] Eigener Alkoholgehalt je Variante (z. B. Likör in zwei Stärken)? Zum Start bleibt er eine Angabe des Produkts
- [ ] Vorschläge aus ähnlichen Produkten anderer Läden (Prototyp: „… und N ähnlichen Inseraten“), sobald es genug Produkte gibt?

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Aufbau genau wie im Prototyp: drei Seiten, bis 4 Merkmale, Aufpreise, Preis/Bestand/Artikelnummer/Aktiv je Variante | Gründerentscheidung; Design des Ablaufs bleibt durchgehend gleich | 2027-01-01 |
| Höchstens 100 Varianten, Hinweis ab 30 | Wie im Prototyp; hält Tabelle und Produktseite übersichtlich | 2027-01-01 |
| Foto je Wert eines Merkmals, aus den vorhandenen Produktfotos | Gründerentscheidung; deckt den häufigsten Fall (Farbe) ohne zusätzliches Hochladen | 2027-01-01 |
| Paket je Variante als „Standard-Paket + Abweichungen“ | Gründerentscheidung; genaue Versandkosten, ohne bei vielen Varianten alles einzeln einzugeben | 2027-01-01 |
| Nachträglich ändern mit Rückfrage; übrige Varianten behalten Preis und Bestand; neues/entferntes Merkmal bildet alles neu | Gründerentscheidung; sicher und verständlich | 2027-01-01 |
| Liste zeigt Gesamtbestand, Klick öffnet Bestand je Variante | Gründerentscheidung; Liste bleibt kompakt, schnelles Ändern bleibt möglich | 2027-01-01 |
| Füllmenge je Variante bei Lebensmitteln, Getränken, Naturkosmetik mit Grundpreis je Variante | Gründerentscheidung; Preisangabenverordnung verlangt den richtigen Grundpreis | 2027-01-01 |
| Artikelnummer freiwillig mit Vorschlag, eindeutig im Laden, bis 40 Zeichen | Vorschlag wie im Prototyp; Eindeutigkeit hilft später bei Kasse und Bestellungen | 2027-01-01 |
| Sammelbearbeitung: Preis wirkt auf alle Varianten, Bestand überspringt Produkte mit Varianten | Preis-Regeln lassen sich sinnvoll übertragen, ein Bestand für alle Varianten nicht | 2027-01-01 |
| Seite „Was kostet dein Produkt?“ liefert bei Varianten den Grundpreis, ohne Bestand | Reihenfolge des Ablaufs bleibt wie im Prototyp; Bestand gehört zur Variante | 2027-01-01 |

### Technical Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Drei neue Tabellen: Merkmale, Werte, Varianten; Produkt bekommt „hat Varianten“ | Feste Kennung je Variante für Warenkorb, Bestellungen und Kasse (PROJ-14/15/16/34) | 2027-01-01 |
| Varianten werden als gelöscht markiert statt entfernt | Bestellungen auf entfernte Varianten bleiben lesbar (beantwortet die offene Frage technisch vor) | 2027-01-01 |
| Preis je Variante immer gespeichert + Kennzeichen „selbst eingetragen“; Aufpreis-/Grundpreis-Änderung rechnet nur nicht selbst eingetragene neu | Checkout und Kasse lesen einen festen Preis; Aufpreise bleiben bequem | 2027-01-01 |
| Vorhandener Produktpreis = Grundpreis, Füllmenge und Paket des Produkts = Standard; Variante speichert nur Abweichungen (leer = Standard) | Keine doppelten Angaben; Produkte ohne Varianten bleiben unverändert | 2027-01-01 |
| Merkmale und Tabelle werden je als Ganzes gespeichert (mit Kennungen und Stand beim Öffnen), die Datenbank bildet die Varianten | Keine halbfertigen Zwischenstände; Umbenennen behält Preis, Bestand, Foto; „inzwischen geändert“ wie PROJ-10 | 2027-01-01 |
| Artikelnummer eindeutig je Laden unter nicht gelöschten Varianten (ohne Groß-/Kleinschreibung) | Produktregel der Spec; später eindeutig für Kasse und Bestellungen | 2027-01-01 |
| Vorschläge für Merkmale als feste Liste je Kategorie in `shared/products` | Schnell, kostenlos, gleich in Web und App; keine Datenbank nötig | 2027-01-01 |
| Neue kleine Funktion „Bestand einer Variante setzen“; Sammelbearbeitung erweitert die vorhandene Server-Aktion | Schnelles Ändern in der Liste wie beim Produktbestand; keine neue Sammel-Funktion in der Datenbank | 2027-01-01 |
| Handy: Karten je Variante statt Tabelle | Tabelle mit bis zu 7 Spalten passt nicht auf 375 px | 2027-01-01 |
| Keine neuen Pakete | Vorhandene Bausteine (shadcn/ui, dnd-kit, react-native-sortables, DHL-Rechenregel) reichen | 2027-01-01 |

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)

### Überblick
Varianten bauen auf dem vorhandenen Produkt aus PROJ-10 auf. Das Produkt bekommt einen Schalter „hat Varianten“. Merkmale, Werte und Varianten liegen in **drei neuen, kleinen Tabellen** direkt am Produkt. Wie in PROJ-10 ändern Web und App sie nur über **Datenbank-Funktionen**, die alle Regeln prüfen (Grenzen, Pflichtangaben, Inhaber:in, Sperre). Die Prüfregeln und die Vorschläge für Merkmale stehen in der gemeinsamen Datei für Web und App (`shared/products`). So gelten überall dieselben Grenzen und Texte. Gespeichert wird die ganze Varianten-Seite auf einmal. Einzelne Werte und Varianten behalten dabei ihre Kennung: Umbenennen verliert nichts, und spätere Bestellungen können sich auf eine Variante beziehen.

### A) Bildschirme und Bausteine

```
Ablauf „Produkt einstellen“ (Web /mein-laden/produkte/<id>/einstellen, App Vollbild)
+-- Seitenleiste: Fotos · Produktdaten · Varianten (neu) · Versand · Überprüfen
+-- Seite „Was kostet dein Produkt?“ (vorhanden)
|   bei Varianten: Titel „Grundpreis“, kein Bestandsfeld
+-- Seite „Gibt es dein Produkt in mehreren Ausführungen?“ (neu)
|   +-- zwei Auswahlkarten (Nein / Ja)
+-- Seite „Welche Ausführungen gibt es?“ (neu)
|   +-- Empfehlungskarte („Passt, weil …“, „Empfehlung übernehmen“)
|   +-- Schnell-Vorschläge („＋ Farbe“, „＋ Größe“ …)
|   +-- Merkmal-Karten (Name, Werte als Chips, „Ergibt N Varianten“, Menü)
|   |   +-- je Wert: Aufpreis (optional), „Foto wählen“ (Auswahl aus den Produktfotos)
|   +-- Fenster „Attribut hinzufügen/bearbeiten“ (Name, Werte, Vorschläge zum Antippen)
|   +-- Vorschau „N Varianten entstehen“ (+ Hinweis ab 30, Sperre über 100)
+-- Seite „Lege Preis und Bestand fest“ (neu)
|   +-- Leiste „Für alle setzen“ (Preis, Bestand, Anwenden)
|   +-- Tabelle (ab 768 px) bzw. Karten je Variante (Handy):
|   |   Variante · Preis · Bestand · [Füllmenge + Grundpreis] · Artikelnummer · Aktiv
|   |   gruppiert nach dem ersten Merkmal mit „Alle an/aus“
|   +-- Zusammenfassung („N Varianten · N aktiv · Preisspanne · Bestand · ⚠ ohne Bestand“)
+-- Seite „Wie wird es verschickt?“ (vorhanden, erweitert)
|   +-- Standard-Paket (vorhandener Assistent)
|   +-- Liste „Weicht eine Variante ab?“ → je Variante „Eigenes Paket“ mit demselben Assistenten
+-- Überprüfen, Vorschau, Fertig (vorhanden, erweitert)
    +-- Checkliste „N Varianten (N aktiv)“, Preis „ab …“
    +-- Vorschau: Werte antippen, Preis, Bestand und Foto wechseln

Editor „Produkt bearbeiten“ (/mein-laden/produkte/<id>/varianten, App Reiter „Produkte“)
+-- neue Karte „Varianten“ in der Kartenliste mit Kurzfassung und Warnpunkt
+-- Bereich: dieselben Bausteine wie im Ablauf (Merkmale + Tabelle), „Speichern“
+-- Rückfragen: „N Varianten werden entfernt“, „Alle Varianten werden neu gebildet“,
    Umstellen Ja ↔ Nein

Produktliste (/mein-laden/produkte, vorhanden, erweitert)
+-- Zeile/Kachel: „N Varianten“, „ab …“, Gesamtbestand, „N Varianten ausverkauft“
+-- Bestand antippen → kleines Fenster mit Zahlenfeld je aktiver Variante
+-- Sammelbearbeitung: Preis wirkt auf alle Varianten, Bestand überspringt mit Grund
```

**Wiederverwendet:** Seitenrahmen, Fußleiste und Seitenleiste des Ablaufs, Auswahlkarten, Chips, Versand-Assistent mit DHL-Rechenregel (PROJ-8), Zahlenfeld für den Bestand aus der Liste, Rückfrage-Fenster, Hinweis „inzwischen geändert“, Ziehen zum Sortieren (Web `@dnd-kit/react`, App `react-native-sortables`), shadcn-Bausteine (Dialog, Popover, Switch, Table, Tooltip).

### B) Daten

**Produkt** (vorhanden, ergänzt)
- neu: „hat Varianten“ (ja/nein, anfangs leer = noch nicht gefragt)
- Bei Varianten ist der vorhandene Preis der **Grundpreis**. Der vorhandene Bestand wird dann nicht genutzt.
- Füllmenge und Paket des Produkts sind bei Varianten der **Standard**, den die Varianten übernehmen.

**Merkmal** (neu, höchstens 4 je Produkt)
- Produkt, Name (1–30), Reihenfolge
- Kennzeichen „Fotos hängen an diesem Merkmal“ (höchstens ein Merkmal je Produkt)

**Wert** (neu)
- Merkmal, Name (1–30, im Merkmal eindeutig ohne Rücksicht auf Groß-/Kleinschreibung), Reihenfolge
- Aufpreis in Cent (darf negativ sein, freiwillig)
- Foto (Verweis auf ein Produktfoto, freiwillig; wird das Foto entfernt, wird das Feld leer)

**Variante** (neu, höchstens 100 je Produkt)
- Produkt, Kombination (je Merkmal genau ein Wert), aktiv ja/nein, „gelöscht am“
- Preis in Cent, immer ausgefüllt, plus Kennzeichen „Preis selbst eingetragen“
- Bestand (0–9.999)
- Artikelnummer (freiwillig, bis 40 Zeichen, eindeutig im Laden unter den nicht gelöschten Varianten)
- Füllmenge (nur bei Kategorien mit Füllmenge; leer = die des Produkts)
- eigenes Paket: Gewicht und Maße (alle leer = Standard-Paket)
- angelegt/geändert am

**Berechnet, nicht gespeichert:** Vorschlagspreis (Grundpreis + Aufpreise), Grundpreis je Variante (€/kg bzw. €/l), DHL-Stufe je Variante, Preisspanne, Gesamtbestand, „N ausverkauft“, „Ausverkauft“ für das ganze Produkt.

**Vorschläge für Merkmale und Werte:** feste Liste je Kategorie (und passend zum Material) in der gemeinsamen Datei für Web und App, nicht in der Datenbank.

**Öffentliche Leseschnittstelle** (vorhanden, erweitert für PROJ-12): liefert zusätzlich Merkmale, Werte und nur die **aktiven, nicht gelöschten** Varianten mit Preis, Verfügbarkeit und Foto je Wert. Artikelnummern und Pakete bleiben intern.

### C) Abläufe
1. **„Nein, nur eine Ausführung“:** Das Produkt speichert „hat Varianten: nein“. Alles läuft wie in PROJ-10.
2. **„Ja, mit Varianten“:** Das Produkt speichert „ja“. Die nächste Seite zeigt die Empfehlung aus der festen Liste.
3. **Merkmale speichern („Weiter“):** Das Gerät schickt die ganze Liste der Merkmale und Werte mit ihren Kennungen (neue ohne) und den Stand beim Öffnen. Die Datenbank:
   - prüft die Grenzen,
   - legt für neue Kombinationen Varianten an (Bestand 0, Vorschlagspreis, aktiv),
   - markiert Varianten entfernter Werte als gelöscht,
   - bildet bei einem neuen oder entfernten Merkmal alle Varianten neu (die alten werden als gelöscht markiert).

   Die Rückfragen dazu stellt das Gerät vorher.
4. **Tabelle speichern:** Preise, Bestände, Artikelnummern, Füllmengen und „aktiv“ aller Varianten gehen in einem Aufruf hin. Die Datenbank prüft alles und meldet doppelte Artikelnummern je Zeile zurück.
5. **Aufpreis oder Grundpreis ändern:** Die Datenbank rechnet alle Varianten ohne „Preis selbst eingetragen“ neu.
6. **Pakete je Variante:** werden mit der Versand-Seite gespeichert. Leere Maße bedeuten Standard-Paket.
7. **Veröffentlichen:** Die vorhandene Prüfung „vollständig“ verlangt bei Varianten:
   - mindestens 2 Varianten, davon mindestens eine aktiv,
   - bei jeder aktiven Variante Preis und Bestand,
   - bei Lebensmitteln und Getränken eine Füllmenge je aktiver Variante,
   - eine passende DHL-Größe je aktiver Variante, wenn der Laden nur Versand anbietet.
8. **Bestand in der Liste:** eine neue kleine Funktion „Bestand einer Variante setzen“, sofort wirksam, wie der Produktbestand.
9. **Sammelbearbeitung:** Die vorhandene Server-Aktion rechnet „Preis“ auch für alle Varianten (gemeinsame Rechenregel), überspringt bei „Bestand“ Produkte mit Varianten und merkt sich für „Rückgängig“ die alten Variantenpreise.
10. **Duplizieren:** Die vorhandene Funktion kopiert Merkmale, Werte (mit Zuordnung zu den kopierten Fotos), Varianten mit Bestand 1 und ohne Artikelnummer sowie die eigenen Pakete.
11. **Umstellen Ja → Nein im Editor:** Alle Varianten werden als gelöscht markiert, Merkmale und Werte entfernt. Preis und Bestand des Produkts sind danach wieder Pflicht.
12. **Zahlen für „Heute“ und die Liste:** Die vorhandene Zählung „ausverkauft“ zählt ein Produkt mit Varianten erst, wenn alle aktiven Varianten 0 haben.
13. **Sperre und Löschen:** Die vorhandenen Prüfungen gelten unverändert. Ein gelöschtes Produkt nimmt seine Varianten mit (unsichtbar für alle).

### D) Technische Entscheidungen (warum)
- **Eigene Tabellen statt einer langen Liste im Produkt:** Warenkorb, Bestellungen und Kasse (PROJ-14/15/16/34) brauchen später eine feste Kennung je Variante, auf die sie zeigen und deren Bestand sie verringern können. Das geht sauber nur mit eigenen Einträgen.
- **Gelöscht markieren statt entfernen:** wie beim Produkt. Eine Bestellung auf „Blau · Groß“ bleibt lesbar, auch wenn die Verkäufer:in „Blau“ später entfernt.
- **Preis je Variante immer gespeichert:** Kasse und Checkout lesen einen festen Preis und rechnen nichts nach. Das Kennzeichen „selbst eingetragen“ sorgt dafür, dass Aufpreis-Änderungen nur die Vorschläge anpassen.
- **Ganze Seite auf einmal speichern:** Die Verkäufer:in baut Merkmale in Ruhe um, und die Datenbank bildet die Varianten in einem Schritt. So entstehen keine halbfertigen Zwischenstände, etwa wenn die Verbindung abbricht.
- **Grenzen an drei Stellen (Gerät, gemeinsame Datei, Datenbank):** wie in PROJ-10. Das Gerät zeigt sofort Hinweise, die Datenbank verhindert Umgehen.
- **Vorschläge als feste Liste:** zum Start ohne Datenbank und ohne KI. Sie sind schnell, kostenlos und lassen sich leicht pflegen. Vorschläge aus ähnlichen Produkten folgen später (siehe Open Questions).
- **Handy: Karten statt Tabelle:** Fünf bis sieben Spalten passen nicht auf 375 px. Jede Variante wird eine kompakte Karte mit denselben Feldern.
- **Neue Tabellen mit eigenen Zugriffsregeln:** Die Inhaber:in liest nur ihre eigenen Merkmale, Werte und Varianten, Admins lesen alle. Ändern geht nur über die Datenbank-Funktionen. Kund:innen lesen nur über die Leseschnittstelle. **Diese neuen Zugriffsregeln brauchen deine Zustimmung**, bestehende Regeln ändern sich nicht.

### E) Pakete
Keine neuen Pakete. Alles Nötige ist vorhanden: shadcn/ui, `@dnd-kit/react`, `react-native-sortables` und die DHL-Rechenregel aus PROJ-8.

### F) Arbeitspakete
1. **/frontend (Web):**
   - die drei neuen Seiten im Ablauf, Grundpreis-Seite, Versand mit Abweichungen, Überprüfen und Vorschau
   - Karte und Bereich „Varianten“ im Editor
   - Produktliste mit Bestand je Variante, Sammelbearbeitung
2. **/frontend (App):** dieselben Seiten, der Editor-Bereich und die Liste in Expo
3. **/backend:**
   - drei Tabellen mit Zugriffsregeln (**braucht deine Zustimmung**)
   - Speichern von Merkmalen und Tabelle, Bestand je Variante
   - erweiterte Prüfung „vollständig“, Duplizieren, Zählungen und Leseschnittstelle
   - gemeinsame Regeln und Vorschläge in `shared/products` mit Tests

### G) Manuelle Schritte für den Gründer
- Die Datenbank-Änderung mit den neuen Zugriffsregeln bestätigst du wie bisher. Was der Verbindungsweg ablehnt, führst du im SQL-Editor aus.
- Die Liste der Vorschläge je Kategorie kannst du nach dem ersten Bau ansehen und ergänzen, Programmieren ist dafür nicht nötig.

## Implementation Notes (Frontend, Web) – 2027-01-01

**Gebaut (Web, noch ohne Datenbank-Anschluss):**
- **Gemeinsame Regeln** `shared/products/variants.ts`: Grenzen (4 Attribute, 20 Werte je Attribut, 2–100 Varianten, Hinweis ab 30, Namen bis 30 Zeichen, Artikelnummer bis 40), Kombinationen, Vorschlagspreis (Basispreis + Aufpreise), „ab“-Preis und Spanne, Füllmenge und Grundpreis je Variante, Vorschlag für Artikelnummern, Vorschläge und Empfehlung nach Kategorie und Stichwörtern (aus dem Prototyp, auf alle Gewerke erweitert). Prüfregeln in `shared/products/schemas.ts` (Seiten `ausfuehrungen`, `merkmale`, `varianten`, Versand mit `variantParcels`). `product.ts`: Typen, Abschnitt „Varianten“, Bestand = Summe der aktiven Varianten, „Ausverkauft“ erst bei allen 0, Pflichtangaben zum Veröffentlichen.
- **Ablauf** (`flow/variant-steps.tsx`): „Gibt es dein Produkt in mehreren Ausführungen?“; „Welche Ausführungen gibt es?“ mit Empfehlungskarte, „Schnell hinzufügen“, Attribut-Karten (Bearbeiten, Menü mit Fotos zuordnen, Nach oben/unten, Entfernen), Fenster „Attribut hinzufügen/bearbeiten“ (Vorschläge zum Antippen, eigene Werte mit Enter oder Komma, „Alle auswählen“, Liste „Deine Werte“ zum Umbenennen und Sortieren, „Ergibt N Varianten“), Fenster „Fotos zu …“, Vorschau „N Varianten entstehen“ mit Hinweisen; „Lege Preis und Bestand fest“ mit Zusammenfassung, aufklappbarem „Preise und Bestand schneller festlegen“ (Aufpreise, Für alle setzen), Tabelle ab 768 px bzw. Karten am Handy, Gruppen mit „Alle an/aus“, Bestand per Mausrad.
- **Vorhandene Seiten erweitert:** Preis-Seite wird bei Varianten zu „Was ist der Basispreis?“ ohne Bestand; Versand mit Liste „Weicht eine Variante ab?“ und eigenem Paket je Variante (gleicher Assistent); Überprüfen, Karte, Fertig-Seite und Vorschau (Werte wählbar, Preis, Verfügbarkeit, Foto, Füllmenge wechseln).
- **Editor:** Bereiche „Varianten“ (fragt zuerst Ja/Nein) und „Preise und Bestand der Varianten“, Preis-Bereich heißt bei Varianten „Basispreis“; Rückfragen bei Umstellen Ja ↔ Nein, beim Entfernen von Werten („N Varianten werden entfernt“) und bei neuen/entfernten Attributen.
- **Produktliste:** „ab“-Preis, „N Varianten“, „N Varianten ausverkauft“, Gesamtbestand; Klick darauf öffnet den Bestand je aktiver Variante (sofort gespeichert). Sammelbearbeitung: Preis gilt mit derselben Regel für jede Variante (Vorschau als „ab“-Preis, „Rückgängig“ stellt die alten Variantenpreise wieder her), Bestand überspringt Produkte mit Varianten.
- **App:** unverändert; die gemeinsamen Regeln blenden den Abschnitt „Varianten“ dort aus, bis die App ihn kennt (`flowSteps(…, variants)` ohne dritten Wert, `editorAreas(…, false)`).
- Unit-Tests `shared/products/variants.test.ts` (15); alle 378 Unit-Tests bestanden; Typprüfung und Lint sauber (Web und App).

**Vertrag für /backend:**
- Zeilen von `product_list`/`product_state` liefern zusätzlich `has_variants`, `options` (id, name, photos, values: id, name, surcharge_cents, image_id – in Reihenfolge) und `variants` (nicht gelöschte: id, value_ids je Attribut in Reihenfolge, price_cents, price_custom, stock, sku, active, quantity_amount, weight_g, length_cm, width_cm, height_cm).
- `product_save` mit den Seiten `ausfuehrungen` ({hasVariants}), `merkmale` ({options: id|null, name, photos, values: id|null, name, imageId}) – bildet die Varianten, neue mit Bestand leer (Entwurf) bzw. 0 (veröffentlicht), Preis aus Basispreis + Aufpreisen; neues/entferntes Attribut bildet alle neu und macht ein veröffentlichtes Produkt zum Entwurf –, `varianten` ({surcharges: valueId, cents}, {variants: id, priceCents|null = Vorschlag, stock, sku, active, quantityAmount}) und `versand` mit `variantParcels`. Bei Änderung des Basispreises oder der Aufpreise werden nicht selbst eingetragene Preise neu berechnet.
- Neu: `product_set_variant_stock(p_variant_id, p_stock)`. Ablehnung doppelter Artikelnummern im Laden als Wort `sku_taken` (Text dafür ist schon eingebaut).
- `product_publish`, `product_duplicate`, Zählungen (`shop_product_counts`) und `public_product` wie im Tech Design.

**Abweichungen:**
- „Basispreis“ statt „Grundpreis“ für den Preis, aus dem sich die Varianten ergeben (wie im Prototyp); „Grundpreis“ bleibt der gesetzliche Preis je kg/l.
- Aufpreise stehen (wie im Prototyp) auf der Tabellen-Seite unter „Preise und Bestand schneller festlegen“, nicht bei den Werten.
- Artikelnummer: der Vorschlag steht grau im Feld und wird nur gespeichert, wenn die Verkäufer:in etwas einträgt – so können zwei Produkte mit ähnlichem Namen nicht ungewollt dieselbe Nummer bekommen.
- Werte lassen sich im Fenster „Attribut bearbeiten“ mit Pfeilen sortieren (kein Ziehen).

**Noch nicht prüfbar:** Speichern der neuen Seiten und die Tabelle mit echten Varianten (braucht /backend). Angesehen im Browser (Computer und Handy, nur ansehen): Frage-Seite im Ablauf und im Editor, Attribut-Seite mit Empfehlung, Fenster und Vorschau.

## Implementation Notes (Backend) – 2027-01-01

**Migration:** `supabase/migrations/20270101100000_product_variants.sql`, eingespielt im Test-Projekt (in drei Schritten: Grundlage, Korrektur der Listen-Schleifen, Artikelnummern zuerst prüfen; die Datei enthält den Endstand).

**Daten:**
- `products.has_variants` (null = nicht gefragt, false = eine Ausführung, true = Varianten; dann ist `price_cents` der Basispreis und `stock` ungenutzt).
- `product_options` (höchstens 4, Reihenfolge, `photos` = Werte tragen Fotos), `product_option_values` (höchstens 20 je Attribut, Reihenfolge, Aufpreis, Foto; wird das Foto gelöscht, bleibt der Wert ohne Foto), `product_variants` (`value_ids` je Attribut in Reihenfolge, Preis immer gespeichert + `price_custom`, Bestand, Artikelnummer, aktiv, Füllmenge, eigenes Paket, `deleted_at`).
- Eindeutig: dieselbe Kombination nur einmal je Produkt; Artikelnummer nur einmal je Laden (ohne Groß/Klein, nur nicht gelöschte Varianten). Dafür steht `shop_id` auch an der Variante.
- Zugriffsregeln (vom Gründer freigegeben 2027-01-01): Lesen nur Verkäufer:in mit aktivem Zugang und Admins; Schreiben nur über die `product_*`-Funktionen.

**Funktionen:**
- `product_row`/`product_step_values` liefern die Varianten in den Formen von `ProductRow` bzw. `stepBase` (Konflikterkennung auch für die neuen Seiten und das Paket je Variante). Geräte ohne `variantParcels` (ältere App) speichern den Versand weiter ohne Konflikt und ohne die Pakete der Varianten zu ändern.
- `product_save`: neue Seiten `ausfuehrungen`, `merkmale`, `varianten`; `versand` mit `variantParcels`; `preis` rechnet Vorschlagspreise neu. „Keine Varianten mehr“ markiert die Varianten als gelöscht und macht ein veröffentlichtes Produkt zum Entwurf auf der Preis-Seite. Neuer Wert bei veröffentlichtem Produkt: Bestand 0; neues/entferntes Attribut: alle neu mit leerem Bestand, Entwurf. Umsortieren behält die Varianten. Fällt ein Vorschlagspreis unter 0,50 €, bleibt er leer; bei veröffentlichten Produkten wird das abgelehnt (`required`).
- `product_complete` prüft die Varianten wie `variantsMissing`; neu `product_set_variant_stock`; `product_duplicate` kopiert Attribute, Werte (mit den Foto-Kopien), Varianten (Bestand 1, ohne Artikelnummer) und eigene Pakete; `product_delete` markiert die Varianten mit; `shop_product_counts` zählt „ausverkauft“ erst, wenn keine aktive Variante Bestand hat; `public_product` zeigt Attribute und aktive Varianten ohne Artikelnummer, Aufpreis und Paket.
- Artikelnummern werden vor dem Schreiben gegen den Laden geprüft (`sku_taken`) und innerhalb des Produkts erst geleert, damit zwei Varianten ihre Nummern tauschen können.

**Tests:** `src/lib/products/variants.db.test.ts` (11 Tests, Testprojekt, `DB_TESTS=1`): Bilden, Tabelle, Preisregeln, Konflikte, Prüfungen in der Datenbank, Artikelnummern, Veröffentlichen und Ausverkauft-Zählung, Änderungen an veröffentlichten Produkten, Abschalten, Pakete, Kopieren, öffentliche Sicht und Zugriff. PROJ-10-Tests (14) laufen weiter. Supabase-Hinweise: nichts Neues.

**Offen für später:** Die App (Expo) blendet Varianten noch aus (Gating in `flowSteps`), Umbau folgt. Gleichzeitiges Speichern derselben Artikelnummer in zwei Produkten im selben Augenblick wird von der Datenbank sicher verhindert, zeigt dann aber nur „Das hat nicht geklappt“.

## Implementation Notes (Fehlerbehebung nach /qa, Web und App) – 2027-01-01

**Web:**
- BUG-2: Im Editor steht unter „Varianten“ der Link „Auf eine Ausführung umstellen“. Er öffnet den versteckten Bereich `ausfuehrungen` (`areaAllowed` in `shared/products/areas.ts`) mit der bekannten Frage und Rückfrage. Danach wird das Produkt ein Entwurf. Preis und Bestand von vorher bleiben erhalten, „Produkt einstellen“ öffnet an der ersten fehlenden Stelle (sind beide da: „Überprüfen“, wo Preis und Bestand zur Kontrolle stehen).
- BUG-3: In „Überprüfen“ prüfen Preis und Bestand jeweils nur ihre eigene Angabe.
- BUG-4 und BUG-7: „Standard-Paket verwenden“ gibt es auch am Handy (kurz „Standard“, für Bildschirmleser „Standard-Paket verwenden“). Der Knopf schaltet „Speichern“ im Editor frei (`data-changes`).
- BUG-5: Nach dem Speichern neuer Werte merkt sich der Browser für diese Sitzung die neuen Varianten (`flow/new-variants.ts`, sessionStorage). Die Tabelle markiert sie mit „neu“, bis sie gespeichert wird. Ohne Datenbank-Änderung.
- BUG-6: Der Aufklapp-Bereich „Preise und Bestand schneller festlegen“ hat eine feste ID statt einer erzeugten (die Server und Browser manchmal unterschiedlich vergaben).
- BUG-8: Die Vorschau der Sammelbearbeitung zeigt die Spanne („24,90 € – 30,90 € → 27,39 € – 33,99 €“).
- BUG-9: Die Felder am Handy heißen mit der Variante („Artikelnummer Blau · Klein“, ebenso Füllmenge). Das Artikelnummer-Feld nimmt höchstens 40 Zeichen.
- BUG-10: Einheitlich „Attribut“ in der Oberfläche (Foto-Hinweis).
- BUG-11: Die Attribut-Karte zeigt „N Werte · …“.

**App (BUG-1):**
- Abschnitt „Varianten“ im Ablauf und im Editor (`mobile/src/components/products/variant-steps.tsx`): Frage mit Rückfragen, Attribute mit Empfehlung, Schnell-Vorschlägen, Bearbeiten auf der Seite (Name, Vorschläge, eigene Werte mit Fertig oder Komma, Reihenfolge mit Pfeilen), Fotos je Wert aus den Produktfotos, Vorschau „Ergibt N Varianten“; Tabelle als Karten mit Aktiv-Schalter, Preis (Vorschlag grau), Bestand, Füllmenge, Artikelnummer, Aufpreisen und „Für alle setzen“, „neu“-Markierung.
- Preis-Seite als „Basispreis“ ohne Bestand; Versand mit Standard-Paket und eigenem Paket je Variante; „Überprüfen“, Karte und Fertig-Seite mit Varianten; Vorschau mit wählbaren Werten (Preis, Verfügbarkeit, Foto, Füllmenge).
- Liste: „ab“-Preis, „N Varianten“, Gesamtbestand; Tippen öffnet den Bestand je aktiver Variante (sofort gespeichert), „N Varianten ausverkauft“.
- Editor: Bereiche „Varianten“ und „Preise und Bestand der Varianten“, Kurzfassungen wie im Web, „Auf eine Ausführung umstellen“.
- Wird ein Produkt beim Speichern im Editor zum Entwurf, öffnet die App danach wirklich „Produkt einstellen“ (vorher landete man auf Expo Web nur in der Liste, weil der zweite Sprung zu früh kam).
- Bausteine der Frage-Seiten liegen jetzt in `mobile/src/components/products/blocks.tsx`.
- Abweichung App: Attribute und Fotos werden auf der Seite selbst bearbeitet (kein eigenes Fenster), wie die übrigen App-Seiten.

**Tests:** Web `tests/PROJ-11-produktvarianten.spec.ts`: die Tests der behobenen Fehler sind normale Tests. App `tests/app/PROJ-11-produktvarianten.spec.ts` (neu, 2 Abläufe). Stand 2027-01-01: Web 45 bestanden, 3 übersprungen (nur Computer); App 37 von 37 bestanden. Die PROJ-10-Tests (Web und App) beantworten die neue Frage.

## QA Test Results

### Zweite Runde (nach der Fehlerbehebung 78c8454) – 2027-01-01

**Browser:** Chrome (Computer) und Safari auf dem iPhone (WebKit); App über Expo Web (Handy-Größe). Firefox nicht installiert.

**Ergebnis der Fehler aus Runde 1:** alle 11 behoben und geprüft (BUG-1 bis BUG-11, siehe unten). Die Tests dazu sind jetzt normale Tests.

**Automatische Tests**
- `npm test`: 390 bestanden, 56 übersprungen (neu: `shared/products/areas.test.ts` für `areaAllowed`, Bereiche und Titel; `src/components/products/flow/new-variants.test.ts` für die „neu“-Markierung inkl. kaputter Daten und ohne Speicher). Mit `DB_TESTS=1`: alle Datenbank-Tests bestanden.
- PROJ-11 Web (Chrome und Safari): 45 bestanden, 3 übersprungen (nur Computer).
- Alle Web-Tests (446): 377 bestanden, 53 übersprungen, 9 fehlgeschlagen, 7 nicht gelaufen. Nach Wiederholung bestehen 6 der 9 (Wackler bei hoher Rechnerlast: PROJ-9 Breiten, PROJ-10 Tags und Liste, PROJ-11 Tabelle und Artikelnummer in Safari, PROJ-7 Highlights). **3 bleiben, alle außerhalb von PROJ-11** (kein Commit seit der ersten QA hat Anmeldung oder Konto geändert):
  - PROJ-2 „Zwei-Faktor ausschalten“: Der Test sucht „Ausschalten“, in den Kontoeinstellungen heißt der Knopf inzwischen „Bearbeiten“ (PROJ-53). Test veraltet.
  - PROJ-4 „Konto ohne Admin-Rolle“ (Safari): bleibt auf der Anmeldeseite ohne Hinweis „kein-zugang“.
  - PROJ-5 „Konto löschen“ (Safari): Nach dem Löschen landet man auf „Anmelden“ statt auf der Startseite mit Bestätigung (die Seite lädt neu, bevor die Weiterleitung greift; gehört zu PROJ-53).
  - Empfehlung: in `/qa PROJ-53` prüfen und beheben.
- Alle App-Tests (37): bestanden (3 erst im zweiten Lauf; der erste Lauf litt unter einem fremden Chrome-Prozess mit fast 3 Prozessorkernen Last).
- Lint: keine Fehler (2 alte Warnungen in `setting-rows.tsx` und `use-toast.ts`). Typprüfung Web und App: sauber.

**Sicherheit:** Seit der ersten QA keine Änderung an Datenbank, Zugriffsregeln oder Schnittstellen (geprüft per `git diff 57f4bdf..HEAD`). Die App nutzt dieselben geprüften Funktionen wie das Web. Die „neu“-Markierung speichert nur Varianten-IDs im Browser-Sitzungsspeicher bzw. im Speicher der App. Ergebnis der ersten Runde gilt weiter: bestanden.

**Außerdem in dieser Runde geprüft:** Status-Punkte in der Produktliste (Web und App, Designänderung vom 2027-01-01): Online grün, Bereit Tealy, Entwurf orange, Ausverkauft rot, Ausgeblendet grau; bei 390 und 1440 px und in der App angesehen.

**Neue Funde (alle niedrig)**

#### BUG-12: Zweiter neuer Wert vor dem Speichern der Tabelle nimmt den ersten Varianten die „neu“-Markierung
- **Severity:** Low
- **Schritte:** 1. Veröffentlichtes Produkt: Wert „Grün“ hinzufügen, speichern. 2. Ohne die Tabelle zu speichern, Wert „Rot“ hinzufügen, speichern. 3. Tabelle öffnen.
- **Erwartet:** Grün- und Rot-Varianten sind „neu“.
- **Tatsächlich:** Nur die Rot-Varianten (die Merkliste wird ersetzt statt ergänzt; Web und App). Unit-Test hält das Verhalten fest.
- **Priorität:** Nice to have

#### BUG-13: App-Liste zählt „Bereit“-Produkte als „online“
- **Severity:** Low (schon in PROJ-10 so, Web und App nutzen `productTotals`)
- **Tatsächlich:** Laden nicht veröffentlicht: Kopf zeigt „1 online“, die Zeile „Bereit“.
- **Priorität:** Nice to have

#### BUG-14: App-Liste: „12 insgesamt“ und „1 Variante ausverkauft“ brechen eng um
- **Severity:** Low (Optik)
- **Priorität:** Nice to have

#### BUG-15: App-Liste: Bestand je Variante mit Plus/Minus-Knöpfen
- **Severity:** Low
- **Tatsächlich:** Die Zahlenfelder der App haben „−“ und „+“ (wie der Bestand ohne Varianten in der App seit PROJ-10). Der Gründer hatte entschieden: „Der Bestand soll keinen plus- und minus-button haben.“ Im Web ist das so umgesetzt.
- **Priorität:** Mit dem Gründer klären (gilt die Entscheidung auch für die App?)

#### BUG-16: App: „Zurück“ auf „Überprüfen“ führt zur Liste, wenn der Entwurf direkt dort geöffnet wurde
- **Severity:** Low (schon in PROJ-10 so)
- **Priorität:** Nice to have

**Summary Runde 2:** Alle Akzeptanzkriterien bestanden (auch Web und App). Bugs offen: 5, alle niedrig (0 kritisch, 0 hoch, 0 mittel). Sicherheit bestanden. **Bereit für die Veröffentlichung: JA.**

### Erste Runde

**Getestet:** 2027-01-01
**App-URL:** http://localhost:3000 (Testprojekt `qtmkqdovskvviccecucg`)
**Tester:** QA Engineer (KI)
**Browser:** Chrome (Computer, 1440 px) und Safari auf dem iPhone (WebKit, iPhone 13). Breiten 375, 768 und 1440 px geprüft. Firefox ist nicht installiert und nicht getestet.
**Automatische Tests:** `tests/PROJ-11-produktvarianten.spec.ts` mit 24 Tests (davon 7 für bekannte Fehler: BUG-2 bis BUG-8). Bekannte Fehler stehen als `test.fail`/`test.fixme` darin: sie melden sich, sobald ein Fehler behoben ist, und werden dann zu normalen Tests.

### Acceptance Criteria Status

#### Abschnitt und erste Frage
- [x] Seitenleiste „Fotos · Produktdaten · Varianten · Versand · Überprüfen“, Kurzfassung „Keine Varianten“ / „N Varianten“
- [x] „Weiter“ erst nach der Wahl, Erklärtext
- [x] „Nein, nur eine Ausführung“ geht weiter wie in PROJ-10
- [x] „Ja, mit Varianten“ öffnet „Welche Ausführungen gibt es?“

#### Merkmale und Werte
- [x] Empfehlung passend zu Kategorie und Material, „Empfehlung übernehmen“, danach anpassbar
- [x] Attribut anlegen mit Vorschlägen sowie eigenen Werten per Enter und Komma; „Ergibt N Varianten“
- [ ] Kleinigkeit: Die Karte zeigt die Werte als Liste statt „N Werte“ (BUG-11)
- [x] Höchstens 4 Attribute, mit Hinweis
- [x] Doppelte Attribute und Werte werden abgelehnt (Groß-/Kleinschreibung egal)
- [x] Leere Namen, Namen über 30 Zeichen und „< > #“ werden abgelehnt, mit Hinweis
- [x] Ab 30 Varianten Hinweis; über 100 ist „Weiter“ aus mit „Höchstens 100 Varianten“
- [x] Vorschau zeigt 8 Varianten und „+N weitere“
- [x] „Weiter“ aus, solange kein Attribut 2 Werte hat
- [x] Reihenfolge von Attributen und Werten wird übernommen (Pfeile statt Ziehen, wie in der Umsetzung festgehalten)

#### Foto je Wert
- [x] Foto aus den Produktfotos wählen, Vorschaubild am Wert
- [x] Zweites Attribut: Rückfrage mit dem Hinweistext, danach sind die Zuordnungen weg
- [x] Entferntes Foto: Der Wert hat danach kein Foto mehr (Datenbank setzt die Zuordnung auf leer, DB-Test)

#### Preis und Bestand je Variante
- [x] Spalten und Gruppierung nach dem ersten Attribut („Farbe: Blau · 2 Varianten · Alle an/aus“)
- [x] Aufpreis ergibt einen grauen Vorschlag; ein eigener Preis überschreibt ihn
- [x] „Für alle setzen“ mit Hinweis
- [x] Ohne Bestand markiert, „⚠ N ohne Bestand“, „Weiter“ aus
- [x] Zusammenfassung „N Varianten · N aktiv · Spanne · Bestand gesamt“
- [x] Preise und Bestände außerhalb der Regeln werden abgelehnt, mit Hinweis
- [x] Ausgeschaltete Variante sehen Kund:innen nicht; Preis und Bestand bleiben gespeichert
- [x] Alle aus: „Mindestens eine Variante muss aktiv sein.“
- [x] Artikelnummer: Vorschlag (als grauer Platzhalter, wie in der Umsetzung festgehalten); dieselbe Nummer in einem anderen Produkt wird abgelehnt. Der Text lautet „Eine dieser Artikelnummern gibt es in deinem Laden schon. Bitte wähle eine andere.“
- [ ] BUG-9: Am Handy heißen die Felder nur „Artikelnummer“, ohne den Namen der Variante

#### Füllmenge je Variante
- [x] Spalte „Füllmenge“, vorbelegt mit der Füllmenge des Produkts
- [x] Grundpreis je Variante in der Tabelle und in „Überprüfen“
- [x] Pflicht bei Lebensmitteln (DB-Test und Tabelle)

#### Versand (Paket je Variante)
- [x] Zuerst das Standard-Paket, darunter „Alle Varianten nutzen dieses Paket. Weicht eine Variante ab?“
- [x] Eigenes Paket mit eigener DHL-Stufe und eigenem Preis
- [x] Zu groß: Hinweis; nur Versand: „Weiter“ aus (DB-Test `too_big`)
- [ ] BUG-7: „Standard-Paket verwenden“ im Editor lässt sich nicht speichern („Speichern“ bleibt grau)
- [ ] BUG-4: Am Handy fehlt „Standard-Paket verwenden“ ganz

#### Überprüfen, Vorschau und Fertig
- [x] Checkliste „N Varianten (N aktiv)“, „ab“-Preis; die Karte zeigt „ab … · N Varianten“
- [ ] BUG-3: Fehlt nur der Bestand, steht beim Preis fälschlich „fehlt“
- [x] Vorschau: Werte antippen wechselt Preis und Verfügbarkeit
- [x] Fertig: „… in N Varianten bestellbar“

#### Editor
- [x] Bereich „Varianten“ mit Kurzfassung; Änderungen lassen sich speichern
- [x] Wert entfernen: Rückfrage „N Varianten werden entfernt“; die anderen behalten Preis und Bestand
- [x] Neuer Wert: neue Varianten mit Bestand 0, Vorschlagspreis und aktiv
- [ ] BUG-5: Neue Varianten sind in der Tabelle nicht als „neu“ markiert
- [x] Neues oder entferntes Attribut: Rückfrage, danach Entwurf
- [x] Umstellen auf „Ja, mit Varianten“ (Preis wird Basispreis)
- [ ] BUG-2: Umstellen auf „Nein, nur eine Ausführung“ ist im Editor nicht möglich
- [x] Zwei Geräte: „Das Produkt wurde inzwischen geändert …“, nichts wird überschrieben

#### Produktliste und Sammelbearbeitung
- [x] „N Varianten“, „ab“-Preis, Gesamtbestand der aktiven Varianten
- [x] Bestand je Variante im kleinen Fenster, speichert sofort
- [x] „N Varianten ausverkauft“; ausverkauft erst, wenn alle aktiven Varianten 0 haben; „Heute“ zählt es dann
- [x] Sammel-Preis +10 % ändert den Basispreis und jede Variante; „Rückgängig“ stellt alles wieder her
- [ ] BUG-8: Die Vorschau zeigt „ab 24,90 € → ab 27,39 €“ statt der Spanne „24,90 € – 30,90 € → 27,39 € – 33,99 €“
- [x] Sammel-Bestand überspringt Produkte mit Varianten mit dem Grund „Varianten: Bestand je Variante ändern“
- [x] Duplizieren: Attribute, Werte, Fotos je Wert und Preise werden übernommen; Bestand 1, ohne Artikelnummern

#### Zugang und Sperre
- [x] Gesperrter Laden: nur ansehen; Kund:innen sehen nichts
- [x] Fremde Verkäufer:in kann Varianten weder lesen noch ändern

#### Web und App
- [ ] BUG-1: Die App (Expo) unterstützt Varianten noch nicht (siehe unten)

### Edge Cases Status
- [x] Ohne Basispreis gibt es keinen Vorschlag; jede Variante braucht einen eigenen Preis (DB-Test)
- [x] Negativer Aufpreis ist erlaubt, solange der Preis im erlaubten Bereich bleibt; sonst Hinweis (Tabelle)
- [x] Wert umbenennen behält Preis, Bestand, Foto und Artikelnummer (DB-Test)
- [x] Attribut mit nur einem Wert neben einem mit mehreren ist erlaubt
- [x] Foto-Reihenfolge ändern: Die Zuordnung bleibt am Foto (Zuordnung über die Foto-ID)
- [x] „Speichern und beenden“ mit halber Tabelle: Eingaben bleiben, beim Weitermachen öffnet die Tabelle
- [x] Wechsel zu Lebensmitteln macht ein Produkt mit Varianten zum Entwurf (DB-Test)
- [x] Lange Variantennamen werden mit „…“ gekürzt, ohne seitliches Scrollen bei 375 px
- [x] Laden bietet später Versand an: Das Standard-Paket fehlt, eigene Pakete bleiben freiwillig
- [ ] Bestellungen auf entfernte Varianten: erst mit PROJ-15/16 prüfbar
- [x] Netzwerkfehler beim Speichern: Hinweis, die Eingaben bleiben (gleiches Verhalten wie PROJ-10)

### Security Audit Results
- [x] Anmeldung: Ohne Anmeldung kein Zugriff auf Editor und Ablauf; die Seiten leiten zur Anmeldung um
- [x] Berechtigung: Die Tabellen `product_options`, `product_option_values` und `product_variants` lesen nur die Besitzer:in mit aktivem Zugang und Admins. Andere Verkäufer:innen und Besucher:innen bekommen 0 Zeilen (DB-Test und E2E)
- [x] Direktes Schreiben in die Tabellen wird abgelehnt. Änderungen gehen nur über die geprüften Funktionen; `product_set_variant_stock` auf ein fremdes Produkt ergibt `not_found`
- [x] Öffentliche Sicht (`public_product`) zeigt keine Artikelnummern, Aufpreise und Pakete; ausgeschaltete Varianten fehlen
- [x] Eingaben: „< > #“ in Attribut- und Wertnamen werden abgelehnt (Oberfläche und Datenbank); Artikelnummern nur mit erlaubten Zeichen; Werte-IDs werden auf das UUID-Format geprüft; Preise, Bestände und Anzahlen sind in der Datenbank begrenzt (höchstens 4 Attribute und 100 Varianten)
- [x] Artikelnummern sind in der Datenbank je Laden eindeutig, auch bei gleichzeitigem Speichern
- [x] Ein gesperrter Laden kann nichts ändern (die Funktionen prüfen den aktiven Zugang)
- [x] Supabase-Hinweise (Advisors): nichts Neues
- [x] Keine Schlüssel oder fremden Daten in Antworten oder in der Konsole
- Keine eigene Begrenzung der Anfragen pro Minute (Rate Limiting), wie in PROJ-10; nur angemeldete Verkäufer:innen für ihren eigenen Laden

### Regression
- `npm test`: 378 bestanden, 56 übersprungen (die Datenbank-Tests laufen nur mit `DB_TESTS=1`). Mit `DB_TESTS=1`: PROJ-11 11/11 und PROJ-10 14/14 bestanden.
- `npm run test:e2e` (alle Features): 446 Tests in Chrome und Safari (iPhone): 370 bestanden, 56 übersprungen, 15 fehlgeschlagen, 5 nicht gelaufen. Die 15 Fehlschläge einzeln geprüft:
  - **6 durch die neue Seite „Varianten“** (PROJ-10: Ablauf, Getränk mit Alkohol, Laden nur mit Abholung, je Chrome und Safari). Die Tests kannten die neue Frage und den Abschnitt noch nicht. Der Test wurde angepasst (Hilfsfunktion `passNoVariants`, Seitenleiste mit „Varianten“, Schrittzähler). Danach bestehen alle 6. Kein Fehler in der App.
  - **5 Wackler**, die beim zweiten Lauf bestehen: PROJ-7 gleichzeitig auf zwei Geräten, PROJ-10 Tags, PROJ-11 Tabelle (Safari), PROJ-4 falsche Zugangsdaten, PROJ-5 Konto löschen; außerdem PROJ-7 Veröffentlichen in Safari im dritten Lauf.
  - **PROJ-2 Registrierung (Safari)** schlägt wiederholt fehl: Safari verliert die Eingabe der E-Mail-Adresse, bevor die Seite bereit ist (Timing im Test, wie schon bei PROJ-8 mit Wiederholung gelöst). Nicht durch PROJ-11 verursacht; der Test sollte die Eingabe wiederholen.
  - **PROJ-8 DHL-Preise (Chrome und Safari)**: echter Betriebs-Hinweis, kein Code-Fehler. Die tägliche Aktualisierung der DHL-Preise schlägt seit dem 29.12.2026 fehl („DHL answered 504“); der Admin-Bereich warnt richtig mit „DHL-Preise sind nicht aktuell“. Läden nutzen weiter die zuletzt bekannten Preise.
  - **Ergebnis:** keine Regression durch PROJ-11.

### Bugs Found

#### BUG-1: Die App (Expo) unterstützt noch keine Varianten
- **Severity:** High
- **Schritte:** 1. Ein Produkt mit Varianten im Web anlegen. 2. In der App die Produktliste und den Editor öffnen.
- **Erwartet:** Wie im Web: Abschnitt „Varianten“, „ab“-Preis, Gesamtbestand, Bestand je Variante (laut Spec gilt alles für Web und App).
- **Tatsächlich:** Die App blendet den Abschnitt aus. Produkte mit Varianten zeigen den Basispreis und einen normalen Bestand („1 Stück“), der sich dort ändern lässt. Das war nach dem Backend als „Offen für später“ vermerkt.
- **Priorität:** Vor der Veröffentlichung beheben

#### BUG-2: Im Editor lässt sich nicht auf „Nein, nur eine Ausführung“ umstellen
- **Severity:** Medium
- **Schritte:** 1. Ein Produkt mit Varianten bearbeiten. 2. Einen Weg zurück zu „Nein, nur eine Ausführung“ suchen.
- **Erwartet:** Rückfrage, die Varianten werden entfernt, danach sind Preis und Bestand neu festzulegen.
- **Tatsächlich:** Der Bereich „Varianten“ öffnet nur die Attribute; `/ausfuehrungen` führt zurück zur Übersicht. Die Datenbank kann es schon (DB-Test), es fehlt nur die Oberfläche.
- **Priorität:** Vor der Veröffentlichung beheben

#### BUG-3: „Überprüfen“ zeigt beim Preis „fehlt“, obwohl nur der Bestand fehlt
- **Severity:** Low
- **Schritte:** 1. Ein Produkt mit Varianten mit Preis, aber ohne Bestand anlegen. 2. „Überprüfen“ öffnen.
- **Erwartet:** Nur die Zeile „Bestand gesamt: 0“ ist als fehlend markiert.
- **Tatsächlich:** Auch die Preis-Zeile zeigt „fehlt“.
- **Priorität:** Im nächsten Schritt beheben

#### BUG-4: Am Handy fehlt „Standard-Paket verwenden“
- **Severity:** Medium
- **Schritte:** 1. Bei 375 px Breite „Versand“ öffnen. 2. Eine Variante mit eigenem Paket ansehen.
- **Erwartet:** „Standard-Paket verwenden“ ist da.
- **Tatsächlich:** Der Knopf ist unter 640 px ausgeblendet; ein eigenes Paket lässt sich am Handy nicht mehr entfernen.
- **Priorität:** Vor der Veröffentlichung beheben

#### BUG-5: Neue Varianten sind in der Tabelle nicht als „neu“ markiert
- **Severity:** Low
- **Schritte:** 1. Bei einem veröffentlichten Produkt einen Wert hinzufügen. 2. Die Tabelle öffnen.
- **Erwartet:** Die neuen Varianten sind als „neu“ markiert.
- **Tatsächlich:** Keine Markierung; sie fallen nur durch Bestand 0 auf.
- **Priorität:** Im nächsten Schritt beheben

#### BUG-6: Manchmal eine Fehlermeldung in der Konsole beim Laden der Tabelle
- **Severity:** Low
- **Schritte:** Die Tabellen-Seite im Ablauf mehrmals neu laden.
- **Tatsächlich:** Manchmal erscheint ein „Hydration“-Fehler zu den aufklappbaren Gruppen (IDs, die server- und browserseitig unterschiedlich sind). Für Nutzer:innen ist nichts zu sehen.
- **Priorität:** Nice to have

#### BUG-7: „Standard-Paket verwenden“ schaltet „Speichern“ im Editor nicht frei
- **Severity:** Medium
- **Schritte:** 1. Im Editor unter „Versand“ einer Variante ein eigenes Paket geben und speichern. 2. „Versand“ erneut öffnen und „Standard-Paket verwenden“ klicken.
- **Erwartet:** „Speichern“ ist aktiv und entfernt das eigene Paket.
- **Tatsächlich:** „Speichern“ bleibt grau. Der Editor erkennt die Änderung nicht, weil der Knopf ein einfacher Knopf ohne Kennzeichnung ist. Das eigene Paket lässt sich im Editor nicht mehr entfernen.
- **Priorität:** Vor der Veröffentlichung beheben

#### BUG-8: Die Vorschau der Sammelbearbeitung zeigt keine Spanne
- **Severity:** Low
- **Schritte:** 1. Ein Produkt mit Varianten auswählen. 2. Preis +10 %.
- **Erwartet:** „24,90 € – 30,90 € → 27,39 € – 33,99 €“.
- **Tatsächlich:** „ab 24,90 € → ab 27,39 €“. Die Preise selbst werden richtig geändert.
- **Priorität:** Im nächsten Schritt beheben

#### BUG-9: Am Handy heißen die Artikelnummer-Felder nur „Artikelnummer“
- **Severity:** Low (Barrierefreiheit)
- **Schritte:** Die Tabelle bei 375 px mit einem Bildschirmleser öffnen.
- **Erwartet:** „Artikelnummer Blau · Klein“ usw., wie bei Preis und Bestand.
- **Tatsächlich:** Jedes Feld heißt nur „Artikelnummer“.
- **Priorität:** Im nächsten Schritt beheben

#### BUG-10: Wörter gemischt: „Merkmal“ und „Attribut“
- **Severity:** Low
- **Tatsächlich:** Die Oberfläche sagt mal „Attribut“ („＋ Attribut hinzufügen“), mal „Merkmal“ (z. B. im Foto-Hinweis).
- **Priorität:** Nice to have (einheitlich ein Wort wählen)

#### BUG-11: Die Attribut-Karte zeigt die Werte statt „N Werte“
- **Severity:** Low
- **Tatsächlich:** Die Karte listet die Werte auf, statt „N Werte“ zu zeigen wie in der Spec.
- **Priorität:** Nice to have

### Summary
- **Acceptance Criteria:** 43 von 49 voll bestanden, 6 mit Fehlern (Attribut-Karte, Paket entfernen, Überprüfen-Preis, „neu“-Markierung, Umstellen auf „Nein“, Sammel-Vorschau); dazu fehlt die App (Web und App laut Spec)
- **Bugs:** 11 (0 kritisch, 1 hoch, 3 mittel, 7 niedrig)
- **Sicherheit:** bestanden, keine Probleme
- **Bereit für die Veröffentlichung:** NEIN
- **Empfehlung:** Erst BUG-1 (App), dann BUG-2, BUG-4 und BUG-7 beheben; danach `/qa` erneut

## Deployment
**Umgebung:** Testumgebung (Website); die App-Änderungen stecken im Code und kommen mit dem nächsten App-Build
**Deployed:** 2027-01-01
**Shop:** https://test.lokaly.de/mein-laden/produkte
**Backend:** Supabase-Projekt „LOKALY Test“ (`qtmkqdovskvviccecucg`)
**Commit:** `bd3a35c` auf `main` (Vercel baut jeden Push auf `main` automatisch)

**Vor der Bereitstellung geprüft**
- `npm run build` ohne Fehler; `npm run lint` 0 Fehler (2 alte Warnungen).
- QA bestanden (Approved, 2. Runde 2027-01-01), keine Critical/High-Bugs.
- Keine Geheimnisse in den neuen Commits; keine neuen Umgebungsvariablen.
- Migrationen `product_variants`, `product_variants_fix_loops`, `product_variants_sku_check_first` im Testprojekt eingespielt.
- Mitgeliefert: Status-Punkte in der Produktliste (Web und App), Spec PROJ-12.

**Nach der Bereitstellung geprüft**
- test.lokaly.de angemeldet als Test-Verkäufer:in, 1440 und 390 px: Produktliste mit Status-Punkten, Produkt mit Varianten zeigt „ab 2,50 €“ und „2 Varianten“; keine fehlgeschlagenen Anfragen.
- Vercel-Funktionslogs nicht eingesehen (kein Zugang von hier; `gh` ist auf diesem Rechner nicht installiert).

**Offen:** Low-Bugs BUG-12 bis BUG-16; Entscheidung zu Plus/Minus beim Bestand in der App (BUG-15); drei Web-Tests außerhalb von PROJ-11 (PROJ-2, 4, 5 → `/qa PROJ-53`); DHL-Preisabruf (PROJ-8) prüfen.
