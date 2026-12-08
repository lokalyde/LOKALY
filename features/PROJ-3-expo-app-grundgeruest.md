# PROJ-3: Expo-App-Grundgerüst

## Status: Planned
**Created:** 2026-12-08
**Last Updated:** 2026-12-08

## Dependencies
- Requires: PROJ-1 (Supabase-Einrichtung) – gemeinsames Backend, Test/Live-Trennung
- Requires: PROJ-2 (Anmeldung und Rollen) – Konten, Rollen (`merchant`, `admin`), Zwei-Faktor, Profil mit Vorname, Konto löschen, deutsche E-Mail-Vorlagen

## Zusammenfassung
Die native App für iPhone und Android: **eine App für Kunden und Händler**. Sie öffnet ohne Anmeldung direkt zum Stöbern. Händler schalten im Konto zwischen **„Einkaufen“** und **„Mein Laden“** um, und jeder Modus hat eigene Tabs. Die Anmeldung kann alles, was das Web aus PROJ-2 kann. PROJ-3 baut das Gerüst: Navigation, Design-System (Lokaly Sans, Tealy), Anmeldung, Konto, Umgang mit fehlender Verbindung und Update-Pflicht. Die Inhalte der Tabs (Produkte, Suche, Bestellungen …) kommen mit den späteren Features und füllen die Platzhalter.

## User Stories
- Als **Kunde** möchte ich die App öffnen und sofort lokale Produkte entdecken, ohne mich erst anmelden zu müssen.
- Als **Kunde** möchte ich mich in der App mit E-Mail, Apple oder Google anmelden und mein Konto verwalten, genau wie auf der Website.
- Als **Händler** möchte ich in derselben App zwischen Einkaufen und meinem Laden umschalten, damit ich nur eine App brauche.
- Als **Händler** möchte ich, dass die App beim nächsten Öffnen im zuletzt genutzten Modus startet, damit ich im Laden direkt bei meinen Bestellungen bin.
- Als **Nutzer** möchte ich, dass ein Link aus einer LOKALY-E-Mail am Handy direkt die App öffnet, damit ich nicht im Browser lande.
- Als **Nutzer im Funkloch** möchte ich einen verständlichen Hinweis statt einer leeren oder abgestürzten App.
- Als **Gründer** möchte ich ältere App-Versionen zum Update zwingen können, wenn sie nicht mehr funktionieren.

## Out of Scope
- Inhalte der Tabs: Startseite/Entdecken und Suche → **PROJ-12/13**; Merkliste → **PROJ-21**; Warenkorb/Checkout → **PROJ-14/15**; Bestellungen (Händler) → **PROJ-16**; Produkte → **PROJ-10/11**; Ladenseite → **PROJ-7**; Kasse → **PROJ-34** (P1)
- QR-Scanner für Click & Collect → **PROJ-17**
- Push-Benachrichtigungen → **PROJ-28**
- Veröffentlichung in App Store / Google Play → **PROJ-30** (PROJ-3 läuft als Test-App auf den Geräten des Gründers)
- Admin-Bereich in der App (laut PRD nur im Web)
- Dunkelmodus (Design-System ist hell; später nachrüstbar)
- Offline-Nutzung (zuletzt Gesehenes ohne Netz anzeigen)
- Entsperren mit Face ID / Fingerabdruck (siehe Product Decisions)
- Willkommens-/Einführungsseiten beim ersten Start
- Andere Sprachen als Deutsch

## Acceptance Criteria

### Start und Navigation
- [ ] Angenommen jemand öffnet die App zum ersten Mal, wenn sie startet, dann sieht er ohne Anmeldung den Einkaufs-Modus mit den Tabs **Entdecken · Suche · Merkliste · Konto**, Tab „Entdecken“ ist ausgewählt
- [ ] Angenommen ein Tab, dessen Inhalt noch nicht gebaut ist, wenn er geöffnet wird, dann zeigt er einen freundlichen Platzhalter im LOKALY-Design (kein Fehler, kein leerer Bildschirm)
- [ ] Angenommen ein Besucher ohne Konto, wenn er eine Funktion öffnet, die ein Konto braucht (z. B. Merkliste), dann sieht er eine Einladung „Anmelden oder registrieren“ und kommt nach der Anmeldung dorthin zurück
- [ ] Angenommen die App läuft auf iPhone oder Android, wenn man sie bedient, dann nutzt sie Lokaly Sans, Tealy nur für die Hauptaktion je Bildschirm und die Farben des Design-Systems; sie ist immer hell, auch wenn das Handy auf „Dunkel“ steht
- [ ] Angenommen ein Handy mit Notch, Dynamic Island oder Android-Navigationsleiste, wenn ein Bildschirm angezeigt wird, dann wird nichts davon verdeckt

