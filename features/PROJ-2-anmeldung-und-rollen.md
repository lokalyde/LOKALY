# PROJ-2: Anmeldung und Rollen

## Status: Approved
**Created:** 2026-12-08
**Last Updated:** 2026-12-08

## Dependencies
- Requires: PROJ-1 (Supabase-Einrichtung) – Datenbank, Sicherheitsgrundsätze, Admin-Prüfung (`app_metadata.role`), Lösch-Planung für Gewerbenachweise

## Zusammenfassung
Jeder Mensch bei LOKALY hat **ein** Konto: Er registriert sich mit E-Mail und Passwort oder mit Apple/Google, bestätigt seine E-Mail-Adresse und ist damit Kunde. Die Händler-Rolle kommt später zum selben Konto dazu (nach „Händler werden“ und Freigabe, PROJ-5/6). Admins werden nur von Hand ernannt und müssen sich mit einem zweiten Faktor anmelden. Wer möchte, löscht sein Konto selbst.

PROJ-2 baut die Grundlage für Web **und** App (Konten, Rollen, Regeln) sowie alle Anmelde-Seiten im **Web**. Die Anmelde-Bildschirme der App folgen in PROJ-3.

## User Stories
- Als **Kunde** möchte ich mich mit E-Mail und Passwort registrieren, damit ich meine Bestellungen, Merkliste und Lieblingshändler an einem Ort habe.
- Als **Kunde am Handy** möchte ich mich mit Apple oder Google anmelden, damit ich kein neues Passwort brauche.
- Als **Kunde** möchte ich mein Passwort zurücksetzen können, wenn ich es vergessen habe, damit ich nicht ausgesperrt bin.
- Als **Händler** möchte ich mit demselben Konto verkaufen und bei anderen Läden einkaufen, damit ich mich nicht ständig ab- und anmelden muss.
- Als **Händler** möchte ich freiwillig eine Zwei-Faktor-Anmeldung einschalten, damit mein Laden und meine Einnahmen besser geschützt sind.
- Als **LOKALY-Admin** möchte ich, dass nur ich bewusst neue Admins ernennen kann und jeder Admin einen zweiten Faktor braucht, damit vertrauliche Gewerbenachweise und Kundendaten geschützt sind.
- Als **Nutzer** möchte ich mein Konto selbst löschen können, damit ich meine Daten jederzeit entfernen kann (DSGVO).

## Out of Scope
- Anmelde-Bildschirme in der nativen App → **PROJ-3**
- „Händler werden“ mit Gewerbenachweis → **PROJ-5**; Vergabe der Händler-Rolle durch Freigabe → **PROJ-6**
- Profil mit Adresse, Bestellübersicht, „Konto nach Gastbestellung anlegen“ → **PROJ-20**
- Admin-Panel und Verwaltung von Admins per Oberfläche → **PROJ-4** bzw. später
- Merkliste und Lieblingshändler → **PROJ-21**
- Weitere Anmeldewege (Facebook, Telefonnummer, Anmelde-Link ohne Passwort)
- Zwei-Faktor-Pflicht für Händler (später neu bewerten)
- Newsletter-Einwilligung (gehört zu Marketing, PROJ-38)
- Eigene Absender-Adresse `noreply@lokaly.de` für Live (bereits in PROJ-1 geregelt, Einrichtung bei `/deploy`)

## Acceptance Criteria

### Registrierung mit E-Mail
- [ ] Angenommen ein Besucher ohne Konto, wenn er Vorname, E-Mail und ein gültiges Passwort eingibt und den Hinweis auf die Datenschutzerklärung sieht, dann wird ein Konto angelegt und er erhält eine E-Mail mit Bestätigungs-Link
- [ ] Angenommen ein Pflichtfeld ist leer oder ungültig (Vorname leer oder über 50 Zeichen, E-Mail ungültig, Passwort unter 8 Zeichen), wenn er absendet, dann steht beim jeweiligen Feld eine verständliche Fehlermeldung und die Eingaben (außer Passwort) bleiben erhalten
- [ ] Angenommen das Konto ist noch nicht bestätigt, wenn der Nutzer sich anmelden will, dann wird er nicht angemeldet und sieht den Hinweis, seine E-Mail zu bestätigen, mit der Möglichkeit, die Bestätigungs-Mail erneut zu senden
- [ ] Angenommen der Nutzer klickt auf den Bestätigungs-Link, wenn der Link gültig ist, dann ist seine Adresse bestätigt und er ist angemeldet
- [ ] Angenommen jemand registriert sich mit einer E-Mail, zu der es schon ein Konto gibt, wenn er absendet, dann sieht er dieselbe Meldung wie bei einer neuen Registrierung („Wir haben dir eine E-Mail geschickt“) – es wird nicht verraten, ob die Adresse schon registriert ist

### Anmeldung mit Apple oder Google
- [ ] Angenommen ein Besucher, wenn er „Mit Apple anmelden“ oder „Mit Google anmelden“ wählt und zustimmt, dann ist er ohne weitere E-Mail-Bestätigung angemeldet; beim ersten Mal wird ein Konto angelegt
- [ ] Angenommen Apple/Google liefert keinen Vornamen, wenn der Nutzer sich zum ersten Mal anmeldet, dann wird er einmalig nach seinem Vornamen gefragt
- [ ] Angenommen es gibt bereits ein Konto mit derselben bestätigten E-Mail-Adresse, wenn sich jemand mit Apple/Google mit dieser Adresse anmeldet, dann landet er im bestehenden Konto (kein zweites Konto)
- [ ] Angenommen der Nutzer bricht die Anmeldung bei Apple/Google ab, wenn er zurückkehrt, dann ist er nicht angemeldet und sieht wieder die Anmeldeseite ohne Fehlermeldung

### Anmelden, Abmelden, Passwort
- [ ] Angenommen ein bestätigtes Konto, wenn der Nutzer richtige Zugangsdaten eingibt, dann ist er angemeldet und bleibt es auf diesem Gerät, bis er sich abmeldet
- [ ] Angenommen falsche Zugangsdaten, wenn er sich anmelden will, dann sieht er „E-Mail oder Passwort ist falsch“ (ohne zu verraten, welches von beiden)
- [ ] Angenommen viele Fehlversuche hintereinander, wenn weiter probiert wird, dann werden weitere Versuche vorübergehend gebremst
- [ ] Angenommen ein angemeldeter Nutzer, wenn er „Abmelden“ wählt, dann ist er auf diesem Gerät abgemeldet
- [ ] Angenommen der Nutzer hat sein Passwort vergessen, wenn er seine E-Mail bei „Passwort vergessen“ eingibt, dann erhält er (falls ein Konto existiert) einen Link zum Setzen eines neuen Passworts; die Meldung auf der Seite ist in beiden Fällen gleich
- [ ] Angenommen ein angemeldeter Nutzer, wenn er in den Kontoeinstellungen sein Passwort ändert, dann muss er das alte Passwort eingeben und das neue gilt sofort
- [ ] Angenommen ein angemeldeter Nutzer, wenn er seine E-Mail-Adresse ändert, dann gilt die neue Adresse erst nach Bestätigung über einen Link an die neue Adresse

