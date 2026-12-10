# PROJ-6: Admin-Panel: Händler prüfen und freigeben

## Status: Planned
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

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)
_To be added by /architecture_

## QA Test Results
_To be added by /qa_

## Deployment
_To be added by /deploy_