### Anmeldung und Konto (wie im Web, PROJ-2)
- [ ] Angenommen ein Besucher, wenn er im Tab „Konto“ „Anmelden oder registrieren“ wählt, dann folgt derselbe Ablauf wie im Web: erst E-Mail, dann Passwort bzw. „Konto anlegen“ (Vorname, Passwort, Datenschutz-Hinweis); Fehlermeldungen identisch und ohne zu verraten, ob die Adresse registriert ist
- [ ] Angenommen ein Besucher, wenn er „Mit Apple anmelden“ (iPhone: native Apple-Anmeldung) oder „Mit Google anmelden“ wählt, dann ist er danach angemeldet; fehlt der Vorname, wird er einmalig gefragt; Abbruch führt ohne Fehlermeldung zurück
- [ ] Angenommen der Nutzer hat sein Passwort vergessen, wenn er es in der App anfordert, dann erhält er die Mail (gleiche Meldung für bekannte und unbekannte Adressen) und kann über den Link ein neues Passwort setzen
- [ ] Angenommen ein Konto mit Zwei-Faktor, wenn sich der Nutzer in der App mit Passwort anmeldet, dann muss er den 6-stelligen Code eingeben, bevor er sein Konto oder „Mein Laden“ nutzen kann
- [ ] Angenommen ein angemeldeter Nutzer, wenn er im Konto die Einstellungen öffnet, dann kann er Vorname, E-Mail-Adresse und Passwort ändern, verbundene Anmeldungen sehen, Zwei-Faktor einrichten/ausschalten und sein Konto löschen – mit denselben Regeln wie im Web
- [ ] Angenommen ein Admin ohne eingerichteten zweiten Faktor, wenn er sich in der App anmeldet, dann muss er ihn zuerst einrichten (wie im Web); einen Admin-Bereich gibt es in der App nicht
- [ ] Angenommen ein angemeldeter Nutzer, wenn er die App schließt und später wieder öffnet, dann ist er weiterhin angemeldet, bis er sich abmeldet
- [ ] Angenommen ein angemeldeter Nutzer, wenn er „Abmelden“ wählt, dann ist er auf diesem Gerät abgemeldet und sieht den Einkaufs-Modus als Besucher
- [ ] Angenommen ein Nutzer löscht sein Konto in der App, wenn die Löschung erfolgt ist, dann ist er abgemeldet und sieht den Einkaufs-Modus als Besucher

### Händler-Modus „Mein Laden“
- [ ] Angenommen ein angemeldetes Konto **ohne** Händler-Rolle, wenn es den Tab „Konto“ öffnet, dann gibt es keinen Umschalter zu „Mein Laden“
- [ ] Angenommen ein angemeldetes Konto **mit** Händler-Rolle, wenn es im Tab „Konto“ „Zu Mein Laden wechseln“ wählt, dann zeigt die App die Tabs **Bestellungen · Produkte · Laden · Konto** (Inhalte als Platzhalter); dort gibt es „Zum Einkaufen wechseln“
- [ ] Angenommen ein Händler hat die App zuletzt im Modus „Mein Laden“ verlassen, wenn er sie wieder öffnet, dann startet sie in „Mein Laden“
- [ ] Angenommen einem Händler wird die Händler-Rolle entzogen, wenn er die App öffnet oder die Anmeldung erneuert wird, dann wechselt die App in den Einkaufs-Modus und der Umschalter verschwindet
- [ ] Angenommen ein Händler meldet sich ab, wenn sich danach jemand anderes auf dem Gerät anmeldet, dann startet die App für diese Person im Einkaufs-Modus (der gemerkte Modus gilt pro Konto)