### Rollen
- [ ] Angenommen ein neues Konto, wenn es angelegt wird, dann hat es die Rolle Kunde
- [ ] Angenommen ein Konto, wenn ihm (in PROJ-6) die Händler-Rolle gegeben wird, dann bleibt es dasselbe Konto und kann weiter als Kunde einkaufen
- [ ] Angenommen ein Nutzer, wenn er versucht, sich selbst eine Rolle zu geben (z. B. über die Schnittstelle), dann hat das keine Wirkung – Rollen ändert nur der Server
- [ ] Angenommen der Gründer führt den Admin-Befehl mit einer E-Mail-Adresse aus, wenn das Konto existiert, dann ist es Admin; mit einem zweiten Befehl wird die Rolle wieder entzogen; der Befehl funktioniert gegen Test und Live und nennt vorher, welches Projekt betroffen ist

### Zwei-Faktor-Anmeldung
- [ ] Angenommen ein Admin ohne eingerichteten zweiten Faktor, wenn er sich anmeldet, dann muss er zuerst eine Authenticator-App einrichten (QR-Code scannen, Code bestätigen), bevor er Admin-Bereiche erreicht
- [ ] Angenommen ein Admin mit eingerichtetem zweiten Faktor, wenn er sich mit Passwort anmeldet, dann muss er den 6-stelligen Code eingeben; ohne gültigen Code hat er keine Admin-Rechte (auch nicht über die Schnittstelle)
- [ ] Angenommen ein Händler oder Kunde, wenn er in den Kontoeinstellungen die Zwei-Faktor-Anmeldung einschaltet, dann wird sie ab der nächsten Anmeldung abgefragt; er kann sie dort auch wieder ausschalten (mit Code-Bestätigung)

### Konto löschen
- [ ] Angenommen ein angemeldeter Nutzer, wenn er „Konto löschen“ wählt und mit seinem Passwort (bzw. erneuter Apple/Google-Anmeldung) bestätigt, dann wird sein Konto sofort gelöscht und er ist abgemeldet
- [ ] Angenommen ein Händler-Konto wird gelöscht, wenn die Löschung erfolgt, dann wird der Gewerbenachweis zur Löschung eingeplant (Grund „Konto geschlossen“) und vom täglichen Aufräum-Job entfernt
- [ ] Angenommen es gibt Bestellungen dieses Kontos (ab PROJ-15), wenn das Konto gelöscht wird, dann bleiben die Bestelldaten ohne Verbindung zum Konto für die gesetzliche Aufbewahrungsfrist erhalten
- [ ] Angenommen ein Händler hat offene Bestellungen (ab PROJ-16), wenn er sein Konto löschen will, dann wird das verhindert mit dem Hinweis „Bitte schließe zuerst deine offenen Bestellungen ab“
- [ ] Angenommen ein Admin-Konto, wenn es sich selbst löschen will, dann wird das verhindert, solange es Admin ist (Rolle zuerst per Befehl entziehen)

### Web-Seiten
- [ ] Angenommen ein Besucher, wenn er irgendeine Seite öffnet, dann findet er oben einen Zugang „Anmelden“; angemeldet steht dort stattdessen ein Zugang zum Konto mit „Abmelden“
- [ ] Angenommen eine Seite nur für Angemeldete (z. B. Kontoeinstellungen), wenn ein Besucher sie aufruft, dann wird er zur Anmeldung geleitet und danach zurück auf die gewünschte Seite
- [ ] Angenommen alle Anmelde-Seiten, wenn sie auf Handy (375 px), Tablet (768 px) und Desktop (1440 px) geöffnet werden, dann sind sie vollständig bedienbar und folgen dem Design-System (Lokaly Sans, Tealy nur für die Hauptaktion)

## Edge Cases
- **Bestätigungs- oder Passwort-Link abgelaufen oder schon benutzt:** verständliche Meldung und Knopf „Neuen Link senden“.
- **Bestätigungs-Link auf einem anderen Gerät geöffnet** (Registrierung am Laptop, Mail am Handy): Adresse wird trotzdem bestätigt; auf dem anderen Gerät meldet man sich dann normal an.
- **Apple „E-Mail verbergen“:** Apple liefert eine Weiterleitungsadresse. Das Konto funktioniert normal; eine spätere Anmeldung mit der echten Adresse per Passwort ergibt ein **anderes** Konto (Hinweis im Hilfe-Center, PROJ-24).
- **Admin verliert sein Handy mit der Authenticator-App:** Der Gründer setzt den zweiten Faktor per Befehl zurück; danach muss der Admin ihn neu einrichten.
- **Admin-Rolle wird entzogen, während der Admin angemeldet ist:** Die Rechte enden spätestens mit der nächsten automatischen Erneuerung der Anmeldung (bis ca. 1 Stunde, siehe QA PROJ-1); bei Bedarf werden alle Sitzungen des Kontos beendet.
- **Viele Registrierungen in kurzer Zeit (Bots):** werden gebremst; im Testprojekt verschickt Supabase nur wenige Mails pro Stunde (siehe Open Questions).
- **Zwei Geräte gleichzeitig angemeldet:** erlaubt; Abmelden betrifft nur das jeweilige Gerät. Passwort ändern meldet die anderen Geräte ab.
- **Konto gelöscht, Person registriert sich später neu mit derselben Adresse:** neues, leeres Konto ohne frühere Daten.

## Technical Requirements (optional)
- Sicherheit: Rollen nur serverseitig änderbar; Admin-Rechte nur mit zweitem Faktor wirksam (auch für direkte Datenbank-Zugriffe über Regeln)
- Datenschutz: keine Weitergabe von Anmeldedaten an Dritte außer Apple/Google bei deren Nutzung; Datenschutzerklärung (PROJ-26) muss Apple/Google-Login erwähnen
- Browser: aktuelle Chrome, Safari, Firefox; mobil zuerst

