# PROJ-6: Admin-Panel: Händler prüfen und freigeben

## Status: Deployed
**Created:** 2026-12-10
**Last Updated:** 2026-12-10

## Dependencies
- Requires: PROJ-4 (Admin-Panel: Grundgerüst): Admin-Bereich mit Zwei-Faktor-Anmeldung, Aufgaben-Kacheln, Admin-Protokoll
- Requires: PROJ-5 (Verkäufer:in-Antrag): Anträge, Fotos, Gewerbenachweise, Status, Rückfrage-Text, Ablehnungsgrund, Mail-Ausgang
- Nutzt: PROJ-1 (Löschregeln für Gewerbenachweise, Regionen als Daten), PROJ-2 (Händler-Rolle)
- Wird genutzt von: PROJ-7 (Shop-Editor übernimmt den Laden-Entwurf), PROJ-12 (nur freigegebene Händler:innen sind öffentlich)

## Zusammenfassung
Im Admin-Panel bekommt LOKALY einen Bereich **„Verkäufer:innen“**. Dort prüfen Admins die Anträge aus PROJ-5 und entscheiden. Das ist der Kern von „Do things that don't scale“: Jede Händlerin und jeder Händler wird von einem Menschen geprüft.

Möglich sind drei Entscheidungen:
- **Freigeben:** Erst wenn alle vier Punkte der Prüfliste abgehakt sind. Das Konto wird Händler-Konto, aus dem Antrag entsteht ein noch nicht öffentlicher Laden-Entwurf, und es geht eine Willkommens-Mail raus.
- **Rückfrage stellen:** mit einem freien Text. Die Person ergänzt ihre Angaben und sendet den Antrag erneut ab.
- **Ablehnen:** mit einem festen Grund und einem persönlichen Text.

Freigegebenen Händler:innen kann ein Admin die Freigabe auch wieder **entziehen** und später erneut freischalten. Jeder Schritt landet im Admin-Protokoll. Admins können interne Notizen festhalten, die nur sie sehen.

### Prüfliste (alle vier Pflicht für die Freigabe)
1. Der Gewerbenachweis ist lesbar, Name und Adresse passen zum Antrag.
2. Die eigene Herstellung ist glaubhaft (Text und Fotos).
3. Es gibt ein Ladengeschäft oder eine Werkstatt mit Verkauf vor Ort.
4. Das Sortiment passt zu LOKALY: keine Hobby-Verkäufe, keine reine Handelsware.

### Feste Ablehnungsgründe (Entwurf)
- Keine eigene Herstellung
- Kein Gewerbe angemeldet
- Kein Ladengeschäft und keine Werkstatt mit Verkauf
- Sortiment passt nicht zu LOKALY
- Sonstiges

## User Stories
- Als Admin möchte ich alle offenen Anträge auf einen Blick sehen, die ältesten zuerst, damit niemand länger als versprochen warten muss.
- Als Admin möchte ich einen Antrag mit allen Angaben, Fotos und dem Gewerbenachweis ansehen und anhand einer festen Prüfliste beurteilen, damit jede Freigabe nach denselben Maßstäben erfolgt.
- Als Admin möchte ich eine Rückfrage stellen, wenn etwas fehlt oder unklar ist, damit ich einen guten Betrieb nicht wegen einer Kleinigkeit ablehnen muss.
- Als Admin möchte ich einen Antrag mit Grund und persönlichem Text ablehnen, damit die Person versteht, warum, und LOKALY später auswerten kann, woran Anträge scheitern.
- Als Admin möchte ich einer Händlerin bzw. einem Händler die Freigabe entziehen und wieder geben können, damit ich die Qualität des Marktplatzes auch nach der Freigabe sichern kann.
- Als Admin möchte ich interne Notizen festhalten (z. B. „Laden besucht“), damit das Team weiß, was schon geklärt ist.
- Als Verkäufer:in möchte ich nach der Freigabe eine Mail bekommen und direkt meine Ladenseite einrichten können, ohne alles neu einzugeben.

## Out of Scope
- Laden einrichten und veröffentlichen → **PROJ-7** (Shop-Editor). PROJ-6 legt nur den nicht öffentlichen Laden-Entwurf an.
- Stripe-Konto verbinden → **PROJ-9**
- Öffentliche Ladenseiten → **PROJ-12**
- Klärung laufender Bestellungen nach entzogener Freigabe → **PROJ-19**
- Angaben im Antrag durch Admins ändern (Ausnahme: Region) → bewusst nicht vorgesehen, Korrekturen per Rückfrage oder im Shop-Editor
- Erinnerungs-Mails, wenn eine Rückfrage lange unbeantwortet bleibt → später (siehe Open Questions)
- Auswertungen über Ablehnungsgründe und Bearbeitungszeiten → **PROJ-37** (Einblicke)
- Vorlagen für Rückfrage- und Ablehnungstexte → **PROJ-39** (Dokumente und Vorlagen)
- Gewerbenachweise im Admin-Panel von Hand löschen: Die Löschung läuft weiter über die Regeln aus PROJ-1
- Prüfung in der App: Das Admin-Panel gibt es nur im Web

## Acceptance Criteria

### Übersicht
- [ ] Angenommen ein Admin ist im Admin-Panel angemeldet, wenn er die Startseite öffnet, dann sieht er die Kachel „Verkäufer:innen prüfen“ mit der Zahl der Anträge „Zu prüfen“ und, falls vorhanden, der Zahl der überfälligen; ein Klick führt zur Übersicht
- [ ] Angenommen der Admin öffnet die Übersicht, wenn sie erscheint, dann sieht er die Reiter „Zu prüfen“ (voreingestellt), „Rückfrage“, „Entwürfe“, „Freigegeben“, „Abgelehnt“ und „Zurückgezogen“, je mit Anzahl
- [ ] Angenommen der Reiter „Zu prüfen“, wenn Anträge vorhanden sind, dann sind sie nach Absendedatum sortiert (älteste zuerst) und zeigen je Ladenname, Ort, Haupt-Gewerk, Region bzw. „Außerhalb der Startregion“ und das Absendedatum
- [ ] Angenommen ein Antrag ist seit mehr als 3 Werktagen (Mo–Fr) „In Prüfung“, wenn er in der Übersicht erscheint, dann trägt er den Hinweis „Überfällig“
- [ ] Angenommen der Admin gibt einen Suchbegriff ein, wenn er sucht, dann findet er Anträge nach Ladenname, Ort, Name der Inhaber:in oder E-Mail-Adresse über alle Reiter hinweg
- [ ] Angenommen ein Reiter hat keine Einträge, wenn er geöffnet wird, dann erscheint ein freundlicher Leerzustand (z. B. „Alles geprüft. Keine offenen Anträge.“)
- [ ] Angenommen der Reiter „Entwürfe“, wenn er geöffnet wird, dann sieht der Admin die noch nicht abgesendeten Anträge mit Datum der letzten Änderung; er kann sie nur ansehen, nicht entscheiden

### Antrag ansehen
- [ ] Angenommen der Admin öffnet einen Antrag, wenn die Ansicht erscheint, dann sieht er alle Angaben aus PROJ-5 (Laden, Inhaber:in, Adresse, Telefon, E-Mail-Adresse, Highlights, Öffnungszeiten, Gewerke, Herstellung, Website/Instagram, Bestätigungen mit Zeitpunkt und Bedingungs-Version), den Status mit Datum sowie den bisherigen Verlauf (abgesendet, Rückfragen, erneut abgesendet)
- [ ] Angenommen der Antrag hat Fotos und Nachweis-Dateien, wenn der Admin sie öffnet, dann sieht er die Fotos groß und kann den Gewerbenachweis (PDF oder Bild) im Browser ansehen, ohne ihn herunterladen zu müssen
- [ ] Angenommen der Antrag gehört zu einem früheren, abgelehnten oder zurückgezogenen Antrag desselben Kontos, wenn der Admin ihn öffnet, dann sieht er einen Hinweis auf die früheren Anträge mit deren Ergebnis
- [ ] Angenommen der Admin wählt die Region, wenn er „Lübeck“, „Ostholstein“ oder „Außerhalb der Startregion“ einstellt, dann wird sie gespeichert und im Protokoll vermerkt; andere Angaben kann er nicht ändern

