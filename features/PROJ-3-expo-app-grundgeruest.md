# PROJ-3: Expo-App-Grundgerüst

## Status: Approved
**Created:** 2026-12-08
**Last Updated:** 2026-12-09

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
- Plattformen: iPhone ab iOS 16.4, Android ab Version 7 (Vorgabe der aktuellen Expo-Version)
- Gleiches Backend wie das Web (Supabase EU, PROJ-1); keine eigenen Regeln in der App – Rechte prüft die Datenbank
- Anmeldung sicher auf dem Gerät gespeichert (nicht im Klartext)
- Bedienungshilfen: Bildschirmleser-Beschriftungen, ausreichende Kontraste und Tippflächen (mind. 44 × 44 pt)
- Eigenes Projekt neben der Web-App (laut PRD)

## Open Questions
- [ ] **Links direkt in die App** brauchen die Domain `lokaly.de` mit hinterlegter App-Verknüpfung (Apple/Google prüfen das). Bis die Domain auf die Web-App zeigt (Deployment), öffnen die Links die Website – volle Testbarkeit erst danach
- [ ] **App-Icon und Startbildschirm:** Liegt ein fertiges App-Icon vor oder entsteht es aus `assets/logos/` (z. B. weißes Logo auf Tealy)?
- [ ] **Apple-Entwicklerkonto** (aus PROJ-2 offen) wird auch für die Test-App auf dem iPhone und die native Apple-Anmeldung gebraucht
- [ ] **Google-Anmeldung in der App** braucht zusätzliche App-Einträge im Google-Cloud-Projekt (iOS/Android) – Teil der Einrichtung aus PROJ-2
- [ ] **App-Links testen** braucht eine öffentlich erreichbare Website-Adresse (Test: z. B. eine Vercel-Vorschau-Adresse; Live: lokaly.de). Mit `localhost` geht es nicht – bis dahin werden App-Links im Simulator per Testlink geprüft
- [ ] Expo-Konto: unter welcher E-Mail-Adresse anlegen (LOKALY-Adresse empfohlen)?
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
| Decision | Rationale | Date |
|----------|-----------|------|
| App im selben Repository unter `mobile/`, gemeinsamer Ordner `shared/` | Entscheidung des Gründers; Prüfregeln, Texte, Farben nur einmal pflegen; Specs/Migrationen an einem Ort | 2026-12-08 |
| Expo + Expo Router | PRD-Vorgabe; ordnerbasierte Bildschirme wie in Next.js; Tabs, Modals und App-Links eingebaut | 2026-12-08 |
| NativeWind + React Native Reusables | Gleiche Tailwind-Tokens wie im Web; shadcn-ähnliche Bausteine entsprechen der Projektregel „shadcn first“ | 2026-12-08 |
| Anmeldung im sicheren Gerätespeicher | Von Supabase für Expo empfohlen; keine Zugangsdaten im Klartext | 2026-12-08 |
| Native Apple/Google-Anmeldung per Identitätsnachweis an Supabase | Bessere Bedienung; Apple-Erwartung; kein Browser-Umweg | 2026-12-08 |
| Konto löschen über Supabase-Server-Funktion (Edge Function) | App kann Next.js-Server-Funktionen nicht aufrufen; immer erreichbar; Web kann später darauf umziehen | 2026-12-08 |
| E-Mail-Links bleiben Website-Adressen; App übernimmt sie per Universal/App Links | Keine Änderung an Vorlagen; Website als Rückfall ohne App | 2026-12-08 |
| Mindestversion in einer Datenbank-Tabelle | Update-Pflicht ohne neue App-Version auslösbar | 2026-12-08 |
| TanStack Query für Datenabruf | Einheitliche Lade-/Fehler-Zustände, automatisches Neu-Laden nach Funkloch | 2026-12-08 |
| Development Build über EAS (Android sofort, iPhone mit Apple-Konto); bis dahin Expo Go | Native Anmeldung und App-Links laufen nicht in Expo Go | 2026-12-08 |
| Getrennte Bau-Varianten Test/Live | Wie im Web; Test-App sicher mit Testprojekt und Hinweis | 2026-12-08 |
| Tests: Vitest (shared), Jest (App-Bausteine), Maestro (Abläufe) | Standardwerkzeuge für Expo; Maestro als Playwright-Gegenstück | 2026-12-08 |
| Unterstützte Systeme laut Expo: iOS 16.4+, Android 7+ | Vorgabe der aktuellen Expo-Version (Doku geprüft 2026-12-08) | 2026-12-08 |

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)

### Überblick
Die App entsteht als eigenständiges Expo-Projekt im Ordner `mobile/` desselben Repositorys. Sie spricht direkt mit derselben Supabase-Datenbank wie die Website; alle Rechte prüft weiterhin die Datenbank (PROJ-1/2). Die Website bleibt unverändert lauffähig, bekommt aber drei kleine Ergänzungen (Verknüpfungsdateien für App-Links, eine Server-Funktion zum Konto löschen, eine Einstellung für die Mindestversion).