## Open Questions
- [ ] Apple-Entwicklerkonto (99 €/Jahr) wird für „Mit Apple anmelden“ schon jetzt gebraucht, nicht erst zur App-Store-Veröffentlichung – Gründer legt es an (Firmen- oder Privatkonto?)
- [ ] Google-Cloud-Projekt für „Mit Google anmelden“ anlegen (kostenlos) – unter welchem Google-Konto (LOKALY-Adresse empfohlen)?
- [x] Mail-Limit im Testprojekt → entschieden: Brevo wird schon fürs Testprojekt eingerichtet (im `/backend`-Schritt)
- [ ] Schutz vor bekannten, geleakten Passwörtern ist bei Supabase nur im Pro-Tarif verfügbar → im Live-Projekt einschalten (Start-Checkliste)
- [ ] Datenschutzerklärung (PROJ-26) muss vor Live-Start Apple- und Google-Anmeldung abdecken
- [ ] Apple-Schlüssel für die Web-Anmeldung läuft nach spätestens 6 Monaten ab → Erneuerung als wiederkehrende Aufgabe (Kalender; später ggf. im Admin-Panel PROJ-39 erinnern)
- [ ] Schutz vor Bot-Registrierungen per CAPTCHA (von Supabase unterstützt) – erst bei Bedarf nach dem Start
- [ ] Zwei-Faktor per SMS als Alternative zur Authenticator-App (2026-12-15 besprochen): braucht Supabase Pro (25 $/Monat) + Zusatz „Advanced MFA Phone“ (ca. 75 $/Monat) + SMS-Kosten beim Anbieter (z. B. Twilio) → später prüfen, wenn LOKALY Einnahmen hat. Zwei-Faktor per E-Mail bewusst nicht vorgesehen (wer das Postfach hat, kann auch das Passwort zurücksetzen). Bis dahin: bebilderte Anleitung zur Authenticator-App im Hilfe-Center (PROJ-24)

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| E-Mail/Passwort **plus** Apple- und Google-Anmeldung von Anfang an | Bequem am Handy, stärkt das Ziel „30 % der Käufer legen ein Konto an“; Apple verlangt Apple-Login, sobald Google-Login in der App angeboten wird | 2026-12-08 |
| Ein Konto für alles; Händler-Rolle kommt zum Kundenkonto dazu | Händler kaufen oft selbst lokal ein; kein Kontowechsel in der App | 2026-12-08 |
| Registrierung: Vorname, E-Mail, Passwort + Datenschutz-Hinweis; AGB erst beim Bestellen | Persönliche Ansprache bei minimaler Hürde; Adresse erst beim Bestellen nötig | 2026-12-08 |
| E-Mail muss vor der ersten Anmeldung bestätigt werden (außer Apple/Google) | Bestellmails und Abholcodes müssen ankommen; verhindert Konten mit fremden Adressen; Gastbestellung bleibt ohne Konto möglich | 2026-12-08 |
| Admins nur per Befehl durch den Gründer, keine Oberfläche im MVP | Admin sieht vertrauliche Daten aller; selten und bewusst; spart Bauzeit | 2026-12-08 |
| Zwei-Faktor: Pflicht für Admins, freiwillig für Händler, für Kunden möglich | Größtes Schadensrisiko liegt bei Admin-Konten; Händler nicht zusätzlich bremsen | 2026-12-08 |
| Konto selbst löschen; Händler mit offenen Bestellungen werden gestoppt; Admins müssen Rolle erst abgeben | DSGVO-Recht auf Löschung; Kunden bleiben nicht auf bezahlter Ware sitzen; kein versehentlicher Verlust des letzten Admins | 2026-12-08 |
| PROJ-2 = gemeinsame Grundlage + Web-Seiten; App-Bildschirme in PROJ-3 | App-Grundgerüst existiert noch nicht; getrennt test- und lieferbar | 2026-12-08 |
| Passwort mindestens 8 Zeichen, keine weiteren Zwangsregeln | Länge schützt mehr als Sonderzeichen-Regeln; weniger Frust | 2026-12-08 |
| Angemeldet bleiben bis zum Abmelden; kein „Angemeldet bleiben“-Häkchen | Marktplatz-Standard, vor allem am Handy | 2026-12-08 |
| Meldungen verraten nie, ob eine E-Mail schon registriert ist | Schutz vor dem Ausspähen von Kundenadressen | 2026-12-08 |
| Ein gemeinsamer Einstieg „Anmelden oder registrieren“ (E-Mail zuerst), Optik nach Vorlage des Gründers | Einfacher Einstieg wie bei bekannten Plattformen; zweiter Schritt ist für alle gleich, damit nichts verraten wird | 2026-12-08 |

### Technical Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Supabase Auth für Konten, Mails, Apple/Google, Zwei-Faktor | Erprobt, kostenlos, bereits gewähltes Backend; kein Eigenbau sicherheitskritischer Technik | 2026-12-08 |
| Rollen als Liste im serverseitigen Konto-Teil (`app_metadata.roles`), Kunde = keine Zusatzrolle | Steckt in jeder Anmeldung, von Nutzern nicht änderbar; Liste erlaubt Händler + Admin gleichzeitig. PROJ-1-Prüfung (`role`) wird darauf umgestellt | 2026-12-08 |
| Admin-Rechte in der Datenbank nur bei Anmeldung mit zweitem Faktor (`aal2`) | Zwei-Faktor-Pflicht lässt sich nicht durch Umgehen der Web-App aushebeln | 2026-12-08 |
| Eigene Profil-Tabelle nur mit Vorname, automatisch pro Konto | Vorname soll vom Nutzer änderbar und für Regeln/Anzeigen nutzbar sein; PROJ-20 erweitert sie | 2026-12-08 |
| Anmeldung über Cookies + `proxy` (Next.js 16) | Server kennt den Nutzer beim Laden; geschützte Seiten nie kurz sichtbar | 2026-12-08 |
| Bestätigungs-Links mit eigenem Code statt Browser-gebundenem Ablauf | Funktioniert auch, wenn die Mail auf einem anderen Gerät geöffnet wird | 2026-12-08 |
| Löschen, Passwort ändern, Rollen nur über Server-Funktionen/Befehle | Heikle Aktionen nie direkt aus dem Browser | 2026-12-08 |
| Admin-Befehle als Skripte im Projekt mit Projekt-Anzeige und Bestätigung | Gleiches Muster wie Beispieldaten (PROJ-1); Verwechslung Test/Live ausgeschlossen | 2026-12-08 |
| Keine neuen Pakete; QR-Code von Supabase | Weniger Abhängigkeiten | 2026-12-08 |
| Brevo als Mailversand schon im Testprojekt (weicht von PROJ-1 ab: dort nur Live) | Eingebauter Supabase-Versand schafft nur wenige Mails pro Stunde – zu wenig zum Testen von Registrierung, Passwort-Reset, E-Mail-Änderung | 2026-12-08 |

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)

### Überblick
Die eigentliche Anmelde-Technik (Passwörter sicher speichern, Bestätigungs-Mails, Apple/Google, Zwei-Faktor-Codes, Bremse gegen Fehlversuche) liefert **Supabase Auth** fertig mit. PROJ-2 baut darum herum: die deutschen Web-Seiten, ein kleines Profil pro Konto, die Rollen, die Admin-Befehle und das Löschen. Alle Regeln liegen in der Datenbank und gelten damit automatisch auch für die App (PROJ-3).

