# PROJ-52: Verkäufer-Startseite mit Menü

## Status: Planned
**Created:** 2026-12-21
**Last Updated:** 2026-12-21

## Dependencies
- Requires: PROJ-2 (Anmeldung und Rollen): Verkäufer:in-Rolle, Anmeldung
- Requires: PROJ-3 (Expo-App-Grundgerüst): Reiter im Verkaufs-Modus, Wechsel „Zu Mein Laden wechseln“ / „Zum Einkaufen wechseln“
- Requires: PROJ-6 (Händler prüfen und freigeben): Freigabe, Entzug, Willkommens-Mail
- Requires: PROJ-7 (Ladenseite bearbeiten): Pflichtangaben und „Laden veröffentlichen“
- Requires: PROJ-9 (Auszahlungen einrichten): Status der Auszahlungen und was Stripe nachfordert
- Related: PROJ-53 (Kontoeinstellungen mit Bereichen): Ziel des Menüpunkts „Kontoeinstellungen“; dort auch der Menü-Umbau im Einkaufs-Modus der App
- Later fills: PROJ-10 (Produkte), PROJ-16 (Bestellungen), PROJ-24 (Hilfe-Center), PROJ-31 (Erlebnisse), PROJ-54 (Team-Center), PROJ-55 (Einblicke)

## Zusammenfassung
Verkäufer:innen bekommen auf der Website einen eigenen **Verkaufs-Bereich**, wie in der App: eigene obere Leiste mit **Heute · Bestellungen · Produkte · Laden**, Startseite **„Heute“** mit Aufgaben-Karten („Für die Veröffentlichung erforderlich“) und einem Umschalter „Heute | Bevorstehend“. Das **Menü** wird überall (Einkaufs- und Verkaufs-Modus) eine Seitenleiste, die von rechts hereingleitet. In der App kommt der Reiter „Heute“ dazu, und „Konto“ wird zu „Menü“.

Vorbild ist der Gastgeber-Bereich von Airbnb (Videos des Gründers vom 2026-12-20): Aufbau, Abstände, Rundungen, Schatten und Bewegungen sehr nah daran, Schrift, Farben, Logo, Icons und Bilder im LOKALY-Stil (Lokaly Sans, Tealy, eigene Bilder).

## User Stories
- Als **Verkäuferin** möchte ich nach der Anmeldung direkt sehen, was heute zu tun ist, damit ich nichts übersehe.
- Als **Verkäufer** mit noch nicht veröffentlichtem Laden möchte ich auf einen Blick sehen, was zum Veröffentlichen fehlt, und mit einem Klick dorthin springen, damit ich schnell online verkaufen kann.
- Als **Verkäuferin** möchte ich sofort sehen, wenn Stripe etwas von mir braucht oder Zahlungen angehalten hat, damit mein Laden weiter verkaufen kann.
- Als **Verkäufer** möchte ich zwischen Einkaufen und meinem Laden wechseln können, auf der Website genauso wie in der App, damit ich LOKALY auch selbst als Kunde nutzen kann.
- Als **Nutzer:in** möchte ich ein übersichtliches Menü, das sich überall gleich anfühlt, damit ich Kontoeinstellungen, Hilfe und Abmelden schnell finde.
- Als **Verkäuferin** möchte ich den Verkaufs-Bereich auch im Handy-Browser bequem bedienen können.

## Out of Scope
- **Bestell-Listen** unter „Heute“ und „Bevorstehend“, Karten wie „3 Bestellungen warten auf Versand“ → PROJ-16 und folgende
- **Produkte** (Bereich „Produkte“ bleibt ein leerer Zustand) → PROJ-10
- **Umbau „Shop bearbeiten“** nach dem zweiten Vorbild-Video (Karten mit Vorschau, Zahnrad, „Anzeigen“) → `/refine PROJ-7`
- **Kontoeinstellungen mit Liste links und Unterseiten**, neuer Platz der Auszahlungen → PROJ-53
- **Menü-Umbau im Einkaufs-Modus der App** → PROJ-53
- **Menüpunkte Team-Center, Erlebnisse, Einblicke, Hilfe-Center:** erscheinen erst, wenn das jeweilige Feature gebaut ist (PROJ-54, PROJ-31, PROJ-55, PROJ-24); kein „Bald verfügbar“
- **Nachrichten** (Bereich wie bei Airbnb): bei LOKALY nicht geplant
- **Benachrichtigungs-Glocke** → PROJ-28
- **Werbekarte oben im Menü** („Neu bei LOKALY? …“)
- **Eigene Illustrationen** (Auftrag und Erstellung); bis dahin schlichte Icons in Tealy
- **Admin-Bereich**: bleibt wie er ist (PROJ-4)

