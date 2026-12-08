# PROJ-2: Anmeldung und Rollen

## Status: Planned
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
- [ ] Mail-Limit im Testprojekt: Der eingebaute Supabase-Versand schickt nur wenige Mails pro Stunde. Reicht das zum Testen, oder Brevo schon fürs Testprojekt einrichten?
- [ ] Schutz vor bekannten, geleakten Passwörtern ist bei Supabase nur im Pro-Tarif verfügbar → im Live-Projekt einschalten (Start-Checkliste)
- [ ] Datenschutzerklärung (PROJ-26) muss vor Live-Start Apple- und Google-Anmeldung abdecken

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