### Entscheiden
- [ ] Angenommen ein Antrag ist „In Prüfung“, wenn noch nicht alle vier Punkte der Prüfliste abgehakt sind, dann ist „Freigeben“ nicht möglich und ein Hinweis erklärt, warum
- [ ] Angenommen alle vier Punkte sind abgehakt, wenn der Admin „Freigeben“ wählt und bestätigt, dann ist der Antrag „Freigegeben“, das Konto hat die Händler-Rolle, aus dem Antrag ist ein nicht öffentlicher Laden-Entwurf entstanden (Name, Adresse, Telefon, Öffnungszeiten, Highlights, Gewerke, Geschichte, Fotos, Website/Instagram, Region) und die Person erhält eine Willkommens-Mail mit „Ladenseite einrichten“
- [ ] Angenommen ein Antrag ist „In Prüfung“, wenn der Admin „Rückfrage stellen“ wählt, einen Text eingibt (Pflicht, max. 2000 Zeichen) und absendet, dann ist der Antrag „Rückfrage“, die Person sieht den Text im Antrag (PROJ-5) und bekommt eine Mail
- [ ] Angenommen ein Antrag ist „In Prüfung“ oder „Rückfrage“, wenn der Admin „Ablehnen“ wählt, einen festen Grund auswählt, einen persönlichen Text eingibt (Pflicht, max. 2000 Zeichen) und bestätigt, dann ist der Antrag „Abgelehnt“, die Person sieht den Text im Antrag und bekommt eine Mail, und der Gewerbenachweis wird zur Löschung in 30 Tagen eingeplant (PROJ-1)
- [ ] Angenommen eine Entscheidung, wenn sie gespeichert ist, dann stehen im Admin-Protokoll Admin, Zeitpunkt, Antrag, Entscheidung, abgehakte Prüfpunkte bzw. Ablehnungsgrund
- [ ] Angenommen die Person sendet nach einer Rückfrage erneut ab, wenn der Admin den Antrag öffnet, dann sieht er, was sich seit der Rückfrage geändert hat, und die Prüfliste beginnt wieder leer

### Nach der Freigabe
- [ ] Angenommen der Admin öffnet eine freigegebene Händlerin bzw. einen freigegebenen Händler, wenn er „Freigabe entziehen“ wählt, eine Begründung eingibt (Pflicht) und bestätigt, dann verliert das Konto die Händler-Rolle, der Laden ist sofort für niemanden außer LOKALY sichtbar, die Person bekommt eine Mail und der Vorgang steht im Protokoll
- [ ] Angenommen die Freigabe wurde entzogen, wenn der Admin „Wieder freischalten“ wählt und bestätigt, dann hat das Konto die Händler-Rolle wieder, der Laden ist im vorherigen Zustand (veröffentlicht oder Entwurf), die Person bekommt eine Mail und der Vorgang steht im Protokoll
- [ ] Angenommen die Freigabe wurde entzogen, wenn laufende Bestellungen bestehen, dann bleiben sie erhalten und sind im Admin-Panel weiter auffindbar (Klärung in PROJ-19)

### Notizen
- [ ] Angenommen der Admin schreibt eine interne Notiz (max. 2000 Zeichen) zu einem Antrag bzw. einer Händlerin, wenn er speichert, dann erscheint sie mit Datum und Name; nur Admins sehen sie, und sie lässt sich weder ändern noch löschen
- [ ] Angenommen ein Antrag wurde freigegeben, wenn der Admin die Händlerin bzw. den Händler später öffnet, dann sind die Notizen aus der Prüfung weiter sichtbar

### Schutz
- [ ] Angenommen ein Konto ohne Admin-Rolle oder ohne Zwei-Faktor-Anmeldung, wenn es Anträge, Nachweise, Notizen oder Entscheidungen abrufen oder auslösen will, dann wird das verweigert
- [ ] Angenommen ein Admin ändert eine Entscheidung über die Schnittstelle an der Oberfläche vorbei (z. B. Freigabe ohne Prüfliste), wenn er das versucht, dann wird es abgelehnt

## Edge Cases
- **Zwei Admins öffnen denselben Antrag:** Wer zuerst entscheidet, gewinnt. Der zweite Admin sieht beim Entscheiden „Dieser Antrag wurde gerade von [Name] bearbeitet“ und den neuen Stand; seine Eingaben (z. B. der Text) gehen nicht verloren.
- **Person zieht den Antrag zurück, während der Admin ihn prüft:** Die Entscheidung wird abgelehnt mit dem Hinweis „Der Antrag wurde zurückgezogen“.
- **Person löscht ihr Konto während der Prüfung:** Der Antrag verschwindet aus der Übersicht; ein offenes Fenster zeigt beim Entscheiden „Diesen Antrag gibt es nicht mehr“.
- **Mail kann nicht zugestellt werden:** Die Entscheidung gilt trotzdem; der Antrag zeigt „Mail nicht zugestellt“, damit der Admin anders Kontakt aufnehmen kann (Telefon aus dem Antrag).
- **Freigegebene Person ist gerade angemeldet:** Sie sieht die neue Rolle spätestens beim nächsten Öffnen der Seite oder App; auf der Kontoseite steht dann „Ladenseite einrichten“ statt des Antrags-Status.
- **Freigabe entzogen, Person ist angemeldet:** Händler-Funktionen sind spätestens beim nächsten Aufruf gesperrt; der Laden ist sofort unsichtbar.
- **Laden außerhalb der Startregion:** Freigabe ist möglich, LOKALY entscheidet im Einzelfall (PRD). Der Vermerk „Außerhalb der Startregion“ ist nur für Admins sichtbar.
- **Unklare PLZ:** Region ist leer; der Antrag zeigt „Region zuordnen“. Freigeben geht auch ohne Region, der Vermerk bleibt dann „Außerhalb der Startregion“.
- **Abgelehnte Person stellt einen neuen Antrag:** Der neue Antrag erscheint normal unter „Zu prüfen“ mit Hinweis auf den früheren Antrag. Übernimmt die Person den alten Nachweis in den neuen Antrag (PROJ-5), entfällt dessen Löschfrist; ersetzt sie ihn, wird der alte nach Ablauf der 30 Tage gelöscht.
- **Admin hat selbst einen Antrag gestellt (z. B. zum Testen):** Er kann ihn wie jeden anderen prüfen; das Protokoll vermerkt „eigener Antrag“.
- **Rückfrage bleibt unbeantwortet:** Der Antrag bleibt unter „Rückfrage“ mit dem Datum der Rückfrage; der Admin kann ihn jederzeit ablehnen.
- **Nachweis-Datei lässt sich im Browser nicht anzeigen** (z. B. beschädigtes PDF): Hinweis „Datei kann nicht angezeigt werden“ mit Download-Möglichkeit; Admin stellt ggf. eine Rückfrage.

## Technical Requirements (optional)
- Sicherheit: nur Admins mit Zwei-Faktor-Anmeldung (wie PROJ-4); Nachweise nur über kurzlebige, persönliche Links
- Entscheidungen nur über geprüfte Abläufe in der Datenbank (Prüfliste, Status, Rolle, Laden-Entwurf und Mail in einem Schritt, ganz oder gar nicht)
- Browser: Chrome, Firefox, Safari am Desktop; Tablet nutzbar
- Leistung: Übersicht mit 500 Anträgen lädt in unter 2 Sekunden

## Open Questions
- [ ] Endgültige Liste der Ablehnungsgründe abstimmen (Entwurf oben)
- [ ] Texte der Mails (Freigabe, Rückfrage, Ablehnung, Freigabe entzogen, wieder freigeschaltet) abstimmen
- [ ] Erinnerung, wenn eine Rückfrage lange unbeantwortet bleibt (z. B. nach 14 Tagen)? Und Ablehnung nach längerer Zeit ohne Antwort?
- [ ] Wie lange wird der Gewerbenachweis nach einer entzogenen Freigabe aufbewahrt? (Vorschlag: wie bei aktiven Händler:innen, solange das Konto besteht)
- [ ] Feiertage (Schleswig-Holstein) bei „Überfällig“ berücksichtigen? Zum Start nur Mo–Fr.

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Feste Prüfliste mit vier Punkten, Freigabe erst wenn alle abgehakt | Gründerentscheidung: einheitliche Qualität, auch wenn später weitere Admins prüfen; im Protokoll nachvollziehbar | 2026-12-10 |
| Freigabe = Händler-Rolle + nicht öffentlicher Laden-Entwurf aus dem Antrag + Willkommens-Mail | Gründerentscheidung: nichts doppelt eingeben; sichtbar wird der Laden erst, wenn die Person ihn im Shop-Editor veröffentlicht | 2026-12-10 |
| Ablehnung mit festem Grund und persönlichem Text, Rückfrage nur mit Text | Gründerentscheidung: Gründe auswertbar, Ton persönlich | 2026-12-10 |
| „Freigabe entziehen“ und „Wieder freischalten“ gehören zu PROJ-6 | Gründerentscheidung: Qualität ab Tag 1 sichern | 2026-12-10 |
| Übersicht mit Reitern, älteste zuerst, „Überfällig“ nach 3 Werktagen, Suche | Danke-Seite verspricht 3 Werktage | 2026-12-10 |
| Admins sehen auch Entwürfe (nur lesen) | Gründerentscheidung: Überblick, wer gerade einen Antrag vorbereitet | 2026-12-10 |
| Admins ändern keine Angaben, nur die Region | Gründerentscheidung: Angaben stammen nachweislich von der Person selbst; Korrekturen per Rückfrage oder Shop-Editor | 2026-12-10 |
| Interne Notizen nur für Admins, nicht änderbar oder löschbar, bleiben nach der Freigabe am Händler-Eintrag | Gründerentscheidung: Wissen des Teams festhalten | 2026-12-10 |
| Ablehnen auch aus „Rückfrage“ heraus möglich | Sonst blieben unbeantwortete Rückfragen ewig offen. Vorschlag von Claude, vom Gründer bestätigt | 2026-12-10 |
| Admin darf eigenen Antrag prüfen, Protokoll vermerkt es | Gründer arbeitet allein; Tests im Testprojekt. Vorschlag von Claude, vom Gründer bestätigt | 2026-12-10 |
| Prüfer-Kennung nur im Admin-Protokoll, nicht am Antrag | Ergebnis der QA von PROJ-5 (BUG-3): Antragstellende sollen keine Admin-Kennungen sehen | 2026-12-10 |