### Links aus E-Mails
- [ ] Angenommen die App ist installiert, wenn der Nutzer am Handy auf den Bestätigungs-Link seiner Registrierung tippt, dann öffnet sich die App, die Adresse ist bestätigt und er ist angemeldet
- [ ] Angenommen die App ist installiert, wenn der Nutzer auf den Link „Passwort zurücksetzen“ tippt, dann öffnet sich die App mit „Neues Passwort festlegen“
- [ ] Angenommen die App ist installiert, wenn der Nutzer auf den Link zur Bestätigung einer neuen E-Mail-Adresse tippt, dann öffnet sich die App und bestätigt die Änderung
- [ ] Angenommen die App ist **nicht** installiert oder der Link wird am Computer geöffnet, wenn der Nutzer darauf tippt, dann funktioniert er wie bisher auf der Website
- [ ] Angenommen ein Link ist abgelaufen oder schon benutzt, wenn er die App öffnet, dann zeigt sie eine verständliche Meldung mit Weg zu einem neuen Link

### Verbindung und Updates
- [ ] Angenommen das Handy hat keine Internetverbindung, wenn eine Seite Daten laden will, dann erscheint „Keine Internetverbindung“ mit „Erneut versuchen“; die App stürzt nicht ab und der Nutzer bleibt angemeldet
- [ ] Angenommen die Verbindung kommt zurück, wenn der Nutzer „Erneut versuchen“ tippt, dann lädt die Seite normal
- [ ] Angenommen der Gründer hat eine Mindestversion festgelegt, wenn eine ältere App-Version startet, dann sieht der Nutzer „Bitte aktualisiere LOKALY“ mit Knopf zum jeweiligen Store und kann die App vorher nicht weiter nutzen
- [ ] Angenommen eine kleine Korrektur (ohne neue Store-Version) wird veröffentlicht, wenn der Nutzer die App neu startet, dann läuft die korrigierte Fassung

### Test und Live
- [ ] Angenommen die Test-App, wenn sie läuft, dann ist sie mit dem Testprojekt verbunden und zeigt sichtbar „Testumgebung“ (wie die Website); die spätere Store-App nutzt das Live-Projekt ohne diesen Hinweis
- [ ] Angenommen der Gründer, wenn er die Test-App auf seinem iPhone und seinem Android-Handy installiert, dann läuft sie dort ohne App Store / Google Play

## Edge Cases
- **Händler im Modus „Mein Laden“ meldet sich ab:** Abmelden führt zum Einkaufs-Modus als Besucher; beim nächsten Anmelden desselben Händlers startet die App wieder in „Mein Laden“.
- **Händler-Rolle kommt hinzu, während die App offen ist** (Freigabe in PROJ-6): Der Umschalter erscheint spätestens beim nächsten Öffnen der App bzw. nach Erneuerung der Anmeldung (bis ca. 1 Stunde).
- **E-Mail-Link am Computer geöffnet, Registrierung war in der App:** Der Link bestätigt im Browser; in der App meldet man sich dann normal an.
- **E-Mail-Link öffnet die App, aber dort ist ein anderes Konto angemeldet:** Bestätigung/Passwort-Link gilt für das Konto aus der Mail. Die App meldet das bisherige Konto ab und zeigt kurz, welches Konto jetzt angemeldet ist.
- **Verbindung bricht während einer Aktion ab** (z. B. beim Speichern des Vornamens): Die Eingabe bleibt erhalten, es kommt eine Meldung mit „Erneut versuchen“, und es wird nichts doppelt gespeichert.
- **Apple „E-Mail verbergen“:** wie im Web (PROJ-2) – funktioniert, ergibt bei späterer Passwort-Anmeldung mit der echten Adresse ein anderes Konto.
- **Konto auf einem anderen Gerät gelöscht:** Die App merkt es spätestens beim nächsten Erneuern der Anmeldung und wechselt zum Besucher-Zustand.
- **Große Schrift (Bedienungshilfen) eingestellt:** Texte werden größer, Knöpfe bleiben bedienbar, nichts wird abgeschnitten.
- **Sehr altes Handy-Betriebssystem:** Unterstützte Mindestversionen legt die Architektur fest; ältere Geräte können die App im Store nicht installieren.

