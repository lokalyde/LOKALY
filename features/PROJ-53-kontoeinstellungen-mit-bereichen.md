# PROJ-53: Kontoeinstellungen mit Bereichen

## Status: In Progress
**Created:** 2026-12-21
**Last Updated:** 2026-12-21

## Dependencies
- Requires: PROJ-2 (Anmeldung und Rollen): Vorname, E-Mail ändern, Passwort, Verbundene Anmeldungen, Zwei-Faktor, Konto löschen
- Requires: PROJ-3 (Expo-App-Grundgerüst): Kontoeinstellungen und Konto-Reiter in der App
- Requires: PROJ-9 (Auszahlungen einrichten): Inhalt des Reiters „Auszahlungen“, der von `/konto/laden/auszahlungen` hierher umzieht
- Related: PROJ-52 (Verkäufer-Startseite mit Menü): Menüpunkt „Kontoeinstellungen“, Aufgaben-Karten verlinken auf „Auszahlungen“, „Verkäufer:in werden“ wandert ins Menü
- Later fills: PROJ-45/46 (Geschenkkarten: Reiter „Zahlungen“ für Kund:innen), PROJ-28 (Benachrichtigungen), PROJ-16 (Sperre bei offenen Bestellungen)

## Überblick
Die Kontoeinstellungen werden von einer langen Seite zu einer **Seite mit Bereichen** nach Vorbild von Airbnb: auf dem Computer links eine Liste der Bereiche, rechts der Inhalt; auf dem Handy erst die Liste, dann der Bereich als eigene Seite. Jede Angabe ist eine **Zeile mit Wert und „Bearbeiten“**, die sich beim Klick aufklappt. Die **Auszahlungen** aus PROJ-9 ziehen aus dem Shop-Editor hierher in den Bereich „Zahlungen & Auszahlungen“.

Optik: Aufbau, Abstände, Rundungen, Schatten und Übergänge eng an Airbnb angelehnt; Schrift (Lokaly Sans), Farben (Tealy), Logo, Symbole und Illustrationen bleiben LOKALY (siehe `docs/design-system.md`). Kein Nachbau.

**Änderungen und Ergänzungen vorbehalten:** Die Bereiche sind ein Start und dürfen später angepasst und ergänzt werden (z. B. Benachrichtigungen, Sprachen).

### Bereiche
| Bereich | Inhalt | Wer sieht ihn |
|---------|--------|---------------|
| Persönliche Daten | Vorname, E-Mail-Adresse | alle |
| Anmeldung & Sicherheit | Passwort, Verbundene Anmeldungen (Apple/Google), Zwei-Faktor-Anmeldung, Konto löschen | alle |
| Zahlungen & Auszahlungen | Reiter „Auszahlungen“ (heutige PROJ-9-Inhalte); Reiter „Zahlungen“ erst mit PROJ-45/46 | Verkäufer:innen mit freigegebenem Laden (auch gesperrt) |

## User Stories
- Als **Kund:in** möchte ich meine Angaben übersichtlich in Bereichen finden und einzeln ändern, damit ich nicht durch eine lange Formularseite scrollen muss.
- Als **Verkäufer:in** möchte ich meine Auszahlungen (Guthaben, Bankkonto, Rhythmus) in den Kontoeinstellungen finden, weil sie zu mir als Person bzw. Firma gehören und nicht zur Gestaltung meines Ladens.
- Als **Verkäufer:in** möchte ich aus E-Mails und Aufgaben-Karten direkt in den richtigen Bereich springen, damit ich schnell erledige, was Stripe von mir braucht.
- Als **Nutzer:in am Handy** möchte ich erst eine Liste und dann den Bereich als eigene Seite sehen, damit alles auch auf kleinem Bildschirm gut bedienbar ist.
- Als **Verkäufer:in** möchte ich mein Konto erst löschen können, wenn mein Guthaben ausgezahlt ist, damit ich nicht aus Versehen den Zugang zu meinem eigenen Geld verliere.
- Als **Admin** möchte ich dieselbe Einstellungsseite nutzen, ohne die Pflicht zur Zwei-Faktor-Anmeldung versehentlich ausschalten zu können.

