# Feature Index

> Central tracking for all features. Updated by skills automatically.

## Status Legend
- **Roadmap** - `/init` done, feature identified in feature map, no spec file yet
- **Planned** - `/write-spec` done, full spec written, architecture not yet designed
- **Architected** - `/architecture` done, tech design approved, ready to build
- **In Progress** - `/frontend` or `/backend` active or completed, not yet in QA
- **In Review** - `/qa` active, testing in progress
- **Approved** - `/qa` passed, no critical/high bugs, ready to deploy
- **Deployed** - `/deploy` done, live in production

## Features

> Plattform-Hinweis: Jedes Kunden- und Händler-Feature umfasst Web (Next.js) **und** App (Expo). Admin-Features gibt es nur im Web (Admin-Panel).

| ID | Feature | Beschreibung | Prio | Abhängigkeiten | Status | Spec | Created |
|----|---------|--------------|------|----------------|--------|------|---------|
| PROJ-1 | Supabase-Einrichtung | Datenbank-Grundgerüst, Speicher, Umgebungsvariablen, Grundschema | P0 | – | Approved | [Spec](PROJ-1-supabase-einrichtung.md) | 2026-12-07 |
| PROJ-2 | Anmeldung und Rollen | Registrierung/Login, Rollen Kunde, Händler, Admin | P0 | PROJ-1 | Approved | [Spec](PROJ-2-anmeldung-und-rollen.md) | 2026-12-07 |
| PROJ-3 | Expo-App-Grundgerüst | Native App: Navigation, Design-System (Lokaly Sans, Tealy), Anmeldung | P0 | PROJ-2 | Approved | [Spec](PROJ-3-expo-app-grundgeruest.md) | 2026-12-07 |
| PROJ-4 | Admin-Panel: Grundgerüst | Eigener Web-Bereich nur für Admins, Navigation, Startübersicht | P0 | PROJ-2 | Approved | [Spec](PROJ-4-admin-panel-grundgeruest.md) | 2026-12-07 |
| PROJ-5 | Händler-Registrierung mit Gewerbenachweis | „Verkäufer:in werden“: mehrstufiger Antrag (Airbnb-Vorbild) mit Laden, Highlights, Öffnungszeiten, Gewerk, Fotos und Gewerbeanmeldung; Web und App | P0 | PROJ-2, PROJ-3 | Approved | [Spec](PROJ-5-verkaeuferin-werden-antrag.md) | 2026-12-07 |
| PROJ-6 | Admin-Panel: Händler prüfen und freigeben | Prüfung von Gewerbenachweis und Wertschöpfung, Freigabe/Ablehnung | P0 | PROJ-4, PROJ-5 | Deployed | [Spec](PROJ-6-haendler-pruefen-und-freigeben.md) | 2026-12-07 |
| PROJ-7 | Ladenseite bearbeiten | Shop-Editor nach Vorbild des Airbnb-Inserate-Editors: übernimmt die Antragsangaben, Geschichte, Fotos, Adresse, Highlights, Öffnungszeiten inkl. Sonderzeiten | P0 | PROJ-5, PROJ-6 | Deployed | [Spec](PROJ-7-ladenseite-bearbeiten.md) | 2026-12-07 |
| PROJ-8 | Versand- und Abholoptionen pro Shop | Händler legt fest: Versand, Abholung oder beides, inkl. Versandkosten | P0 | PROJ-7 | Deployed | [Spec](PROJ-8-versand-und-abholung.md) | 2026-12-07 |
| PROJ-9 | Auszahlungen einrichten (Stripe Connect) | Verkäufer:in richtet Auszahlungen eingebettet in LOKALY ein (Identität, Firma, IBAN); Veröffentlichen erst danach; Guthaben, Auszahlungen, Rhythmus | P0 | PROJ-5, PROJ-6, PROJ-7 | Deployed | [Spec](PROJ-9-auszahlungen-einrichten.md) | 2026-12-07 |
| PROJ-10 | Produktverwaltung | Produkte mit Fotos (auch per Handykamera), Preis, Beschreibung, Kategorie, Bestand; Kennzeichnung alkoholischer Getränke (Altersprüfung) | P0 | PROJ-7, PROJ-8, PROJ-52 | Deployed | [Spec](PROJ-10-produktverwaltung.md) | 2026-12-07 |
| PROJ-11 | Produktvarianten | Merkmale wie Farbe/Größe mit eigenem Preis, Bestand, Foto je Wert und Paket je Variante | P0 | PROJ-10 | In Review | [Spec](PROJ-11-produktvarianten.md) | 2026-12-07 |
| PROJ-12 | Öffentliche Produktseite | Produktdetailseite für Kund:innen (Fotos, Preis, Varianten wählen, Verfügbarkeit, Versand/Abholung, Verkäufer:in), nur veröffentlichte Läden; Web und App | P0 | PROJ-6, PROJ-10, PROJ-11 | Planned | [Spec](PROJ-12-oeffentliche-produktseite.md) | 2026-12-07 |
| PROJ-13 | Startseite, Suche, Kategorien und Filter | Suche nach Produkten/Händlern, Filter Ort, Abholung möglich, Preis | P0 | PROJ-12 | Roadmap | – | 2026-12-07 |
| PROJ-14 | Warenkorb | Produkte/Varianten sammeln, Liefer-/Abholwahl pro Händler | P0 | PROJ-8, PROJ-11 | Roadmap | – | 2026-12-07 |
| PROJ-15 | Checkout und Zahlung | Gast oder Konto, Zahlung über Stripe Connect; Altersbestätigung bei Alkohol | P0 | PROJ-9, PROJ-14 | Roadmap | – | 2026-12-07 |
| PROJ-16 | Bestellverwaltung für Händler | Eingehende Bestellungen, Status abholbereit/versendet; Versand bzw. Abholung mit Altersprüfung bei Alkohol | P0 | PROJ-15 | Roadmap | – | 2026-12-07 |
| PROJ-17 | Click & Collect per QR-Code | Kunde erhält QR-Code, Händler scannt ihn bei Abholung in der App | P0 | PROJ-3, PROJ-16 | Roadmap | – | 2026-12-07 |
| PROJ-18 | Bestell-E-Mails | Bestätigungen und Status-Mails für Kunden und Händler | P0 | PROJ-15 | Roadmap | – | 2026-12-07 |
| PROJ-19 | Admin-Panel: Bestellungen überblicken | Alle Bestellungen aller Händler, Status, Eingreifen bei Problemen | P0 | PROJ-4, PROJ-15 | Roadmap | – | 2026-12-07 |
| PROJ-20 | Kundenkonto mit Bestellübersicht | Bestellhistorie, gespeicherte Adresse, „Konto nach Gastbestellung anlegen“ | P0 | PROJ-2, PROJ-15 | Roadmap | – | 2026-12-07 |
| PROJ-21 | Merkliste und Lieblingshändler | Produkte merken, Händlern folgen | P0 | PROJ-2, PROJ-12 | Roadmap | – | 2026-12-07 |
| PROJ-22 | Admin-Panel: Inhalte verwalten | Ein Editor für Beiträge in Info-Center, Hilfe-Center, Newsroom, Forum | P0 | PROJ-4 | Roadmap | – | 2026-12-07 |
| PROJ-23 | Info-Center | Mission, Händler-Kriterien, „So funktioniert's“, „Händler werden“ | P0 | PROJ-22 | Roadmap | – | 2026-12-07 |
| PROJ-24 | Hilfe-Center | FAQ und Anleitungen für Kunden und Händler, Kontaktformular | P0 | PROJ-22 | Roadmap | – | 2026-12-07 |
| PROJ-25 | Admin-Panel: Kundenanfragen | Eingänge des Kontaktformulars beantworten und nachverfolgen | P0 | PROJ-4, PROJ-24 | Roadmap | – | 2026-12-07 |
| PROJ-26 | Rechtliche Seiten | Impressum, AGB, Widerrufsbelehrung, Datenschutz | P0 | – | Roadmap | – | 2026-12-07 |
| PROJ-27 | Kartenansicht der Läden | Alle freigegebenen Läden auf einer Karte | P1 | PROJ-12 | Roadmap | – | 2026-12-07 |
| PROJ-28 | Push-Benachrichtigungen | z. B. neue Bestellung (Händler), abholbereit (Kunde) | P1 | PROJ-3, PROJ-16 | Roadmap | – | 2026-12-07 |
| PROJ-29 | Provision aktivieren | 10 % zzgl. USt. auf den Warenwert pro Verkauf, alle Stripe-Gebühren inklusive, ab Start | P0 | PROJ-15 | Roadmap | – | 2026-12-07 |
| PROJ-30 | App-Store-Veröffentlichung | Einreichung bei Apple App Store und Google Play | P1 | PROJ-3 | Roadmap | – | 2026-12-07 |
| PROJ-31 | Erlebnisse: Workshops anlegen und buchen | Händler bieten Termine mit begrenzten Plätzen an, Kunden buchen und zahlen; inkl. Landing-Page „Erlebnisse auf LOKALY anbieten“ | P1 | PROJ-7, PROJ-15 | Roadmap | – | 2026-12-07 |
| PROJ-32 | Workshop-Tickets mit QR-Einlass | Online-Ticket als QR-Code, Scan beim Einlass | P1 | PROJ-17, PROJ-31 | Roadmap | – | 2026-12-07 |
| PROJ-33 | Newsroom | Neuigkeiten, Händlergeschichten, Presse | P1 | PROJ-22 | Roadmap | – | 2026-12-07 |
| PROJ-34 | Kasse: Verkauf und Belege | Mobiles Kassieren, Beleg digital/Papier, Bestandsabgleich mit Online-Shop | P1 | PROJ-3, PROJ-11 | Roadmap | – | 2026-12-07 |
| PROJ-35 | Kasse: TSE und Finanzamt-Konformität | Cloud-TSE, Meldepflicht, DSFinV-K-Export, Verfahrensdokumentation | P1 | PROJ-34 | Roadmap | – | 2026-12-07 |
| PROJ-36 | Kasse: Kartenzahlung am Handy | Tap to Pay über Stripe | P1 | PROJ-9, PROJ-34 | Roadmap | – | 2026-12-07 |
| PROJ-37 | Admin-Panel: Einblicke | Kennzahlen-Dashboard (Händler, Bestellungen, Umsatz, Konto-Quote, Wiederkäufer) | P1 | PROJ-4, PROJ-15 | Roadmap | – | 2026-12-07 |
| PROJ-38 | Admin-Panel: Marketing-Daten | Besucher, Herkunft, Kampagnen, Conversion (inkl. Cookie-Einwilligung) | P1 | PROJ-4 | Roadmap | – | 2026-12-07 |
| PROJ-39 | Admin-Panel: Dokumente und Vorlagen | Ablage für Verträge/Dokumente, Vorlagen z. B. für E-Mails und Händler-Kommunikation | P1 | PROJ-4 | Roadmap | – | 2026-12-07 |
| PROJ-40 | Weitere Regionen | Marktplatz über Ostholstein + Lübeck hinaus | P2 | PROJ-13 | Roadmap | – | 2026-12-07 |
| PROJ-41 | Bewertungen | Bewertungen für Händler und Produkte | P2 | PROJ-15 | Roadmap | – | 2026-12-07 |
| PROJ-42 | Community-Forum | Austausch zwischen Kunden und Händlern, moderiert | P2 | PROJ-2, PROJ-22 | Roadmap | – | 2026-12-07 |
| PROJ-43 | Admin-Panel: Freie Auswertungen (OLAP) | Eigene mehrdimensionale Abfragen über alle Daten | P2 | PROJ-37 | Roadmap | – | 2026-12-07 |
| PROJ-44 | Admin-Panel: Social-Media-Posts erstellen | Posts im LOKALY-Design aus Produkten und Händlerporträts | P2 | PROJ-4, PROJ-12 | Roadmap | – | 2026-12-07 |
| PROJ-45 | Geschenkkarten kaufen | LOKALY-weite Geschenkkarte kaufen, bezahlen und verschenken (in allen Shops einlösbar) | P0 | PROJ-15, PROJ-18 | Planned | [Spec](PROJ-45-geschenkkarten-kaufen.md) | 2026-12-09 |
| PROJ-46 | Geschenkkarte im Checkout einlösen | Guthaben online einlösen, Teil- und Restzahlung, Erstattung bei Widerruf zurück auf die Karte | P0 | PROJ-15, PROJ-45 | Planned | [Spec](PROJ-46-geschenkkarte-im-checkout-einloesen.md) | 2026-12-09 |
| PROJ-47 | Admin-Panel: Geschenkkarten | Karten suchen, Guthaben-Verlauf einsehen, Karten sperren | P0 | PROJ-4, PROJ-45 | Planned | [Spec](PROJ-47-admin-panel-geschenkkarten.md) | 2026-12-09 |
| PROJ-48 | Geschenkkarte im Laden einlösen | Händler scannt den Code in der App und zieht den Betrag ab, ohne Kassensystem | P0 | PROJ-3, PROJ-9, PROJ-45 | Planned | [Spec](PROJ-48-geschenkkarte-im-laden-einloesen.md) | 2026-12-09 |
| PROJ-49 | Landing-Page „Verkäufer:in werden“ | Eigene Seite mit Vorteilen, Kriterien, 10 % Provision ohne weitere Gebühren, Ablauf, FAQ und Button „Jetzt loslegen“ zum Antrag (PROJ-5) | P0 | PROJ-5 | Roadmap | – | 2026-12-10 |
| PROJ-50 | Versandmarken erstellen | Händler erstellt DHL-Versandmarken direkt zur Bestellung, ggf. mit Sendungsverfolgung und Rücksendungen | P0 | PROJ-8, PROJ-16 | Roadmap | – | 2026-12-17 |
| PROJ-51 | Monatsberichte und Provisionsrechnungen | Verkäufer:in lädt Monatsbericht (Umsätze, Provision, Auszahlungen) herunter und erhält monatlich eine Rechnung über die Provision | P0 | PROJ-9, PROJ-15, PROJ-29 | Roadmap | – | 2026-12-18 |
| PROJ-52 | Verkäufer-Startseite mit Menü | Startseite „Heute“ für Verkäufer:innen mit oberer Leiste, Aufgaben-Karten „Für die Veröffentlichung erforderlich“ und seitlichem Menü; Web und App | P0 | PROJ-7, PROJ-9 | Deployed | [Spec](PROJ-52-verkaeufer-startseite-mit-menue.md) | 2026-12-21 |
| PROJ-53 | Kontoeinstellungen mit Bereichen | Kontoeinstellungen als eigene Seite mit Liste links (z. B. Persönliche Daten, Anmeldung & Sicherheit, Zahlungen & Auszahlungen); neuer Platz der Auszahlungen aus PROJ-9 | P0 | PROJ-2, PROJ-9 | In Progress | [Spec](PROJ-53-kontoeinstellungen-mit-bereichen.md) | 2026-12-21 |
| PROJ-54 | Team-Center | Verkäufer:in lädt Mitarbeiter:innen in den Laden ein; eigene Zugänge mit eingeschränkten Rechten (z. B. Bestellungen bearbeiten, Kasse) | P1 | PROJ-2, PROJ-7 | Roadmap | – | 2026-12-21 |
| PROJ-55 | Einblicke für Verkäufer:innen | Zahlen zum eigenen Laden: Aufrufe, Bestellungen, Umsatz | P1 | PROJ-12, PROJ-15 | Roadmap | – | 2026-12-21 |
| PROJ-56 | Pflichtangaben der Verkäufer:innen | Impressum, Steuer-Angaben (z. B. USt-IdNr.), Widerrufsbelehrung und weitere Pflichtangaben im Reiter „Rechtliches“ von „Shop bearbeiten“; nötig vor dem Start | P0 | PROJ-7 | Roadmap | – | 2026-12-22 |
| PROJ-57 | Öffentliche Ladenseite | Ladenseite für Kund:innen mit Geschichte, Fotos, Über dich, Adresse, Öffnungszeiten, Kontakt und Produkten; nur veröffentlichte Läden; Web und App | P0 | PROJ-7, PROJ-12 | Roadmap | – | 2027-01-01 |
| PROJ-58 | Nachrichten zwischen Kund:innen und Verkäufer:innen | Kund:innen schreiben Verkäufer:innen von der Produkt- oder Ladenseite aus; Posteingang „Nachrichten“ für beide Seiten, Web und App | P0 | PROJ-2, PROJ-3, PROJ-12 | Roadmap | – | 2027-01-01 |
| PROJ-59 | Angebotspreis (Streichpreis) | Verkäufer:in setzt einen reduzierten Preis; Produktseite zeigt den alten Preis durchgestrichen (Preisangaben-Regeln beachten) | P0 | PROJ-10, PROJ-12 | Roadmap | – | 2027-01-01 |
| PROJ-60 | Herstellungsschritte | Verkäufer:in zeigt beim Produkt „So entsteht es“ in Schritten mit Foto und Text; erscheint auf der Produktseite | P0 | PROJ-10, PROJ-12 | Roadmap | – | 2027-01-01 |

<!-- Add features above this line -->

## Empfohlene Bau-Reihenfolge (P0, bis Mitte Februar 2027)
1. **Fundament:** PROJ-1 → 2 → 3 → 4
2. **Händlerseite:** PROJ-5 (+ PROJ-49) → 6 → 7 → 8 → 9 → 10 → 11
3. **Kundenseite:** PROJ-12 → 57 → 13 → 14 → 15 → 29
4. **Nach dem Kauf:** PROJ-16 → 50 → 17 → 51 → 18 → 19 → 20 → 21
5. **Inhalte und Betrieb:** PROJ-22 → 23 → 24 → 25 → 26
6. **Geschenkkarten:** PROJ-45 → 46 → 47 → 48 (Stripe-Aufbau in PROJ-9/15 muss Geschenkkarten bereits berücksichtigen)

Wenn es zeitlich knapp wird, wandern zuerst PROJ-23 (Info-Center) und PROJ-21 (Merkliste) nach P1. PROJ-4, PROJ-19 und PROJ-25 bleiben P0 (nötig für den Betrieb).

## Next Available ID: PROJ-61