## Acceptance Criteria

**Format:** Angenommen [Vorbedingung] / Wenn [Aktion] / Dann [Ergebnis]

### Verkaufs-Bereich und Wechsel (Website)
- [ ] Angenommen eine Verkäuferin mit freigegebenem Laden ist angemeldet und im Einkaufs-Modus, wenn sie oben rechts auf „Zu Mein Laden wechseln“ klickt, dann öffnet sich der Verkaufs-Bereich auf „Heute“
- [ ] Angenommen ein Verkäufer ist im Verkaufs-Bereich, wenn er oben rechts auf „Zum Einkaufen wechseln“ klickt, dann öffnet sich die Startseite zum Einkaufen
- [ ] Angenommen eine Verkäuferin ist im Verkaufs-Bereich, dann zeigt die obere Leiste links das LOKALY-Logo, in der Mitte „Heute · Bestellungen · Produkte · Laden“ mit Markierung des aktuellen Punkts, rechts „Zum Einkaufen wechseln“, das Profilbild bzw. den Anfangsbuchstaben und den Menü-Knopf
- [ ] Angenommen ein Verkäufer ist im Verkaufs-Bereich, wenn er auf „Laden“ klickt, dann öffnet sich der Laden-Editor („Shop bearbeiten“, PROJ-7)
- [ ] Angenommen PROJ-16 ist noch nicht gebaut, wenn eine Verkäuferin auf „Bestellungen“ klickt, dann sieht sie einen freundlichen leeren Zustand („Noch keine Bestellungen“ mit kurzer Erklärung)
- [ ] Angenommen PROJ-10 ist noch nicht gebaut, wenn ein Verkäufer auf „Produkte“ klickt, dann sieht er einen freundlichen leeren Zustand („Noch keine Produkte“ mit kurzer Erklärung)

### Zugang
- [ ] Angenommen eine Person hat keinen freigegebenen Laden (Kund:in, Antrag offen oder abgelehnt), dann sieht sie kein „Zu Mein Laden wechseln“, sondern „Verkäufer:in werden“ bzw. den Weg zum Antragsstatus
- [ ] Angenommen eine Person ohne freigegebenen Laden ruft die Adresse des Verkaufs-Bereichs direkt auf, dann landet sie auf der Startseite zum Einkaufen
- [ ] Angenommen eine Person ist nicht angemeldet und ruft die Adresse des Verkaufs-Bereichs auf, dann wird sie zur Anmeldung geführt und danach in den Verkaufs-Bereich, falls sie einen freigegebenen Laden hat
- [ ] Angenommen einer Verkäuferin wurde die Freigabe entzogen, wenn sie den Verkaufs-Bereich öffnet, dann ist er erreichbar und zeigt oben eine rote Karte „Dein Laden ist gesperrt“ mit Kontaktmöglichkeit

### Modus merken
- [ ] Angenommen ein Verkäufer war zuletzt im Verkaufs-Bereich, wenn er sich auf demselben Gerät erneut anmeldet oder LOKALY wieder öffnet, dann öffnet sich der Verkaufs-Bereich
- [ ] Angenommen eine Verkäuferin war zuletzt im Einkaufs-Modus, wenn sie LOKALY auf demselben Gerät wieder öffnet, dann öffnet sich der Einkaufs-Modus
- [ ] Angenommen ein Verkäufer wurde gerade freigegeben, wenn er in der Willkommens-Mail auf den Knopf klickt, dann öffnet sich der Verkaufs-Bereich auf „Heute“