### A) Seiten und Bausteine (Web)
```
Jede Seite
+-- Test-Hinweis (aus PROJ-1)
+-- Schlichte Kopfzeile (Grundlage, wird später zur vollen Navigation ausgebaut)
    +-- LOKALY-Logo (Tealy) → Startseite
    +-- abgemeldet: „Anmelden“
    +-- angemeldet: Konto-Menü (Vorname) → „Mein Konto“, „Abmelden“

/anmelden
+-- „Mit Apple anmelden“ · „Mit Google anmelden“
+-- Trennlinie „oder“
+-- E-Mail + Passwort → „Anmelden“ (Hauptaktion, Tealy)
+-- Links: „Passwort vergessen?“ · „Noch kein Konto? Registrieren“
+-- Hinweisfeld bei Fehlern / unbestätigter E-Mail (+ „Mail erneut senden“)

/anmelden/code          Zwei-Faktor-Code eingeben (6 Ziffern)

/registrieren
+-- Apple / Google (wie oben)
+-- Vorname, E-Mail, Passwort (mit „anzeigen“)
+-- Hinweis mit Link zur Datenschutzerklärung
+-- „Konto anlegen“

/registrieren/fast-geschafft    „Wir haben dir eine E-Mail geschickt“ + „Erneut senden“
/passwort-vergessen             E-Mail eingeben → immer gleiche Bestätigungsmeldung
/passwort-neu                   neues Passwort setzen (Ziel des Mail-Links)
/willkommen/vorname             einmalige Frage nach dem Vornamen (falls Apple/Google keinen liefert)

/konto/einstellungen  (nur angemeldet)
+-- Vorname ändern
+-- E-Mail-Adresse ändern (Bestätigung an neue Adresse)
+-- Passwort ändern (altes Passwort nötig) – nur bei Konten mit Passwort
+-- Verbundene Anmeldungen (Apple/Google, nur Anzeige)
+-- Zwei-Faktor-Anmeldung: einrichten (QR-Code + Code bestätigen) / ausschalten
+-- Gefahrenbereich: „Konto löschen“ → Bestätigungsdialog mit Passwort

/konto/zwei-faktor-einrichten   Pflicht-Station für Admins ohne zweiten Faktor

Unsichtbare Stationen (keine eigene Oberfläche):
+-- Ziel der Bestätigungs-Links aus E-Mails (bestätigt und leitet weiter)
+-- Rückkehrpunkt nach Apple/Google
+-- Türsteher vor jeder Seite: hält die Anmeldung frisch, schickt Abgemeldete
    von /konto/… zur Anmeldung (und danach zurück), schickt Admins ohne zweiten
    Faktor zur Einrichtung
```
Alle Seiten nutzen vorhandene shadcn-Bausteine (Card, Input, Label, Button, Form, Alert, AlertDialog, DropdownMenu, Separator) im LOKALY-Design. Neue eigene Bausteine: Kopfzeile, Anmelde-Knöpfe Apple/Google, Code-Eingabe.

### B) Datenmodell (in Alltagssprache)

**Konten** – verwaltet Supabase Auth (nicht selbst gebaut): E-Mail, Passwort (nur verschlüsselt), verknüpfte Anmeldungen (Passwort/Apple/Google), eingerichtete Zwei-Faktor-Apps, Zeitpunkt der Bestätigung.

**Rollen** – im geschützten Teil des Kontos, den nur der Server ändern kann:
- Liste von Zusatzrollen: leer = Kunde, „merchant“ = Händler (ab PROJ-6), „admin“ = Admin
- Kunde ist jeder automatisch; eine Liste erlaubt Händler + Admin gleichzeitig (z. B. für Tests)
- Die Admin-Prüfung aus PROJ-1 wird verschärft: Admin nur mit Rolle **und** Anmeldung mit zweitem Faktor. Ohne Code-Eingabe hat ein Admin-Konto in der Datenbank nur Kundenrechte.

**Profil** – neue Tabelle, genau ein Eintrag pro Konto, entsteht automatisch beim Anlegen:
- Verweis auf das Konto
- Vorname (1–50 Zeichen; leer erlaubt nur, bis die einmalige Frage beantwortet ist)
- angelegt / geändert am
- Später ergänzt durch PROJ-20 (Adresse) – hier bewusst nur der Vorname
- Lesen und ändern: nur der Inhaber selbst (und Admins lesend); wird mit dem Konto gelöscht

### C) Abläufe
- **Registrieren (E-Mail):** Formular → Supabase legt Konto an und schickt die deutsche Bestätigungs-Mail → Klick bestätigt und meldet an (funktioniert auch auf einem anderen Gerät, weil der Link einen eigenen Code trägt).
- **Apple/Google:** Weiterleitung zum Anbieter → Rückkehr → bei gleicher bestätigter E-Mail landet man im bestehenden Konto (Supabase verknüpft automatisch); fehlt der Vorname → einmalige Frage.
- **Zwei-Faktor:** Einrichten zeigt einen QR-Code (liefert Supabase), Bestätigen mit erstem Code. Ab dann nach dem Passwort immer der Code.
- **Passwort ändern:** Server prüft zuerst das alte Passwort, ändert dann und meldet alle anderen Geräte ab.
- **Konto löschen:** läuft vollständig auf dem Server: (1) Admin? → abgelehnt; (2) offene Händler-Bestellungen? → abgelehnt (Prüfung wird in PROJ-16 eingehängt, bis dahin leer); (3) vorhandene Gewerbenachweise zur Löschung einplanen (Grund „Konto geschlossen“, PROJ-1); (4) Konto löschen – Profil verschwindet mit; künftige Bestellungen verlieren nur den Kontobezug (wird in PROJ-15 so angelegt).
- **Admin-Befehle** (Projektordner, nur mit geheimem Schlüssel): „Admin ernennen“, „Admin entziehen“ (beendet zusätzlich alle Sitzungen des Kontos), „Zwei-Faktor zurücksetzen“. Jeder Befehl nennt vorher Projekt und Umgebung (Test/Live) und fragt nach Bestätigung.

### D) Technische Entscheidungen (warum)
- **Supabase Auth statt Eigenbau:** Passwortsicherheit, Mailversand, Bremse gegen Fehlversuche, Apple/Google und Zwei-Faktor sind erprobt und kostenlos; ein Eigenbau wäre riskant und langsam.
- **Anmeldung in Cookies, geprüft auf dem Server:** Seiten wissen schon beim Laden, wer angemeldet ist – kein Flackern, und geschützte Seiten sind nie kurz sichtbar. Next.js 16 nennt den „Türsteher“ jetzt `proxy` (früher `middleware`).
- **Rollen im geschützten Konto-Teil statt in einer Tabelle:** Sie stecken in jeder Anmeldung mit drin (schnelle Prüfung in allen Regeln) und sind für Nutzer nicht änderbar. Bereits in PROJ-1 so angelegt und getestet.
- **Admin-Pflicht für zweiten Faktor zweifach abgesichert:** in der Web-App (Weiterleitung zur Einrichtung) und in der Datenbank (Admin-Rechte nur mit Code-Anmeldung) – selbst wer die Web-App umgeht, bekommt ohne Code keine Admin-Daten.
- **Heikle Aktionen nur auf dem Server:** Löschen, Passwort ändern und Rollen laufen über Server-Funktionen, nie direkt aus dem Browser.
- **Formulare mit react-hook-form + Zod (bereits installiert):** dieselben Prüfregeln im Browser (sofortige Rückmeldung) und auf dem Server (Sicherheit), Meldungen auf Deutsch.
- **Deutsche E-Mail-Vorlagen** für Bestätigung, Passwort zurücksetzen, E-Mail-Änderung; im Design von LOKALY (Logo, Tealy-Knopf); als Dateien im Projekt gepflegt und ins Dashboard übertragen.
- **Keine Verrats-Meldungen:** Supabase antwortet bei bestätigungspflichtigen Registrierungen für bekannte Adressen genauso wie für neue; die Seiten zeigen immer dieselben Texte.