```
Repository LOKALY
+-- src/ ............ Website (Next.js, wie bisher)
+-- mobile/ ......... NEU: die App (Expo)
+-- shared/ ......... NEU: gemeinsam genutzt von Website und App
|   +-- Prüfregeln (Vorname, E-Mail, Passwort, Code)
|   +-- deutsche Fehlertexte, Rollen-Logik, Vornamen-Ableitung
|   +-- Design-Farben, Abstände, Radien (aus docs/design-system.md)
+-- supabase/ ....... Datenbank, Server-Funktionen, E-Mail-Vorlagen (beide nutzen sie)
+-- features/, docs/  Specs und Doku (wie bisher)
```

### A) Bildschirme und Bausteine (App)
```
App-Rahmen
+-- Startbildschirm (Logo auf Tealy) – während Schrift und Anmeldung laden
+-- Update-Sperre „Bitte aktualisiere LOKALY“ (nur bei zu alter Version)
+-- Hinweis „Testumgebung“ (nur Test-App, wie im Web)
+-- Verbindungs-Hinweis „Keine Internetverbindung“ + „Erneut versuchen“
|
+-- Modus EINKAUFEN (Tabs unten)
|   +-- Entdecken ........ Platzhalter (Inhalt: PROJ-12/13)
|   +-- Suche ............ Platzhalter (PROJ-13)
|   +-- Merkliste ........ Platzhalter; ohne Konto: Einladung „Anmelden oder registrieren“ (PROJ-21)
|   +-- Konto
|       +-- Besucher: „Anmelden oder registrieren“
|       +-- Angemeldet: Hallo <Vorname>, Kontoeinstellungen, Abmelden
|       +-- Nur Händler: „Zu Mein Laden wechseln“
|
+-- Modus MEIN LADEN (nur mit Händler-Rolle)
|   +-- Bestellungen ..... Platzhalter (PROJ-16)
|   +-- Produkte ......... Platzhalter (PROJ-10/11)
|   +-- Laden ............ Platzhalter (PROJ-7)
|   +-- Konto ............ wie oben, mit „Zum Einkaufen wechseln“
|
+-- Anmelde-Bildschirme (öffnen sich über den Tabs, wie eine Karte von unten)
|   +-- Anmelden oder registrieren (E-Mail → Passwort / Konto anlegen; Apple, Google)
|   +-- Fast geschafft (E-Mail bestätigen, „Erneut senden“)
|   +-- Passwort vergessen · Neues Passwort festlegen
|   +-- Zwei-Faktor-Code eingeben · Zwei-Faktor einrichten (Pflicht für Admins)
|   +-- Vorname (einmalig nach Apple/Google ohne Namen)
|   +-- Link ungültig (abgelaufen/benutzt)
|
+-- Kontoeinstellungen
    +-- Vorname · E-Mail-Adresse · Passwort · Verbundene Anmeldungen
    +-- Zwei-Faktor ein/aus · Konto löschen
```
Bausteine (Knopf, Eingabefeld, Passwortfeld, Code-Feld, Karte, Hinweis, Dialog) werden einmal im LOKALY-Design gebaut und überall genutzt – das Gegenstück zu shadcn/ui im Web.

### B) Daten (in Alltagssprache)
**Neu in der Datenbank (für /backend):**
- **App-Einstellungen** – eine kleine, für alle lesbare Tabelle mit je einer **Mindestversion für iPhone und Android** und den Store-Links. Ändert nur der Gründer (per Befehl, wie die Rollen). Die App fragt sie beim Start ab.

**Auf dem Gerät gespeichert:**
- **Anmeldung** – verschlüsselt im sicheren Speicher des Handys (Schlüsselbund bzw. Keystore), nie im Klartext.
- **Zuletzt genutzter Modus** je Konto (Einkaufen / Mein Laden) – nur eine Merkhilfe; ob jemand Händler ist, entscheidet immer die Rolle im Konto.

**Unverändert genutzt:** Konten, Rollen, Profil mit Vorname, Zwei-Faktor, Lösch-Planung der Gewerbenachweise (PROJ-1/2).