### Technical Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Entscheidungen nur über Datenbank-Funktionen (Status, Rolle, Laden, Mail, Verlauf, Protokoll in einem Schritt) | Ganz oder gar nicht; kein Umgehen der Prüfliste über die Schnittstelle; Muster aus PROJ-4/5 | 2026-12-10 |
| Bearbeitungsstand wird bei jeder Entscheidung mitgeschickt und geprüft | Schutz gegen parallele Admins, Rückzug und Konto-Löschung ohne hängende Sperren | 2026-12-10 |
| Eingereichte Fassungen bei jedem Absenden speichern (Erweiterung der PROJ-5-Funktion) | Grundlage für „Geändert seit der Rückfrage“ | 2026-12-10 |
| Interne Notizen am Konto, nicht änderbar oder löschbar | Bleiben nach Freigabe und bei Folgeanträgen sichtbar | 2026-12-10 |
| Neue Tabelle „Laden“ entsteht bei der Freigabe; Fotos bleiben bis zur Veröffentlichung (PROJ-7) in der vertraulichen Ablage | Nichts öffentlich vor der Veröffentlichung; Freigabe bleibt ein einziger Datenbank-Schritt | 2026-12-10 |
| Laden-Status „aktiv/entzogen“ ist die maßgebliche Sperre; alle Händler-Rechte (PROJ-7 ff.) prüfen ihn in der Datenbank | Rolle in der Anmeldung kann bis zu 1 Stunde alt sein; der Status wirkt sofort | 2026-12-10 |
| Kontoseite holt nach Freigabe eine frische Anmeldung | Neue Rolle wirkt beim nächsten Öffnen, wie in der Spec verlangt | 2026-12-10 |
| Ablehnungsgründe als Datenliste | Liste noch offen, änderbar ohne Code | 2026-12-10 |
| Liste und Suche über eine Admin-Funktion, die auch die E-Mail-Adresse liefert | E-Mail liegt im geschützten Kontobereich; schnelle Suche über 500+ Anträge | 2026-12-10 |
| E-Mail-Ausgang verweist auf den Antrag | „Mail nicht zugestellt“ am Antrag anzeigen | 2026-12-10 |
| „Überfällig“ = mehr als 3 Werktage Mo–Fr, ohne Feiertage | Reicht zum Start, Feiertage später als Liste | 2026-12-10 |
| Dateien über Links mit wenigen Minuten Gültigkeit, Anzeige durch den Browser | Vertraulich, kein Zusatzpaket | 2026-12-10 |

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)

### Überblick
PROJ-6 ist ein neuer Bereich im bestehenden Admin-Panel (PROJ-4). Er trägt sich mit einer Zeile ins Bereichs-Verzeichnis ein und erscheint dadurch automatisch als Reiter „Verkäufer:innen“ und als Kachel auf der Startseite.

Wie in PROJ-4 und PROJ-5 gelten die Regeln **in der Datenbank**:
- Jede Entscheidung ist eine geprüfte Datenbank-Funktion. Sie kontrolliert Admin-Rolle mit Zwei-Faktor, Status, Prüfliste und Bearbeitungsstand.
- Sie erledigt alles in einem Schritt, ganz oder gar nicht: Status, Rolle, Laden-Entwurf, Mail in den E-Mail-Ausgang und Eintrag im Admin-Protokoll.
- Damit ist eine Freigabe ohne Prüfliste auch an der Oberfläche vorbei unmöglich.

Die Seiten laden ihre Daten auf dem Server mit der Anmeldung des Admins. Die Datenbank prüft also bei jedem Abruf selbst, ob ein Admin mit Zwei-Faktor fragt.

### A) Bildschirme und Bausteine
```
admin.lokaly.de/verkaeuferinnen
+-- Kopf: Titel „Verkäufer:innen“, Suchfeld (über alle Reiter)
+-- Reiter mit Anzahl: Zu prüfen | Rückfrage | Entwürfe | Freigegeben | Abgelehnt | Zurückgezogen
+-- Liste (Tabelle, ohne Kasten wie das Protokoll)
|   +-- je Zeile: Ladenname, Ort, Haupt-Gewerk, Region bzw. „Außerhalb der Startregion“,
|   |   Datum (abgesendet / letzte Änderung / entschieden), Hinweise als Badge:
|   |   „Überfällig“, „Mail nicht zugestellt“, „Freigabe entzogen“, „Früherer Antrag“
|   +-- seitenweise (50 je Seite)
+-- Leerzustände je Reiter („Alles geprüft. Keine offenen Anträge.“)

admin.lokaly.de/verkaeuferinnen/<antrag>
+-- Kopf: Ladenname, Status mit Datum, Hinweise (eigener Antrag, Mail nicht zugestellt)
+-- Linke Spalte: Angaben
|   +-- Laden und Inhaber:in, Adresse, Telefon, E-Mail-Adresse, Website/Instagram
|   +-- Region (Auswahl: Lübeck, Ostholstein, Außerhalb der Startregion; „Region zuordnen“ wenn leer)
|   +-- Highlights, Öffnungszeiten, Gewerke, Herstellung
|   +-- Fotos (Raster, Klick öffnet groß)
|   +-- Gewerbenachweis (Vorschau im Browser; „Datei kann nicht angezeigt werden“ + Herunterladen)
|   +-- Bestätigungen mit Zeitpunkt und Version
|   +-- Nach erneutem Absenden: „Geändert seit der Rückfrage“ markiert die geänderten Angaben
+-- Rechte Spalte (bleibt beim Scrollen sichtbar): Entscheidung
|   +-- Prüfliste (4 Häkchen)
|   +-- „Freigeben“ (gesperrt mit Erklärung, bis alle 4 abgehakt sind)
|   +-- „Rückfrage stellen“ (Dialog mit Text und Zähler)
|   +-- „Ablehnen“ (Dialog: Grund aus Liste + persönlicher Text)
|   +-- Bei Freigegebenen stattdessen: „Freigabe entziehen“ bzw. „Wieder freischalten“
+-- Verlauf: abgesendet, Rückfragen, erneut abgesendet, Entscheidungen, Region geändert
+-- Frühere Anträge desselben Kontos mit Ergebnis (Link)
+-- Interne Notizen: Liste mit Datum und Name, Feld „Notiz hinzufügen“

Startseite (PROJ-4): Kachel „Verkäufer:innen prüfen“ mit Zahl „Zu prüfen“ und „davon überfällig“
```

Bausteine aus shadcn/ui, alle schon installiert: Tabs, Table, Badge, Checkbox, Dialog, AlertDialog (Bestätigen), Textarea, Select, Pagination, Tooltip. Gestaltung wie das übrige Admin-Panel (Airbnb-Leitbild, `PageHeading`, `EmptyState`, `TaskTile`). Optimiert für Desktop, auf dem Tablet stehen die zwei Spalten untereinander.

### B) Daten

**Antrag (bestehend aus PROJ-5), ergänzt um:**
- Ablehnungsgrund aus der festen Liste (zusätzlich zum vorhandenen persönlichen Text)
- Bearbeitungsstand (ändert sich bei jeder Änderung; dient dem Erkennen paralleler Bearbeitung)

**Ablehnungsgründe** (neu, als Daten wie Gewerke und Regionen): Kürzel, Text, Reihenfolge, aktiv. So lässt sich die Liste ändern, ohne Code anzufassen.