## Technical Requirements (optional)
- Plattformen: iPhone und Android, jeweils aktuelle und vorige Hauptversion mindestens
- Gleiches Backend wie das Web (Supabase EU, PROJ-1); keine eigenen Regeln in der App – Rechte prüft die Datenbank
- Anmeldung sicher auf dem Gerät gespeichert (nicht im Klartext)
- Bedienungshilfen: Bildschirmleser-Beschriftungen, ausreichende Kontraste und Tippflächen (mind. 44 × 44 pt)
- Eigenes Projekt neben der Web-App (laut PRD)

## Open Questions
- [ ] **Links direkt in die App** brauchen die Domain `lokaly.de` mit hinterlegter App-Verknüpfung (Apple/Google prüfen das). Bis die Domain auf die Web-App zeigt (Deployment), öffnen die Links die Website – volle Testbarkeit erst danach
- [ ] **App-Icon und Startbildschirm:** Liegt ein fertiges App-Icon vor oder entsteht es aus `assets/logos/` (z. B. weißes Logo auf Tealy)?
- [ ] **Apple-Entwicklerkonto** (aus PROJ-2 offen) wird auch für die Test-App auf dem iPhone und die native Apple-Anmeldung gebraucht
- [ ] **Google-Anmeldung in der App** braucht zusätzliche App-Einträge im Google-Cloud-Projekt (iOS/Android) – Teil der Einrichtung aus PROJ-2
- [ ] Face ID / Fingerabdruck zum Entsperren: vorläufig nicht im MVP – nach dem Start neu bewerten (z. B. für „Mein Laden“)

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Eine App für Kunden und Händler | Ein Konto für alles (PROJ-2); Händler kaufen selbst ein; ein Store-Eintrag, halber Pflegeaufwand | 2026-12-08 |
| Modus-Wechsel „Einkaufen“ / „Mein Laden“ mit eigenen Tabs statt Zusatz-Tab | Klare Trennung von Kauf- und Verkaufsaufgaben; im Laden zählen nur Bestellungen, Produkte, Kasse | 2026-12-08 |
| Einkaufs-Tabs: Entdecken · Suche · Merkliste · Konto; Laden-Tabs: Bestellungen · Produkte · Laden · Konto (Kasse ab P1) | Häufigste Aufgaben je Modus direkt erreichbar; Warenkorb erscheint über die Produktseiten (PROJ-14) | 2026-12-08 |
| Umschalter im Tab „Konto“; App merkt sich den Modus pro Konto | Händler starten im Laden direkt bei den Bestellungen; kein Platzverbrauch auf jedem Bildschirm | 2026-12-08 |
| App öffnet ohne Anmeldung direkt zum Stöbern | Gastbestellung ist möglich; geringe Hürde für Touristen | 2026-12-08 |
| Anmeldung und Konto in der App vollständig wie im Web | Store-Regeln (Konto löschen in der App, Apple-Anmeldung neben Google); Händler arbeiten vor allem am Handy | 2026-12-08 |
| Links aus E-Mails öffnen direkt die App (Website als Rückfall) | Bequemer am Handy; ohne App weiter funktionsfähig | 2026-12-08 |
| Ohne Internet: Hinweis + „Erneut versuchen“, keine Offline-Nutzung | Einfach und verständlich; Offline-Daten wären bei Bestand/Preisen schnell falsch | 2026-12-08 |
| Update-Pflicht über Mindestversion möglich; kleine Korrekturen ohne Store-Update | Alte Versionen müssen nicht ewig unterstützt werden; Fehler schnell behebbar | 2026-12-08 |
| Immer helles Design, kein Dunkelmodus im MVP | Design-System kennt nur hell; spart Zeit | 2026-12-08 |
| Test auf iPhone **und** Android-Handy des Gründers | Beide Plattformen auf echten Geräten prüfen | 2026-12-08 |
| Admins: gleiche Zwei-Faktor-Pflicht wie im Web, kein Admin-Bereich in der App | Konsistent mit PROJ-2 und PRD (Admin nur im Web) | 2026-12-08 |
| Kein Entsperren per Face ID im MVP | Anmeldung bleibt ohnehin bis zum Abmelden bestehen; spart Zeit | 2026-12-08 |

### Technical Decisions
<!-- Added by /architecture -->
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