### C) Abläufe
- **App-Start:** Startbildschirm → Mindestversion prüfen (bei Funkloch überspringen) → gespeicherte Anmeldung laden → Modus wählen (gemerkter Modus, aber nur mit Händler-Rolle) → Tabs.
- **Apple/Google in der App:** Die native Anmelde-Oberfläche des Handys (Apple-Blatt bzw. Google-Kontoauswahl) liefert einen Nachweis, den Supabase prüft – kein Umweg über den Browser. Fehlt der Vorname → einmalige Frage.
- **Links aus E-Mails:** Die Mails behalten ihre Adresse `…/auth/bestaetigen?…`. Ist die App installiert und die Domain mit der App verknüpft, öffnet das Handy statt der Website die App, die den Link selbst einlöst (bestätigen, Passwort-Seite, E-Mail-Änderung). Sonst bleibt alles wie heute auf der Website. **Die E-Mail-Vorlagen müssen dafür nicht geändert werden.**
- **Konto löschen:** Läuft über eine **Server-Funktion bei Supabase** (dieselben Regeln wie im Web: Passwort bzw. frische Apple/Google-Anmeldung, Admin-Sperre, Nachweise einplanen). Grund: Die App kann die Server-Funktionen der Website nicht direkt aufrufen, und eine Funktion bei Supabase ist immer erreichbar – auch wenn die Website gerade nicht läuft. Die Website kann später auf dieselbe Funktion umgestellt werden, dann gibt es die Löschlogik nur einmal.
- **Passwort ändern:** Das alte Passwort wird in der App geprüft, danach das neue gesetzt und andere Geräte abgemeldet – wie im Web, ohne Server-Funktion.
- **Ohne Internet:** Laden schlägt fehl → Hinweis mit „Erneut versuchen“; kommt die Verbindung zurück, lädt die Seite automatisch neu.
- **Kleine Korrekturen** werden als Update über Expo veröffentlicht und beim nächsten Start geladen; neue Store-Versionen nur bei größeren Änderungen.

### D) Technische Entscheidungen (warum)
- **Expo mit Expo Router:** Laut PRD gesetzt. Expo Router ordnet Bildschirme wie die Website als Ordner an (gleiches Denkmodell), kann Tabs, Karten von unten und App-Links.
- **Gleicher Ordner, gemeinsamer Teil `shared/`:** Prüfregeln, Fehlertexte, Rollen und Farben gibt es nur einmal – ändert sich eine Meldung, gilt sie in Web und App. Die Website wird dafür minimal umgebaut (liest diese Dinge künftig aus `shared/`), ihr Verhalten bleibt gleich (abgesichert durch die bestehenden Tests).
- **Gestaltung mit Tailwind-Schreibweise (NativeWind) und shadcn-ähnlichen Bausteinen (React Native Reusables):** gleiche Farbnamen und Abstände wie im Web (`bg-tealy`, `text-ink` …), gleiche Arbeitsweise wie mit shadcn/ui. Lokaly Sans kommt aus `assets/fonts/LokalySans/TTF/`.
- **Datenabruf mit automatischem Wiederholen (TanStack Query):** liefert Laden/Fehler/Leer-Zustände und das Neu-Laden nach Funkloch einheitlich für alle späteren Tabs.
- **Native Apple- und Google-Anmeldung:** bessere Bedienung als ein Browser-Fenster; von Apple für iPhone erwartet.
- **Test-App als „Development Build“ statt nur Expo Go:** Expo Go (die fertige Test-App aus dem Store) kann keine native Apple/Google-Anmeldung und keine App-Links. Für alles andere reicht Expo Go – damit kann sofort begonnen werden. Die eigene Test-App wird über Expos Build-Dienst (EAS, kostenloser Tarif) erstellt: **Android sofort** als Datei zum Installieren, **iPhone erst mit Apple-Entwicklerkonto**.
- **Test- und Live-Version als getrennte Bau-Varianten:** Test-App mit Testprojekt und Hinweis „Testumgebung“, Store-App mit Live-Projekt – wie `NEXT_PUBLIC_APP_ENV` im Web. Nur öffentliche Schlüssel kommen in die App, nie der geheime Schlüssel.
- **Mindestversion in der Datenbank** statt im Store: sofort änderbar, ohne neue App-Version.
- **Tests:** Prüflogik in `shared/` mit den bestehenden Unit-Tests (Vitest); App-Bausteine mit Jest (Expo-Standard); durchgeklickte Abläufe auf Simulator/Emulator mit Maestro (einfache Ablauf-Beschreibungen, Gegenstück zu Playwright).

### E) Pakete (App)
- `expo`, `expo-router` – App-Grundlage und Navigation
- `nativewind`, React Native Reusables – Gestaltung im Design-System, shadcn-ähnliche Bausteine
- `expo-font`, `expo-splash-screen` – Lokaly Sans, Startbildschirm
- `@supabase/supabase-js`, `expo-secure-store`, `@react-native-async-storage/async-storage` – Datenbank und sicher gespeicherte Anmeldung
- `expo-apple-authentication`, `@react-native-google-signin/google-signin` – native Apple/Google-Anmeldung
- `@tanstack/react-query`, `@react-native-community/netinfo` – Datenabruf, Funkloch-Erkennung
- `expo-updates`, `expo-application` – Korrektur-Updates, eigene Versionsnummer
- `react-hook-form`, `zod` – Formulare und Prüfregeln (wie im Web)
- `expo-linking` – App-Links aus E-Mails
- Tests: `jest-expo`, `@testing-library/react-native`; Maestro (Werkzeug am Mac, kein Paket)

