# PROJ-12: Öffentliche Produktseite

## Status: Planned
**Created:** 2027-01-01
**Last Updated:** 2027-01-01

## Dependencies
- Requires: PROJ-6 (Freigabe): nur freigegebene, aktive Läden sind öffentlich
- Requires: PROJ-7 (Ladenseite bearbeiten): Ladenname, Adresse, Region, Öffnungszeiten, Sonderzeiten, „Über dich“ (Vorname, Porträt, „Auf LOKALY seit“), öffentliche Kontaktdaten
- Requires: PROJ-8 (Versand und Abholung): was der Laden anbietet, Versandkosten
- Requires: PROJ-10 (Produktverwaltung): Produktdaten, Fotos, Pflichtangaben für Lebensmittel und Alkohol, öffentliche Leseschnittstelle `public_product`
- Requires: PROJ-11 (Produktvarianten): Attribute, Werte, Foto je Wert, aktive Varianten mit Preis und Verfügbarkeit
- Vorher zu beheben: **PROJ-6 BUG-3** (öffentliche Laden-Daten nur mit den erlaubten Spalten lesbar)
- Wird genutzt von: PROJ-57 (Ladenseite verlinkt die Produkte), PROJ-13 (Suche und Kategorien führen hierher), PROJ-14 (schaltet „In den Warenkorb“ frei), PROJ-21 (Merken), PROJ-41 (Bewertungen), PROJ-58 (Nachricht an Verkäufer:in), PROJ-59 (Streichpreis), PROJ-60 (Herstellungsschritte)

## Überblick
Die Seite, die Kund:innen zu einem Produkt sehen: im Web für alle, auch ohne Konto, und in der App. Vorbild ist der HTML-Prototyp `LOKALY_Produktseite_Lesezeichen.html` (Dokumente/LOKALY/HTML-Prototypen) im Aufbau einer Airbnb-Erlebnisseite: oben Fotos links und Titel, Verkäufer:in und Fakten rechts; darunter die Abschnitte der Seite und rechts eine mitlaufende Kaufbox (am Handy eine feste Leiste unten). „Varianten anzeigen“ öffnet das Fenster „Wähle eine Variante aus“.

Angezeigt wird nur, was es an Daten schon gibt. Teile des Prototyps, die neue Eingaben oder Funktionen brauchen, kommen mit eigenen Features und erscheinen dann an ihrem Platz: Streichpreis (PROJ-59), Herstellungsschritte (PROJ-60), Nachrichten (PROJ-58), Bewertungen (PROJ-41), Merken (PROJ-21).

## User Stories
- Als **Kund:in** möchte ich auf einer Produktseite Fotos, Beschreibung, Preis und Verfügbarkeit sehen, damit ich entscheiden kann, ob ich es kaufe.
- Als **Kund:in** möchte ich sehen, wer das Produkt gemacht hat und wo der Laden ist, damit ich lokal und bewusst einkaufe.
- Als **Kund:in** möchte ich bei einem Produkt mit Varianten Farbe, Größe usw. wählen und sehen, welche verfügbar sind und was sie kosten.
- Als **Kund:in** möchte ich wissen, ob ich das Produkt abholen oder schicken lassen kann, was der Versand kostet und wo ich abhole.
- Als **Kund:in** möchte ich bei Lebensmitteln und Getränken Zutaten, Allergene, Füllmenge und Grundpreis vor dem Kauf sehen.
- Als **Tourist:in** möchte ich einen geteilten Link zu einem Produkt öffnen und es später wiederfinden, damit ich nach dem Urlaub nachbestellen kann.
- Als **Besucher:in** möchte ich ein problematisches Produkt melden können, ohne ein Konto anzulegen.
- Als **Verkäufer:in** möchte ich mein veröffentlichtes Produkt so sehen, wie Kund:innen es sehen, und von dort direkt zum Bearbeiten kommen.