### Aufgaben-Karten auf „Heute“
- [ ] Angenommen der Laden ist nicht veröffentlicht und Pflichtangaben fehlen, dann zeigt „Heute“ oben die Karte „Laden fertigstellen“ mit dem Hinweis „Für die Veröffentlichung erforderlich“ und der Zahl der offenen Schritte
- [ ] Angenommen die Karte „Laden fertigstellen“ wird angeklickt, dann gleitet von rechts eine Seitenleiste „Erforderlich zum Veröffentlichen“ herein, der Hintergrund dunkelt sich ab, und jeder Pflichtpunkt (u. a. Fotos, Geschichte, Adresse, Versand und Abholung, Auszahlungen) steht mit Stand „Fehlt noch“ oder „Erledigt ✓“ darin
- [ ] Angenommen die Seitenleiste ist offen, wenn ein offener Punkt angeklickt wird, dann führt LOKALY direkt an die passende Stelle (z. B. Bereich „Fotos“ im Laden-Editor bzw. „Auszahlungen“)
- [ ] Angenommen alle Pflichtangaben sind erledigt und der Laden ist nicht veröffentlicht, dann zeigt „Heute“ die Karte „Laden veröffentlichen“ mit Knopf; ein Klick veröffentlicht den Laden wie im Laden-Editor (PROJ-7)
- [ ] Angenommen Stripe fordert Angaben nach, während Zahlungen weiterlaufen, dann zeigt „Heute“ die Karte „Stripe braucht etwas von dir“ mit Frist; ein Klick führt zu den Auszahlungen
- [ ] Angenommen Stripe hat Zahlungen gestoppt oder Auszahlungen pausiert, dann ist die Karte rot hervorgehoben und sagt, was gestoppt ist
- [ ] Angenommen der Laden ist veröffentlicht und nichts ist offen, dann zeigt „Heute“ oben keine Karten
- [ ] Angenommen mehrere Karten gelten gleichzeitig, dann stehen sie nebeneinander (auf dem Handy untereinander bzw. waagerecht wischbar), die dringendste zuerst (gesperrt, dann gestoppt, dann Stripe braucht etwas, dann Laden fertigstellen/veröffentlichen)

### „Heute | Bevorstehend“ und leerer Zustand
- [ ] Angenommen eine Verkäuferin ist auf „Heute“, dann sieht sie unter den Karten den Umschalter „Heute | Bevorstehend“; der gewählte Teil ist hervorgehoben
- [ ] Angenommen der Laden ist nicht veröffentlicht, dann zeigt der leere Zustand eine Illustration (bis zu eigenen Bildern: Icon in Tealy), die Überschrift „Noch keine Bestellungen“, den Text „Damit Kund:innen bei dir bestellen können, stellst du deinen Laden fertig und veröffentlichst ihn.“ und den Knopf „Laden fertigstellen“
- [ ] Angenommen der Laden ist veröffentlicht, dann zeigt der leere Zustand „Heute steht nichts an.“ (unter „Bevorstehend“: „In den nächsten Tagen steht nichts an.“)
- [ ] Angenommen der Nutzer wechselt zwischen „Heute“ und „Bevorstehend“, dann blendet der Inhalt sanft über

### Menü
- [ ] Angenommen eine Person klickt oben rechts auf den Menü-Knopf (Computer, Tablet), dann gleitet das Menü als Seitenleiste von rechts herein, mit Überschrift „Menü“, Schließen-Knopf und abgedunkeltem Hintergrund
- [ ] Angenommen das Menü ist offen, wenn auf das X, neben die Leiste oder die Esc-Taste gedrückt wird, dann gleitet es wieder hinaus und der Fokus kehrt zum Menü-Knopf zurück
- [ ] Angenommen eine Verkäuferin ist im Verkaufs-Bereich, dann zeigt das Menü: Kontoeinstellungen, Zum Einkaufen wechseln, Abmelden
- [ ] Angenommen eine angemeldete Person ist im Einkaufs-Modus, dann zeigt das Menü: Kontoeinstellungen, „Zu Mein Laden wechseln“ (mit freigegebenem Laden) bzw. „Verkäufer:in werden“ (ohne), Abmelden
- [ ] Angenommen niemand ist angemeldet, dann zeigt das Menü: Anmelden, Registrieren, Verkäufer:in werden
- [ ] Angenommen Hilfe-Center, Team-Center, Erlebnisse oder Einblicke sind gebaut, dann erscheinen sie im Menü (Verkaufs-Bereich: Team-Center, Erlebnisse, Einblicke, Hilfe-Center; Einkaufs-Modus: Hilfe-Center), vorher fehlen sie ganz
- [ ] Angenommen ein Menüpunkt ist neu dazugekommen, dann trägt er einige Wochen ein kleines Abzeichen „Neu“
- [ ] Angenommen das Menü ist offen, dann hat jeder Menüpunkt links ein Icon und rechts daneben den Text, wie im Vorbild