### F) Ergänzungen außerhalb der App (für /backend)
1. **Tabelle App-Einstellungen** (Mindestversionen, Store-Links), lesbar für alle, änderbar nur serverseitig; Befehl `npm run admin -- app-version …`
2. **Server-Funktion „Konto löschen“** bei Supabase, gleiche Regeln wie `deleteAccount` im Web
3. **Verknüpfungsdateien** auf der Website (`/.well-known/apple-app-site-association`, `/.well-known/assetlinks.json`), damit Handys Links von lokaly.de der App zuordnen
4. **Supabase:** App-Kennungen für Google (iOS/Android-Client) und Apple (App-ID) im Dashboard ergänzen – Teil der Einrichtung durch den Gründer

### G) Manuelle Schritte für den Gründer (Anleitung folgt in /frontend bzw. /backend)
1. Kostenloses **Expo-Konto** anlegen (für den Build-Dienst und Korrektur-Updates)
2. **Expo Go** aus App Store / Google Play auf beide Handys laden – zum Ausprobieren ab dem ersten Tag
3. Später (blockiert, wie PROJ-2): Apple-Entwicklerkonto → eigene Test-App aufs iPhone; Google-Cloud-Einträge für die App


## Implementation Notes (Frontend)
**Stand 2026-12-08 – App-Oberfläche gebaut, Server-Teile folgen in /backend.**

**Gemeinsamer Teil `shared/`** (Web und App)
- `shared/auth/` – Prüfregeln, deutsche Fehlertexte, Rollen (aus `src/lib/auth` verschoben, Website importiert jetzt `@shared/auth/...`). Neu: Meldung „Keine Internetverbindung“.
- `shared/design/tokens.js` – Farben und Radien; die Website liest ihre Markenfarben ebenfalls von hier.

**App (`mobile/`, Expo SDK 58, Expo Router)**
- App-Rahmen (`src/app/_layout.tsx`): Lokaly Sans, Startbildschirm bis Anmeldung **und** Zwei-Faktor-Stand bekannt sind, Hinweis „Testumgebung“, „Keine Internetverbindung“ + „Erneut versuchen“, Update-Sperre, immer hell.
- Einkaufen-Tabs: Entdecken, Suche, Merkliste (Besucher: Einladung zur Anmeldung mit Rückkehr), Konto. Mein-Laden-Tabs: Bestellungen, Produkte, Laden, Konto – geschützt durch Händler-Rolle **und** vollständige Anmeldung (inkl. Code).
- Modus-Wechsel im Konto-Tab, gemerkt pro Konto; ohne Händler-Rolle immer Einkaufen.
- Anmelde-Karte (`/anmelden/…`): gleicher Ablauf wie im Web (E-Mail → Passwort / Konto anlegen), Apple (nur iPhone) und Google nativ, Passwort vergessen, Fast geschafft (erneut senden mit 60 s Pause), Zwei-Faktor-Code, Zwei-Faktor-Pflicht für Admins, Vorname, neues Passwort, Link ungültig.
- Zwei-Faktor-Einrichtung in der App: zusätzlich „In Authenticator-App öffnen“ und „Schlüssel kopieren“ (QR-Code kann man auf demselben Handy nicht scannen).
- Kontoeinstellungen: Vorname, E-Mail ändern, Passwort ändern (altes Passwort wird geprüft, andere Geräte abgemeldet), verbundene Anmeldungen, Zwei-Faktor an/aus, Konto löschen.
- E-Mail-Links: `/auth/bestaetigen` in der App löst Bestätigung, Passwort-Reset und E-Mail-Änderung ein.
- Eigene Kopfzeile statt System-Kopfzeile, damit sie unter dem Test-Hinweis richtig sitzt.

**Abweichungen / Hinweise**
- „Konto löschen“ ruft die Server-Funktion `delete-account` auf, die erst in /backend entsteht. Erwartete Antwort: `{ ok: true }` oder `{ ok: false, error: "<deutsche Meldung>" }`. Bis dahin zeigt die App „Das hat leider nicht geklappt“.
- Update-Sperre liest die Tabelle `app_versions` (Spalten `platform`, `min_version`, `store_url`) – kommt in /backend; fehlt sie, wird nichts gesperrt.
- Google-Anmeldung geht nicht in Expo Go (freundlicher Hinweis), erst in der eigenen Test-App.
- Neue optionale Umgebungsvariablen: `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`, `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME`, `EXPO_PUBLIC_WEBSITE_URL` (Standard `https://lokaly.de`). Die App nutzt sonst die vorhandenen `NEXT_PUBLIC_SUPABASE_*`-Werte.