## Out of Scope
- Produkte in den Warenkorb legen → **PROJ-14** (PROJ-12 baut Auswahl und Knopf; der Knopf zeigt bis dahin „Bestellen ist bald möglich“)
- Altersbestätigung beim Kauf → **PROJ-15** (PROJ-12 zeigt nur „Ab 18“)
- Öffentliche Ladenseite → **PROJ-57** (bis dahin führen Ladenname und „Mehr von …“ nicht auf eine Ladenseite, siehe Edge Cases)
- Suche, Kategorien, Filter, Startseite → **PROJ-13**
- Merken (Herz) und Lieblingshändler → **PROJ-21** (das Herz erscheint erst dann)
- Bewertungen und Sterne → **PROJ-41**
- „Nachricht an [Vorname]“ → **PROJ-58** (bis dahin stehen die öffentlichen Kontaktdaten des Ladens da, sofern eingeschaltet)
- Streichpreis / Angebotspreis → **PROJ-59**
- „So entsteht es“ (Herstellungsschritte) → **PROJ-60**
- Liste und Bearbeitung der Meldungen im Admin-Panel → **PROJ-25** (PROJ-12 speichert die Meldung und schickt sie per E-Mail an LOKALY)
- Impressum, Widerrufsbelehrung und Steuerangaben der Verkäufer:in → **PROJ-56** (PROJ-12 verlinkt sie, sobald vorhanden)
- Mengenrabatt („Ab 3 Stück 10 % Rabatt“), Weiterempfehlungs-Link mit Guthaben, „Kundenliebling“: nicht geplant (keine Daten, eigenes Thema)
- Kurzbeschreibung unter dem Titel, Tags als Kacheln, Maße des Produkts: bewusst nicht (siehe Product Decisions)
- Karte aller Läden → **PROJ-27**

## Aufbau der Seite (Reihenfolge)
1. **Fotos:** Computer: Raster mit Titelfoto groß und bis zu 4 weiteren, Knopf „Alle Fotos“ öffnet die Galerie; Handy und App: wischbare Fotos mit „1 / N“.
2. **Kopf rechts:** Titel; „Ort · Kategorie“; Teilen. Kacheln: „Versand möglich“, „Abholung möglich“, „Ab 18“ (nur die zutreffenden). Zeilen mit Symbol: Verkäufer:in (Porträt oder Anfangsbuchstabe, „Verkäufer:in ist [Vorname]“ in der passenden Form, darunter Ladenname), Ort (Stadt, Region), Material (falls angegeben), Varianten („8 Motive · 3 Ausführungen“, nur mit Varianten), bei Lebensmitteln Füllmenge und Grundpreis.
3. **Kaufbox** (Computer rechts mitlaufend, Handy und App feste Leiste unten): Preis bzw. „Ab …“ mit „inkl. USt. zzgl. Versand“ (Link auf die Versandkosten), Verfügbarkeit, Knopf „Varianten anzeigen“ bzw. ohne Varianten „Anzahl wählen“. Auf dem Computer zeigt die Box darunter die Varianten des Attributs mit Fotos (bis 5, „Alle Varianten anzeigen“).
4. **Über dieses Produkt:** die Beschreibung (Absätze bleiben erhalten; lange Texte mit „Mehr anzeigen“).
5. **Angaben zum Lebensmittel** (nur Lebensmittel, Getränke, Naturkosmetik wie in PROJ-10): Zutaten, Allergene hervorgehoben bzw. „Enthält keine der 14 Hauptallergene“, Füllmenge, Grundpreis, Alkoholgehalt, verantwortliches Unternehmen (Ladenname und Adresse).
6. **Alle Varianten** (nur mit Varianten): wischbare Karten je Wert des Attributs mit Fotos (sonst je Variante) mit Foto, Name und Verfügbarkeit; Tippen öffnet das Fenster mit diesem Wert gewählt.
7. **Wo du abholst** (nur wenn der Laden Abholung anbietet): Adresse, heutige Öffnungszeit („Heute geöffnet bis 17:00 Uhr“ / „Heute geschlossen“ / Sonderzeit), alle Öffnungszeiten aufklappbar, Karte (OpenStreetMap) mit Laden-Pin; Tippen öffnet die Route in der Karten-App.
8. **Mehr von [Ladenname]:** bis 8 andere Produkte des Ladens.
9. **Ähnliches aus der Region:** bis 8 Produkte gleicher Kategorie aus anderen Läden derselben Region.
10. **Über mich:** Karte mit Porträt, Vorname, Ladenname, „Auf LOKALY seit [Jahr]“; daneben die öffentlichen Kontaktdaten (falls eingeschaltet) und der Hinweis „Bezahle immer über LOKALY, nie per Überweisung außerhalb der Website oder App.“
11. **Was du wissen solltest:** drei Spalten: „Versand & Abholung“ (was angeboten wird, Versandkosten, „Abholung kostenlos in [Ort]“), „Widerruf“ (14 Tage Widerrufsrecht, Link zur Widerrufsbelehrung der Verkäufer:in ab PROJ-56), „[Vorname] ist gewerbliche:r Verkäufer:in“ („Verantwortlich für dieses Produkt ist [Ladenname]“, Link „Angaben zur Verkäufer:in“ ab PROJ-56).
12. **LOKALY-Band:** Siegel und Text „[Kategorie] aus echten Werkstätten der Region“ (wie im Prototyp, Text je Kategorie), darunter „Hast du ein Problem entdeckt? Dieses Produkt melden“.

