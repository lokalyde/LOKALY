# PROJ-1: Supabase-Einrichtung

## Status: Planned
**Created:** 2026-12-07
**Last Updated:** 2026-12-07

## Dependencies
- None

## Zusammenfassung
Fundament für alle weiteren Features: getrennte Test- und Live-Umgebung, Datenspeicherung in der EU, Dateiablagen (öffentlich und vertraulich), sichere Grundeinstellungen, Regionen als Daten, realistische Beispieldaten für das Testprojekt und ein eigener E-Mail-Absender für das Live-Projekt. Fachliche Tabellen (Händler, Produkte, Bestellungen …) legt jedes Feature selbst an — PROJ-1 schafft nur das gemeinsame Fundament.

Gilt für Web-App (Next.js) und native App (Expo): beide nutzen dieselbe Umgebung.

## User Stories
- Als **Gründer** möchte ich eine getrennte Test- und Live-Umgebung, damit Entwicklung und Ausprobieren nie echte Händler-, Kunden- oder Zahlungsdaten gefährden.
- Als **Gründer** möchte ich, dass das Live-Projekt in einer eigenen LOKALY-Organisation in der EU liegt, damit Datenschutz und Auftragsverarbeitungsvertrag sauber auf LOKALY laufen.
- Als **Händler** möchte ich, dass mein Gewerbenachweis nur für mich und LOKALY-Admins sichtbar ist, damit meine Geschäftsdaten vertraulich bleiben.
- Als **Kunde** möchte ich Produkt- und Ladenfotos ohne Anmeldung sehen, damit ich frei stöbern kann.
- Als **Gründer** möchte ich ein Testprojekt mit realistischen Beispieldaten aus der Region, damit ich Funktionen sinnvoll testen und die App neuen Händlern vorführen kann.
- Als **Kunde oder Händler** möchte ich E-Mails von einer LOKALY-Adresse erhalten, damit ich ihnen vertraue und sie nicht im Spam landen.
- Als **Gründer** möchte ich tägliche Backups und keine automatische Pause im Live-Betrieb, damit der Shop erreichbar bleibt und keine Bestellungen verloren gehen.

## Out of Scope
- Registrierung, Login, Rollen (Kunde, Händler, Admin) → PROJ-2
- Inhalte und Gestaltung der Anmelde-E-Mails → PROJ-2; Bestell-E-Mails → PROJ-18
- Fachliche Tabellen für Händler, Produkte, Bestellungen usw. → jeweiliges Feature (PROJ-5 ff.)
- Upload-Oberfläche für den Gewerbenachweis → PROJ-5
- Löschen von Gewerbenachweisen im Admin-Panel → PROJ-6 (PROJ-1 legt nur die Regel fest)
- Stripe-Anbindung → PROJ-9
- Weitere Regionen über Ostholstein + Lübeck hinaus → PROJ-40 (das Fundament muss sie aber ohne Umbau zulassen)
- Freie Auswertungen / OLAP → PROJ-43
- Anlegen des Live-Projekts erfolgt erst kurz vor dem Start (im Rahmen von `/deploy`); bis Mitte Februar 2027 wird nur im Testprojekt entwickelt

## Acceptance Criteria

**Format:** Angenommen [Vorbedingung] / Wenn [Aktion] / Dann [Ergebnis]

### Umgebungen
- [ ] Angenommen das bestehende Supabase-Projekt, wenn PROJ-1 umgesetzt ist, dann heißt es „LOKALY Test“, liegt in einer EU-Region und ist die Umgebung für alle Entwicklung bis zum Start
- [ ] Angenommen die Web-App und die native App laufen lokal, wenn sie gestartet werden, dann verbinden sich beide mit demselben Testprojekt
- [ ] Angenommen eine Zugangsangabe zu Supabase fehlt in der Konfiguration, wenn die Web-App oder App startet, dann erscheint eine verständliche Fehlermeldung, welche Angabe fehlt — statt eines unklaren Absturzes
- [ ] Angenommen der Start steht bevor, wenn das Live-Projekt angelegt wird, dann liegt es in einer eigenen LOKALY-Organisation, in einer EU-Region, im Pro-Tarif, und hat dieselbe Struktur wie das Testprojekt, aber keinerlei Testdaten
- [ ] Angenommen Test- und Live-Projekt existieren, wenn eine Änderung an der Datenstruktur gemacht wird, dann wird sie zuerst im Testprojekt angewendet und lässt sich danach unverändert ins Live-Projekt übertragen