## Out of Scope
- **Reiter „Zahlungen“ für Kund:innen** (gespeicherte Zahlungsarten, Geschenkkarten-Guthaben) → kommt mit PROJ-45/46
- **Benachrichtigungen** (Push/E-Mail-Einstellungen) → PROJ-28
- **Sprachen und Währung** → später, bei Bedarf
- **„Verkäufer:in werden“** steht nicht mehr in den Einstellungen → Menü (PROJ-52)
- **Neue Funktionen bei Auszahlungen** (z. B. Sofortauszahlung): der Reiter übernimmt PROJ-9 unverändert in der Funktion
- **Startseite, Menü, Modus-Wechsel** → PROJ-52
- **Mitarbeiter-Zugänge** → PROJ-54
- **Laden-Angaben** (Adresse, Öffnungszeiten usw.) bleiben im Shop-Editor (PROJ-7)
- **Zwei-Faktor per SMS** → weiterhin offen in PROJ-2

## Acceptance Criteria

### Aufbau und Navigation (Computer)
- [ ] Angenommen eine angemeldete Person öffnet die Kontoeinstellungen auf dem Computer, dann sieht sie oben eine schlichte Leiste mit Logo und rechts „Fertig“, links die Liste der Bereiche mit Symbol und rechts den Inhalt des gewählten Bereichs
- [ ] Angenommen die Kontoeinstellungen werden ohne bestimmten Bereich geöffnet, dann ist „Persönliche Daten“ ausgewählt
- [ ] Angenommen ein Bereich ist ausgewählt, dann ist er in der Liste hervorgehoben
- [ ] Angenommen die Person klickt einen anderen Bereich an, dann wechselt der Inhalt ohne Neuladen der ganzen Seite mit einem sanften Übergang, und die Adresse im Browser ändert sich
- [ ] Angenommen jemand öffnet die Adresse eines bestimmten Bereichs direkt (z. B. aus einer E-Mail), dann öffnet sich genau dieser Bereich
- [ ] Angenommen die Person kam aus dem Verkaufs-Bereich, wenn sie „Fertig“ klickt, dann landet sie wieder auf „Heute“; kam sie aus dem Einkaufs-Modus, dann dort, wo sie vorher war (ohne bekannte Herkunft: Startseite des jeweiligen Modus)
- [ ] Angenommen die Person nutzt den Zurück-Knopf des Browsers, dann springt sie zum vorher angesehenen Bereich

### Aufbau und Navigation (Handy-Browser und App)
- [ ] Angenommen die Kontoeinstellungen werden auf dem Handy geöffnet, dann erscheint zuerst nur die Liste der Bereiche
- [ ] Angenommen ein Bereich wird angetippt, dann gleitet er als eigene Seite von rechts herein, mit Zurück-Pfeil oben
- [ ] Angenommen ein Bereich wird direkt per Adresse auf dem Handy geöffnet, dann erscheint der Bereich, und der Zurück-Pfeil führt zur Liste
- [ ] Angenommen in der App wird „Konto“ (Einkaufs-Modus) bzw. „Menü“ (Verkaufs-Modus) geöffnet, dann führt der Eintrag „Kontoeinstellungen“ zu dieser Liste
- [ ] Angenommen die App ist im Einkaufs-Modus, dann zeigt der Konto-Reiter dieselben Einträge wie das Menü der Website im Einkaufs-Modus (Kontoeinstellungen, „Zu Mein Laden wechseln“ bzw. „Verkäufer:in werden“, Abmelden), als Zeilen untereinander

### Erreichbarkeit
- [ ] Angenommen eine Person ist im Einkaufs- oder Verkaufs-Modus, wenn sie das Menü öffnet, dann steht dort „Kontoeinstellungen“
- [ ] Angenommen eine Person ist nicht angemeldet, wenn sie eine Adresse der Kontoeinstellungen öffnet, dann wird sie zur Anmeldung geschickt und landet danach im gewünschten Bereich