### E) Pakete
Keine neuen. Genutzt werden `@supabase/ssr`, `@supabase/supabase-js`, `react-hook-form`, `@hookform/resolvers`, `zod`, `lucide-react` (alle vorhanden). Den QR-Code für Zwei-Faktor liefert Supabase als fertiges Bild.

### F) Manuelle Schritte für den Gründer (Anleitung folgt im `/backend`-Schritt)
1. Apple-Entwicklerkonto anlegen; dort „Sign in with Apple“ für die Website einrichten. **Wichtig:** Apple verlangt, dass der dabei erzeugte geheime Schlüssel spätestens alle 6 Monate erneuert wird – sonst funktioniert „Mit Apple anmelden“ nicht mehr (Erinnerung im Kalender).
2. Google-Cloud-Projekt anlegen und „Mit Google anmelden“ einrichten (kostenlos).
3. Die erzeugten Angaben im Supabase-Dashboard eintragen (nicht in den Chat).
4. Im Supabase-Dashboard: erlaubte Rücksprung-Adressen (localhost, später lokaly.de) eintragen.

## Implementation Notes (Frontend, 2026-12-08)

### Gebaut
- **Seiten (Web):** `/anmelden`, `/anmelden/code`, `/registrieren`, `/registrieren/fast-geschafft`, `/passwort-vergessen`, `/passwort-neu`, `/willkommen/vorname`, `/konto/einstellungen`, `/konto/zwei-faktor-einrichten`, `/auth/fehler`
- **Unsichtbare Stationen:** `/auth/callback` (Apple/Google und Links mit `?code=`; leitet ohne Vornamen zur einmaligen Frage, übernimmt sonst den Namen von Apple/Google), `/auth/bestaetigen` (Links mit `token_hash`, gerätunabhängig – wird aktiv, sobald die E-Mail-Vorlagen im Backend umgestellt sind)
- **Türsteher** `src/proxy.ts` → `src/lib/supabase/proxy.ts`: hält die Anmeldung frisch, schützt `/konto/…`, erzwingt nach Passwort-Anmeldung mit Zwei-Faktor die Code-Seite, schickt Admins ohne zweiten Faktor zur Pflicht-Einrichtung, leitet Angemeldete von Anmelde-/Registrier-Seiten weg. Bei fehlenden Einstellungen greift weiter die PROJ-1-Fehlerseite.
- **Kopfzeile** `site-header.tsx` mit Logo und „Anmelden“ bzw. Konto-Menü (Vorname, Kontoeinstellungen, Abmelden – nur dieses Gerät)
- **Bausteine** in `src/components/auth/` und `src/components/account/`: Apple/Google-Knöpfe, Passwortfeld mit „anzeigen“, Code-Feld (Zifferntastatur, Autofill), Zwei-Faktor einrichten/ausschalten, E-Mail ändern, Passwort ändern, Konto-löschen-Dialog
- **Logik** in `src/lib/auth/`: Prüfregeln (Zod, deutsch, gemeinsam für Browser und Server), deutsche Fehlertexte ohne Verrats-Meldungen, Rollen aus `app_metadata.roles`, sichere Rücksprung-Ziele (`?weiter=` nur innerhalb der Seite)
- **Server-Funktionen** `src/lib/auth/actions.ts`: Abmelden; Passwort ändern (prüft altes Passwort mit einer Wegwerf-Anmeldung, meldet danach andere Geräte ab)
- **Design:** Buttons und Felder 8 px (Entscheidung des Gründers, in `docs/design-system.md` festgehalten), Button-Varianten `brand` (Tealy, eine Hauptaktion pro Fläche) und Größe `form` (44 px, volle Breite)

### Abweichungen / Hinweise
- Vorname wird vorerst im Konto (`user_metadata.first_name`) gespeichert; das Profil mit eigener Tabelle folgt im Backend und übernimmt ihn.
- „Konto löschen“: Dialog fertig, die Server-Funktion meldet vorerst „wird gerade fertiggestellt“ (Löschlogik im Backend).
- Bestätigungs- und Passwort-Links laufen bis zur Umstellung der Vorlagen über `/auth/callback` (funktioniert nur im selben Browser, in dem man sich registriert hat).
- Link „Datenschutzerklärung“ zeigt auf `/datenschutz` – die Seite entsteht in PROJ-26.
- `vitest.config.ts`: Ordner `tests/` (Playwright) von Vitest ausgeschlossen – vorher lief `npm test` dort fälschlich mit.
- PROJ-1-E2E-Test „kein geheimer Schlüssel“ prüft jetzt auf echte Schlüsselwerte: Seit es Anmelde-Formulare gibt, enthält der Browser-Code den *Namen* `SUPABASE_SECRET_KEY` (Prüfregel) und die Präfix-Prüfung von supabase-js – beides harmlos.

### Anpassung nach Feedback des Gründers (2026-12-08)
- **Optik nach Vorlage (Screenshot):** weiße Seite (Platzhalter für ein späteres Hintergrundbild), zentrierte Karte mit Schatten und 20 px Rundung, Logo oben, zentrierte Überschrift, große Eingabefelder (56 px) mit Platzhalter, Hauptknopf 48 px in Tealy (kein Verlauf – Design-System), „oder“-Trenner, Google/Apple als quadratische Symbol-Knöpfe.
- **Ein Einstieg „Anmelden oder registrieren“** (`auth-flow.tsx`): erst E-Mail → „Weiter“; danach für alle derselbe Schritt „Mit Passwort anmelden“ mit „Neu bei LOKALY? Konto anlegen“. Es wird nie geprüft, ob die Adresse registriert ist (keine Ausspähung von Konten). `/registrieren` springt nach der E-Mail direkt zu „Konto anlegen“.
- **Kopfzeile:** Logo links; rechts runde Knöpfe (48 px, Paper): Konto (abgemeldet → Anmelden, angemeldet → Anfangsbuchstabe, führt zu den Kontoeinstellungen) und Menü (Anmelden/Registrieren bzw. Kontoeinstellungen/Abmelden). „Händler werden“ kommt mit PROJ-5/23 dazu.
- Kein Telefon-Login (laut Spec nur E-Mail).