## Acceptance Criteria

**Format:** Angenommen [Vorbedingung] / Wenn [Aktion] / Dann [Ergebnis]

### Sichtbarkeit
- [ ] Angenommen ein Produkt ist „Online“ und sein Laden ist veröffentlicht und aktiv, wenn jemand ohne Konto den Link öffnet, dann sieht sie oder er die Produktseite (Web und App)
- [ ] Angenommen ein Produkt ist ausverkauft (alle aktiven Varianten bzw. Bestand 0), wenn die Seite geöffnet wird, dann ist sie normal sichtbar, die Kaufbox zeigt „Ausverkauft“ und der Knopf ist aus
- [ ] Angenommen ein Produkt ist ausgeblendet, gelöscht, ein Entwurf, „Bereit“ (Laden nicht veröffentlicht) oder sein Laden ist offline oder gesperrt, wenn jemand den Link öffnet, dann erscheint „Dieses Produkt ist gerade nicht verfügbar.“ ohne Angaben zum Produkt; ist der Laden öffentlich, mit Link zum Laden (ab PROJ-57) und bis zu 4 seiner Produkte, sonst mit Link zur Startseite; Suchmaschinen erhalten „nicht gefunden“
- [ ] Angenommen eine Kund:in liest die Seite, wenn sie die Daten der Seite prüft, dann enthält sie keine internen Angaben (keine Artikelnummern, Aufpreise, Pakete, Bestand über die Anzeige hinaus, Telefonnummer aus dem Antrag, Website/Instagram, Nachname oder E-Mail der Inhaber:in)

### Kopf, Fotos und Fakten
- [ ] Angenommen ein Produkt hat mehrere Fotos, wenn die Seite auf dem Computer erscheint, dann zeigt sie das Titelfoto groß und bis zu 4 weitere; „Alle Fotos“ öffnet eine Galerie mit allen Fotos in der Reihenfolge der Verkäufer:in
- [ ] Angenommen die Seite ist am Handy oder in der App offen, wenn die Kund:in über die Fotos wischt, dann wechselt das Foto und „1 / N“ zählt mit
- [ ] Angenommen ein Produkt, wenn der Kopf erscheint, dann zeigt er Titel, „Ort · Kategorie“, Teilen, die zutreffenden Kacheln („Versand möglich“, „Abholung möglich“, „Ab 18“) und die Zeilen Verkäufer:in, Ort, Material (falls angegeben), Varianten (nur mit Varianten) und bei Lebensmitteln Füllmenge mit Grundpreis
- [ ] Angenommen die Kund:in tippt „Teilen“, wenn sie am Handy oder in der App ist, dann öffnet sich das Teilen-Menü des Geräts mit dem Link; auf dem Computer erscheint ein Fenster mit „Link kopieren“ (Hinweis „Link kopiert“), E-Mail und WhatsApp
- [ ] Angenommen ein Produkt ohne Fotos kann nicht online sein (PROJ-10), wenn ein Foto fehlt oder nicht lädt, dann erscheint ein neutraler Platzhalter und die Seite bleibt bedienbar