### Handy-Browser
- [ ] Angenommen der Verkaufs-Bereich wird im Handy-Browser geöffnet, dann stehen Heute, Bestellungen, Produkte und Laden in einer Leiste unten (wie in der App), oben bleiben Logo und Menü-Knopf
- [ ] Angenommen im Handy-Browser wird das Menü geöffnet, dann erscheint es als ganze Seite mit Schließen-Knopf
- [ ] Angenommen im Handy-Browser wird eine Aufgaben-Karte angeklickt, dann gleitet die Liste „Erforderlich zum Veröffentlichen“ als Blatt von unten hoch

### App
- [ ] Angenommen ein Verkäufer ist in der App im Verkaufs-Modus, dann zeigen die Reiter unten „Heute · Bestellungen · Produkte · Laden · Menü“, und „Heute“ ist der Startpunkt
- [ ] Angenommen eine Verkäuferin öffnet in der App „Heute“, dann sieht sie dieselben Aufgaben-Karten, denselben Umschalter und dieselben leeren Zustände wie auf der Website
- [ ] Angenommen in der App wird eine Aufgaben-Karte angetippt, dann gleitet die Liste der offenen Schritte als Blatt von unten hoch
- [ ] Angenommen in der App wird der Reiter „Menü“ geöffnet, dann zeigt er dieselben Einträge wie das Menü im Verkaufs-Bereich der Website als ganze Seite, inklusive „Zum Einkaufen wechseln“
- [ ] Angenommen der Laden-Editor wird in der App geöffnet, dann heißt er „Shop bearbeiten“

### Bewegung und Barrierefreiheit
- [ ] Angenommen „Bewegung reduzieren“ ist im System eingeschaltet, dann erscheinen Seitenleisten, Blätter und Überblendungen ohne Animation
- [ ] Angenommen eine Seitenleiste oder ein Blatt ist offen, dann bleibt der Fokus darin, bis sie geschlossen werden, und Bildschirmleser lesen die Überschrift vor
- [ ] Angenommen der Verkaufs-Bereich wird nur mit der Tastatur bedient, dann sind alle Punkte, Karten und Knöpfe erreichbar und sichtbar fokussiert

## Edge Cases
- **Stand nicht ladbar** (Netzwerk weg, Server-Fehler): „Heute“ zeigt einen Hinweis „Gerade nicht erreichbar“ mit „Erneut versuchen“; Leiste und Menü funktionieren weiter. Kein Karten-Flackern beim erneuten Laden.
- **Stripe nicht erreichbar:** Die Karten nutzen den zuletzt gespeicherten Stand der Auszahlungen (PROJ-9); keine Fehlermeldung nur wegen Stripe.
- **Laden wird in einem anderen Tab oder Gerät veröffentlicht:** Beim nächsten Öffnen oder Zurückkehren zu „Heute“ stimmen die Karten wieder (keine veraltete Karte „Laden veröffentlichen“, die dann einen Fehler wirft; ein Klick auf eine veraltete Karte zeigt den aktuellen Stand).
- **Veröffentlichen schlägt fehl**, weil inzwischen etwas fehlt (z. B. Stripe hat gestoppt): Die Karte wechselt zurück zu „Laden fertigstellen“ und die Seitenleiste zeigt, was fehlt.
- **Freigabe wird entzogen, während die Seite offen ist:** Beim nächsten Laden erscheint die rote Karte „Dein Laden ist gesperrt“; „Laden veröffentlichen“ ist nicht mehr möglich.
- **Verkäufer:in ohne Laden-Datensatz** (z. B. Fehler bei der Freigabe): „Heute“ zeigt „Dein Laden wird gerade vorbereitet“ mit Kontaktmöglichkeit statt einer leeren oder kaputten Seite.
- **Gemerkter Modus „Verkaufen“, aber kein freigegebener Laden mehr** (Konto zurückgestuft): Es öffnet sich der Einkaufs-Modus, der gemerkte Modus wird zurückgesetzt.
- **Sehr lange Ladennamen** in Karten und Seitenleiste: werden gekürzt mit „…“, vollständiger Name beim Darüberfahren bzw. vorgelesen.
- **Admin, die zugleich Verkäuferin ist:** sieht den Verkaufs-Bereich wie andere Verkäufer:innen; der Admin-Bereich bleibt über seinen eigenen Weg erreichbar.