### Getestet
- 26 neue Unit-Tests (Rücksprung-Sicherung, Prüfregeln, Fehlertexte, Rollen/Vorname) – gesamt 46/46
- Browser-Durchlauf in Chrome mit zwei vorübergehenden Testkonten (danach gelöscht), 25/25 (nach Design-Anpassung; zusätzlich: leere E-Mail, Schritt 2 gleich für alle, Wechsel zu „Konto anlegen“, Pflichtfelder): falsches Passwort neutral gemeldet; Anmelden, Kopfzeile mit Vorname; Vorname/Passwort ändern (falsches altes Passwort abgelehnt, neues funktioniert); Zwei-Faktor einschalten; Abmelden; danach Code-Pflicht inkl. Sperre der Kontoseiten und falschem Code; Admin ohne zweiten Faktor wird zur Einrichtung gezwungen, danach frei; Admin kann Zwei-Faktor nicht ausschalten und sich nicht löschen; 375/768/1440 px ohne seitliches Scrollen
- Weiterleitungen geprüft (geschützte Seiten, abgebrochenes Apple/Google, ungültige Links, fremde Rücksprung-Ziele)
- PROJ-1-E2E weiterhin 14/14, `npm run build` erfolgreich
- Nicht getestet (braucht Backend/Einrichtung): echte E-Mails, Apple/Google, Konto löschen

### Offen für /backend
- [x] Profil-Tabelle (Vorname) inkl. automatischer Anlage und Übernahme aus `user_metadata`; Formular darauf umstellen
- [x] Admin-Prüfung `private.is_admin()` auf `app_metadata.roles` **und** `aal2` umstellen
- [x] Konto löschen (Server): Admin-Sperre, Nachweise zur Löschung einplanen, Konto löschen; bei Apple/Google-Konten frische Anmeldung verlangen
- [x] Admin-Befehle: ernennen, entziehen, Zwei-Faktor zurücksetzen (Sitzungen sofort beenden: nicht möglich, siehe Backend-Notizen)
- [x] Deutsche E-Mail-Vorlagen mit Links auf `/auth/bestaetigen` (Eintragen + Brevo: Gründer, Anleitung in `supabase/README.md`)
- [ ] Apple/Google im Dashboard einrichten (Gründer), erlaubte Rücksprung-Adressen eintragen

## Implementation Notes (Backend, 2026-12-08)

### Gebaut
- **Migration** `supabase/migrations/20261208122227_profiles_and_roles.sql` (vom Gründer freigegeben):
  - Tabelle `public.profiles` (id → Konto, löscht sich mit; `first_name` 1–50 Zeichen oder leer; Zeitstempel). RLS: eigenes Profil lesen, nur `first_name` ändern; Admins lesen alle. Kein Anlegen/Löschen über die API.
  - Trigger `on_auth_user_created` → `private.handle_new_user()` legt das Profil bei der Registrierung an; Vorname aus dem Formular, sonst `given_name`, sonst erstes Wort von `full_name`/`name` (Apple/Google). Bestehende Konten nachgetragen (es gab keine).
  - `private.is_admin()` = `app_metadata.roles` enthält `admin` **und** Anmeldung mit Zwei-Faktor-Code (`aal2`). Gilt für alle bestehenden Admin-Regeln (Regionen, Gewerbenachweise, Lösch-Planung/-Protokoll).
- **Vorname** kommt jetzt überall aus dem Profil (`src/lib/auth/profile.ts`): Kopfzeile, Kontoeinstellungen, `/auth/callback` (fehlt der Name, wird er aus den Apple/Google-Daten ergänzt oder einmal abgefragt). Speichern über die Server-Funktion `saveFirstName` (Zod-Prüfung auf dem Server).
- **Konto löschen** (`deleteAccount` in `src/lib/auth/actions.ts`): Admin-Sperre (Rollen aus dem Konto, nicht aus dem Browser); Bestätigung per Passwort (Wegwerf-Anmeldung) bzw. bei reinen Apple/Google-Konten Anmeldung in den letzten 10 Minuten; Platzhalter für „offene Bestellungen“ (PROJ-16); Gewerbenachweise unter `trade-documents/<id>/` werden mit Grund `account_closed` zur sofortigen Löschung eingeplant; Konto löschen (Profil per Kaskade); Anmelde-Cookies entfernen.
- **Admin-Befehle** `npm run admin -- grant|revoke|reset-2fa|show <email> [admin|merchant]` (`scripts/admin.mjs`, Hilfsfunktionen + 7 Unit-Tests in `scripts/lib/admin-commands*.mjs`). Zeigt Projekt und Umgebung, fragt vor jeder Änderung nach „ja“.
- **E-Mail-Vorlagen** (deutsch, LOKALY-Optik) in `supabase/templates/`: Registrierung, Passwort zurücksetzen, E-Mail ändern – Links auf `/auth/bestaetigen?token_hash=…&type=…`.
- **Einrichtungsanleitung** für Dashboard, Brevo, Google, Apple und ersten Admin: `supabase/README.md` → „Anmeldung einrichten“.

### Abweichungen / Hinweise
- **Rolle entziehen beendet Sitzungen nicht sofort:** Die Supabase-Admin-Schnittstelle kann Sitzungen nur mit dem Token der Person beenden. Die Rolle verschwindet beim nächsten Erneuern der Anmeldung (spätestens nach 1 Stunde). Admin-Rechte in der Datenbank brauchen zusätzlich den Zwei-Faktor-Code.
- **Nach dem Bestätigungs-Link** landet man auf `/?willkommen=1`; das ursprüngliche Ziel (`?weiter=`) geht über die E-Mail nicht mit.
- **Gewerbenachweise** werden „sofort“ eingeplant; tatsächlich entfernt sie der tägliche Aufräum-Job (PROJ-1).
- Keine eigenen API-Routen nötig: alles läuft über Server-Funktionen und die Datenbank-Regeln.

### Getestet (Testprojekt, vorübergehende Konten, danach gelöscht)
- Datenbank direkt: Vornamen-Ableitung (7 Fälle), Admin-Prüfung (aal2 ja; aal1, Rolle als Text, alte `role`-Angabe, Händler, selbst gesetzte `user_metadata` → nein)
- Live 35/35: Profil automatisch mit richtigem Vornamen; Kunde sieht/ändert nur eigenes Profil; zu lange/leere Vornamen, Anlegen, andere Spalten, Löschen abgelehnt; Besucher sehen nichts; selbst gesetzte Rolle wirkungslos; Admin ohne Code keine Rechte, mit Code alle Profile; Admin-Befehle (show, Abbruch ohne „ja“, grant/revoke, reset-2fa, unbekannte Adresse); Vorname in Einstellungen speichern + Kopfzeile; Konto löschen (falsches Passwort abgelehnt, danach gelöscht, Profil weg, Nachweis eingeplant, abgemeldet)
- Frontend-Durchlauf erneut 25/25, Unit-Tests 53/53, `npm run build` erfolgreich, Supabase-Advisor: keine neuen Hinweise
- Nicht getestet (braucht Einrichtung durch den Gründer): echter E-Mail-Versand, Apple/Google, Löschen eines reinen Apple/Google-Kontos