**Eingereichte Fassungen** (neu): Bei jedem Absenden speichert die Datenbank eine Kopie der Angaben samt Dateiliste. Aus dem Vergleich der letzten beiden Fassungen entsteht „Geändert seit der Rückfrage“. Nur Admins lesen sie. Dafür wird die Absende-Funktion aus PROJ-5 um diesen einen Schritt erweitert.

**Prüf-Verlauf** (neu): je Ereignis Antrag, Art (abgesendet, Rückfrage, erneut abgesendet, freigegeben, abgelehnt, zurückgezogen, Region geändert, Freigabe entzogen, wieder freigeschaltet), Zeitpunkt, Admin, abgehakte Prüfpunkte bzw. Grund und Text. Nur Admins lesen ihn. Das Admin-Protokoll aus PROJ-4 bekommt zusätzlich je Entscheidung einen Eintrag (Bereich „Verkäufer:innen“). Der Verlauf ist die Sicht pro Antrag, das Protokoll die Sicht über alles.

**Interne Notizen** (neu): Konto der Verkäuferin bzw. des Verkäufers, Antrag (zu dem sie geschrieben wurde), Text (max. 2000 Zeichen), Admin mit Name, Zeitpunkt. Sie hängen **am Konto**, nicht nur am Antrag, damit sie nach der Freigabe und bei späteren Anträgen sichtbar bleiben. Nur Admins lesen und fügen hinzu; Ändern und Löschen verweigert die Datenbank wie beim Protokoll.

**Laden** (neu, wird von PROJ-7 und PROJ-12 weiter genutzt):
- Inhaber-Konto (je Konto höchstens ein Laden), Herkunft (Antrag)
- Name, Adresse, Region, Telefon, Öffnungszeiten, Highlights, Gewerke, Geschichte (aus „Herstellung“), Website, Instagram
- Fotos: Verweise auf die Antragsfotos
- Sichtbarkeit: Entwurf oder veröffentlicht (das Veröffentlichen kommt mit PROJ-7)
- Freigabe: aktiv oder entzogen, mit Zeitpunkt
- Lesen: die Inhaberin bzw. der Inhaber und Admins. Öffentlich lesbar nur „veröffentlicht und aktiv“ (Regel entsteht schon jetzt, genutzt ab PROJ-12).

**Rolle:** Die Händler-Rolle steht wie die Admin-Rolle in der Rollenliste des Kontos (PROJ-2). Die Entscheidungs-Funktion setzt bzw. entfernt sie.

**E-Mail-Ausgang (bestehend), ergänzt um:**
- fünf neue Vorlagen: Freigabe (mit „Ladenseite einrichten“), Rückfrage, Ablehnung, Freigabe entzogen, wieder freigeschaltet
- Verweis auf den Antrag, damit dort „Mail nicht zugestellt“ erscheinen kann, wenn der Versand endgültig fehlschlägt

### C) Abläufe
1. **Übersicht und Suche:** Eine Datenbank-Funktion nur für Admins liefert die Liste je Reiter samt Anzahl, Suchtreffer (Ladenname, Ort, Name, E-Mail-Adresse) und den Hinweisen. Die E-Mail-Adresse liegt im geschützten Kontobereich; nur diese Funktion darf sie für Admins herausgeben. „Überfällig“ rechnet die Datenbank: mehr als 3 Werktage (Mo–Fr) seit dem letzten Absenden.
2. **Antrag öffnen:** Angaben, Dateien, Verlauf, Notizen, frühere Anträge. Fotos und Nachweise kommen als kurzlebige, persönliche Links (wenige Minuten gültig) aus der vertraulichen Ablage; der Browser zeigt PDF und Bilder selbst an.
3. **Freigeben:** Die Oberfläche schickt die vier Häkchen und den Bearbeitungsstand mit. Die Datenbank prüft alles erneut und erledigt in einem Schritt:
   - Status „Freigegeben“, Zeitpunkt
   - Händler-Rolle hinzufügen
   - Laden-Entwurf aus dem Antrag anlegen (bzw. bei einem früheren, entzogenen Laden nichts doppelt)
   - Willkommens-Mail in den Ausgang, Eintrag in Verlauf und Protokoll (mit „eigener Antrag“, wenn Admin und Antragsteller:in dieselbe Person sind)
4. **Rückfrage / Ablehnen:** dieselbe Art Funktion. Ablehnen plant zusätzlich die Löschung des Gewerbenachweises in 30 Tagen über die Löschregel aus PROJ-1 (wie beim Zurückziehen in PROJ-5).
5. **Parallele Bearbeitung:** Stimmt der mitgeschickte Bearbeitungsstand nicht mehr (anderer Admin hat entschieden, Person hat zurückgezogen oder neu abgesendet, Konto gelöscht), lehnt die Datenbank ab. Die Seite zeigt die passende Meldung („gerade von [Name] bearbeitet“, „zurückgezogen“, „gibt es nicht mehr“) und lädt den neuen Stand. Eingegebene Texte bleiben im Dialog stehen.
6. **Freigabe entziehen / wieder freischalten:** Funktion mit Begründung. Rolle entfernen bzw. zurückgeben, Laden auf „entzogen“ bzw. „aktiv“ (der vorherige Zustand Entwurf/veröffentlicht bleibt erhalten), Mail, Verlauf, Protokoll. Bestellungen bleiben unberührt.
7. **Wann die Rolle wirkt:** Die Rolle steckt in der Anmeldung der Person und wird von Supabase spätestens nach einer Stunde erneuert. Damit die Änderung früher greift:
   - Nach einer Freigabe holt die Kontoseite (Web und App) beim Öffnen eine frische Anmeldung, wenn der Antrag „Freigegeben“ ist, die Rolle aber noch fehlt.
   - Beim Entziehen ist der Laden sofort unsichtbar, weil die Sichtbarkeit am Laden-Status hängt, nicht an der Rolle.
   - **Regel für alle späteren Händler-Features (PROJ-7 ff.):** Händler-Rechte prüfen in der Datenbank zusätzlich, dass der Laden „aktiv“ ist. Damit ist ein entzogener Zugang sofort gesperrt, auch wenn die alte Anmeldung noch eine Stunde gilt.
8. **Mail nicht zustellbar:** Der bestehende Versand (Brevo) markiert eine Mail nach den Wiederholungen als fehlgeschlagen. Antrag und Liste zeigen dann „Mail nicht zugestellt“; die Entscheidung bleibt gültig.

### D) Technische Entscheidungen (warum)
- **Entscheidungen als Datenbank-Funktionen statt eigener Server-Schnittstellen:** Gleiches Muster wie PROJ-4/5. Nur so laufen Status, Rolle, Laden, Mail und Protokoll garantiert zusammen, und niemand kann Schritte an der Oberfläche vorbei auslassen.
- **Bearbeitungsstand mitschicken:** Einfachster sicherer Schutz gegen zwei Admins gleichzeitig, ohne Sperren, die hängen bleiben können.
- **Fassungen beim Absenden speichern:** Nur so lässt sich zuverlässig zeigen, was sich seit der Rückfrage geändert hat. Der Antrag selbst wird ja überschrieben.
- **Notizen am Konto statt am Antrag:** Bleiben nach der Freigabe und bei Folgeanträgen erhalten, wie in der Spec verlangt.
- **Fotos bleiben bis zur Veröffentlichung in der vertraulichen Ablage:** Der Laden-Entwurf verweist nur auf die Antragsfotos. In die öffentliche Bildablage kopiert sie erst PROJ-7 beim Veröffentlichen. So ist vor der Veröffentlichung wirklich nichts öffentlich erreichbar, und die Freigabe bleibt ein einziger Datenbank-Schritt.
- **Laden-Status zusätzlich zur Rolle:** Die Rolle in der Anmeldung kann bis zu einer Stunde alt sein. Der Laden-Status in der Datenbank wirkt sofort. Deshalb ist er die maßgebliche Sperre.
- **Ablehnungsgründe als Daten:** Die Liste ist noch offen (Open Questions) und kann sich ändern, ohne neuen Code.
- **„Überfällig“ ohne Feiertage:** Mo–Fr reicht für den Start. Feiertage in Schleswig-Holstein lassen sich später als Liste nachtragen.
- **PDF-Anzeige durch den Browser:** Kein zusätzliches Paket nötig; Chrome, Firefox und Safari zeigen PDFs selbst an.

### E) Pakete
Keine neuen Pakete.