### Preis, Verfügbarkeit und Kaufbox
- [ ] Angenommen ein Produkt ohne Varianten, wenn die Kaufbox erscheint, dann zeigt sie den Preis mit „inkl. USt. zzgl. Versand“ (Link auf „Was du wissen solltest“), die Verfügbarkeit wie in PROJ-10 („Nur noch 2 verfügbar“, „Ausverkauft“) und „Anzahl wählen“
- [ ] Angenommen ein Produkt mit Varianten, wenn die Kaufbox erscheint, dann zeigt sie „Ab [niedrigster Preis der verfügbaren aktiven Varianten]“ (sind alle gleich teuer: nur den Preis) und „Varianten anzeigen“
- [ ] Angenommen die Seite ist auf dem Computer offen, wenn die Kund:in scrollt, dann läuft die Kaufbox rechts mit; am Handy und in der App steht sie als Leiste fest unten
- [ ] Angenommen ein Lebensmittel mit Füllmenge, wenn ein Preis angezeigt wird, dann steht der Grundpreis dabei (z. B. „19,80 €/kg“), auch je Variante

### Fenster „Wähle eine Variante aus“
- [ ] Angenommen ein Produkt mit Varianten, wenn die Kund:in „Varianten anzeigen“ tippt, dann öffnet sich das Fenster (Computer: mittig, Handy und App: von unten) mit allen Attributen in der Reihenfolge der Verkäufer:in
- [ ] Angenommen ein Attribut hat Fotos je Wert, wenn das Fenster erscheint, dann stehen seine Werte als Karten mit Foto, Name und Verfügbarkeit untereinander; die übrigen Attribute stehen als Auswahl-Pillen darüber
- [ ] Angenommen die Kund:in wählt Werte, wenn eine Kombination ausverkauft ist oder nicht angeboten wird (ausgeschaltete Variante), dann ist der Wert ausgegraut bzw. durchgestrichen mit „Ausverkauft“ bzw. „Nicht erhältlich“ und lässt sich nicht in den Warenkorb legen
- [ ] Angenommen eine Variante ist gewählt, wenn sich die Wahl ändert, dann wechseln Preis, Grundpreis, Verfügbarkeit und ggf. das Foto passend zur Variante
- [ ] Angenommen eine Variante bzw. ein Produkt ist gewählt, wenn die Kund:in die Anzahl ändert, dann geht das von 1 bis höchstens zum verfügbaren Bestand (Plus ist danach aus, Hinweis „Mehr sind gerade nicht verfügbar.“)
- [ ] Angenommen alles ist gewählt, wenn die Kund:in „In den Warenkorb“ tippt, solange PROJ-14 nicht fertig ist, dann erscheint „Bestellen ist bald möglich.“ und nichts wird gespeichert
- [ ] Angenommen das Fenster wird über eine Varianten-Karte der Seite geöffnet, wenn es erscheint, dann ist dieser Wert schon gewählt

