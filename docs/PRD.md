# Product Requirements Document — LOKALY

## Vision
LOKALY ist ein Online-Marktplatz für Ostholstein und Lübeck. Hier verkaufen ausschließlich geprüfte lokale Betriebe mit angemeldetem Gewerbe und Ladengeschäft Produkte aus eigener, lokaler Herstellung. Anders als Amazon Handmade oder Etsy gibt es keine Hobby-Verkäufer und keine eigenen Produkte der Plattform (einzige Ausnahme: die LOKALY-Geschenkkarte, einlösbar in allen Shops). LOKALY ist ein neutraler Marktplatz, der die Händler sichtbar macht, die hinter den Produkten stehen.

## Target Users

**Lokale Händler und Hersteller** (Kunsthandwerk, Manufakturen, kleine Betriebe mit Laden)
- Haben kaum Zeit und Know-how für einen eigenen Online-Shop
- Stehen auf großen Plattformen in Konkurrenz zu Massenware und zur Plattform selbst
- Wollen ohne Risiko online verkaufen und dabei Produkte schnell mit dem Handy einstellen

**Kunden** (Einheimische und Touristen in der Region)
- Möchten gezielt lokal und nachhaltig einkaufen und wissen, wer etwas hergestellt hat
- Finden lokale Läden online heute kaum oder nur verstreut
- Touristen wollen nach dem Urlaub bei Läden nachbestellen, die sie vor Ort entdeckt haben

**LOKALY-Admins** (Gründer)
- Prüfen und geben Händler frei und sichern damit die Qualität des Marktplatzes

## Core Features (Roadmap)

| Priority | Feature | Status |
|----------|---------|--------|
| P0 (MVP) | Supabase-Grundlage, Anmeldung und Rollen (Kunde, Händler, Admin) | Planned |
| P0 (MVP) | Händler-Registrierung mit Gewerbenachweis und manuelle Freigabe durch Admins | Planned |
| P0 (MVP) | Landing-Page „Verkäufer:in werden“ mit „Jetzt loslegen“ | Planned |
| P0 (MVP) | Händler-Profil: Ladenseite mit Geschichte, Fotos, Adresse, Öffnungszeiten | Planned |
| P0 (MVP) | Produktverwaltung: Fotos (auch per Handykamera), Preis, Bestand, Varianten wie Farbe oder Größe | Planned |
| P0 (MVP) | Produktsuche mit Kategorien und Filtern (Ort, Abholung möglich, Preis) | Planned |
| P0 (MVP) | Warenkorb und Checkout: Gastbestellung oder Kundenkonto, Zahlung über Stripe Connect (10 % Provision zzgl. USt. auf den Warenwert, alle Stripe-Gebühren inklusive) | Planned |
| P0 (MVP) | Versand und Abholung: der Händler legt pro Shop fest, was er anbietet | Planned |
| P0 (MVP) | Bestellverwaltung für Händler und Bestell-E-Mails | Planned |
| P0 (MVP) | Nachrichten zwischen Kund:innen und Verkäufer:innen (von Produkt- und Ladenseite aus) | Planned |
| P0 (MVP) | Kundenkonto mit Bestellübersicht, Merkliste und Lieblingshändlern (aktiv beworben, z. B. nach Gastbestellung) | Planned |
| P0 (MVP) | Click & Collect: Abholung per QR-Code bestätigen | Planned |
| P0 (MVP) | Info-Center und Hilfe-Center (inkl. Kontaktformular) | Planned |
| P0 (MVP) | Admin-Panel (Web): Händlerfreigabe, Inhalte verwalten, Bestellungen, Kundenanfragen | Planned |
| P0 (MVP) | Pflichtangaben für Deutschland: Impressum, AGB, Widerrufsbelehrung, Datenschutz | Planned |
| P0 (MVP) | Native App (Expo) für Kunden und Händler, parallel zur Web-App | Planned |
| P0 (MVP) | LOKALY-Geschenkkarten: digital kaufen und verschenken, online und im Laden einlösen | Planned |
| P1 | Kartenansicht der Läden | Planned |
| P1 | Push-Benachrichtigungen (z. B. neue Bestellung, Bestellung abholbereit) | Planned |
| P1 | App-Store-Veröffentlichung (eigene Phase nach Entwicklungsende) | Planned |
| P1 | Erlebnisse: Workshops mit Online-Tickets und QR-Einlass | Planned |
| P1 | Newsroom | Planned |
| P1 | Mobiles Kassensystem (inkl. TSE, Finanzamt-Konformität, Tap to Pay) | Planned |
| P1 | Admin-Panel: Einblicke, Marketing-Daten, Dokumente und Vorlagen | Planned |
| P2 | Weitere Regionen | Planned |
| P2 | Bewertungen für Händler und Produkte | Planned |
| P2 | Community-Forum | Planned |
| P2 | Admin-Panel: Freie Auswertungen (OLAP), Social-Media-Posts erstellen | Planned |