**Geprüft (ohne Simulator)**
- App: Typprüfung, Lint, Jest (5 Tests), vollständiger Bau für iPhone und Android (`expo export`), Bildschirmfotos der Web-Vorschau in Handygröße (keine Fehler in der Konsole).
- Website nach dem Umbau: Vitest 54/54, Produktions-Build, Playwright 35/35 (Chrome).
- Noch offen auf echten Geräten: Darstellung der Tab-Beschriftung (in der Web-Vorschau unten knapp), Notch/Navigationsleiste, Apple/Google, App-Links.

## Implementation Notes (Backend)
**Stand 2026-12-09 – Server-Teile gebaut und im Testprojekt geprüft.**

- **Tabelle `app_versions`** (Migration `20261209090000_app_versions.sql`): je Plattform `min_version` (Format 1.2.0) und `store_url` (nur https). RLS an; lesen dürfen alle (auch ohne Konto), ändern nur mit dem geheimen Schlüssel. Start: `0.0.0` = keine Sperre.
- **Admin-Befehl:** `npm run admin -- app-version` zeigt die Werte, `npm run admin -- app-version ios 1.2.0 [store-link]` setzt sie (fragt nach „ja“).
- **Edge Function `delete-account`** (`supabase/functions/delete-account/`, `verify_jwt = true`): Nutzer wird beim Auth-Server geprüft; Admins → 403; Passwort-Konten brauchen das Passwort, Apple/Google-Konten eine Anmeldung in den letzten 10 Minuten; Gewerbenachweise werden eingeplant; Konto und Profil werden gelöscht. Die Regeln liegen in `rules.ts` (Vitest-Tests).
- **Verknüpfungsdateien** `/.well-known/apple-app-site-association` und `/.well-known/assetlinks.json` (Website): erscheinen erst, wenn `APPLE_TEAM_ID` bzw. `ANDROID_CERT_FINGERPRINTS` gesetzt sind, sonst 404. Die Middleware lässt `/.well-known/` aus.
- **Korrektur aus dem Frontend:** Die Android-App beansprucht nur noch `/auth/bestaetigen` (vorher `/auth/`). Sonst hätte „Mit Google anmelden“ im Handy-Browser mitten im Ablauf die App geöffnet.

**Geprüft gegen das Testprojekt** (Testkonten danach gelöscht): Mindestversionen lesbar ohne Konto, nicht änderbar mit und ohne Konto; „Konto löschen“ ohne Anmeldung 401, ohne/mit falschem Passwort 400, ungültige Eingabe 400, Admin 403 (Konto bleibt), mit richtigem Passwort gelöscht inkl. Profil, Gewerbenachweis eingeplant, alte Anmeldung danach wirkungslos. Security Advisor: keine neuen Hinweise.

**Offen / Hinweise**
- Die Website nutzt für „Konto löschen“ weiter ihre eigene Server-Aktion (gleiche Regeln). Später kann sie auf die Funktion umgestellt werden; dann gibt es die Logik nur einmal.
- Die Passwortprüfung der Funktion läuft vom Supabase-Server aus. Die Begrenzung der Anmeldeversuche pro Gerät greift dort daher nur bedingt. Das Risiko ist gering, weil ein Angreifer dafür bereits die Anmeldung des Kontos bräuchte.
- Neue Umgebungsvariablen (Website, erst mit Apple-Konto bzw. App-Signatur): `APPLE_TEAM_ID`, `ANDROID_CERT_FINGERPRINTS`.

## QA Test Results

**Getestet:** 2026-12-09
**App:** Web-Vorschau der Expo-App in Handygröße (390 × 844, Chrome), verbunden mit dem Testprojekt `qtmkqdovskvviccecucg`
**Tester:** QA Engineer (AI)
**Automatisch:** `npm run test:e2e:app` (22 Tests, `tests/app/PROJ-3-expo-app-grundgeruest.spec.ts`), App-Unit-Tests (Jest), Server-Funktion live gegen das Testprojekt (15 Prüfungen, im Backend-Schritt)

> **Ohne echtes Handy nicht prüfbar** (markiert als ⏸ blockiert): native Apple-/Google-Anmeldung, App-Links aus E-Mails, Notch/Navigationsleiste, Update-Sperre (nur iPhone/Android), Korrektur-Updates und Installation der Test-App (brauchen Expo-Konto/EAS bzw. Apple-Entwicklerkonto). Diese Punkte prüft der Gründer mit Expo Go bzw. der eigenen Test-App.

### Acceptance Criteria Status