### Lebensmittel und Alkohol
- [ ] Angenommen ein Produkt gehört zu Lebensmitteln oder Getränken, wenn die Seite erscheint, dann stehen Zutaten, Allergene (hervorgehoben) bzw. „Enthält keine der 14 Hauptallergene“, Füllmenge, Grundpreis und das verantwortliche Unternehmen (Ladenname und Adresse) vor dem Kaufen sichtbar auf der Seite
- [ ] Angenommen ein Getränk enthält Alkohol, wenn die Seite erscheint, dann stehen Kachel „Ab 18“, der Alkoholgehalt („18 % vol“) und der Hinweis „Abgabe nur an Personen ab 18 Jahren. Das Alter wird beim Kauf und bei der Übergabe geprüft.“
- [ ] Angenommen Naturkosmetik mit Füllmenge, wenn die Seite erscheint, dann stehen Füllmenge und Grundpreis dabei (Zutaten und Allergene nur, falls angegeben)

### Abholung, Versand und Verkäufer:in
- [ ] Angenommen der Laden bietet Abholung, wenn „Wo du abholst“ erscheint, dann zeigt er Adresse, die heutige Öffnungszeit unter Beachtung der Sonderzeiten, alle Öffnungszeiten zum Aufklappen und eine Karte mit Laden-Pin, die erst beim Hinscrollen lädt; Tippen auf die Karte oder „Route planen“ öffnet die Route in der Karten-App
- [ ] Angenommen der Laden bietet keine Abholung, wenn die Seite erscheint, dann fehlt „Wo du abholst“ und die Kachel „Abholung möglich“
- [ ] Angenommen ein Produkt ist laut PROJ-8/11 zu groß für DHL (oder eine gewählte Variante), wenn die Seite bzw. das Fenster erscheint, dann steht dort „Nur zur Abholung“ statt „Versand möglich“
- [ ] Angenommen der Laden verschickt, wenn „Was du wissen solltest“ erscheint, dann stehen dort die Versandkosten dieses Produkts (DHL-Stufe aus PROJ-8/10, z. B. „Versand 5,49 €“; jedes weitere Produkt aus diesem Laden mit dem Zuschlag des Ladens), „Versandkostenfrei ab 50 € in diesem Laden“ (falls eingestellt), die Lieferzeit („Lieferung in 2–4 Werktagen“, wie in PROJ-8 berechnet) und bei Abholung „Abholung kostenlos in [Ort], meist abholbereit nach 1 Werktag“
- [ ] Angenommen die Seite erscheint, wenn „Über mich“ angezeigt wird, dann stehen dort Porträt (oder Anfangsbuchstabe), Vorname, Ladenname und „Auf LOKALY seit [Jahr]“, die öffentlichen Kontaktdaten nur, wenn im Laden eingeschaltet, und der Hinweis zum Bezahlen über LOKALY
- [ ] Angenommen die Seite erscheint, wenn „Was du wissen solltest“ angezeigt wird, dann steht dort, dass die Verkäufer:in gewerblich verkauft und für das Produkt verantwortlich ist, und dass ein 14-tägiges Widerrufsrecht gilt (Links zu Widerrufsbelehrung und Angaben der Verkäufer:in, sobald PROJ-56 sie liefert)

### Weitere Produkte
- [ ] Angenommen der Laden hat weitere öffentliche Produkte, wenn „Mehr von [Ladenname]“ erscheint, dann zeigt die Reihe bis zu 8 davon (nicht das aktuelle) als Karten mit Foto, Name und Preis bzw. „Ab“-Preis; ohne weitere Produkte fehlt die Reihe
- [ ] Angenommen es gibt in derselben Region öffentliche Produkte derselben Kategorie aus anderen Läden, wenn „Ähnliches aus der Region“ erscheint, dann zeigt die Reihe bis zu 8 davon (verfügbare zuerst); gibt es keine, fehlt die Reihe
- [ ] Angenommen die Kund:in tippt eine Produktkarte, wenn die Seite wechselt, dann öffnet sich die Produktseite dieses Produkts