## QA Test Results

**Tested:** 2026-12-08
**App URL:** http://localhost:3000 (Testprojekt `qtmkqdovskvviccecucg`)
**Tester:** QA Engineer (AI)
**Rahmen:** Ohne Dashboard-Einrichtung (kein Brevo, kein Apple/Google, eingebauter Supabase-Mailversand mit 2 Mails/Stunde). E-Mail-Links wurden über die Admin-Schnittstelle erzeugt und im Browser geöffnet – das prüft unsere Seiten, nicht den Versand. Kriterien, die die Einrichtung brauchen, sind als **⏸ blockiert** markiert (kein Fehler), nicht zutreffende als **– später**.

### Acceptance Criteria Status

#### Registrierung mit E-Mail
- [ ] ⏸ Konto anlegen + Bestätigungs-Mail: Formular und Konto-Anlage funktionieren (vorhandene Adresse → „Fast geschafft“), Versand an neue Adressen scheitert am eingebauten Mail-Limit bzw. an der Testdomain → nach Brevo-Einrichtung erneut testen
- [x] Pflichtfelder: leer, Vorname > 50 (Feld begrenzt), Passwort < 8 → deutsche Meldung am Feld; Vorname bleibt erhalten
- [x] Unbestätigtes Konto: keine Anmeldung, Hinweis + „Erneut senden“ (mit 60-s-Sperre)
- [x] Bestätigungs-Link (in anderem Browser geöffnet): Adresse bestätigt, angemeldet, `/?willkommen=1`; zweiter Klick → Fehlerseite „Dieser Link funktioniert nicht mehr“
- [x] Vorhandene Adresse: gleiche Seite „Fast geschafft“ wie bei neuer Adresse (Einschränkung siehe BUG-2)

#### Anmeldung mit Apple oder Google
- [ ] ⏸ Anmelden mit Apple/Google (Anbieter noch nicht eingerichtet)
- [ ] ⏸ Vorname-Abfrage, wenn Apple/Google keinen liefert (Code vorhanden, Datenbank-Ableitung getestet; Ablauf braucht echten Anbieter)
- [ ] ⏸ Gleiche E-Mail → bestehendes Konto (Supabase-Standard, braucht echten Anbieter)
- [x] Abbruch bei Apple/Google → Anmeldeseite ohne Fehlermeldung

#### Anmelden, Abmelden, Passwort
- [x] Richtige Daten → angemeldet, bleibt nach Neuladen angemeldet
- [x] Falsche Daten → „E-Mail oder Passwort ist falsch.“, identisch für unbekannte Adressen
- [x] Viele Fehlversuche → ab dem 31. Versuch gebremst (HTTP 429, deutsche Meldung)
- [x] Abmelden über das Menü (nur dieses Gerät)
- [x] Passwort vergessen: Seite zeigt für bekannte und unbekannte Adressen „Schau in dein Postfach“ (Einschränkung siehe BUG-2); Link → „Neues Passwort“, neues Passwort gilt, altes nicht mehr
- [x] Passwort ändern: falsches altes Passwort abgelehnt, neues gilt sofort
- [ ] ⏸ E-Mail ändern: Adresse bleibt bis zur Bestätigung unverändert ✅; Bestätigungs-Link konnte ohne echten Versand nicht geprüft werden (der über die Admin-Schnittstelle erzeugte Link für die **neue** Adresse wird von Supabase als abgelaufen abgelehnt – vermutlich eine Eigenheit des Werkzeugs; mit echten Mails erneut testen, siehe Hinweis 1)

#### Rollen
- [x] Neues Konto hat keine Zusatzrolle (= Kunde), Profil mit Vorname wird automatisch angelegt
- [x] Händler-Rolle per Befehl vergeben/entziehen – dasselbe Konto
- [x] Selbst gesetzte Rolle (über `user_metadata` per Schnittstelle) wirkt nicht
- [x] Admin-Befehl: grant/revoke/reset-2fa/show, zeigt Projekt + Umgebung, Abbruch ohne „ja“, unbekannte Adresse gemeldet. Live-Projekt nicht getestet (gibt es noch nicht)

#### Zwei-Faktor-Anmeldung
- [x] Admin ohne zweiten Faktor → Pflicht-Einrichtung, vorher keine anderen Seiten; Datenbank: keine Admin-Rechte
- [x] Admin mit zweitem Faktor: Code-Seite nach Passwort; Admin-Rechte in der Datenbank erst mit Code (`aal2`)
- [x] Kunde schaltet Zwei-Faktor ein → nächste Anmeldung fragt Code, Kontoseiten bis dahin gesperrt; Ausschalten nur mit gültigem Code (falscher Code abgelehnt)

#### Konto löschen
- [x] Mit Passwort bestätigt → Konto + Profil sofort gelöscht, abgemeldet; falsches Passwort abgelehnt
- [x] Gewerbenachweis wird mit Grund `account_closed` zur sofortigen Löschung eingeplant
- [ ] – später: Bestelldaten bleiben erhalten (PROJ-15)
- [ ] – später: Sperre bei offenen Bestellungen (Platzhalter vorhanden, PROJ-16)
- [x] Admin kann sich nicht löschen – auch serverseitig geprüft (Rolle während geöffneter Seite vergeben → Server lehnt ab)
- Nicht getestet: Löschen eines reinen Apple/Google-Kontos (Anmeldung in den letzten 10 Minuten) ⏸

#### Web-Seiten
- [x] Kopfzeile: „Anmelden“ bzw. Konto-Knopf mit Anfangsbuchstabe + Menü mit „Abmelden“
- [x] Geschützte Seite → Anmeldung mit `?weiter=` → danach zurück
- [x] 375 / 768 / 1440 px ohne seitliches Scrollen; Hauptknopf Tealy, Lokaly Sans (Chrome). Firefox/Safari siehe unten

### Edge Cases Status
- [x] Link abgelaufen/benutzt → verständliche Seite mit Weg zur Anmeldung und „Neuen Link anfordern“
- [x] Link auf anderem Gerät geöffnet → bestätigt (Token-Link)
- [ ] ⏸ Apple „E-Mail verbergen“ (braucht Apple)
- [x] Admin verliert Handy → `reset-2fa` entfernt den Faktor
- [x] Admin-Rolle entzogen → wirkt mit nächster Erneuerung (≤ 1 h); sofortiges Beenden der Sitzungen bietet Supabase nicht an (dokumentiert)
- [x] Viele Versuche → gebremst
- [x] Zwei Geräte: Passwort ändern meldet andere ab (Frontend-QA); zusätzlich beobachtet: nach Einrichten des zweiten Faktors werden andere Sitzungen beendet
- [x] Gelöscht und neu registriert → neues, leeres Konto
- [x] Zusätzlich: überlanger Vorname per Schnittstelle wird bei der Anlage auf 50 Zeichen gekürzt; Änderung > 50 oder leer abgelehnt