#### Start und Navigation
- [x] Erster Start ohne Anmeldung: Einkaufs-Tabs Entdecken · Suche · Merkliste · Konto, „Entdecken“ ausgewählt
- [x] Tabs ohne Inhalt zeigen Platzhalter im LOKALY-Design
- [x] Merkliste ohne Konto: Einladung „Anmelden oder registrieren“, danach zurück zur Merkliste
- [x] Lokaly Sans, Tealy nur für die Hauptaktion, immer hell – auch bei dunkler Systemeinstellung
- [ ] ⏸ Notch, Dynamic Island, Android-Navigationsleiste – nur auf Geräten prüfbar (Code: Abstände aus den sicheren Bereichen; siehe BUG-5)

#### Anmeldung und Konto
- [x] Ablauf wie im Web: E-Mail → Passwort bzw. „Konto anlegen“ (Vorname, Passwort, Datenschutz-Hinweis); gleiche Meldungen, verrät nicht, ob eine Adresse registriert ist (falsches Passwort, vorhandene Adresse bei „Konto anlegen“)
- [ ] ⏸ Apple/Google nativ – nur in der eigenen Test-App bzw. auf dem iPhone (in Expo Go erscheint für Google ein freundlicher Hinweis)
- [x] Passwort vergessen: gleiche Bestätigung für jede Adresse; der Link führt zu „Neues Passwort festlegen“ und das neue Passwort gilt (Mail-Zustellung selbst: wie PROJ-2 blockiert bis zur Brevo-Einrichtung)
- [x] Zwei-Faktor: Code ist Pflicht, vorher kein Zugriff auf Konto; falscher Code wird abgelehnt
- [x] Kontoeinstellungen: Vorname, E-Mail (gleiche Adresse abgelehnt), Passwort (altes Passwort geprüft, andere Geräte abgemeldet), verbundene Anmeldungen, Zwei-Faktor einrichten, Konto löschen
- [x] Admin ohne zweiten Faktor muss ihn zuerst einrichten; kein Admin-Bereich in der App; Zwei-Faktor für Admins nicht abschaltbar
- [x] Angemeldet bleiben nach Neustart (in der Vorschau geprüft; auf dem Handy verschlüsselt gespeichert, Schlüssel im Schlüsselbund – Code geprüft)
- [x] Abmelden → Besucher im Einkaufs-Modus
- [x] Konto löschen → abgemeldet, Besucher, Konto wirklich gelöscht (falsches Passwort abgelehnt)

#### Händler-Modus „Mein Laden“
- [x] Ohne Händler-Rolle kein Umschalter; „Mein Laden“ auch per direkter Adresse nicht erreichbar
- [x] Mit Händler-Rolle: Tabs Bestellungen · Produkte · Laden · Konto (Platzhalter), „Zum Einkaufen wechseln“
- [x] Zuletzt „Mein Laden“ → Start in „Mein Laden“
- [ ] Rolle entzogen: beim nächsten Anmelden korrekt Einkaufs-Modus ohne Umschalter. **Aber** beim Öffnen der App mit noch gültiger Anmeldung bleibt „Mein Laden“ bis zur Erneuerung (bis 1 Stunde) → BUG-2
- [x] Gemerkter Modus gilt pro Konto (anderes Konto startet im Einkaufs-Modus; Händler kommt in „Mein Laden“ zurück)

#### Links aus E-Mails
- [x] Bestätigungs-Link: Adresse bestätigt, angemeldet, Willkommens-Hinweis (Bildschirm `/auth/bestaetigen` der App; ⏸ Öffnen der App durch den Link braucht Domain + Apple-Team-ID/Android-Fingerabdruck)
- [x] Passwort-Link öffnet „Neues Passwort festlegen“ (gleiche Einschränkung ⏸ beim Öffnen durch den Link)
- [ ] ⏸ Link zur E-Mail-Änderung – nicht ohne echte Mail prüfbar (wie PROJ-2)
- [x] App nicht installiert / am Computer: Links funktionieren wie bisher auf der Website (PROJ-2-Tests weiter grün; die App beansprucht nur `/auth/bestaetigen`)
- [x] Abgelaufener/ungültiger Link: verständliche Meldung mit Weg zu einem neuen Link

#### Verbindung und Updates
- [x] Ohne Internet: Hinweis „Keine Internetverbindung“ mit „Erneut versuchen“, App bleibt bedienbar und angemeldet; Speichern ohne Internet meldet sofort „Keine Internetverbindung“ (BUG-3 behoben)
- [x] Verbindung zurück: Hinweis verschwindet, Seiten laden normal
- [ ] ⏸ Update-Sperre – nur auf iPhone/Android aktiv (Tabelle, Admin-Befehl und Versionsvergleich sind getestet)
- [ ] ⏸ Korrektur-Updates – brauchen Expo-Konto/EAS