### Sicherheit als Grundeinstellung
- [ ] Angenommen eine neue Tabelle wird angelegt, wenn noch keine ausdrückliche Zugriffsregel existiert, dann kann niemand außer dem System sie lesen oder ändern
- [ ] Angenommen ein nicht angemeldeter Besucher, wenn er versucht, Daten direkt (ohne die App) abzufragen, dann erhält er nur, was ausdrücklich öffentlich freigegeben ist
- [ ] Angenommen die Sicherheitsprüfung von Supabase (Security Advisor) wird ausgeführt, wenn PROJ-1 abgeschlossen ist, dann meldet sie keine kritischen Warnungen

### Dateiablagen
- [ ] Angenommen ein Produkt-, Laden- oder Logofoto liegt in der öffentlichen Ablage, wenn ein nicht angemeldeter Besucher es aufruft, dann wird es angezeigt
- [ ] Angenommen ein Gewerbenachweis liegt in der vertraulichen Ablage, wenn ein nicht angemeldeter Besucher oder ein anderer Händler ihn aufruft, dann wird der Zugriff verweigert
- [ ] Angenommen ein Gewerbenachweis eines Händlers, wenn der Händler selbst oder ein LOKALY-Admin ihn aufruft, dann wird er angezeigt
- [ ] Angenommen ein Händler schließt sein Konto, wenn dies abgeschlossen ist, dann wird sein Gewerbenachweis gelöscht
- [ ] Angenommen ein Händler wurde abgelehnt, wenn 30 Tage seit der Ablehnung vergangen sind und kein neuer Nachweis eingereicht wurde, dann wird sein Gewerbenachweis gelöscht; gespeichert bleiben nur Ergebnis, Datum und prüfender Admin

### Regionen
- [ ] Angenommen PROJ-1 ist umgesetzt, wenn die Regionen abgefragt werden, dann existieren „Lübeck“ und „Ostholstein“ als Einträge (nicht fest im Code), denen spätere Händler zugeordnet werden können
- [ ] Angenommen eine neue Region soll dazukommen, wenn ein Admin sie als Eintrag anlegt, dann ist dafür keine Änderung an der Datenstruktur nötig

### Beispieldaten (nur Testprojekt)
- [ ] Angenommen das Testprojekt, wenn die Beispieldaten geladen werden, dann existieren 8–10 erfundene Händler aus Lübeck und Ostholstein mit Ladenseite, Produkten (inkl. Varianten) und einigen Bestellungen, sobald die jeweiligen Features existieren
- [ ] Angenommen das Testprojekt enthält veränderte Daten, wenn die Beispieldaten zurückgesetzt werden, dann ist der ursprüngliche Beispielzustand mit einem einzigen Befehl wiederhergestellt
- [ ] Angenommen das Live-Projekt, wenn versucht wird, Beispieldaten dort zu laden, dann wird der Vorgang verweigert
- [ ] Angenommen die Beispieldaten, wenn man sie ansieht, dann enthalten sie keine Namen, Adressen oder Fotos echter Personen oder Betriebe

### E-Mail-Versand
- [ ] Angenommen das Testprojekt, wenn eine E-Mail verschickt wird, dann genügt der eingebaute Supabase-Versand
- [ ] Angenommen das Live-Projekt, wenn eine E-Mail verschickt wird, dann kommt sie von einer Adresse unter `lokaly.de` (z. B. `noreply@lokaly.de`) über einen E-Mail-Dienst mit Servern in der EU, und die Domain ist so eingerichtet, dass die Mails als vertrauenswürdig erkannt werden

### Verfügbarkeit (Live)
- [ ] Angenommen das Live-Projekt im Pro-Tarif, wenn es eine Woche wenig Aktivität gibt, dann wird es nicht pausiert
- [ ] Angenommen das Live-Projekt, wenn Daten verloren gehen, dann lässt sich ein tägliches Backup wiederherstellen