### Security Audit Results
- [x] Ohne Anmeldung: keine Profile lesbar, Kontoseiten umgeleitet
- [x] Profile: nur eigenes lesbar/änderbar, kein Anlegen/Löschen, keine anderen Spalten änderbar
- [x] Rollen nur serverseitig; `user_metadata`-Rolle, Rolle als Text, alte `role`-Angabe → keine Admin-Rechte
- [x] Admin-Rechte in der Datenbank nur mit zweitem Faktor
- [x] XSS: Vorname `<img onerror=…>` wird nicht ausgeführt (Kopfzeile, Menü)
- [x] Rücksprung-Ziele nur innerhalb der Seite (Unit-Tests)
- [x] Kein geheimer Schlüssel im Browser-Code (PROJ-1-Test)
- [x] Löschen/Passwort ändern prüfen Passwort und Rolle auf dem Server
- [x] BUG-1: Vorname in der Bestätigungs-Mail – behoben
- [x] BUG-2: Unterschiedliche Antworten, wenn das Mail-Limit greift – behoben

### Bugs Found

#### BUG-1: Frei wählbarer Text landet in LOKALY-Mails — ✅ BEHOBEN (2026-12-08)
- **Severity:** Medium (Sicherheit)
- **Steps to Reproduce:**
  1. Über die Supabase-Schnittstelle (ohne unser Formular) registrieren mit der Adresse einer fremden Person und `first_name` = beliebiger Text, z. B. „Gewinnspiel – melde dich unter …“ (die 50-Zeichen-Grenze gilt nur im Formular)
  2. Expected: Die Bestätigungs-Mail enthält nur Texte von LOKALY
  3. Actual: `supabase/templates/confirmation.html` setzt `{{ .Data.first_name }}` in die Anrede – Fremde können über LOKALY Mails mit eigenem Text an beliebige Adressen auslösen (Phishing-Risiko, Ruf der Absender-Domain)
- **Fix-Vorschlag:** Anrede in der Bestätigungs-Mail ohne Vornamen („Hallo,“)
- **Priority:** Fix vor dem Eintragen der Vorlagen ins Dashboard

#### BUG-2: Mail-Limit verrät, ob eine Adresse registriert ist — ✅ BEHOBEN (2026-12-08)
- **Severity:** Low (Sicherheit)
- **Steps to Reproduce:**
  1. „Passwort vergessen“ für eine registrierte Adresse zweimal innerhalb von 60 s → „Wir haben gerade schon eine E-Mail verschickt …“
  2. Dasselbe für eine unbekannte Adresse → „Schau in dein Postfach“
  3. Ähnlich bei „Konto anlegen“, wenn das Mail-Limit erreicht ist: neue Adresse → Fehlermeldung, bekannte → „Fast geschafft“
  4. Expected: Immer dieselbe Antwort
- **Fix-Vorschlag:** Bei `over_email_send_rate_limit` auf „Passwort vergessen“ und bei der Registrierung dieselbe Erfolgsseite zeigen (ggf. mit dem Zusatz „Keine Mail? Bitte in ein paar Minuten erneut versuchen“)
- **Priority:** Fix in next sprint (mit Brevo deutlich seltener)

#### BUG-3: Google/Apple-Knöpfe zeigen eine technische Fehlerseite, solange die Anbieter nicht eingerichtet sind
- **Severity:** Low
- **Steps to Reproduce:** `/anmelden` → Google-Symbol → Supabase-Seite mit `{"code":400,…"provider is not enabled"}`
- **Hinweis:** Erledigt sich mit der Einrichtung; bis dahin könnten die Knöpfe ausgeblendet werden
- **Priority:** Nice to have

### Fehlerbehebung nach QA (2026-12-08)
- **BUG-1:** `supabase/templates/confirmation.html` grüßt nur noch mit „Hallo,“ – kein vom Nutzer eingegebener Text mehr in Mails.
- **BUG-2:** „Passwort vergessen“ zeigt bei `over_email_send_rate_limit` dieselbe Erfolgsmeldung (plus „Keine E-Mail bekommen? Versuche es in ein paar Minuten noch einmal.“); nur das geräte-/IP-bezogene Anfragen-Limit wird als Fehler gezeigt. „Konto anlegen“ führt bei diesem Limit ebenfalls zu „Fast geschafft“ (dort gibt es „Erneut senden“).
- Geprüft bei ausgeschöpftem Mail-Limit: bekannte (2×) und unbekannte Adresse → gleiche Antwort; Registrierung bekannte/neue Adresse → gleiche Seite. Unit 53/53, E2E (Chrome) 35/35.
- **BUG-3** bleibt offen (erledigt sich mit der Apple/Google-Einrichtung).

### Hinweise (keine Bugs)
1. **E-Mail ändern mit echten Mails nachtesten:** Bei aktivierter „Secure email change“ müssen beide Links (alte und neue Adresse) bestätigt werden. Der Link-Typ `email_change` wird von `/auth/bestaetigen` unterstützt; der Durchlauf mit echten Mails steht aus.
2. **Server-seitige Passwortprüfung** (Passwort ändern, Konto löschen) läuft über die IP des Servers. Supabase bremst nach ca. 30 Anmeldungen je 5 Minuten und IP – auf Vercel teilen sich das alle Nutzer. Für den Start unkritisch, bei mehr Nutzern beobachten.
3. **Cross-Browser:** Firefox/Safari (WebKit) ließen sich auf diesem Rechner nicht installieren (Download hängt, Firefox unvollständig: `~/Library/Caches/ms-playwright/firefox-1509`). Getestet in Chrome; Safari bitte einmal von Hand am iPhone prüfen (Link im WLAN).

### Automatisierte Tests
- Unit (Vitest): 53/53
- E2E (Playwright, Chrome): 35/35 – davon 21 neu in `tests/PROJ-2-anmeldung-und-rollen.spec.ts` (Seiten ohne Konto in allen Browser-Projekten; Konto-Abläufe nur in Chrome wegen des Anmelde-Limits, legen Wegwerf-Konten an und löschen sie)
- Regression PROJ-1: 14/14

### Summary
- **Acceptance Criteria:** 31 gesamt: 24 bestanden, 0 fehlgeschlagen, 5 blockiert durch fehlende Einrichtung (Mailversand, Apple/Google, E-Mail-Änderungs-Link), 2 erst mit PROJ-15/16 prüfbar
- **Bugs Found:** 3 total (0 critical, 0 high, 1 medium, 2 low) – BUG-1 und BUG-2 behoben, BUG-3 offen (Low)
- **Security:** Rollen, Profile und Admin-Rechte dicht; 1 mittleres und 1 kleines Mail-Thema
- **Production Ready:** YES für den getesteten Umfang (keine Critical/High) – vor Live-Start die blockierten Punkte nach der Einrichtung nachtesten
- **Recommendation:** BUG-1 beheben (klein), dann weiter; blockierte Punkte als eigene kurze QA-Runde nach der Dashboard-Einrichtung


## Deployment
_To be added by /deploy_