#### Test und Live
- [x] Test-App: Testprojekt und Hinweis „Testumgebung“ (Live-Variante noch nicht baubar, ohne Live-Projekt)
- [ ] ⏸ Installation der Test-App ohne Store – braucht Expo-Konto (Android) bzw. Apple-Entwicklerkonto (iPhone)

### Edge Cases Status
- [x] Händler in „Mein Laden“ meldet sich ab → Besucher im Einkaufs-Modus; beim nächsten Anmelden wieder „Mein Laden“
- [ ] Händler-Rolle kommt hinzu / wird entzogen, während die App offen ist → greift erst mit der Erneuerung der Anmeldung (bis 1 Stunde), wie in der Spec erlaubt; beim Entziehen siehe BUG-2
- [x] E-Mail-Link öffnet die App, aber ein anderes Konto war angemeldet → Konto aus der Mail ist angemeldet, Konto-Tab zeigt dessen Adresse
- [x] Speichern ohne Internet → sofort „Keine Internetverbindung …“, Eingabe bleibt, nach Rückkehr der Verbindung klappt es; nichts doppelt gespeichert (BUG-3 behoben)
- [x] Konto anderswo gelöscht → alte Anmeldung ist für den Server wirkungslos (401), die App zeigt nach dem Erneuern den Besucher-Zustand
- [ ] ⏸ Apple „E-Mail verbergen“, große Schrift, alte Betriebssysteme – nur auf Geräten prüfbar
- [x] Direkter Aufruf der Anmelde-Karte (z. B. „Link ungültig“ → „Zur Anmeldung“, oder `/anmelden` beim Start) → Karte schließt sich, Konto wird gezeigt (BUG-1 behoben)
- [ ] Direkter Aufruf von `/konto/einstellungen` beim App-Start → BUG-4

### Security Audit Results
- [x] Geschützte Bereiche: Besucher erreichen weder Kontoeinstellungen noch „Mein Laden“ (auch nicht per direkter Adresse); Kunden ohne Rolle kommen nicht in „Mein Laden“
- [x] Rechte prüft die Datenbank: Mindestversionen für alle lesbar, aber weder mit noch ohne Konto änderbar
- [x] Konto löschen: ohne Anmeldung 401, Admin 403, Passwort Pflicht; nach dem Löschen ist die alte Anmeldung wirkungslos
- [x] Eingaben werden als Text angezeigt: Vorname mit HTML/Skript (`<img onerror>`, `<b>`) wird nicht ausgeführt
- [x] Rücksprung-Ziel nach der Anmeldung nur innerhalb der App (externe Adresse wird ignoriert)
- [x] Keine geheimen Schlüssel im App-Paket (iPhone- und Android-Bündel durchsucht; „sb_secret_“ kommt nur als Prüftext der Supabase-Bibliothek vor)
- [x] Anmeldung auf dem Handy verschlüsselt (AES-Schlüssel im Schlüsselbund/Keystore, „nach erstem Entsperren“)
- [x] Fehlermeldungen verraten nicht, ob eine Adresse registriert ist
- [ ] Hinweis (kein Fehler): Die Passwortprüfung von „Konto löschen“ läuft vom Supabase-Server aus; die Begrenzung der Anmeldeversuche pro Gerät greift dort nur eingeschränkt. Voraussetzung für einen Angriff ist bereits eine gültige Anmeldung des Kontos.

### Regression
- [x] Website: Vitest 67/67, Playwright PROJ-2 35/35 (Chrome). Ein erster Lauf direkt nach den App-Tests hatte 1 Fehlschlag bei 17 statt 6 Minuten Laufzeit (Supabase-Anmeldebegrenzung durch viele Anmeldungen kurz hintereinander); Wiederholung vollständig grün
- [x] Middleware-Änderung (`/.well-known/` ausgenommen) ohne Auswirkung auf Anmeldung und geschützte Seiten
- [x] App: Typprüfung, Lint, Jest 5/5

### Bugs Found

#### BUG-1: Anmelde-Karte schließt sich nach der Anmeldung nicht, wenn sie direkt geöffnet wurde — ✅ behoben 2026-12-09
- **Severity:** Medium
- **Steps to Reproduce:**
  1. App über einen ungültigen E-Mail-Link öffnen → „Dieser Link funktioniert nicht mehr“ → „Zur Anmeldung“ (oder `/anmelden` direkt aufrufen)
  2. Mit E-Mail und Passwort anmelden
  3. Erwartet: Karte schließt sich, Konto-Tab bzw. vorheriger Bildschirm
  4. Tatsächlich: Man ist angemeldet, sieht aber weiter „Mit Passwort anmelden“; erst „Schließen“ führt weiter