### F) Arbeitspakete
1. **/frontend (Web, Admin-Panel):** Bereich im Verzeichnis und Zähler für die Kachel, Übersicht mit Reitern, Suche und Leerzuständen, Antragsansicht mit Prüfliste, Dialogen, Verlauf, Notizen, Dateivorschau, Hinweis „Geändert seit der Rückfrage“; Kontoseite holt nach der Freigabe eine frische Anmeldung und zeigt „Ladenseite einrichten“ (Ziel kommt mit PROJ-7).
2. **/backend:** Ablehnungsgründe, eingereichte Fassungen (Erweiterung des Absendens), Prüf-Verlauf, Notizen, Laden, Ergänzungen an Antrag und E-Mail-Ausgang, Regeln (RLS), Funktionen für Liste/Suche, Freigeben, Rückfrage, Ablehnen, Entziehen, Wieder freischalten, Region, Notiz; fünf Mail-Vorlagen im Versanddienst; Beispieldaten fürs Testprojekt (Anträge in allen Status).
3. **App (Expo):** Nur die Kontoseite: frische Anmeldung nach Freigabe und Hinweis „Ladenseite einrichten“. Das Admin-Panel gibt es nicht in der App.
4. **Tests:** Unit-Tests für Werktage/„Überfällig“ und den Vergleich der Fassungen; E2E für alle Akzeptanzkriterien inklusive zwei Admins gleichzeitig und Zugriffsschutz.

### G) Manuelle Schritte für den Gründer
- Ablehnungsgründe und Mail-Texte bestätigen (Open Questions). Bis dahin gelten die Entwürfe.
- Wie bei PROJ-5: Datenbank-Änderungen mit Lösch-Befehlen spielst du im SQL-Editor ein; ich lege sie dir fertig hin.

## Implementation Notes (Frontend)
_Stand 2026-12-10, Web (Admin-Panel)._

**Gebaut**
- **Bereich „Verkäufer:innen“:**
  - Eintrag im Bereichs-Verzeichnis (`src/lib/admin/sections.ts`).
  - Reiter in der Kopfzeile mit Zähler.
  - Kachel „Verkäufer:innen prüfen“ auf der Startseite mit „N offen · davon M überfällig“.
  - Zähler-Verzeichnis (`src/lib/admin/tasks.ts`) und `TaskTile` können jetzt einen Zusatz wie „davon 2 überfällig“ anzeigen; bestehende Zähler funktionieren unverändert.
- **Übersicht** `/verkaeuferinnen`:
  - Suchfeld (Laden, Ort, Name, E-Mail; findet über alle Reiter, öffnet den ersten Reiter mit Treffern).
  - Sechs Reiter mit Anzahl (shadcn Tabs als Pillen, jeder Reiter mit eigener Adresse).
  - Tabelle mit Laden, Inhaber:in, Ort, Gewerk, Region bzw. „Außerhalb der Startregion“ und Datum (je Reiter: abgesendet, Rückfrage seit, zuletzt geändert, entschieden).
  - Hinweise „Überfällig“, „Freigabe entzogen“, „Mail nicht zugestellt“ und „Früherer Antrag“.
  - „Zu prüfen“ und „Rückfrage“ zeigen die ältesten zuerst.
  - Leerzustände je Reiter und für die Suche, Seitenblättern (50 je Seite).
- **Antragsansicht** `/verkaeuferinnen/<antrag>`:
  - **Links:**
    - alle Angaben (nur lesen)
    - „Geändert seit der Rückfrage“ mit hervorgehobenen Abschnitten, auch bei Fotos und Nachweis
    - Fotos im Raster, groß im Dialog
    - Gewerbenachweis als Vorschau im Browser (PDF und Bild), mit „In neuem Tab öffnen“ und „Herunterladen“
    - „Datei kann nicht angezeigt werden“, wenn ein Bild nicht lädt
    - Verlauf und frühere Anträge desselben Kontos
  - **Rechts** (bleibt am Desktop beim Scrollen stehen):
    - Prüfliste mit vier Punkten; „Freigeben“ ist gesperrt mit Erklärung, bis alles abgehakt ist
    - „Rückfrage stellen“ und „Ablehnen“ (Grund + Text) als Dialoge mit Zeichenzähler (2000)
    - Bestätigungsdialog für „Freigeben“ und „Wieder freischalten“
    - „Freigabe entziehen“ mit Begründung
    - Region-Auswahl mit Hinweis „Region zuordnen“
    - interne Notizen
  - **Hinweise:** „Mail nicht zugestellt“ (mit Telefonnummer), offene Rückfrage bzw. Ablehnungstext, „eigener Antrag“.
  - „Diesen Antrag gibt es nicht mehr“ für unbekannte oder gelöschte Anträge.
- **Zwei Admins gleichzeitig:** Jede Entscheidung schickt den Bearbeitungsstand mit. Ist er veraltet, steht die Meldung („gerade von [Name] bearbeitet“, „zurückgezogen“, „gibt es nicht mehr“) im offenen Dialog, die Seite lädt den neuen Stand, und der getippte Text bleibt stehen. Nach erneutem Absenden beginnt die Prüfliste leer.
- **Kontoseite (Web):**
  - Ist der Antrag freigegeben, die Rolle aber noch nicht in der Anmeldung, holt die Karte einmal eine frische Anmeldung.
  - Danach steht dort „Ladenseite einrichten“. Der Knopf ist noch gesperrt, mit dem Hinweis „Der Shop-Editor kommt in Kürze“; das Ziel kommt mit PROJ-7.
- **Logik und Tests:** `src/lib/seller-review/review.ts` enthält Reiter, Prüfliste, Ablehnungsgründe (Entwurf), Werktage/„Überfällig“ (Berliner Tage, Mo–Fr) und den Vergleich der Fassungen. 8 neue Unit-Tests; insgesamt 125 grün. Lint und Build sind sauber.
- Im Browser geprüft (Chrome, 1440/768/375 px, kein seitliches Überlaufen):
  - Freigeben mit Prüfliste
  - Rückfrage
  - Ablehnen nach einem Konflikt mit einem zweiten Tab
  - Notiz
  - Suche
  - PDF-Vorschau und beschädigte Datei
  - unbekannter Antrag

**Vorläufig bis `/backend`**
- **Beispieldaten statt Datenbank:** `src/lib/seller-review/mock.ts` hält 10 Beispielanträge in allen Status im Speicher des Servers. Ein Neustart setzt sie zurück. Im Live-Betrieb verweigert der Code das.
- Diese Teile behalten bei `/backend` ihre Form und wechseln nur die Quelle:
  - `data.ts` (Laden) und `actions.ts` (Entscheidungen als Server Actions, prüfen Admin-Rolle mit Zwei-Faktor und Eingaben mit Zod) wechseln auf die Datenbank-Funktionen.
  - Die Ablehnungsgründe kommen dann aus der Datenbank.
- Die Bestätigungen zeigen noch keinen Zeitpunkt und keine Version. Diese Felder liefert die Datenbank (Spalten aus PROJ-5) erst mit `/backend`.
- Die Beispiel-PDFs sind direkt in die Seite eingebettet. Grund: admin.lokaly.de verbietet aus Sicherheitsgründen jedes Einbetten, auch von eigenen Adressen, und das bleibt so.

**Für /backend zu beachten**
- Echte Nachweise kommen als kurzlebige Links aus der Supabase-Ablage. Prüfen, dass Supabase sie in der Vorschau einbetten lässt; sonst bleibt „In neuem Tab öffnen“.
- Ob die Datei angezeigt werden kann, lässt sich bei PDFs im Browser nicht erkennen. „Herunterladen“ und „In neuem Tab öffnen“ stehen deshalb immer darunter.

**Abweichungen**
- Reiter sind shadcn Tabs mit Links statt umschaltender Inhalte, damit jeder Reiter eine eigene Adresse hat (Neuladen und „Zurück“ behalten den Platz).
- App (Expo): Die Kontoseite der App folgt zusammen mit den noch offenen App-Bildschirmen aus PROJ-5.

## Implementation Notes (Backend)

**Datenbank** (`supabase/migrations/20261210160000_seller_review.sql`, im Testprojekt eingespielt)
- **Neue Tabellen**, alle mit RLS:
  - `rejection_reasons`: 5 Gründe als Daten, nur Admins lesen
  - `seller_application_submissions`: Kopie der Angaben bei jedem Absenden, für „Geändert seit der Rückfrage“
  - `seller_review_events`: Verlauf
  - `seller_review_notes`: interne Notizen. Sie sind unveränderlich, auch für den Service-Schlüssel. Nur das Lösen der Verknüpfung beim Löschen eines Kontos ist erlaubt.
  - `shops`: Laden-Entwurf. Die Inhaberin liest nur, solange der Zugang aktiv ist. Alle lesen veröffentlichte und aktive Läden. Ändern ist erst mit PROJ-7 möglich.