### Wer sieht welche Bereiche
- [ ] Angenommen eine Kund:in ohne Laden, dann sieht sie nur „Persönliche Daten“ und „Anmeldung & Sicherheit“
- [ ] Angenommen eine Verkäufer:in, deren Antrag noch geprüft wird, dann fehlt „Zahlungen & Auszahlungen“
- [ ] Angenommen eine Verkäufer:in mit freigegebenem Laden, dann sieht sie zusätzlich „Zahlungen & Auszahlungen“
- [ ] Angenommen der Laden ist gesperrt, dann bleibt „Zahlungen & Auszahlungen“ sichtbar, Guthaben und Auszahlungen lassen sich weiter einsehen
- [ ] Angenommen eine Person ohne freigegebenen Laden öffnet die Adresse von „Zahlungen & Auszahlungen“ direkt, dann landet sie auf „Persönliche Daten“
- [ ] Angenommen ein Admin, dann sieht er dieselben Bereiche wie eine Kund:in

### Zeilen bearbeiten
- [ ] Angenommen ein Bereich ist geöffnet, dann steht jede Angabe als Zeile mit Bezeichnung, aktuellem Wert und rechts „Bearbeiten“
- [ ] Angenommen eine Angabe ist noch leer bzw. nicht eingerichtet (z. B. Zwei-Faktor), dann steht rechts „Hinzufügen“ bzw. „Loslegen“ statt „Bearbeiten“
- [ ] Angenommen die Person klickt „Bearbeiten“, dann klappt die Zeile auf und zeigt das Feld mit kurzer Erklärung sowie „Speichern“ und „Abbrechen“
- [ ] Angenommen eine Zeile ist aufgeklappt, dann sind alle anderen Zeilen ausgegraut und lassen sich nicht öffnen
- [ ] Angenommen die Person klickt „Abbrechen“, dann klappt die Zeile zu und der alte Wert bleibt
- [ ] Angenommen die Person speichert eine gültige Änderung, dann klappt die Zeile zu, zeigt den neuen Wert und kurz die Bestätigung „Gespeichert“
- [ ] Angenommen die Eingabe ist ungültig (z. B. leerer Vorname), wenn die Person speichert, dann bleibt die Zeile offen und zeigt die Fehlermeldung am Feld
- [ ] Angenommen das Speichern scheitert (Netz/Server), dann bleibt die Zeile offen, die Eingabe bleibt erhalten und es erscheint ein verständlicher Hinweis mit der Möglichkeit, es erneut zu versuchen
- [ ] Angenommen eine Zeile hat ungespeicherte Änderungen, wenn die Person den Bereich wechselt, „Fertig“ klickt oder zurück geht, dann fragt LOKALY „Änderungen verwerfen?“ mit „Verwerfen“ und „Weiter bearbeiten“

### Persönliche Daten
- [ ] Angenommen der Bereich „Persönliche Daten“ ist offen, dann stehen dort die Zeilen „Vorname“ und „E-Mail-Adresse“
- [ ] Angenommen die E-Mail-Adresse wird angezeigt, dann ist sie gekürzt (z. B. „k***@lokaly.de“)
- [ ] Angenommen die Person ändert ihre E-Mail-Adresse, dann gilt der bestehende Ablauf aus PROJ-2 (Bestätigung an die neue Adresse), und die Zeile zeigt bis dahin einen Hinweis, dass die Bestätigung aussteht

### Anmeldung & Sicherheit
- [ ] Angenommen der Bereich „Anmeldung & Sicherheit“ ist offen, dann stehen dort „Passwort“, „Verbundene Anmeldungen“, „Zwei-Faktor-Anmeldung“ und als letzte Zeile „Konto löschen“
- [ ] Angenommen das Konto nutzt nur Apple/Google, dann zeigt die Zeile „Passwort“ den bestehenden Hinweis aus PROJ-2 statt eines Formulars
- [ ] Angenommen ein Admin öffnet „Zwei-Faktor-Anmeldung“, dann ist Ausschalten gesperrt und daneben steht „Für Admins Pflicht“
- [ ] Angenommen die Person wählt „Konto löschen“, dann öffnet sich ein eigenes Bestätigungsfenster wie heute (mit Passwort bzw. erneuter Apple/Google-Anmeldung)

