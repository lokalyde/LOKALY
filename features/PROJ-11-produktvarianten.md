# PROJ-11: Produktvarianten

## Status: Planned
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
| _To be added by /architecture_ | | |

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)
_To be added by /architecture_

## QA Test Results
_To be added by /qa_

## Deployment
_To be added by /deploy_