- **`seller_applications`**: neue Spalten `version` (zählt bei jeder Änderung hoch, per Trigger) und `rejection_category`.
- **`email_outbox`**: neue Spalte `application_id` und 5 neue Vorlagen.
- **Alle Entscheidungen** laufen über geprüfte Datenbank-Funktionen (`admin_*`, security definer). Jede prüft Admin-Rolle und Zwei-Faktor sowie den Bearbeitungsstand (`conflict` mit Name, `withdrawn`, `not_found`) und erledigt in einem Schritt:
  - Status setzen
  - Händlerrolle in `app_metadata` setzen oder entfernen
  - Laden anlegen bzw. Zugang ändern
  - Verlauf und Admin-Protokoll schreiben
  - Mail in die Warteschlange stellen
  - bei Ablehnung: Nachweise zur Löschung in 30 Tagen vormerken
- **Sofortige Sperre beim Entziehen:** Die Anmeldung behält die alte Rolle bis zu 1 Stunde. Deshalb gilt für Zugriffe der Zugang des Ladens (`private.is_active_merchant()`).
- **Lesen:**
  - `admin_seller_review_list`: Reiter, Suche nach Name, Ort und E-Mail, 50 pro Seite, Zähler je Status
  - `admin_seller_review_count`: offen und überfällig, für die Aufgaben-Kachel
  - `admin_seller_review_detail`: alles für die Detailseite
- **PROJ-5 angepasst:** `submit_seller_application` legt die Kopie und den Verlaufseintrag an, `withdraw_seller_application` den Eintrag „zurückgezogen“.

**Web**
- `data.ts` und `actions.ts` rufen die Datenbank-Funktionen auf. Die Beispieldaten (`mock.ts`) sind gelöscht.
- Server Actions prüfen Eingaben mit Zod und übersetzen Datenbank-Meldungen in Sätze (`decisionError` in `review.ts`).
- Ablehnungsgründe kommen aus der Datenbank.
- Fotos und Nachweise sind kurzlebige signierte Links (5 Minuten). Supabase erlaubt das Einbetten, die PDF-Vorschau funktioniert also auch mit echten Dateien.
- Einträge im Admin-Protokoll verlinken auf den Antrag (Objektart `seller-application`).

**E-Mails:** Die Edge Function `send-emails` (Version 2) hat die Vorlagen:
- `verkaeufer_freigegeben`
- `antrag_rueckfrage`
- `antrag_abgelehnt`
- `freigabe_entzogen`
- `wieder_freigeschaltet`

Persönliche Texte werden maskiert, Zeilenumbrüche bleiben erhalten. 6 Unit-Tests.

**Geprüft gegen die Testdatenbank** (temporäres Skript, 56 Prüfungen grün, Testkonten danach gelöscht):
- **Zugriff:**
  - Admin ohne Zwei-Faktor, Kund:in und Nutzer:innen ohne Anmeldung werden abgewiesen
  - Kund:innen lesen keine der neuen Tabellen
- **Liste, Suche und Detail:** Suche auch nach E-Mail, Region aus der PLZ, signierte Links
- **Rückfrage mit Konflikt** einer zweiten Admin (mit Name), danach erneutes Absenden mit zweiter Kopie
- **Region und Notiz;** Notizen lassen sich nicht ändern oder löschen
- **Freigabe:**
  - gesperrt, solange die Prüfliste unvollständig ist
  - Händlerrolle gesetzt, Laden-Entwurf aus dem Antrag angelegt, Mail in der Warteschlange
  - Andere sehen den Entwurf nicht, der Antrag ist nicht mehr änderbar
- **Entziehen und Freischalten:**
  - Rolle und Zugang wechseln
  - Mit der alten Sitzung ist der Laden sofort unsichtbar
- **Ablehnung:** unbekannter Grund abgewiesen, Nachweise zur Löschung vorgemerkt, keine Freigabe danach möglich
- **Protokoll:** alle 7 Aktionen eingetragen

**Im Browser geprüft** (temporärer Playwright-Lauf mit echtem Antrag und Admin mit Zwei-Faktor): Liste mit Suche, Detailseite mit Datei-Links, Ablehnen mit den 5 Gründen aus der Datenbank, Link im Protokoll.

**Fehler unterwegs behoben:**
- Die Detailseite lud nicht, weil die Umwandlung der Antragsdaten in einer reinen Browser-Datei lag. Sie liegt jetzt in `src/lib/seller-application/rows.ts`. `store.ts` reicht sie weiter, PROJ-5 bleibt unverändert.
- Das Admin-Protokoll erlaubt als Objektart nur `[a-z0-9-]`. Die Funktionen schrieben `seller_application`, die Objektart heißt jetzt `seller-application` (Migration `seller_review_audit_object_type`).

**Supabase-Sicherheitshinweise:**
- „Signed-in users can execute SECURITY DEFINER function“ ist für die `admin_*`- und Antrags-Funktionen gewollt: Jede prüft Rolle bzw. eigenes Konto selbst, für Nutzer:innen ohne Anmeldung sind sie gesperrt.
- Keine neuen Warnungen sonst.

**Offen**
- Die Texte der Ablehnungsgründe und Mails sind Entwürfe (siehe Open Questions).
- App (Expo): Die Händler-Ansicht der Kontoseite folgt mit den App-Bildschirmen aus PROJ-5.

**Nachbesserung nach QA (2026-12-10)**
- **BUG-1 behoben:** Unter „Bestätigungen“ steht jetzt bei beiden Häkchen der Zeitpunkt („am 10.12.2026, 21:46 Uhr“), bei den Bedingungen zusätzlich die Fassung (z. B. `entwurf-2026-12`). Die Werte lieferte die Datenbank schon. Neu ist das Feld `confirmations` in den Detaildaten (`review.ts`, `data.ts`), das an `application-details.tsx` weitergereicht wird. Die gemeinsame Antragsstruktur aus PROJ-5 bleibt unverändert.
- **BUG-2 behoben:** Migration `20261210170000_seller_review_qa_fixes.sql` (im Testprojekt angewendet). `submit_seller_application` legt die Eingangsbestätigung jetzt über `private.enqueue_application_email` an, also mit `application_id`. Scheitert sie, zeigt der Antrag „Mail nicht zugestellt“. Inhalt und Empfänger der Mail sind unverändert.
- **BUG-3 offen:** Dafür müssen sich die Zugriffsregeln für Läden ändern, und das braucht die Zustimmung des Gründers. Geplant ist das vor PROJ-12.
- Tests: Die E2E-Reihe hat jetzt 29 Tests (neu: „Eingangsbestätigung nicht zugestellt“, erweitert: „Antrag ansehen“ prüft Zeitpunkt und Fassung). Chrome 29/29, PROJ-5-Reihe 31/31, Unit-Tests 128/128, Lint ohne Fehler.

## QA Test Results

**Tested:** 2026-12-10
**App URL:** http://admin.localhost:3000 (Admin-Panel), http://localhost:3000 (Kontoseite)
**Tester:** QA Engineer (AI)
**Umgebung:** Testprojekt „LOKALY Test“. Alle Testkonten, Dateien, Löschpläne und Protokolleinträge wurden danach gelöscht.

**Automatische Tests**
- Neue E2E-Reihe `tests/PROJ-6-haendler-pruefen-und-freigeben.spec.ts` mit 28 Tests.
  - Chrome: 28/28.
  - Firefox und Safari Desktop: 56/56, gestartet mit `PROJ6_ALL_BROWSERS=1`.
  - Mobile Safari überspringt die Reihe, weil der Admin-Bereich für den Desktop gebaut ist. Die Breite 375 px prüft ein eigener Test in Chrome.
- Unit-Tests: 128/128.
- Regression (bestehende E2E): 71 bestanden, 2 rot. Beide Tests waren veraltet, weil PROJ-6 die Stellen absichtlich geändert hat. Sie sind angepasst und laufen grün:
  - PROJ-4: Die Admin-Startseite zeigt jetzt die Kachel statt des Willkommenstexts.
  - PROJ-5: Die Kontoseite für Händler:innen zeigt jetzt „Ladenseite einrichten“.
- **Leistung:** Mit 500 Anträgen lädt die Liste in 60–190 ms, die Suche in rund 65 ms und der Zähler in rund 140 ms. Gefordert sind unter 2 Sekunden.

### Acceptance Criteria Status