### Konto löschen mit Guthaben
- [ ] Angenommen eine Verkäufer:in hat noch Guthaben bei Stripe oder eine Auszahlung ist unterwegs, wenn sie ihr Konto löschen will, dann wird das verhindert mit dem Hinweis „Du hast noch Guthaben bei Stripe. Sobald alles auf deinem Bankkonto ist, kannst du dein Konto löschen.“ und einem Link zu „Auszahlungen“
- [ ] Angenommen eine Verkäufer:in hat kein Guthaben und keine Auszahlung unterwegs, wenn sie ihr Konto löscht, dann wird das Konto wie heute gelöscht und ihr Stripe-Konto mit geschlossen
- [ ] Angenommen ein Verkäufer-Konto wird gelöscht, dann bleiben die gesetzlich aufzubewahrenden Unterlagen (Auszahlungen, später Provisionsrechnungen) ohne Verbindung zum Konto erhalten
- [ ] Angenommen die bestehenden Regeln aus PROJ-2 (Admin kann sich nicht löschen, offene Bestellungen stoppen das Löschen), dann gelten sie unverändert weiter

### Zahlungen & Auszahlungen
- [ ] Angenommen eine Verkäufer:in öffnet „Zahlungen & Auszahlungen“, dann steht oben die Überschrift und darunter die Reiter; vorerst gibt es nur den Reiter „Auszahlungen“
- [ ] Angenommen der Reiter „Auszahlungen“ ist offen, dann zeigt er alles, was PROJ-9 heute im Shop-Editor zeigt (Einrichtung bei Stripe, „Stripe braucht etwas“, Guthaben, Auszahlungsliste, Rhythmus, Bankkonto), unverändert in der Funktion
- [ ] Angenommen jemand öffnet die alte Adresse `/konto/laden/auszahlungen` (z. B. aus einer bereits verschickten E-Mail), dann wird er automatisch zum Reiter „Auszahlungen“ weitergeleitet
- [ ] Angenommen eine neue Auszahlungs-E-Mail (PROJ-9) wird verschickt, dann verlinkt „Zu deinen Auszahlungen“ direkt auf den neuen Platz
- [ ] Angenommen der Shop-Editor wird geöffnet, dann gibt es dort keinen Punkt „Auszahlungen“ mehr
- [ ] Angenommen eine Aufgaben-Karte auf „Heute“ (PROJ-52) betrifft Auszahlungen, wenn sie geklickt wird, dann führt sie zum Reiter „Auszahlungen“
- [ ] Angenommen in der App wird „Zahlungen & Auszahlungen“ geöffnet, dann zeigt der Reiter „Auszahlungen“ dieselben Inhalte wie auf der Website, eingebettet in die App (ohne Wechsel auf eine Stripe-Seite)

### Barrierefreiheit und Bewegung
- [ ] Angenommen das Gerät ist auf „Bewegung reduzieren“ gestellt, dann erscheinen Bereiche und Zeilen ohne Gleit- und Aufklapp-Animation
- [ ] Angenommen die Seite wird nur mit der Tastatur bedient, dann lassen sich Bereiche, Zeilen, „Bearbeiten“, „Speichern“ und „Abbrechen“ in sinnvoller Reihenfolge erreichen, und nach dem Speichern bleibt der Fokus an der Zeile

## Edge Cases
- **Laden wird freigegeben, während die Einstellungen offen sind:** „Zahlungen & Auszahlungen“ erscheint spätestens beim nächsten Öffnen oder Neuladen.
- **Freigabe wird entzogen (Konto zurückgestuft), während „Auszahlungen“ offen ist:** Beim nächsten Laden landet die Person auf „Persönliche Daten“; vorhandenes Guthaben zahlt Stripe trotzdem aus (PROJ-9).
- **Gleiche Angabe auf zwei Geräten geändert:** Die zuletzt gespeicherte Änderung gilt; das andere Gerät zeigt nach dem Neuladen den aktuellen Wert.
- **E-Mail-Änderung noch nicht bestätigt:** Die Zeile zeigt die bisherige Adresse plus Hinweis „Bestätigung an … ausstehend“; die Anmeldung läuft weiter mit der alten Adresse.
- **Sehr lange E-Mail-Adresse oder langer Vorname:** Wert wird gekürzt dargestellt, ohne die Zeile zu sprengen; „Bearbeiten“ bleibt sichtbar.
- **Verkäufer:in will löschen, Stripe ist nicht erreichbar:** Löschen wird vorsichtshalber nicht ausgeführt; Hinweis „Gerade nicht möglich, bitte versuch es später noch einmal.“
- **Guthaben genau 0 €, aber Auszahlung „unterwegs“:** gilt als unterwegs, Löschen bleibt gesperrt.
- **Fertig ohne bekannte Herkunft** (Einstellungen direkt aus E-Mail geöffnet): führt zur Startseite des zuletzt genutzten Modus.
- **Admin, der auch einen Laden hat** (theoretisch): sieht zusätzlich „Zahlungen & Auszahlungen“; Zwei-Faktor bleibt Pflicht.