### Melden
- [ ] Angenommen jemand (mit oder ohne Konto) tippt „Dieses Produkt melden“, wenn das Fenster erscheint, dann wählt sie oder er einen Grund („Nicht lokal selbst hergestellt“, „Falsche oder irreführende Angaben“, „Verbotenes oder gefährliches Produkt“, „Verletzt meine Rechte (z. B. Urheberrecht, Marke)“, „Etwas anderes“), beschreibt das Problem (10 bis 1.000 Zeichen) und gibt eine E-Mail-Adresse an (bei Angemeldeten vorausgefüllt)
- [ ] Angenommen die Meldung ist vollständig, wenn „Meldung senden“ getippt wird, dann wird sie gespeichert, LOKALY erhält sie per E-Mail (mit Link zum Produkt), die meldende Person erhält eine Eingangsbestätigung per E-Mail, und das Fenster zeigt „Danke. Wir sehen uns das an und melden uns per E-Mail.“
- [ ] Angenommen jemand meldet sehr oft (mehr als 5 Meldungen pro Stunde von derselben Adresse bzw. demselben Konto), wenn eine weitere kommt, dann wird sie abgelehnt mit „Bitte versuche es später noch einmal.“
- [ ] Angenommen eine Meldung ist unvollständig (kein Grund, Beschreibung zu kurz, ungültige E-Mail), wenn „Meldung senden“ getippt wird, dann erscheint der Hinweis am Feld und nichts wird gesendet

### Verkäufer:in sieht das eigene Produkt
- [ ] Angenommen eine Verkäufer:in öffnet die Seite ihres eigenen öffentlichen Produkts, wenn die Seite erscheint, dann steht oben eine Leiste „Das ist dein Produkt“ mit „Bearbeiten“ (öffnet den Editor aus PROJ-10); „Melden“ fehlt
- [ ] Angenommen ein Produkt ist öffentlich, wenn die Verkäufer:in im Editor oder im Menü der Produktliste „Seite ansehen“ tippt, dann öffnet sich die öffentliche Produktseite; bei nicht öffentlichen Produkten gibt es weiter nur die Vorschau

### Adresse, Teilen und Suchmaschinen
- [ ] Angenommen ein Produkt, wenn seine Adresse entsteht, dann ist sie lesbar mit dem Produktnamen (z. B. `/produkte/linoldruck-lesezeichen-k7x2`); nach einer Umbenennung führt die alte Adresse auf die neue
- [ ] Angenommen ein Link zur Produktseite wird in einer Nachricht oder in sozialen Netzen geteilt, wenn die Vorschau entsteht, dann zeigt sie Titelfoto, Produktname, Preis bzw. „Ab“-Preis und Ladenname
- [ ] Angenommen eine Suchmaschine liest die Seite, wenn sie sie auswertet, dann findet sie Titel, Beschreibung, Fotos, Preis und Verfügbarkeit als Produkt-Angaben; nicht öffentliche Produkte werden nicht aufgenommen
- [ ] Angenommen ein Link zur Produktseite wird auf einem Handy mit installierter LOKALY-App geöffnet, wenn der Link aufgeht, dann öffnet sich die Produktseite in der App (sonst im Browser)