#### Übersicht
- [x] Kachel „Verkäufer:innen prüfen“ mit Anzahl und „davon N überfällig“, Klick führt zur Übersicht
- [x] Sechs Reiter mit Anzahl, „Zu prüfen“ voreingestellt
- [x] „Zu prüfen“: älteste zuerst, mit Ort, Gewerk, Region bzw. „Außerhalb der Startregion“ und Datum
- [x] „Überfällig“ nach mehr als 3 Werktagen
- [x] Suche nach Ladenname, Ort, Name der Inhaber:in und E-Mail über alle Reiter
- [x] Leerzustände: freundliche Texte je Reiter und bei der Suche
- [x] „Entwürfe“ mit „Zuletzt geändert“, nur ansehen, keine Entscheidungs-Knöpfe

#### Antrag ansehen
- [x] Alle Angaben, Status mit Datum und Verlauf, Bestätigungen mit Zeitpunkt und Bedingungs-Version (BUG-1 behoben, in der erneuten QA bestätigt)
- [x] Fotos groß im Dialog, PDF im Browser. Kurzlebiger signierter Link, das Einbetten ist erlaubt, „In neuem Tab öffnen“ ist vorhanden.
- [x] Hinweis auf frühere Anträge mit Ergebnis, in der Liste die Marke „Früherer Antrag“
- [x] Region einstellen: gespeichert und im Protokoll. Sonst sind keine Angaben änderbar.

#### Entscheiden
- [x] „Freigeben“ ist gesperrt, bis alle vier Prüfpunkte abgehakt sind, mit Erklärung
- [x] Freigeben setzt:
  - Status
  - Händler-Rolle
  - Laden-Entwurf mit Name, Telefon, Website, Instagram, Geschichte, Fotos und Region (nicht öffentlich)
  - Willkommens-Mail
- [x] Rückfrage:
  - Text ist Pflicht, mehr als 2000 Zeichen werden abgewiesen
  - Danach stimmen Status und Text, und die Person kann ihre Rückfrage lesen
  - Mail und Protokoll sind da
- [x] Ablehnen, auch aus „Rückfrage“ heraus:
  - Grund und Text sind Pflicht, die 5 Gründe kommen aus der Datenbank
  - Mail ist da
  - Beide Dateien sind zur Löschung in 30 Tagen vorgemerkt
- [x] Protokoll: Admin, Zeitpunkt, Antrag, Entscheidung, Prüfliste bzw. Ablehnungsgrund
- [x] Erneut abgesendet: „Geändert seit der Rückfrage“ erscheint, die Prüfliste ist wieder leer

#### Nach der Freigabe
- [x] Freigabe entziehen:
  - Begründung ist Pflicht
  - Die Rolle ist weg, und der Laden ist sofort unsichtbar, auch für die noch angemeldete Person
  - Mail und Protokoll sind da
- [x] Wieder freischalten: Die Rolle ist zurück, der Laden ist im vorherigen Zustand (veröffentlicht bleibt veröffentlicht), Mail und Protokoll sind da
- [ ] Laufende Bestellungen bleiben erhalten: noch nicht prüfbar, Bestellungen kommen mit PROJ-15/19. Entziehen löscht nichts, nur der Zugang ändert sich.

#### Notizen
- [x] Notiz mit Name und Datum. HTML wird als Text angezeigt. Andere Konten sehen keine Notizen. Ändern ist nicht möglich, auch mit dem Service-Schlüssel nicht, und Löschen auch nicht.
- [x] Notizen sind nach der Freigabe weiter sichtbar

#### Schutz
- [x] Ohne Admin-Rolle, ohne Zwei-Faktor oder ohne Anmeldung sind Liste, Detail, Notizen, Entscheidungen, Verlauf und fremde Nachweise gesperrt
- [x] An der Oberfläche vorbei wird alles abgewiesen:
  - Freigabe mit unvollständiger oder doppelter Prüfliste
  - Freigabe aus dem Entwurf
  - erfundener Grund
  - mehr als 2000 Zeichen
  - Entziehen oder Freischalten im falschen Status

### Edge Cases Status
- [x] **Zwei Admins:** Wer zuerst entscheidet, gewinnt. Die Meldung nennt den Namen (Zweita), der getippte Text bleibt stehen.
- [x] **Zurückgezogen während der Prüfung:** Freigeben wird mit „zurückgezogen“ abgelehnt, es entsteht keine Rolle.
- [x] **Konto während der Prüfung gelöscht:** Der Dialog meldet „gibt es nicht mehr“, die Seite zeigt den Leerzustand, und die Suche findet nichts mehr.
- [x] **Mail nicht zugestellt:** Bei einer gescheiterten Entscheidungs-Mail erscheint der Hinweis in Liste und Antrag, mit Telefonnummer. Seit der Behebung von BUG-2 gilt das auch für die Eingangsbestätigung.
- [x] **Freigegebene Person ist angemeldet:** Die Kontoseite zeigt „Ladenseite einrichten“.
- [x] **Freigabe entzogen, Person ist angemeldet:** Der Laden ist sofort unsichtbar, auch mit der alten Anmeldung.
- [x] **Außerhalb der Startregion bzw. unklare PLZ:** „Region zuordnen“ erscheint, Freigeben ist trotzdem möglich.
- [x] **Abgelehnte Person stellt neuen Antrag:** Er erscheint unter „Zu prüfen“ mit Hinweis. Übernimmt sie den alten Nachweis, entfällt dessen Löschfrist (geprüft im Code und in PROJ-5).
- [x] **Eigener Antrag:** Er ist prüfbar, Hinweis und Verlauf zeigen „eigener Antrag“, das Protokoll vermerkt `eigener_antrag: true`.
- [x] **Rückfrage bleibt unbeantwortet:** Der Antrag bleibt unter „Rückfrage“ und lässt sich jederzeit ablehnen.
- [x] **Datei lässt sich nicht anzeigen:** Das wurde in /frontend geprüft. „Herunterladen“ und „In neuem Tab öffnen“ sind immer da.