- **Ursache (Hinweis):** Ohne Rücksprung-Ziel und ohne darunterliegenden Bildschirm wird nach dem Anmelden nicht weiternavigiert
- **Priority:** Fix before deployment
- **Behebung:** Die Einkaufs-Tabs liegen jetzt immer unter direkt geöffneten Bildschirmen (Anker im Haupt-Layout); ohne Rücksprung-Ziel führt die Anmeldung danach ins Konto (`mobile/src/lib/navigation.ts`). Regressionstests „BUG-1: …“ (beide Wege) in `tests/app/`

#### BUG-2: Entzogene Händler-Rolle wirkt beim Öffnen der App erst nach Erneuerung der Anmeldung
- **Severity:** Low
- **Steps to Reproduce:**
  1. Händler wechselt zu „Mein Laden“
  2. Gründer entzieht die Rolle (`npm run admin -- revoke … merchant`)
  3. App neu öffnen
  4. Erwartet (Spec): Einkaufs-Modus, kein Umschalter
  5. Tatsächlich: „Mein Laden“ bleibt sichtbar, bis die Anmeldung erneuert wird (bis 1 Stunde); beim nächsten Anmelden korrekt
- **Hinweis:** Daten sind geschützt (die Datenbank prüft die Rolle). Lösung z. B.: beim App-Start die Anmeldung einmal erneuern
- **Priority:** Fix in next sprint

#### BUG-3: Speichern ohne Internet gibt keine Rückmeldung — ✅ behoben 2026-12-09
- **Severity:** Medium
- **Steps to Reproduce:**
  1. Kontoeinstellungen öffnen, Internet trennen
  2. Vornamen ändern → „Speichern“
  3. Erwartet (Edge Case): Meldung „Keine Internetverbindung“ mit „Erneut versuchen“, Eingabe bleibt
  4. Tatsächlich: nichts passiert, solange offline (Eingabe bleibt); nach der Rückkehr der Verbindung „Das hat leider nicht geklappt …“; nichts gespeichert, nichts doppelt
- **Hinweis:** In der Web-Vorschau beobachtet; betrifft voraussichtlich alle Formulare, die die Datenbank direkt aufrufen. Auf dem Handy nachprüfen
- **Priority:** Fix before deployment
- **Behebung:** Jede Speicher- und Anmeldeaktion prüft vorher den Verbindungsstatus (derselbe wie beim Offline-Hinweis) und zeigt ohne Internet sofort „Keine Internetverbindung. Bitte prüfe dein Netz und versuche es erneut.“ (`mobile/src/lib/network.ts`, in allen 12 Formularen/Aktionen). Regressionstest „BUG-3: …“ in `tests/app/`. Auf dem Handy noch nachprüfen (Funkloch statt Flugmodus)

#### BUG-4: Direkter Aufruf der Kontoeinstellungen beim App-Start landet auf „Entdecken“
- **Severity:** Low
- **Steps to Reproduce:**
  1. Angemeldet, App über `/konto/einstellungen` starten (z. B. später per Link)
  2. Erwartet: Kontoeinstellungen
  3. Tatsächlich: „Entdecken“ – der geschützte Bereich wird geprüft, bevor der Zwei-Faktor-Stand bekannt ist
- **Hinweis:** Aktuell verlinkt nichts direkt dorthin (E-Mail-Änderung führt zum Konto-Tab). Wird relevant für spätere Links (z. B. Push-Nachrichten, PROJ-28)
- **Priority:** Fix in next sprint

#### BUG-5: Tab-Beschriftungen unten knapp
- **Severity:** Low
- **Steps to Reproduce:** Web-Vorschau in Handygröße → Unterkante der Tab-Beschriftungen leicht abgeschnitten
- **Hinweis:** Möglicherweise nur in der Vorschau (dort fehlt der untere Sicherheitsabstand); auf dem Handy prüfen
- **Priority:** Nice to have

### Summary
- **Acceptance Criteria:** 30 geprüft – 23 bestanden, 1 teilweise (BUG-2), 6 blockiert (nur auf Geräten bzw. mit Expo-/Apple-Konto prüfbar; bei 2 bestandenen Link-Kriterien ist zusätzlich das Öffnen der App durch den Link blockiert)
- **Bugs Found:** 5 total (0 critical, 0 high, 2 medium, 3 low) – BUG-1 und BUG-3 am 2026-12-09 behoben (App-Testreihe 25/25 grün); offen: BUG-2, BUG-4, BUG-5 (alle low)
- **Security:** Pass (ein Hinweis zur Passwortprüfung in der Server-Funktion, kein Fehler)
- **Production Ready:** YES – keine Critical/High-Bugs. Empfehlung: BUG-1 und BUG-3 vor dem Test mit Händlern beheben, danach Gerätetest mit Expo Go
- **Recommendation:** Gerätetest der blockierten Punkte mit Expo Go (dabei BUG-5 prüfen); BUG-2 und BUG-4 im nächsten Durchgang

## Deployment
_To be added by /deploy_