## Technical Requirements (optional)
- Gleiche Bereiche, Regeln und Texte für Web und App
- Sichtbarkeit von „Zahlungen & Auszahlungen“ wird auf dem Server geprüft, nicht nur in der Oberfläche
- Konto löschen inkl. Guthaben-Prüfung läuft vollständig auf dem Server
- Darstellung geprüft bei 375 px, 768 px und 1440 px ohne seitliches Scrollen

## Open Questions
- [x] Wie lange bleibt die alte Adresse als Weiterleitung? → dauerhaft (2026-12-21, /architecture)
- [ ] Symbole für die Bereiche: aus dem vorhandenen Symbol-Satz oder eigene LOKALY-Illustrationen (wie bei Airbnb als Kacheln)?
- [ ] Reiter „Zahlungen“ für Kund:innen: genauer Inhalt wird mit PROJ-45/46 festgelegt
- [ ] Schließt LOKALY das Stripe-Konto beim Löschen selbst, oder bleibt es bei Stripe nur „abgekoppelt“? (Klärung in /architecture, je nach Möglichkeiten von Stripe)

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Drei Bereiche: Persönliche Daten, Anmeldung & Sicherheit, Zahlungen & Auszahlungen; Änderungen und Ergänzungen vorbehalten | Deckt alles ab, was heute existiert, plus Auszahlungen; weitere Bereiche (Benachrichtigungen, Sprachen) kommen mit ihren Features | 2026-12-21 |
| „Verkäufer:in werden“ raus aus den Einstellungen, ins Menü | Ist ein Einstieg, keine Einstellung; passt zum Menü aus PROJ-52 | 2026-12-21 |
| Kund:innen sehen „Zahlungen & Auszahlungen“ erst mit PROJ-45/46 | Kein leerer Bereich ohne Inhalt | 2026-12-21 |
| Zeilen mit Wert und „Bearbeiten“, Aufklappen, andere Zeilen gesperrt, „Gespeichert“ | Vorbild Airbnb; ruhige Seite, immer nur eine Änderung gleichzeitig | 2026-12-21 |
| E-Mail-Adresse gekürzt anzeigen | Schutz vor Mitlesen über die Schulter, wie bei Airbnb | 2026-12-21 |
| „Konto löschen“ als letzte Zeile in „Anmeldung & Sicherheit“ mit eigenem Bestätigungsfenster | Gut auffindbar, aber nicht prominent; Bestätigung wie bisher | 2026-12-21 |
| Auszahlungen ziehen aus dem Shop-Editor in „Zahlungen & Auszahlungen“ → Reiter „Auszahlungen“ | Gehören zur Person/Firma, nicht zur Ladengestaltung; Vorbild Airbnb | 2026-12-21 |
| Alte Adresse leitet weiter, neue Mails verlinken direkt | Bereits verschickte E-Mail-Links funktionieren weiter | 2026-12-21 |
| Computer: Leiste mit Logo und „Fertig“, Liste links, Inhalt rechts; Handy: Liste, dann Bereich von rechts | Vorbild Airbnb; auf dem Handy üblich | 2026-12-21 |
| Jeder Bereich mit eigener Adresse | Direkte Sprünge aus E-Mails und Aufgaben-Karten | 2026-12-21 |
| „Änderungen verwerfen?“ bei ungespeicherten Änderungen | Kein versehentlicher Verlust von Eingaben | 2026-12-21 |
| „Zahlungen & Auszahlungen“ ab Freigabe des Ladens, auch bei Sperre sichtbar | Auszahlungen lassen sich erst nach Freigabe einrichten; gesperrte Läden müssen ihr Geld weiter sehen | 2026-12-21 |
| Admins: gleiche Seite, Zwei-Faktor ausschalten gesperrt („Für Admins Pflicht“) | Bestehende Regel aus PROJ-2 sichtbar machen | 2026-12-21 |
| Löschen gesperrt, solange Guthaben bei Stripe oder Auszahlung unterwegs; danach Stripe-Konto mit schließen | Verkäufer:innen verlieren nicht den Zugang zu ihrem eigenen Geld; Unterlagen bleiben gesetzeskonform aufbewahrt | 2026-12-21 |
| App Einkaufs-Modus: Konto-Reiter zeigt dieselben Einträge wie das Website-Menü | In PROJ-52 hierher verschoben; gleiche Wörter und Einträge auf allen Geräten | 2026-12-21 |