## Technical Requirements (optional)
- Gleiche Inhalte und Regeln für Web und App (gemeinsame Logik für Aufgaben-Karten und Menüeinträge)
- „Heute“ lädt auf dem Handy in unter 2 Sekunden, ohne Layout-Sprünge beim Erscheinen der Karten
- Barrierefreiheit WCAG 2.1 AA; „Bewegung reduzieren“ wird beachtet
- Browser: Chrome, Firefox, Safari (Computer und Handy)

## Open Questions
- [ ] **Illustrationen:** Wer erstellt die LOKALY-Illustrationen für leere Zustände (z. B. Paket, Ladentür)? Bis dahin Icons in Tealy
- [ ] **Adresse des Verkaufs-Bereichs** auf der Website (z. B. `/verkaufen` oder `/mein-laden`) → `/architecture`
- [ ] **Wie lange „Neu“-Abzeichen?** Vorschlag 4 Wochen ab Freischaltung des Menüpunkts → beim Bau des ersten neuen Punkts festlegen
- [ ] **Kontaktmöglichkeit bei Sperre:** Bis zum Kontaktformular (PROJ-24) per E-Mail-Link an eine LOKALY-Adresse? → mit PROJ-24 klären

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Zwei Specs: PROJ-52 (Startseite mit Menü) und PROJ-53 (Kontoeinstellungen) | Eigenständige Bildschirme, einzeln baubar und testbar | 2026-12-21 |
| Website bekommt wie die App zwei Modi mit „Zu Mein Laden wechseln“ / „Zum Einkaufen wechseln“ | Gleiches Prinzip und gleiche Wörter auf allen Geräten; Vorbild Airbnb („In den Reise-Modus“) | 2026-12-21 |
| Obere Leiste: Heute · Bestellungen · Produkte · Laden; ungebaute Bereiche mit leerem Zustand; keine Nachrichten | Stabiler Aufbau ohne späteren Umbau; gleiche Bereiche wie in der App; Nachrichten bei LOKALY nicht geplant | 2026-12-21 |
| Aufgaben-Karten: Laden fertigstellen/veröffentlichen, Stripe braucht etwas, gestoppt/pausiert (rot), gesperrt; keine Karten, wenn alles in Ordnung | Die Startseite zeigt nur, was wirklich zu tun ist; weitere Karten kommen mit den Bestell-Features | 2026-12-21 |
| Umschalter „Heute | Bevorstehend“ mit leeren Zuständen je nach Lage des Ladens | Vorbild Airbnb; Inhalte kommen mit PROJ-16 | 2026-12-21 |
| Menü als Seitenleiste von rechts in beiden Modi, Inhalte je Modus | Einheitliches Gefühl auf ganz LOKALY | 2026-12-21 |
| Menüpunkte Team-Center, Erlebnisse, Einblicke (und Hilfe-Center) erst, wenn gebaut; dann „Neu“-Abzeichen; kein „Bald verfügbar“ | Keine Einträge ins Leere, wirkt fertig (Entscheidung Gründer) | 2026-12-21 |
| Team-Center (PROJ-54) und Einblicke für Verkäufer:innen (PROJ-55) als neue P1-Features | Für den Start reicht ein Zugang pro Laden; Team wird mit der Kasse wichtig | 2026-12-21 |
| Optik sehr nah am Vorbild (Aufbau, Abstände, Rundungen, Schatten, Bewegung), aber LOKALY-Schrift, -Farben, -Logo, -Bilder | Wunsch des Gründers; erkennbar LOKALY, kein Nachbau | 2026-12-21 |
| App: Reiter Heute · Bestellungen · Produkte · Laden · Menü; „Konto“ wird „Menü“; Karten öffnen ein Blatt von unten; Laden-Editor heißt „Shop bearbeiten“ | Vorbild Airbnb-App; auf dem Handy sind Blätter von unten üblich | 2026-12-21 |
| Zugang nur mit freigegebenem Laden; bei entzogener Freigabe erreichbar mit roter Karte | Laufende Bestellungen und Auszahlungen bleiben erreichbar | 2026-12-21 |
| Zuletzt genutzter Modus wird pro Gerät gemerkt; Willkommens-Mail führt in den Verkaufs-Bereich | Wer verkauft, landet dort, wo er arbeitet | 2026-12-21 |
| Handy-Browser: Leiste unten, Menü als ganze Seite, Blätter von unten | Wie Airbnb im Handy-Browser und wie die App | 2026-12-21 |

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