### Security Audit Results
- [x] **Anmeldung:** Alle `admin_*`-Funktionen sind für Nutzer:innen ohne Anmeldung gesperrt.
- [x] **Rechte:** Rolle und Zwei-Faktor werden in jeder Funktion geprüft. Kund:innen lesen keine Prüfungs-Tabellen und keine fremden Nachweise.
- [x] **Umgehen der Oberfläche:** Prüfliste, Status, Grund, Textlänge und Bearbeitungsstand prüft die Datenbank selbst.
- [x] **Suche:** Sonderzeichen (`%`, `_`, `\`) werden maskiert, die Suche ist auf 100 Zeichen begrenzt, die Seitenzahl ist begrenzt. Eine Einschleusung von SQL ist nicht möglich.
- [x] **Schadcode (XSS):** Notizen und Texte erscheinen als Text. Mail-Texte werden maskiert (Unit-Tests).
- [x] **Notizen:** Sie sind unveränderlich (Trigger), es gibt keine Rechte zum Einfügen, Ändern oder Löschen.
- [x] **Dateien:** Signierte Links gelten 5 Minuten. Der Admin-Bereich bleibt für fremde Seiten nicht einbettbar.
- [x] **Begrenzung von Anfragen:** Nicht nötig, weil nur Admins mit Zwei-Faktor zugreifen können.
- [ ] **BUG-3 (Low):** Veröffentlichte Läden geben Nutzer:innen ohne Anmeldung alle Spalten preis, darunter Konto-ID, Antrags-ID und interne Ablagepfade der Fotos.

### Bugs Found

#### BUG-1: Bestätigungen ohne Zeitpunkt und Bedingungs-Version
- **Status:** Behoben (2026-12-10, /backend)
- **Severity:** Medium
- **Steps to Reproduce:**
  1. Einen abgesendeten Antrag im Admin-Panel öffnen.
  2. Expected: Unter „Bestätigungen“ steht, wann die eigene Herstellung bestätigt und die Bedingungen akzeptiert wurden, und welche Bedingungs-Version gilt (Spalten `confirmed_own_production_at`, `accepted_terms_at`, `terms_version` aus PROJ-5).
  3. Actual: Nur „✓ Eigene Herstellung bestätigt“ und „✓ Bedingungen … akzeptiert“. Die Felder fehlen in der Umwandlung der Daten (`rows.ts`) und in der Anzeige.
- **Priority:** Fix before deployment. Das ist ein Akzeptanzkriterium und für Nachweise bei Streitfällen wichtig.

#### BUG-2: Gescheiterte Eingangsbestätigung wird nicht als „Mail nicht zugestellt“ angezeigt
- **Status:** Behoben (2026-12-10, /backend)
- **Severity:** Low
- **Steps to Reproduce:**
  1. Antrag absenden. Die Mail „antrag_eingegangen“ geht raus und scheitert (Status `fehlgeschlagen`).
  2. Expected: Der Antrag zeigt „Mail nicht zugestellt“, damit der Admin die falsche Adresse früh bemerkt.
  3. Actual: Kein Hinweis. `submit_seller_application` legt die Mail ohne `application_id` an, der Hinweis wertet nur verknüpfte Mails aus. Entscheidungs-Mails funktionieren richtig.
- **Priority:** Fix in next sprint

#### BUG-3: Öffentliche Laden-Daten enthalten interne Spalten
- **Severity:** Low (wirkt erst, wenn PROJ-7 Läden veröffentlicht)
- **Steps to Reproduce:**
  1. Ohne Anmeldung `shops` mit `visibility = veroeffentlicht` lesen.
  2. Expected: nur öffentliche Angaben.
  3. Actual: Auch `owner_id`, `application_id`, `photo_paths` (Pfade in der vertraulichen Ablage) und `access_changed_at` werden geliefert.
- **Priority:** Vor PROJ-12 klären: öffentliche Sicht oder Spaltenrechte nur für die öffentlichen Felder.

### Erneute QA nach den Korrekturen (2026-12-11)
**Geprüft:** Korrekturen für BUG-1 und BUG-2 (Commit a8cb40a) und ihre Nebenwirkungen.
- **BUG-1 bestätigt behoben:** Unter „Bestätigungen“ stehen Zeitpunkt („am 10.12.2026, 21:46 Uhr“) und Fassung (`entwurf-2026-12`). Grün in Chrome, Firefox und Safari.
- **BUG-2 bestätigt behoben:** Die Eingangsbestätigung trägt die `application_id`, und eine gescheiterte Zustellung zeigt „Mail nicht zugestellt“ schon unter „Zu prüfen“. Grün in Chrome, Firefox und Safari.
- **Datenbank:** Die Funktion im Testprojekt entspricht der Migration. Alle Mails zu Anträgen laufen jetzt über `enqueue_application_email`. Nur die Warnung „Entwurf wird gelöscht“ bleibt ohne Antrags-Verknüpfung, das ist gewollt, weil Entwürfe noch nicht geprüft werden. Die Rechte haben sich nicht geändert: ohne Anmeldung kein Zugriff, angemeldete Nutzer:innen dürfen absenden.
- **Sicherheit:** Es werden keine neuen Daten preisgegeben. Zeitpunkte und Fassung lieferte die Admin-Detailfunktion schon vorher, jetzt werden sie nur angezeigt.
- **Automatische Tests:**
  - Unit-Tests: 128/128. Lint ohne Fehler (1 alte Warnung in einer shadcn-Datei).
  - PROJ-6 in Chrome: 29/29, zweimal grün.
  - PROJ-6 in Firefox und Safari: 27 bestanden, darunter beide Tests zu den Korrekturen. 2 Tests brachen ab, weil Anfragen an Supabase nach 5 Minuten ohne Antwort abgebrochen wurden (`HeadersTimeoutError`). Die übrigen Tests der Reihe liefen danach nicht mehr. Die abgebrochenen Tests („Rückfrage“, „Erneut abgesendet“) berühren die Korrekturen nicht und waren in der ersten QA in beiden Browsern grün.
  - Regression (alle E2E in Chrome): 85 bestanden, 3 rot. Alle drei liefen in Zeitüberschreitungen, weil der Rechner überlastet war (Last bis 25, der Lauf dauerte 1,3 h statt etwa 15 min). Danach einzeln wiederholt:
    - PROJ-6 „Ablehnen aus Rückfrage“: grün.
    - PROJ-5 „375px“: grün.
    - PROJ-2 „Zwei-Faktor ein/aus“: unter dieser Last nicht grün zu bekommen. Der Test wartet dreimal 31 Sekunden auf einen neuen Code und hat insgesamt nur 150 Sekunden. Beim Abbruch war die Seite in Ordnung (Code-Feld bzw. Dialog „Der Code stimmt nicht“ sichtbar). Seit der ersten QA, in der der Test grün war, wurde an Anmeldung und Konto nichts geändert. **Kein Fehler in der App.** Bei normaler Last sollte er vor dem Deploy noch einmal laufen.
- **Aufräumen:** Die abgebrochenen Läufe ließen 15 Testkonten mit Anträgen, Dateien, Löschplänen und 3 Protokolleinträgen zurück. Alles ist gelöscht, die Datenbank ist wieder im Ausgangszustand. Im Speicher liegen noch 12 ältere Testdateien vom 10.12. (13:32 UTC) zu Konten, die es nicht mehr gibt. Sie stammen nicht aus dieser QA und warten auf eine Entscheidung des Gründers.

### Summary
- **Acceptance Criteria:** 23/24 bestanden, 1 noch nicht prüfbar (Bestellungen, PROJ-15/19)
- **Bugs Found:** 3 (0 critical, 0 high, 1 medium, 2 low). BUG-1 und BUG-2 sind behoben und bestätigt, BUG-3 (Low) ist offen.
- **Security:** bestanden. Eine niedrige Empfehlung für später (BUG-3).
- **Production Ready:** YES. Es gibt keine kritischen oder hohen Fehler.
- **Recommendation:** Deploy ist möglich. Vorher bei normaler Last die komplette E2E-Reihe einmal laufen lassen (wegen der Zeitüberschreitungen in dieser Nacht). BUG-3 vor PROJ-12 beheben.

## Deployment
**Umgebung:** Testumgebung (erste Bereitstellung des Projekts, zusammen mit PROJ-1 bis PROJ-5)
**Deployed:** 2026-12-14
**Shop:** https://test.lokaly.de
**Admin-Panel:** https://admin-test.lokaly.de
**Backend:** Supabase-Projekt „LOKALY Test“ (`qtmkqdovskvviccecucg`)
**Commit:** `bd23e5f` auf `main` (Vercel baut jeden Push auf `main` automatisch)

**Vor der Bereitstellung geprüft**
- `npm run build` und `npm run lint`: ohne Fehler (1 alte Warnung in einer shadcn-Datei).
- Komplette E2E-Reihe (Chrome und Mobile Safari): 156 bestanden, 5 rot.
  - 4 davon waren einzeln wiederholt grün. Sie scheiterten nur an der Zeit, weil zu viele Tests gleichzeitig liefen.
  - Einer (PROJ-4, Mobile Safari) war ein Fehler im Test: Er wartete nicht, bis der Filter „Von“ übernommen war. Der Test wurde korrigiert und ist jetzt in beiden Browsern grün. In der App lag kein Fehler.
- Alle 17 Migrationen sind im Testprojekt angewendet. Im Repository liegen keine Geheimnisse.

**Einrichtung (einmalig, durch den Gründer, Anleitung `docs/production/vercel-testumgebung.md`)**
- Vercel (Hobby), Projekt `lokaly`, verbunden mit GitHub `lokalyde/LOKALY`. Die Vercel-GitHub-App hat nur Zugriff auf dieses Repository.
- Umgebungsvariablen: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (als „sensitive“ markiert), `NEXT_PUBLIC_APP_ENV=test`, `ADMIN_HOST=admin-test.lokaly.de`, `SITE_URL=https://test.lokaly.de`.
- DNS bei GoDaddy: CNAME `test` und `admin-test` → `bf82a8399e33abbf.vercel-dns-017.com`. Die übrigen Einträge, zum Beispiel für E-Mail, sind unverändert.
- Supabase-Auth: Site URL `https://test.lokaly.de`, Redirect-URLs `https://test.lokaly.de/**` und `http://localhost:3000/**`.

**Nach der Bereitstellung geprüft**
- test.lokaly.de lädt mit dem Band „Testumgebung“. test.lokaly.de/admin zeigt „Seite nicht gefunden“.
- admin-test.lokaly.de leitet zur Admin-Anmeldung. Die Anmeldung mit Passwort und Code funktioniert, das Protokoll vermerkt „Angemeldet“ in der Umgebung `test`.
- Sicherheitsangaben im Admin-Panel: `X-Frame-Options: DENY`, `frame-ancestors 'none'`, HSTS mit `includeSubDomains`.
- Die Startseite des Shops zeigt noch die Next.js-Vorlage. Sie wird mit PROJ-13 gebaut.

**Offen**
- Den Supabase-Geheimschlüssel des Testprojekts austauschen. Er war am 13.12. auf einem Screenshot im Chat zu sehen. Das muss passieren, bevor echte Verkäufer:innen die Testseite nutzen oder Screenshots geteilt werden.
- BUG-3 (öffentliche Laden-Spalten) vor PROJ-12 beheben.
- Live-Start (eigenes Supabase-Live-Projekt, lokaly.de und admin.lokaly.de, Mail-Versand über die eigene Domain) ist eine eigene Phase vor dem Start.