### Technical Decisions
<!-- Added by /architecture -->
| Decision | Rationale | Date |
|----------|-----------|------|
| Adressen `/konto/einstellungen/persoenliche-daten`, `…/anmeldung-und-sicherheit`, `…/zahlungen-und-auszahlungen` | Eigene Adresse je Bereich für Sprünge aus E-Mails und Karten | 2026-12-21 |
| Bereiche-Liste und Sichtbarkeit als gemeinsame Regel in `shared/` | Website und App zeigen dieselben Bereiche | 2026-12-21 |
| Vorhandene Formulare aus PROJ-2 wandern in die Zeilen; Auszahlungs-Bereich aus PROJ-9 wird unverändert eingebettet | Keine neue Logik, nur neuer Rahmen | 2026-12-21 |
| Guthaben-Prüfung in der vorhandenen Lösch-Funktion (Stripe), bei Nichterreichbarkeit ablehnen | Sicher auf dem Server; niemand verliert den Zugang zu seinem Geld | 2026-12-21 |

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)
Gemeinsam mit PROJ-52 und dem Umbau von PROJ-7 geplant: siehe **PROJ-52 → Tech Design** (Adressen, Gerüst Liste links/Inhalt rechts, Zeilen-Bearbeitung, Reiter „Auszahlungen“, Guthaben-Prüfung beim Löschen, E-Mail-Links).

## Implementation Notes (Frontend, Web) – 2026-12-21
Gemeinsam mit PROJ-52 gebaut (Details dort).
- Neue Route-Gruppe `(konto)`: `/konto/einstellungen` (Handy: Liste; Computer: Persönliche Daten), `/konto/einstellungen/[bereich]`; eigene Leiste mit Logo und „Fertig“ (zurück zur Herkunft, sonst Startseite des Modus)
- `SettingsShell` (Liste links/Bereich rechts, „Änderungen verwerfen?“), `SettingRows`/`SettingRow` (Zeilen mit Bearbeiten/Abbrechen, andere Zeilen gesperrt, „Gespeichert“)
- Vorhandene Formulare (Vorname, E-Mail, Passwort) melden jetzt „gespeichert“ und „ungespeicherte Änderungen“ an die Zeile; E-Mail gekürzt, ausstehende Bestätigung wird angezeigt; Bestätigungslink führt zu „Persönliche Daten“
- „Zahlungen & Auszahlungen“ mit Reiter „Auszahlungen“: der bisherige Auszahlungs-Bereich aus PROJ-9 ohne Editor-Rahmen; Stripe-Formulare werden erst im Browser geladen (behebt einen Server-Fehler)
- Alte Adressen `/konto/laden/…` leiten dauerhaft weiter (Auszahlungen → Kontoeinstellungen)
- „Verkäufer:in werden“ ist aus den Einstellungen entfernt (`account-card.tsx`, `settings-section.tsx` gelöscht)
- Noch offen: App; Guthaben-Prüfung beim Löschen und E-Mail-Links (Backend)

## QA Test Results
_To be added by /qa_

## Deployment
_To be added by /deploy_