## Edge Cases
- **Testprojekt wird pausiert** (kostenloser Tarif, eine Woche wenig Aktivität, z. B. über Weihnachten): Projekt lässt sich im Supabase-Dashboard wieder starten; die Anleitung dazu ist dokumentiert. Keine Live-Daten betroffen.
- **Verwechslung der Umgebungen**: Web-App oder App zeigen in der Testumgebung deutlich erkennbar „Test“ an, damit niemand versehentlich Testdaten für echt hält (oder umgekehrt).
- **Abgelehnter Händler reicht innerhalb der 30 Tage einen neuen Nachweis ein**: Die Löschfrist beginnt erst nach der nächsten Entscheidung neu.
- **Konto wird geschlossen, während eine Bestellung noch offen ist**: Der Gewerbenachweis wird trotzdem gelöscht; Bestelldaten unterliegen eigenen gesetzlichen Aufbewahrungsfristen (siehe PROJ-15/16).
- **E-Mail-Domain noch nicht eingerichtet, Start steht bevor**: Ohne funktionierenden eigenen Absender geht das Live-Projekt nicht online (Teil der Start-Checkliste).
- **Zugangsschlüssel geraten in Git**: Geheime Schlüssel liegen nie im Code-Repository; nur die öffentlichen Schlüssel dürfen in Web und App eingebaut sein.

## Technical Requirements (optional)
- Datenstandort: EU (Testprojekt: eu-west-1, Irland)
- Sicherheit: Zugriff standardmäßig verweigert, nur ausdrücklich freigegebene Daten sind lesbar
- Geheimnisse: keine geheimen Schlüssel im Repository oder in der App

## Open Questions
- [ ] Genaue Löschfrist für Gewerbenachweise abgelehnter Händler (vorläufig 30 Tage) mit Datenschutz-Berater abstimmen
- [ ] Welcher E-Mail-Dienst mit EU-Servern? → `/architecture`
- [ ] Aktuellen Preis des Supabase-Pro-Tarifs vor Abschluss auf supabase.com/pricing prüfen (Annahme: rund 25 $/Monat)
- [ ] Soll das Testprojekt später ebenfalls in die LOKALY-Organisation umziehen?
- [ ] Maximale Dateigröße und erlaubte Formate für Fotos und Gewerbenachweise → `/architecture` bzw. PROJ-5/PROJ-10

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Zwei getrennte Supabase-Projekte (Test und Live) | Entwicklung und Ausprobieren dürfen nie echte Händler-, Kunden- oder Zahlungsdaten treffen; im kostenlosen Tarif ohne Mehrkosten möglich | 2026-12-07 |
| Bestehendes Projekt wird „LOKALY Test“, Live-Projekt kommt kurz vor dem Start | Bis Mitte Februar wird nur entwickelt; keine Kosten vor dem Start | 2026-12-07 |
| Live-Projekt in eigener LOKALY-Organisation | Auftragsverarbeitungsvertrag und Datenverantwortung laufen auf LOKALY, nicht auf ein anderes Projekt/eine Privatperson; erleichtert Übergabe und Team-Zugänge | 2026-12-07 |
| Gewerbenachweis aufbewahren, solange Händler aktiv; löschen bei Kontoschließung bzw. 30 Tage nach Ablehnung | Nachweis bei Beschwerden vorzeigbar (Qualitätsversprechen), zugleich DSGVO-Datensparsamkeit; 30 Tage ermöglichen Widerspruch/Nachreichen | 2026-12-07 |
| Live-Projekt im Pro-Tarif ab dem Start | Kostenloser Tarif pausiert bei geringer Aktivität und bietet keine herunterladbaren Backups — für einen echten Shop nicht tragbar | 2026-12-07 |
| Realistische, erfundene Beispieldaten aus der Region im Testprojekt | Suche/Startseite lassen sich nur mit Daten sinnvoll bauen; Test-App dient als Vorführung bei der Händlergewinnung | 2026-12-07 |
| Eigener E-Mail-Absender unter lokaly.de über EU-Dienst (nur Live) | Vertrauen und Zustellbarkeit; eingebauter Supabase-Versand ist nur für Tests gedacht und stark begrenzt | 2026-12-07 |
| Absender-Domain `lokaly.de` (gehört dem Gründer, DNS-Zugang vorhanden) | Voraussetzung für eigenen, vertrauenswürdigen E-Mail-Absender | 2026-12-07 |
| Regionen als Daten statt fest im Code | Weitere Regionen (PROJ-40) ohne Umbau möglich | 2026-12-07 |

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