## Edge Cases
- **Ladenseite noch nicht gebaut (vor PROJ-57):** Ladenname und „Mehr von …“ zeigen die Produkte, verlinken aber noch nicht auf eine Ladenseite; mit PROJ-57 kommt der Link.
- **Produkt wird während des Ansehens offline genommen oder ausverkauft:** Die offene Seite bleibt wie sie ist; beim nächsten Laden bzw. spätestens im Warenkorb (PROJ-14) gilt der neue Stand.
- **Preis ändert sich während des Ansehens:** wie oben; der Warenkorb prüft den Preis (PROJ-14).
- **Alle Varianten bis auf eine ausgeschaltet:** Das Fenster zeigt nur die angebotenen Werte; ein Attribut mit nur einem angebotenen Wert wird als feste Angabe gezeigt.
- **Variante ohne Foto, Attribut mit Fotos nur teilweise:** Karten ohne Foto zeigen einen neutralen Platzhalter.
- **Sehr langer Produktname oder Beschreibung:** Titel bricht um (kein Abschneiden); Beschreibung über 600 Zeichen mit „Mehr anzeigen“.
- **Kein Porträt:** Anfangsbuchstabe des Vornamens im Kreis (wie PROJ-7).
- **Öffnungszeiten fehlen oder heute Sonderzeit/Urlaub:** „Heute geschlossen (Urlaub bis 12. Januar)“ bzw. ohne Öffnungszeiten nur die Adresse.
- **Adresse ohne gültige Koordinaten:** Karte fehlt, Adresse und „Route planen“ bleiben.
- **Karten-Kacheln laden nicht:** grauer Bereich mit Adresse; die Seite bleibt bedienbar.
- **Nur Versand, Laden außerhalb der Region:** „Ähnliches aus der Region“ nutzt die Region des Ladens; gibt es keine, fehlt die Reihe.
- **Produkt mit Alkohol und Laden nur mit Versand:** normal sichtbar; die Altersprüfung regeln PROJ-15/16.
- **Alte Adresse nach Umbenennung, dann ein anderes Produkt mit demselben Namen:** Jede Adresse enthält eine kurze eindeutige Kennung; Verwechslung ausgeschlossen.
- **Langsames Netz:** Die Seite zeigt zuerst Text und Preis, die Fotos laden nach; keine springende Seite.
- **App offline:** Hinweis „Keine Verbindung“ mit „Erneut versuchen“, wie in PROJ-3.
- **Gleiche Person meldet dasselbe Produkt zweimal:** erlaubt (zählt zur Grenze pro Stunde); LOKALY sieht beide.

## Technical Requirements (optional)
- Plattformen: Web (für alle, ohne Anmeldung) und App (Expo); Reiter „Entdecken“ der App führt bis PROJ-13 nur über Links hierher.
- Geschwindigkeit: Produktseite im Web als fertige Seite vom Server (für Suchmaschinen und Teilen-Vorschau), erster sichtbarer Inhalt unter 2,5 s bei mobilem Netz; Fotos in passenden Größen.
- Sicherheit: Lesen nur über die öffentliche Schnittstelle (nur öffentliche Felder, nur öffentliche Produkte aktiver, veröffentlichter Läden); Meldungen mit Begrenzung und Schutz vor Spam; keine internen Angaben in Antworten.
- Barrierefreiheit: Fotos mit Beschreibung (Produktname, Wert), Fenster mit Tastatur bedienbar, ausgegraute Werte auch für Bildschirmleser als „ausverkauft“ bzw. „nicht erhältlich“ erkennbar.
- Datenschutz: Karte ohne Cookies und ohne Einwilligungspflicht (OpenStreetMap-Kacheln über einen datensparsamen Weg, genaue Wahl in /architecture); Meldungen speichern nur, was nötig ist.
- Browser: Chrome, Safari (auch iPhone), Firefox; Breiten 375, 768, 1440 px.