Details, Abhängigkeiten und Bau-Reihenfolge: siehe `features/INDEX.md`.

## Success Metrics
Erste 3 Monate nach Start in der Region Ostholstein + Lübeck:
- 25 freigegebene Händler mit jeweils mindestens 5 Produkten
- 100 Bestellungen
- 30 % der Käufer legen ein Konto an, 20 % bestellen ein zweites Mal
- 80 % der Händler sind nach 3 Monaten noch aktiv

Hinweis: Ein Start im Frühjahr liegt vor der Hauptsaison, Touristenkäufe sind in diesen Zahlen kaum enthalten.

## Constraints
- **Team:** Gründer allein, entwickelt mit Claude
- **Zeitplan:** Entwicklung fertig bis **Mitte Februar 2027**. Händler-Onboarding und Veröffentlichung in den App Stores folgen als eigene Phase.
- **Budget:** minimal. Kostenlose Tarife, Store-Konten (Apple 99 €/Jahr, Google einmalig 25 $), Stripe-Gebühren pro Zahlung.
- **Backend:** Supabase (EU-Region) als gemeinsames Backend für Web und App
- **Oberflächen:** Web-App mit Next.js (diese Vorlage) und native App mit React Native (Expo) als eigenes Projekt. Kunden- und Händlerfunktionen gibt es in beiden, der Admin-Bereich nur im Web. Die Workflow-Skills (`/frontend`, `/qa`, `/deploy`) sind auf Next.js ausgelegt und werden für die App sinngemäß angewendet.
- **Zahlungen:** Stripe Connect von Anfang an, 10 % Provision zzgl. USt. auf den Warenwert ab Start, alle Stripe-Gebühren inklusive (Entscheidung 2026-12-18, PROJ-9). Stripe übernimmt Identitäts- und Bankprüfung der Händler.
- **Händlerprüfung:** manuell durch Admins (Gewerbenachweis und lokale Wertschöpfung) — bewusst „Do things that don't scale“
- **Startregion:** Ostholstein und Lübeck. Weitere Regionen sollen ohne Umbau möglich sein.
- **Design-System:** siehe `docs/design-system.md` (Schrift Lokaly Sans, Akzentfarbe Tealy). Logos in `assets/logos/`, Schriftdateien in `assets/fonts/LokalySans/`.

## Non-Goals
- Hobby-Verkäufer ohne Gewerbe und reine Wiederverkäufer ohne eigene Herstellung
- Eigene Produkte von LOKALY (Ausnahme: LOKALY-Geschenkkarten, PROJ-45 bis 48)
- Anfertigung auf Bestellung oder Personalisierung (bewusste Abgrenzung zu Etsy)
- Eigene Logistik oder Versanddienst durch LOKALY
- Vollständige Warenwirtschaft (Einkauf, Lieferanten, Inventur, Buchhaltungsexport) — bewusst verworfen zugunsten eines kompakten Kassensystems (P1)
- Admin-Panel in der App
- Aktive Vermarktung außerhalb von Ostholstein und Lübeck (Verkäufer:innen von außerhalb dürfen sich aber anmelden; LOKALY entscheidet im Einzelfall über die Freigabe)