## Open Questions
- [ ] Wie werden E-Mails versendet (Meldung an LOKALY, Eingangsbestätigung)? Es gibt noch keinen Versand außer den Anmelde-E-Mails; klären in /architecture, zusammen mit PROJ-18 denken.
- [ ] Preisangabe bei Kleinunternehmer:innen (§ 19 UStG): „inkl. USt.“ ist dann falsch. Wird mit PROJ-56 (Steuerangaben) geklärt; bis dahin „inkl. USt.“ wie in der Vorschau.
- [ ] Widerrufsrecht bei verderblichen Lebensmitteln (Ausnahme nach § 312g BGB): Text je Produkt oder je Laden? Klären mit PROJ-56/PROJ-26.
- [ ] Wie lange werden Meldungen gespeichert, und wer darf sie sehen (PROJ-25)? Vorschlag: bis zur Bearbeitung plus 6 Monate.
- [ ] Siegel-Text „[Kategorie] aus echten Werkstätten der Region“: eigener Text je Kategorie nötig? Vorschlag: ein allgemeiner Text, Kategorie im Titel.
- [ ] PROJ-6 BUG-3 (öffentliche Laden-Spalten) muss vor dem Bau behoben sein; braucht Zustimmung zur Änderung der Zugriffsregeln.

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Produktseite (PROJ-12) und Ladenseite (PROJ-57) getrennt | Zwei Bildschirme, einzeln bau-, test- und freigebbar | 2027-01-01 |
| HTML-Prototyp `LOKALY_Produktseite_Lesezeichen.html` ist die Vorlage | Vom Gründer vorgegeben; Aufbau wie eine Airbnb-Erlebnisseite | 2027-01-01 |
| Streichpreis, Herstellungsschritte und Nachrichten als eigene Features (PROJ-59, 60, 58); PROJ-12 lässt Platz dafür | Brauchen neue Eingaben bzw. ein eigenes System; getrennt schneller fertig | 2027-01-01 |
| „Produkt melden“ schon in PROJ-12, für alle ohne Konto | Digital Services Act verlangt einfachen Meldeweg für alle mit Eingangsbestätigung | 2027-01-01 |
| Meldung per E-Mail an LOKALY, Liste im Admin-Panel erst mit PROJ-25 | Keine Admin-Funktion in einer Kunden-Spec; E-Mail reicht zum Start | 2027-01-01 |
| Auswahl im Fenster komplett, „In den Warenkorb“ zeigt bis PROJ-14 „Bestellen ist bald möglich“ | PROJ-14 muss dann nur noch freischalten | 2027-01-01 |
| Nicht öffentliche Produkte: freundliche Hinweisseite mit Laden-Link, für Suchmaschinen „nicht gefunden“ | Geteilte Links laufen nicht ins Leere; keine Daten nicht öffentlicher Produkte | 2027-01-01 |
| Ausverkaufte Produkte bleiben sichtbar | Kund:innen sollen den Laden und das Produkt trotzdem entdecken | 2027-01-01 |
| Kopf nur mit vorhandenen Angaben: keine Kurzbeschreibung, keine Tags als Kacheln, keine Sterne, kein „Kundenliebling“ | Keine neuen Eingaben für Verkäufer:innen; Tags bleiben Suchwörter | 2027-01-01 |
| Merken (Herz) erst mit PROJ-21 | Ohne Merkliste hätte das Herz keine Funktion | 2027-01-01 |
| Abholort mit Karte (OpenStreetMap), lädt beim Hinscrollen | Kostenlos, ohne Einwilligung; Abholung ist ein Kern von LOKALY | 2027-01-01 |
| Zwei Reihen: „Mehr von [Laden]“ und „Ähnliches aus der Region“ | Seite bleibt auch mit wenigen Läden gefüllt; lokale Entdeckung | 2027-01-01 |
| Attribut mit Fotos als Karten, übrige als Pillen (wie im Prototyp) | Fotos zeigen den Unterschied am besten; Pillen sparen Platz | 2027-01-01 |
| Kein Mengenrabatt, kein Weiterempfehlungs-Guthaben | Nicht geplant, eigene Themen mit Preis- und Steuerfolgen | 2027-01-01 |
| Verkäufer:in sieht beim eigenen Produkt „Das ist dein Produkt · Bearbeiten“, ohne „Melden“; „Seite ansehen“ in Editor und Liste | „So sehen Kund:innen es“ wirklich prüfen; schneller Weg zurück | 2027-01-01 |
| Lesbare Adresse mit Produktname und kurzer Kennung, alte Adressen leiten weiter | Gut zum Teilen und für Suchmaschinen; Umbenennen bricht keine Links | 2027-01-01 |
| Teilen ohne Weiterempfehlungs-Programm: Geräte-Menü bzw. Link kopieren, E-Mail, WhatsApp | Der Prototyp-Text mit 5 € Guthaben ist kein geplantes Feature | 2027-01-01 |

### Technical Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| _Added by /architecture_ | | |

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)
_To be added by /architecture_

## QA Test Results
_To be added by /qa_

## Deployment
_To be added by /deploy_
