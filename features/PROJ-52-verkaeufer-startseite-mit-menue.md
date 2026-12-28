# PROJ-52: Verkäufer-Startseite mit Menü

## Status: Deployed
**Created:** 2026-12-21
**Last Updated:** 2026-12-26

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
- [ ] Angenommen eine Person klickt oben rechts auf den Menü-Knopf (Computer, Tablet), dann gleitet das Menü als Seitenleiste von rechts herein, mit großer Überschrift „Menü“, Glocke, Schließen-Knopf und leicht abgedunkeltem Hintergrund (überarbeitet 2026-12-22)
- [ ] Angenommen das Menü ist offen, wenn auf das X, neben die Leiste oder die Esc-Taste gedrückt wird, dann gleitet es wieder hinaus und der Fokus kehrt zum Menü-Knopf zurück
- [ ] Angenommen eine Verkäuferin ist im Verkaufs-Bereich, dann zeigt das Menü oben die Karte „Neu auf LOKALY?“ (→ Shop bearbeiten) und darunter: Kontoeinstellungen, Abmelden. „Zum Einkaufen wechseln“ steht auf dem Computer in der oberen Leiste, auf dem Handy als schwebender Knopf über der unteren Leiste (geändert 2026-12-22)
- [ ] Angenommen das Menü ist offen, wenn die Glocke angeklickt wird, dann erscheinen kurz die drei Punkte und danach weich „Benachrichtigungen“ (mit Zurück-Pfeil); solange es keine gibt, steht dort „Noch keine Benachrichtigungen“ (neu 2026-12-22)
- [ ] Angenommen eine angemeldete Person ist im Einkaufs-Modus, dann zeigt das Menü: Kontoeinstellungen, „Zu Mein Laden wechseln“ (mit freigegebenem Laden) bzw. „Verkäufer:in werden“ (ohne), Abmelden
- [ ] Angenommen niemand ist angemeldet, dann zeigt das Menü: Anmelden, Registrieren, Verkäufer:in werden
- [ ] Angenommen Hilfe-Center, Team-Center, Erlebnisse oder Einblicke sind gebaut, dann erscheinen sie im Menü (Verkaufs-Bereich: Team-Center, Erlebnisse, Einblicke, Hilfe-Center; Einkaufs-Modus: Hilfe-Center), vorher fehlen sie ganz
- [ ] Angenommen ein Menüpunkt ist neu dazugekommen, dann trägt er einige Wochen ein kleines Abzeichen „Neu“
- [ ] Angenommen das Menü ist offen, dann hat jeder Menüpunkt links ein Icon und rechts daneben den Text, wie im Vorbild

### Handy-Browser
- [ ] Angenommen der Verkaufs-Bereich wird im Handy-Browser geöffnet, dann stehen Heute, Bestellungen, Produkte, Laden und ganz rechts Menü in einer Leiste unten (wie in der App), oben bleibt das Logo (geändert 2026-12-22)
- [ ] Angenommen im Handy-Browser wird der Reiter „Menü“ angetippt, dann erscheint das Menü als eigene Seite ohne Hereingleiten, oben Glocke und Konto-Kreis; beim Scrollen wandert die Überschrift klein in die obere Leiste (geändert 2026-12-22)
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
- [x] **Adresse des Verkaufs-Bereichs** auf der Website → `/mein-laden` (2026-12-21, /architecture)
- [ ] **Wie lange „Neu“-Abzeichen?** Vorschlag 4 Wochen ab Freischaltung des Menüpunkts → beim Bau des ersten neuen Punkts festlegen
- [ ] **Kontaktmöglichkeit bei Sperre:** Bis zum Kontaktformular (PROJ-24) per E-Mail-Link an eine LOKALY-Adresse? → mit PROJ-24 klären

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Zwei Specs: PROJ-52 (Startseite mit Menü) und PROJ-53 (Kontoeinstellungen) | Eigenständige Bildschirme, einzeln baubar und testbar | 2026-12-21 |
| Website bekommt wie die App zwei Modi mit „Zu Mein Laden wechseln“ / „Zum Einkaufen wechseln“ | Gleiches Prinzip und gleiche Wörter auf allen Geräten; Vorbild Airbnb („In den Reise-Modus“) | 2026-12-21 |
| Obere Leiste: Heute · Bestellungen · Produkte · Laden; ungebaute Bereiche mit leerem Zustand; keine Nachrichten | Stabiler Aufbau ohne späteren Umbau; gleiche Bereiche wie in der App; Nachrichten bei LOKALY nicht geplant | 2026-12-21 |
| Nachtrag 2026-12-23: obere Leiste um **Erlebnisse** und **Nachrichten** erweitert (beide vorerst leere Bereiche), Reiter 14 px, Strich näher am Wort; die obere Leiste erscheint erst ab 1024 px, darunter (auch iPad hochkant) die untere Leiste mit Heute · Bestellungen · Produkte · Laden · Menü; „Zum Einkaufen wechseln“ heißt unter 1280 px kurz „Einkaufen“ | Wunsch der Gründerin/des Gründers; sechs Reiter passen unter 1024 px nicht neben Logo und Knöpfe. Nachrichten hat noch keine Spec (→ `/write-spec`) | 2026-12-23 |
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
| Menü wie Airbnb aufgebaut: große Überschrift, Start-Karte, Glocke mit Benachrichtigungen; heller Schleier; Handy: Reiter „Menü“ ganz rechts statt Menü-Knopf oben | Wunsch des Gründers nach Airbnb-Vorlage; abgewandelt (Karte mit Symbolen statt Fotos, LOKALY-Farben) | 2026-12-22 |

### Technical Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Verkaufs-Bereich unter `/mein-laden`, Shop bearbeiten unter `/mein-laden/shop/…` | Passt zu „Zu Mein Laden wechseln“; alles fürs Verkaufen an einer Stelle | 2026-12-21 |
| PROJ-52, 53 und der Umbau von PROJ-7 gemeinsam geplant und gebaut | Gleiche Bausteine (Gerüst, Menü, Aufgaben-Liste, Übergänge); vermeidet doppelte Arbeit | 2026-12-21 |
| Aufgaben-Karten, Menüpunkte und Bereiche als gemeinsame Regeln in `shared/` | Website und App sagen immer dasselbe; mit Unit-Tests prüfbar | 2026-12-21 |
| Keine neuen Tabellen; „Heute“ liest den vorhandenen Laden-Stand | Alle Angaben existieren aus PROJ-7/8/9 | 2026-12-21 |
| Gemerkter Modus auf der Website als Cookie pro Gerät; Zugang entscheidet immer die Rolle | „pro Gerät“ gewünscht; Cookie kann nichts freischalten | 2026-12-21 |
| Menü mit shadcn `Sheet`, Blätter mit shadcn `Drawer` (vaul), Fenster mit `Dialog` | shadcn zuerst; Drawer lässt sich wie bei Airbnb wegwischen | 2026-12-21 |
| Übergänge mit CSS (Tailwind), App mit expo-router und Reanimated | Kein zusätzliches Animationspaket; „Bewegung reduzieren“ zentral | 2026-12-21 |
| Gemeinsame Gerüste (Layouts) für Liste links/Inhalt rechts; Handy/Computer auf derselben Adresse | Liste lädt nicht neu; eigene Adresse je Bereich; keine doppelten Seiten | 2026-12-21 |
| Alte Adressen unter `/konto/laden` leiten dauerhaft weiter | Verschickte E-Mails und Lesezeichen funktionieren weiter | 2026-12-21 |

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)

> **Gemeinsame Planung für PROJ-52, PROJ-53 und den Umbau von PROJ-7** (2026-12-21). Alle drei nutzen dieselben Bausteine (Verkaufs-Bereich, Menü, Aufgaben-Liste, Kartenliste links/Inhalt rechts, Übergänge) und werden zusammen gebaut. PROJ-53 und PROJ-7 verweisen hierher.

### Überblick
Fast alles ist **Oberfläche**: Die Daten (Laden, Pflichtangaben, Auszahlungs-Status, Versand) gibt es schon aus PROJ-7, -8 und -9. Neu gebaut werden der Verkaufs-Bereich der Website, das Menü als Seitenleiste, die Kontoeinstellungen mit Bereichen und die neue Hülle von „Shop bearbeiten“, jeweils für Website und App. Auf der Server-Seite kommen nur drei kleine Ergänzungen dazu (Vorname öffentlich, Guthaben-Prüfung beim Löschen, neue Links in E-Mails).

Die **Regeln** (welche Aufgaben-Karten erscheinen, in welcher Reihenfolge, welche Menüpunkte jemand sieht, welche Bereiche der Kontoeinstellungen) stehen **einmal** im gemeinsamen Ordner `shared/`, den Website und App schon heute teilen. So sagen beide immer dasselbe.

### A) Adressen auf der Website

```
Verkaufs-Bereich (neu)                          vorher
/mein-laden                     Heute
/mein-laden/bestellungen        leerer Zustand
/mein-laden/produkte            leerer Zustand
/mein-laden/shop                Shop bearbeiten (Computer: öffnet „Fotos“)
/mein-laden/shop/fotos …        ein Bereich      /konto/laden/fotos …
/mein-laden/shop/einstellungen  Zahnrad-Liste
/mein-laden/shop/einstellungen/sichtbarkeit
/mein-laden/shop/einstellungen/versand           /konto/laden/versand

Kontoeinstellungen (umgebaut)
/konto/einstellungen                         Handy: Liste; Computer: Persönliche Daten
/konto/einstellungen/persoenliche-daten
/konto/einstellungen/anmeldung-und-sicherheit
/konto/einstellungen/zahlungen-und-auszahlungen   Reiter „Auszahlungen“   /konto/laden/auszahlungen

Weiterleitungen (dauerhaft)
/konto/laden            → /mein-laden/shop
/konto/laden/auszahlungen → /konto/einstellungen/zahlungen-und-auszahlungen
/konto/laden/<bereich>  → /mein-laden/shop/<bereich> bzw. …/einstellungen/…
/konto/einstellungen#verkaeufer → (Anker wird ignoriert, Seite öffnet normal)
```

Damit ist die offene Frage „Adresse des Verkaufs-Bereichs“ beantwortet: **`/mein-laden`**, passend zum Knopf „Zu Mein Laden wechseln“.

### B) Bildschirme und Bausteine

```
Website: Verkaufs-Bereich (/mein-laden …)
+-- Obere Leiste Verkaufen
|   +-- Logo | Heute · Bestellungen · Produkte · Laden (Markierung) | „Zum Einkaufen wechseln“, Anfangsbuchstabe, Menü-Knopf
|   +-- Handy: oben nur Logo + Menü-Knopf, unten Leiste mit den vier Punkten
+-- Heute
|   +-- Aufgaben-Karten (gesperrt → gestoppt/pausiert → Stripe braucht etwas → Laden fertigstellen/veröffentlichen)
|   |   +-- Klick „Laden fertigstellen“ → Aufgaben-Liste „Erforderlich zum Veröffentlichen“
|   |       (Computer: Seitenleiste rechts; Handy: Blatt von unten)
|   +-- Umschalter „Heute | Bevorstehend“ + leerer Zustand
|   +-- Fehlerhinweis „Gerade nicht erreichbar“ / „Dein Laden wird gerade vorbereitet“
+-- Bestellungen, Produkte: leerer Zustand
+-- Laden = Shop bearbeiten (siehe PROJ-7)
    +-- Computer: links Spalte (Zurück → Heute, „Shop bearbeiten“, Status, Zahnrad) + Kartenliste
    |             rechts der Bereich, unten rechts „Speichern“
    +-- Handy: Kartenliste, Bereich als eigene Seite von rechts, feste Leiste „Speichern“
    +-- Obere Karte „Laden fertigstellen“ öffnet dieselbe Aufgaben-Liste wie auf Heute
    +-- Zahnrad → Einstellungen: Sichtbarkeit, Versand & Abholung
    +-- Gewerk/Highlights: Fenster (Computer) bzw. Blatt (Handy) mit „Fertig“
    +-- Die vorhandenen Bereichs-Formulare aus PROJ-7/8 werden weiterverwendet, nur neu eingerahmt

Website: Einkaufs-Modus
+-- Bisherige Leiste; rechts „Zu Mein Laden wechseln“ (mit freigegebenem Laden) bzw. „Verkäufer:in werden“

Menü (beide Modi, ersetzt das bisherige Aufklapp-Menü)
+-- Computer/Tablet: Seitenleiste von rechts, „Menü“, X, abgedunkelter Hintergrund
+-- Handy: ganze Seite
+-- Einträge mit Icon, je nach Modus und Anmeldung; „Neu“-Abzeichen; spätere Punkte nur, wenn gebaut

Kontoeinstellungen (PROJ-53)
+-- Eigene schlichte Leiste: Logo + „Fertig“ (zurück zur Herkunft bzw. Startseite des Modus)
+-- Computer: Liste der Bereiche links, Inhalt rechts; Handy: Liste → Bereich von rechts
+-- Persönliche Daten / Anmeldung & Sicherheit: Zeilen mit „Bearbeiten“, Aufklappen
|   (die vorhandenen Formulare aus PROJ-2 wandern in die Zeilen)
+-- Zahlungen & Auszahlungen: Reiter „Auszahlungen“ = bisheriger Auszahlungs-Bereich aus PROJ-9
+-- Rückfrage „Änderungen verwerfen?“

App
+-- Verkaufs-Modus: Reiter Heute · Bestellungen · Produkte · Laden · Menü
|   +-- Heute: gleiche Karten; Aufgaben-Liste als Blatt von unten
|   +-- Laden: Shop bearbeiten (Kartenliste → Bereich), Titel „Shop bearbeiten“
|   +-- Menü: ganze Seite mit denselben Einträgen
+-- Einkaufs-Modus: Reiter „Konto“ zeigt die Menü-Einträge als Zeilen
+-- Kontoeinstellungen: Liste → Bereich; Auszahlungen (Stripe eingebettet) ziehen aus Shop bearbeiten hierher
```

### C) Daten

**Keine neuen Tabellen.** Alles Nötige ist schon da:
- Pflichtangaben, Sichtbarkeit, Sperre, Versand und Auszahlungs-Status liefert der vorhandene Laden-Stand aus PROJ-7/8/9. „Heute“ liest denselben Stand wie „Shop bearbeiten“, nur ohne Bilder.
- Die **Aufgaben-Karten** werden daraus berechnet (gemeinsame Regel in `shared/`), nicht gespeichert.
- **Menüpunkte** stehen als feste Liste in `shared/`: Name, Icon, Ziel, für welchen Modus, und ab wann ein Punkt da ist (für das Abzeichen „Neu“).

**Gemerkter Modus**
- Website: kleines Cookie auf dem Gerät („einkaufen“ oder „laden“), kein Konto-Eintrag. Wird beim Wechseln gesetzt.
- App: wie bisher auf dem Gerät gespeichert (PROJ-3).
- Ob jemand den Verkaufs-Bereich sehen darf, entscheidet **immer** die Rolle auf dem Server, nie das Cookie.

**Kleine Server-Ergänzungen**
1. **Vorname und „Auf LOKALY seit“ öffentlich** (PROJ-7): Die öffentliche Laden-Schnittstelle liefert zusätzlich den Vornamen der Inhaber:in und das Jahr der Freigabe. Sonst nichts Neues.
2. **Löschen mit Guthaben** (PROJ-53): Die vorhandene Lösch-Funktion fragt vor dem Löschen bei Stripe nach Guthaben und unterwegs befindlichen Auszahlungen. Ist etwas da, wird abgelehnt. Ist Stripe nicht erreichbar, wird vorsichtshalber auch abgelehnt. Danach wird das Stripe-Konto geschlossen bzw. abgekoppelt (genaue Möglichkeit bei Stripe im Backend prüfen). Die Auszahlungs-Unterlagen bleiben ohne Kontobezug.
3. **E-Mail-Links**: Auszahlungs-Mails führen zu `/konto/einstellungen/zahlungen-und-auszahlungen`, die Willkommens-Mail nach der Freigabe zu `/mein-laden`.

### D) Abläufe
- **Öffnen der Startseite** mit gemerktem Modus „laden“ und freigegebenem Laden → Weiterleitung nach `/mein-laden`. Ohne freigegebenen Laden: Cookie wird zurückgesetzt, Einkaufs-Startseite.
- **Nach der Anmeldung** ohne bestimmtes Ziel: wie oben, gemerkter Modus entscheidet.
- **„Laden veröffentlichen“ auf Heute** nutzt dieselbe Server-Funktion wie „Shop bearbeiten“; schlägt sie fehl, wird der Stand neu geladen und die Karte zeigt wieder „Laden fertigstellen“.
- **Ein Bereich öffnen** ändert nur die Adresse und den rechten Teil; die linke Liste bleibt stehen (gemeinsames Gerüst für den Bereich). Zurück im Browser funktioniert.
- **Ungespeicherte Änderungen**: Jeder Bereich meldet „habe Änderungen“; Gerüst fragt vor dem Wechseln (auch bei „Fertig“, Zurück-Pfeil und Schließen des Tabs).

### E) Technische Entscheidungen (warum)
- **Website: Unterseiten mit gemeinsamem Gerüst** (Next.js-Layouts) für Verkaufs-Bereich, Shop bearbeiten und Kontoeinstellungen: die Liste links lädt nicht neu, jeder Bereich hat trotzdem eine eigene Adresse.
- **Handy und Computer auf derselben Adresse**: welche Ansicht erscheint (Liste oder Bereich), entscheidet die Bildschirmbreite. Keine doppelten Seiten.
- **Menü als Seitenleiste mit shadcn `Sheet`** (schon installiert), **Blätter von unten mit shadcn `Drawer`** (neu, lässt sich mit dem Finger herunterwischen wie bei Airbnb), **Fenster mit `Dialog`**.
- **Übergänge mit CSS-Animationen** (Tailwind), kein großes Animationspaket. „Bewegung reduzieren“ schaltet sie zentral ab.
- **App: native Blätter und Seitenwechsel von expo-router** (Formblatt von unten, Hereingleiten von rechts) mit dem vorhandenen Reanimated, kein zusätzliches Paket.
- **Gemeinsame Regeln in `shared/`** für Karten, Reihenfolge, Menüpunkte und Bereiche: Website und App können nicht auseinanderlaufen; Regeln sind mit Unit-Tests prüfbar.
- **Modus-Cookie statt Datenbank**: „pro Gerät“ ist gewünscht; keine Datenbank-Änderung nötig.
- **Alte Adressen leiten dauerhaft weiter**: verschickte E-Mails, Lesezeichen und QR-Codes funktionieren weiter; kostet nichts.

### F) Pakete
- `vaul` (über `npx shadcn add drawer`): Blätter von unten im Handy-Browser
- Sonst keine neuen Pakete (Website und App).

### G) Arbeitspakete
1. **Gemeinsame Regeln** in `shared/`: Aufgaben-Karten, Menüpunkte, Bereiche der Kontoeinstellungen (mit Unit-Tests)
2. **Website-Gerüste**: Verkaufs-Bereich mit Leisten, Menü-Seitenleiste, Modus-Cookie und Weiterleitungen
3. **Heute** mit Karten, Aufgaben-Liste, Umschalter und leeren Zuständen
4. **Shop bearbeiten** neu eingerahmt (Kartenliste, Zahnrad, Blätter), vorhandene Formulare weiterverwenden
5. **Kontoeinstellungen** mit Bereichen, Zeilen-Bearbeitung, Reiter „Auszahlungen“
6. **App**: Reiter umbauen, Heute, Menü, Shop bearbeiten, Kontoeinstellungen, Auszahlungen umziehen
7. **Server**: Vorname öffentlich, Guthaben-Prüfung beim Löschen, E-Mail-Links
8. **Tests anpassen**: bestehende E-2-E-Tests von PROJ-2, -7, -8, -9 auf die neuen Adressen; neue Tests für 52/53

### H) Braucht deine ausdrückliche Zustimmung beim Bau
- **Weiterleitung nach der Anmeldung** je nach gemerktem Modus (Änderung am Anmelde-Ablauf)
- **Vorname öffentlich** über die öffentliche Laden-Schnittstelle (Änderung an öffentlich lesbaren Daten)
- **Lösch-Funktion** mit Stripe-Prüfung (Änderung am Konto-Löschen)

## Implementation Notes (Frontend, Web) – 2026-12-21
Gemeinsam gebaut für PROJ-52, PROJ-53 und den Umbau von PROJ-7 (nur Website; die App folgt als eigener Schritt).

**Gemeinsame Regeln (`shared/`, mit Unit-Tests)**
- `shared/seller/tasks.ts`: Aufgaben-Karten (gesperrt → gestoppt/abgelehnt/pausiert → Stripe braucht etwas → Laden fertigstellen/veröffentlichen), Schritte „Erforderlich zum Veröffentlichen“, leere Zustände von „Heute“
- `shared/seller/menu.ts`: Menüpunkte je Anmeldung und Modus, Abzeichen „Neu“ (Feld `newUntil`), Reiter des Verkaufs-Bereichs, leere Zustände Bestellungen/Produkte
- `shared/seller/editor-cards.ts`: Karten von „Shop bearbeiten“ in der vereinbarten Reihenfolge, Zahnrad-Liste, Kartentexte und Hinweisleiste „was fehlt“
- `shared/account/settings-areas.ts`: Bereiche der Kontoeinstellungen, Sichtbarkeit, E-Mail kürzen
- `Shop.memberSince` (für „Auf LOKALY seit“) wird gelesen, sobald der Server `created_at` mitliefert (Backend); bis dahin steht „Neu auf LOKALY“

**Website**
- Verkaufs-Bereich `/mein-laden` (eigene Route-Gruppe `(verkaufen)`): obere Leiste mit Heute · Bestellungen · Produkte · Laden, „Zum Einkaufen wechseln“, Anfangsbuchstabe, Menü; auf dem Handy Leiste unten (in einem geöffneten Bereich von „Shop bearbeiten“ ausgeblendet). Zugang nur mit Rolle „merchant“, sonst Startseite; abgemeldet → Anmeldung.
- **Nachtrag 2026-12-23:** Reiter Erlebnisse (`/mein-laden/erlebnisse`) und Nachrichten (`/mein-laden/nachrichten`) mit leerem Zustand; Reiter 14 px, Unterstrich 8 px über dem unteren Rand (vorher 6 px bei 16 px Schrift); Umschaltpunkt obere/untere Leiste von 768 auf 1024 px verlegt (`seller-nav.tsx`, `mein-laden/layout.tsx`, `menu-body.tsx`).
- **Nachtrag 2026-12-23 (Startseite nach Airbnb-Vorbild):** Begrüßung nach deutscher Uhrzeit (5–10 „Guten Morgen“, 11–17 „Guten Tag“, 18–22 „Guten Abend“, sonst „Hallo“; `greeting`/`berlinHour` in `shared/seller/tasks.ts`, auf dem Server berechnet); Untertitel solange unveröffentlicht; kleine Aufgaben-Karten (Titel, rote Zeile, „Loslegen“, Symbol rechts); Band **„Deine nächsten Schritte“** im Tealy-Verlauf (Platzhalter für ein Bild) mit einer Karte je Veröffentlichungs-Schritt, **erledigte Schritte vorne** (`nextSteps`), Klick führt zum Schritt; sichtbar bis zur Veröffentlichung. Umschalter Heute/Bevorstehend mit gleitender weißer Pille wie in „Shop bearbeiten“ (Feder 450 ms) und leicht dreidimensionalen Kanten aus kombinierten Innenschatten.
- **Nachtrag 2026-12-23 (2):** Band zeigt höchstens **6 Karten** (offene Schritte haben Vorrang, erledigte füllen auf), am Computer als 6er-Raster ohne seitliches Scrollen, Karten im Hochformat **3:4**. Karte „Laden veröffentlichen“ ist selbst klickbar (kein Extra-Knopf, kein Teilen-Symbol), flacher, mit rotem Ausrufezeichen im Kreis oben links.
- **Nachtrag 2026-12-23 (3):** Umschalter Heute/Bevorstehend nach Referenzbild als zwei getrennte 3D-Knöpfe (gewählt = eingedrückt, anderer = erhaben), Wechsel 350 ms weich mit leichter Feder; die gleitende Pille entfällt hier.
- „Heute“: Aufgaben-Karten (auf dem Handy waagerecht wischbar), Liste „Erforderlich zum Veröffentlichen“ (Computer: Seitenleiste rechts, Handy: Blatt von unten), „Laden veröffentlichen“ direkt auf der Karte, Umschalter „Heute | Bevorstehend“, leere Zustände, „Gerade nicht erreichbar“, „Dein Laden wird gerade vorbereitet“
- Menü: neue Seitenleiste von rechts (Handy: ganze Breite) ersetzt das alte Aufklapp-Menü (`main-menu.tsx` entfernt); gleiche Einträge in beiden Modi
- Obere Leiste im Einkaufs-Modus: „Zu Mein Laden wechseln“ für Verkäufer:innen, sonst „Verkäufer:in werden“
- Modus-Wechsel über eine Server-Aktion, die das Cookie `lokaly-modus` (1 Jahr, httpOnly) setzt
- Neue Bausteine: `ResponsivePanel` (Seitenleiste / Blatt von unten / Fenster), shadcn `drawer` (Paket `vaul`) installiert; `sheet` um „ohne eigenes X“ und „Bewegung reduzieren“ ergänzt

**Menü nach Airbnb-Vorlage (2026-12-22)**
- `MenuBody` (`src/components/seller/menu-body.tsx`): gemeinsamer Inhalt für die Seitenleiste (`MenuPanel`) und die Handy-Seite `/mein-laden/menue`. Große Überschrift, Karte „Neu auf LOKALY?“ (drei schräge Kacheln mit Symbolen, „Loslegen“ → Shop bearbeiten), Zeilen mit großem Symbol, auf dem Handy mit Pfeil.
- Glocke → „Benachrichtigungen“ im selben Fenster, dazwischen mindestens ~0,45 s die drei Punkte, dann weiches Einblenden; Zurück-Pfeil führt zum Menü. Inhalt bis PROJ-16/28 nur der leere Zustand.
- Seitenleiste: Schleier 25 % statt 80 % (gilt für alle Seitenleisten), weiches Hereingleiten (450 ms), 480 px breit, linke Ecken 32 px.
- **Behoben 2026-12-22:** Die Gleit- und Einblend-Animationen der shadcn-Bausteine (Seitenleisten, Fenster, Menüs) liefen nie, weil das Paket `tailwindcss-animate` fehlte. Jetzt installiert und eingebunden; die Seitenleiste gleitet als Ganzes herein (450 ms) und hinaus (300 ms), der Inhalt bewegt sich nur beim Wechsel zu „Benachrichtigungen“.
- **Schwebende Elemente (2026-12-22):** erscheinen nur sofort (Aufklapp-Menüs, Auswahllisten, Popover, Tooltips) oder gleiten von unten herein (Fenster aus dem unteren Bildrand, Hinweise). Ein-/Ausblenden und Zoomen entfernt (`src/components/ui/*`).
- Handy: untere Leiste mit 5 Reitern (Menü ganz rechts), Menü-Knopf oben nur noch ab Tablet; auf der Menü-Seite entfällt die obere Logo-Leiste, stattdessen Glocke und Konto-Kreis; die Überschrift wandert beim Scrollen klein nach oben. „Zum Einkaufen wechseln“ schwebt als schwarzer Knopf über der Leiste.
- **„Heute“ neu aufgebaut (2026-12-24, nach Bubble-Vorlagen des Gründers):** Solange der Laden nicht veröffentlicht ist, beginnt die Seite mit dem Tealy-Band der Schritte-Karten und der Überschrift „Guten Morgen, Kim! Richte jetzt deinen Shop ein.“ (danach nur Begrüßung und kurzer Text). Darunter wie bisher die Aufgaben-Karten, dann: **Bestellungen** mit vier 3D-Knöpfen „Neu · Vergangen · In Zustellung · Storniert (0)“ (ersetzt „Heute | Bevorstehend“) und grauem Kasten mit Hinweistext; **Einblicke** mit 6 Kacheln (Chancen, Rezensionen, Verdienste, Aufrufe, Top-Verkäufe, Team; Zahlen ab PROJ-55, Team zählt schon und führt zu „Shop bearbeiten · Team“); **Dein Team** (nur wenn es Mitarbeiter:innen gibt: Foto, Vorname, Aufgabe, „Bearbeiten“); **Wir sind für dich da** (Verkäufer:innen-Club, Support) und **Starthilfe und Tipps** (4 Artikel-Karten mit Tealy-Bildern als Platzhalter) – beide mit „Bald“, bis Forum/Hilfe-Center (PROJ-42/24) da sind. Texte in `shared/seller/tasks.ts` (`ORDER_TABS`, `orderEmptyText`, `SETUP_LINE`, `DASHBOARD_TEXT`).
- **Nachgeschärft 2026-12-24:** Die Aufgaben-Karte „Laden fertigstellen“ (rotes Ausrufezeichen) und ihr Fenster entfallen auf „Heute“, das Schritte-Band sagt dasselbe; die übrigen Aufgaben-Karten (Sperre, Zahlungen, Veröffentlichen) bleiben. Schriften ruhiger im Airbnb-Maß: Begrüßung 32 px (Handy 26), Abschnitts-Überschriften 22 px halbfett, Kartentitel 15–16 px, Texte 14–15 px, kleinere Abstände und Ecken (16 px).
- **Profilbild und Einblicke mit Diagrammen (2026-12-24, nach Airbnb „Performance“):** Oben rechts (Computer) und im Menü (Handy) erscheint das eigene Porträt aus „Über dich“, sonst wie bisher der Anfangsbuchstabe (`readOwnPortraitUrl` in `shared/shop-editor/client.ts`, liest nur den eigenen Laden). „Einblicke“ neu: Karte „Werde öfter gefunden“ mit Titelfoto, Monats-Säulendiagramm im LOKALY-Teal-Verlauf (Verdienste/Bestellungen/Aufrufe, Monatspille gleitet, Pfeile verschieben die Monate, laufender Monat mit hellem „erwartet“-Teil, Monatsdetails zählen weich hoch), Linie „Aufrufe · letzte 30 Tage“ (zeichnet sich ein, Punkt folgt Maus/Finger), kleine Karten Rezensionen, Top-Verkäufe, Team. Alle Bewegungen mit Feder-Physik (eigener Baustein ohne neues Paket, ruhig bei „Bewegung reduzieren“). Bis PROJ-55 **Beispielzahlen**, deutlich markiert (`shared/seller/insights.ts`, mit Tests). Karten im Airbnb-Stil ohne Rand mit weichem Schatten; leere Bestellungen mit großer zentrierter Zeile („Du hast noch keine Bestellungen“).
- **Einblicke entschlackt (2026-12-24):** Auf „Heute“ stehen wieder sechs ruhige Kacheln (Chancen, Rezensionen, Verdienste, Aufrufe, Top-Verkäufe, Team) im Stil der Airbnb-Menükarten: weicher Schatten, Titel, kleine Zeile, unten eine Mini-Vorschau (Titelfoto mit Glitzer, Stern, sechs Mini-Säulen, sich zeichnende Mini-Linie, Pokal, Team-Bilder). Jede Kachel öffnet ihr Diagramm in einem **eigenen schwebenden Fenster** (Handy: Blatt von unten): Verdienste → Monats-Säulendiagramm, Aufrufe → Linie, Chancen → „Werde öfter gefunden“ mit drei Tipps (Fotos, Geschichte, Porträt), Rezensionen/Top-Verkäufe → leerer Zustand. Team führt zu „Shop bearbeiten · Team“.
- **Profilbild-Knopf wie bei Airbnb (2026-12-24):** Gleiche Größe (48 px), außen ein 1 px dünner hellgrauer Ring (#e6e6e6), dann 4 px Weiß, innen das Foto; gilt oben rechts am Computer und im Menü auf dem Handy. Ohne Foto bleibt der Anfangsbuchstabe.
- **Feinschliff 2026-12-24:** Bestell-Filter mit Symbolen (Neu: Posteingang, Vergangen: Verlauf, In Zustellung: Lieferwagen, Storniert: durchgestrichener Kreis), Schrift Regular. Schritte-Karten im Band flach weiß mit weichem Schatten, ohne 3D-Kanten.
- **Bewegung 2026-12-24:** Die Schritte-Karten kommen bei jedem Laden nacheinander herein (je 100 ms versetzt, von unten mit leichtem Federn). Die Symbole der Bestell-Filter bewegen sich in sich (`order-icons.tsx`, nach Lucide nachgezeichnet): Neu – ein Brief fällt in die Ablage; Vergangen – der Pfeil läuft einmal rückwärts um die Uhr; In Zustellung – die hintere Klappe klappt herunter und wieder hoch, die Räder federn; Storniert – das Kreuz dreht sich, das Zeichen schüttelt den Kopf. Abspielen beim Darüberfahren und einmal beim Auswählen; nichts bewegt sich bei „Bewegung reduzieren“.
- **Einblicke beim Darüberfahren (2026-12-24):** Verdienste – die Mini-Säulen sinken kurz ab und wachsen federnd wieder hoch; Aufrufe – die Linie wird weggewischt und zeichnet sich neu; Chancen – Titelfoto zoomt leicht, Glitzer funkelt; Rezensionen – Stern dreht und springt; Top-Verkäufe – Pokal wackelt; Team – Bilder rücken auseinander bzw. das Symbol hüpft. Nur mit Maus (nicht beim Antippen), nichts bei „Bewegung reduzieren“.

**Noch offen**
- [ ] „Inspiration fürs Shopping“ (grauer Abschnitt am Ende der Vorlage): Inhalt noch unklar
- [ ] Echte Fotos für „Starthilfe und Tipps“
- [ ] Weiterleitung der Startseite bzw. nach der Anmeldung je nach gemerktem Modus (wartet auf Zustimmung, Änderung am Anmelde-Ablauf)
- [ ] App (Expo): Reiter, Heute, Menü, Shop bearbeiten, Kontoeinstellungen, Auszahlungen umziehen
- [ ] Bestehende E2E-Tests (PROJ-2, -7, -8, -9) auf die neuen Adressen umstellen, neue Tests für 52/53
- [ ] Kontaktmöglichkeit bei Sperre (keine LOKALY-Kontaktadresse im Code; bis PROJ-24 nur Text)
- [ ] Hinweis für QA: Beim Anmelden lädt eine Datei mit Fehler 404 (welche, noch unklar)
- [x] „1 Issue“ in der Entwicklungsansicht → Hydration-Warnung am Menü-Knopf (automatische Kennung im Browser anders als vom Server), nur im Entwicklungsmodus und nur in etwa jedem vierten Ladevorgang von „Shop bearbeiten“; die gebaute Seite war nicht betroffen (12 von 12 ohne Abweichung). Behoben mit fester Kennung `lokaly-menue` für das Menü (2026-12-22)
- [ ] Hinweis für QA: Im Bereich „Fotos“ meldet React im Entwicklungsmodus eine Abweichung bei den Kennungen der Foto-Menüs (vermutlich durch die Sortier-Bibliothek, schon vor dem Umbau); für Nutzer:innen unsichtbar

- **Reiter „Bestellungen“ entfernt (2026-12-25, Wunsch der Gründerin/des Gründers):** Die Bestellungen stehen auf „Heute“, deshalb hat der Verkaufs-Bereich oben nur noch Heute · Produkte · Laden · Erlebnisse · Nachrichten und unten am Handy Heute · Produkte · Laden · Menü (vier statt fünf Plätze). Alte Links auf `/mein-laden/bestellungen` führen zu „Heute“, direkt zum Abschnitt Bestellungen (`/mein-laden#bestellungen`). In der App (Expo) ebenso: Der erste Reiter in „Mein Laden“ heißt jetzt „Heute“ (`mobile/src/app/(laden)/heute.tsx`, statt `bestellungen.tsx`) und zeigt vorerst den leeren Bestellungen-Zustand; der Moduswechsel führt dorthin. Reiter in der App: Heute · Produkte · Laden · Konto. Der übrige Inhalt von „Heute“ folgt mit dem App-Teil von PROJ-52. App-Tests (PROJ-3) angepasst.

- **Obere Leiste wie bei Airbnb (2026-12-25):** Am Computer kleinere Elemente und mehr Luft bei gleicher Höhe (80 px): Logo 110 statt 120 px breit, Profilbild und Menü-Knopf 36 statt 48 px (neue Option `compact` an `AccountButton`), Reiter enger zusammen (ca. 28 px Abstand zwischen den Wörtern statt 40 px), „Zum Einkaufen wechseln“ mit weniger Innenabstand. Schriftgrößen bleiben (14 px). Nur der Verkaufs-Bereich; die Leiste beim Einkaufen ist unverändert.
  - Nachgeschärft (2026-12-25): Alle Texte der Leiste in Lokaly Sans Medium (500), auch „Zum Einkaufen wechseln“. Profilbild füllt den 36-px-Kreis ganz aus (kein Ring, kein weißer Rand). Menü-Knopf mit eigenem, ausgeglichenem Symbol: drei 14 px lange, 1,5 px dünne Striche mit 4 px Abstand (Option `compactIcon` an `MenuPanel`).

## QA Test Results

### Erneuter QA-Durchgang – 2026-12-27
- **Unit-Tests (Vitest):** 39 Dateien, 320 bestanden, 31 übersprungen, 0 fehlgeschlagen
- **PROJ-52-E2E:** 18 Tests in Chrome und Safari (iPhone 13) – 36/36 bestanden
- **Gesamte E2E-Suite (Chrome, ein Test nach dem anderen):** 135 bestanden, 4 fehlgeschlagen, 12 nicht gelaufen (Folge eines Fehlschlags in PROJ-6), 1 ausgesetzt (`fixme` „Entwurf verwerfen“)
  - PROJ-6 „Freigabe entziehen“ und PROJ-7 „Gesperrter Zugang“: unzuverlässige Tests (Meldung steht zweimal auf der Seite bzw. die Sperre erscheint schneller, als der Test tippt). Tests robuster gemacht, danach je 3 × bestanden; ganze PROJ-6-Datei 29/29.
  - PROJ-7 „Fotos“: einmalig fehlgeschlagen (Tastatur-Umsortieren), danach 2 × bestanden – unzuverlässig, kein App-Fehler gefunden
  - PROJ-8 „DHL-Preise“: zu Recht rot, DHL antwortet seit 24.12. mit 504 (kein Fehler in LOKALY)
- **Bugs:** BUG-1 bis BUG-4 behoben und nachgeprüft; keine neuen Fehler in PROJ-52
- **Weiterhin nicht gebaut:** „Modus merken“ (wartet auf Freigabe, ändert den Anmelde-Ablauf) und der App-Teil (5 Kriterien)


**Tested:** 2026-12-26
**App URL:** http://localhost:3000 (Entwicklungsserver, Supabase-Testprojekt)
**Tester:** QA Engineer (AI)
**Browser:** Chrome (Desktop) und Safari (iPhone 13, WebKit) – je 16/16 PROJ-52-Tests bestanden; Firefox nicht geprüft
**Bildschirmbreiten:** 375, 768 und 1440 px – kein seitliches Scrollen auf Heute, Produkte, Menü, Shop bearbeiten

### Automatische Tests
- **Unit-Tests (Vitest):** 38 Dateien, 314 bestanden, 31 übersprungen (u. a. `shared/seller/tasks.test.ts`: Karten, Reihenfolge, Filter, leere Zustände)
- **Neue E2E-Tests:** `tests/PROJ-52-verkaeufer-startseite-mit-menue.spec.ts` – 16 bestanden, 1 als `fixme` markiert (BUG-1)
- **Gesamte E2E-Suite (Chrome):** 61 bestanden, 37 fehlgeschlagen, 36 nicht gelaufen (abhängige Tests nach Fehlschlag). Auswertung siehe BUG-4: Die Fehlschläge stammen aus veralteten Tests früherer Features (alte Adressen und Oberflächen), nicht aus Fehlern in PROJ-52. Einzelne Zeitüberschreitungen (PROJ-2-Anmeldeseiten, PROJ-4-Admin-Menü) bestanden bei Wiederholung allein – langsames erstes Kompilieren im Entwicklungsmodus.

### Acceptance Criteria Status

#### Verkaufs-Bereich und Wechsel (6/6)
- [x] „Zu Mein Laden wechseln“ öffnet „Heute“; „Zum Einkaufen wechseln“ öffnet die Startseite, Modus-Cookie ist httpOnly
- [x] Obere Leiste: Logo, Reiter mit Markierung, „Zum Einkaufen wechseln“, Profilbild, Menü-Knopf (Reiter laut Entscheidung 2026-12-25 ohne „Bestellungen“, dafür Erlebnisse und Nachrichten)
- [x] „Laden“ öffnet „Shop bearbeiten“
- [x] „Bestellungen“: alter Link führt zu „Heute“ → Abschnitt Bestellungen mit leerem Zustand (Entscheidung 2026-12-25)
- [x] „Produkte“ zeigt „Noch keine Produkte“

#### Zugang (3/4)
- [x] Kund:innen sehen „Verkäufer:in werden“ statt des Wechsels
- [x] Ohne freigegebenen Laden führt `/mein-laden` zur Startseite; ein gefälschtes Modus-Cookie öffnet nichts
- [x] Abgemeldet: Anmeldung, danach zurück in den Verkaufs-Bereich
- [x] BUG-1 (behoben 2026-12-27): Nach entzogener Freigabe ist der Verkaufs-Bereich erreichbar und zeigt die rote Karte „Dein Laden ist gesperrt“ (E2E)

#### Modus merken (0/3)
- [ ] Nicht gebaut: Weiterleitung nach dem gemerkten Modus beim Öffnen und nach der Anmeldung (ändert den Anmelde-Ablauf, wartet auf ausdrückliche Freigabe)
- [ ] Nicht gebaut: wie oben (Einkaufs-Modus)
- [x] BUG-2 (behoben 2026-12-27): Der Knopf „Zu Mein Laden“ in der Willkommens-Mail führt zu „Heute“ (Unit-Test der Mail)

#### Aufgaben-Karten auf „Heute“ (8/8, teils nach Entscheidung geändert)
- [x] Nicht veröffentlicht: Schritte „Richte jetzt deinen Shop ein.“ führen direkt in den passenden Bereich (statt Karte „Laden fertigstellen“ mit Seitenleiste, Entscheidung der Gründerin/des Gründers)
- [x] Alles erledigt: Karte „Laden veröffentlichen“, Klick veröffentlicht (in der Datenbank geprüft)
- [x] „Stripe braucht etwas von dir“ mit Frist und „Bankkonto (IBAN)“, Klick führt zu den Auszahlungen
- [x] „Zahlungen gestoppt“ sagt, was gestoppt ist
- [x] Veröffentlicht und nichts offen: keine Karten
- [x] Reihenfolge der Karten (Unit-Tests)

#### Bestellungen statt „Heute | Bevorstehend“ (nach Entscheidung geändert)
- [x] Vier Filter Neu · Vergangen · In Zustellung · Storniert mit sanftem Überblenden; leere Zustände je nach Stand („Du hast keine neuen Bestellungen“ bzw. „Du hast noch keine Bestellungen“)

#### Menü (9/9)
- [x] Seitenleiste von rechts mit „Menü“, Glocke, X, abgedunkeltem Hintergrund
- [x] Schließen mit Esc, Fokus kehrt zum Menü-Knopf zurück
- [x] Verkaufs-Bereich: „Neu auf LOKALY?“, Kontoeinstellungen, Abmelden
- [x] Glocke → „Noch keine Benachrichtigungen“
- [x] Einkaufs-Modus und abgemeldet: richtige Einträge
- [x] Ungebaute Bereiche fehlen; Abzeichen „Neu“ vorhanden; Icons links

#### Handy-Browser (2/2, Karten-Blatt entfällt nach Entscheidung)
- [x] Untere Leiste Heute · Produkte · Laden · Menü (unter 1024 px, auch Tablet hochkant – Entscheidung 2026-12-23/25)
- [x] „Menü“ ist eine eigene Seite

#### App (0/5)
- [ ] Nicht gebaut: App-Teil von PROJ-52 (Inhalt von „Heute“, Menü-Reiter usw.). Bisher nur der Reiter „Heute“ mit leerem Bestellungen-Zustand.

#### Bewegung und Barrierefreiheit (3/3)
- [x] „Bewegung reduzieren“: Menü öffnet ohne Bewegungs-Animation (nur eine 150-ms-Farbänderung beim Darüberfahren, keine Bewegung)
- [x] Fokus bleibt im Menü (Radix-Dialog), Überschrift wird vorgelesen
- [x] Tastatur: Menü, Filter, Karten erreichbar

### Edge Cases Status
- [x] Verkäufer:in ohne Laden-Datensatz: „Dein Laden wird gerade vorbereitet“ (E2E)
- [x] Stand nicht ladbar: Hinweis „Gerade nicht erreichbar“ vorhanden (Code geprüft, nicht im Browser provoziert)
- [x] Laden in anderem Tab veröffentlicht: Karten stimmen nach Neuladen (Stand kommt bei jedem Aufruf frisch vom Server)
- [x] BUG-1 behoben: Freigabe entzogen → rote Karte (E2E)
- [ ] Gemerkter Modus ohne Laden: entfällt, solange „Modus merken“ nicht gebaut ist
- [x] Lange Namen werden gekürzt (`truncate`)

### Security Audit Results
- [x] Authentifizierung: `/mein-laden` ohne Anmeldung → Anmeldung
- [x] Autorisierung: Kund:innen kommen nicht in den Verkaufs-Bereich, auch nicht mit gefälschtem Modus-Cookie; Daten kommen nur über RPC-Funktionen mit Besitzer-Prüfung
- [x] Modus-Cookie ist httpOnly und enthält keine Rechte
- [x] Keine Geheimnisse im Browser oder im Code (Geheimnis-Suche vor dem Commit ohne Fund)
- [ ] BUG-3: `/api/geocode` (Karte „Ort“, PROJ-7) hat kein Mengen-Limit
- Hinweis (Low): Die Zugangsprüfung steckt nur im Layout von `/mein-laden`; die Daten sind trotzdem durch RPC/RLS geschützt.

### Bugs Found

#### BUG-1: Gesperrte Verkäufer:innen sehen die rote Karte nie
- **Severity:** Medium
- **Steps to Reproduce:**
  1. Admin entzieht einer Verkäuferin die Freigabe (`admin_revoke_seller`)
  2. Verkäuferin meldet sich an und öffnet `/mein-laden`
  3. Expected: Verkaufs-Bereich mit roter Karte „Dein Laden ist gesperrt“ und Kontaktmöglichkeit
  4. Actual: Weiterleitung zur Startseite – die Freigabe-Entziehung nimmt auch die Händler-Rolle weg, und das Layout lässt nur Personen mit Händler-Rolle hinein
- **Test:** `test.fixme` in der PROJ-52-Spec (schlägt ohne `fixme` fehl, geprüft 2026-12-26)
- **Priority:** Fix before deployment
- **Behoben (2026-12-27):** Der gemeinsame Lade-Baustein (`shared/shop-editor/client.ts`) meldet auch ohne Händler-Rolle „gesperrt“, wenn der eigene Laden entzogen ist (sonst nichts). Das Layout von `/mein-laden` lässt solche Konten herein (`hasWithdrawnShop`). Datenbank-Regeln unverändert. Test ist kein `fixme` mehr; Gegenprobe: Konto ohne Laden kommt weiterhin nicht hinein.

#### BUG-2: Willkommens-Mail führt nicht zu „Heute“
- **Severity:** Medium
- **Steps to Reproduce:**
  1. Admin gibt einen Antrag frei → Mail „Willkommen bei LOKALY – du bist freigegeben“
  2. Knopf „Ladenseite einrichten“ anklicken
  3. Expected: Verkaufs-Bereich „Heute“
  4. Actual: `/konto/einstellungen#verkaeufer` – diesen Abschnitt gibt es seit der neuen Kontoeinstellungen (PROJ-53) nicht mehr. Ebenso leitet `verkaeufer-werden/antrag/layout.tsx` Verkäufer:innen dorthin, und `wizard.tsx` nutzt die Adresse für „Speichern und beenden“. Der Knopftext sollte „Shop bearbeiten“ bzw. „Zu Mein Laden“ heißen.
- **Priority:** Fix before deployment
- **Behoben (2026-12-27):** Mails „Willkommen“, „Freigabe aufgehoben“ und „Wieder freigeschaltet“ haben jetzt den Knopf „Zu Mein Laden“ (`/mein-laden`). Wer schon verkauft und den Antrag öffnet, landet in „Mein Laden“. „Speichern und beenden“ im Antrag führt zur Startseite (dort geht es über „Verkäufer:in werden“ zurück zum Entwurf). Die Mail-Funktion `send-emails` muss dafür neu eingespielt werden.

#### BUG-3: Adress-Suche ohne Mengen-Limit
- **Severity:** Medium (Security)
- **Steps to Reproduce:**
  1. Angemeldet `/api/geocode` sehr oft hintereinander aufrufen
  2. Expected: Nach einigen Anfragen pro Minute wird gebremst
  3. Actual: Jede Anfrage geht an Nominatim weiter (Nutzungsregel: höchstens 1 Anfrage/Sekunde) – LOKALY könnte dort gesperrt werden
- **Priority:** Fix before deployment (betrifft PROJ-7)
- **Behoben (2026-12-27):** `/api/geocode` erlaubt je Konto 10 Suchen pro Minute und 60 pro Tag (sonst 429), schickt höchstens eine Anfrage pro Sekunde an Nominatim (sonst nach höchstens 5 s Wartezeit 503) und merkt sich Antworten einen Tag lang (auch „nicht gefunden“; Ausfälle nicht, sie antworten mit 502). Logik in `src/lib/geocode/limit.ts` mit Unit-Tests. Am laufenden Server nachgeprüft: 10 × 200, dann 429. Einschränkung: Die Grenzen liegen im Speicher des Server-Prozesses; auf Vercel gelten sie je laufender Instanz. Ein gemeinsamer Speicher (z. B. Upstash) kann das später ersetzen.

#### BUG-4: Ältere E2E-Tests passen nicht mehr zur neuen Oberfläche
- **Severity:** High (Sicherheitsnetz für bereits ausgelieferte Features PROJ-7 und PROJ-8 fehlt)
- **Betroffen:** 37 Tests in PROJ-2 (Anmelde-Knopf jetzt Ink statt Tealy – Entscheidung 2026-12-22; „Vorname“ jetzt in einem Unterbereich der Kontoeinstellungen), PROJ-5 (altes Aufklapp-Menü, Karte „Verkäufer:in werden“ in der alten Kontoseite), PROJ-6/PROJ-4 (Zeitüberschreitung bei der Zwei-Faktor-Einrichtung, allein bestanden), PROJ-7 (alte Übersicht `/konto/laden`, „Das fehlt noch zum Veröffentlichen“, alte Formulare) und PROJ-8 (Bereich „Verkauf“ der alten Übersicht)
- **Expected:** Die Tests prüfen die heutige Oberfläche
- **Actual:** Sie suchen alte Adressen und Texte; die Funktionen selbst wurden stichprobenartig im Browser geprüft und arbeiten
- **Priority:** Fix before deployment (Tests anpassen, keine App-Änderung)
- **Behoben (2026-12-27):** Tests von PROJ-2, 5, 6, 7 und 8 auf die heutige Oberfläche umgestellt (`/mein-laden/shop/<bereich>`, Karten links, Reiter Dein Shop/Services/Rechtliches, Seitenfelder, Kontoeinstellungen mit Unterbereichen, Menü als Seitenleiste). Ergebnisse einzeln mit Chrome, ein Test nach dem anderen: PROJ-2 21/21, PROJ-4 bestanden, PROJ-5/6 alle bestanden (1 `fixme`, siehe unten), PROJ-7 21/21, PROJ-8 9/10.
  - Beim Umstellen gefunden und in der App behoben (klein):
    - Menü blieb nach „Abmelden“ offen → schließt sich jetzt, sobald sich Anmeldung oder Modus ändern (`menu-panel.tsx`).
    - „Shop bearbeiten“ hatte keinen Hauptbereich für Screenreader → rechter Bereich ist jetzt `<main>` (`editor-shell.tsx`).
    - Wer den Antrag schon abgeschickt hat und später „Verkäufer:in werden“ antippt, sah wieder die Danke-Seite → jetzt Seite „Stand deines Antrags“ (`wizard.tsx`).
  - Offen, braucht Entscheidung: „Entwurf verwerfen“ hat seit PROJ-53 keinen Knopf mehr (Test steht auf `fixme`).
  - Offen, braucht Entscheidung: `/konto/einstellungen/zahlungen-und-auszahlungen` prüft die Händler-Rolle; Verkäufer:innen mit entzogener Freigabe sehen ihr Guthaben dort nicht.
  - Kein Testfehler: PROJ-8-Test „Admin-Startseite zeigt … DHL-Preise“ schlägt zu Recht fehl, weil DHL seit 24.12. beim nächtlichen Abruf mit 504 antwortet (Hinweis „nicht aktuell“ ab 2 Tagen).
  - Hinweis: Einzelne Läufe hingen gelegentlich minutenlang beim ersten Test und bestanden bei Wiederholung (vermutlich hängende Verbindung zum Testprojekt). Mehrere Tests gleichzeitig (3 Worker) verstärken das; E2E-Läufe deshalb mit `--workers=1`.

### Summary
- **Acceptance Criteria:** 36/45 bestanden, 2 fehlgeschlagen (BUG-1, BUG-2), 7 nicht gebaut (Modus merken ×2, App ×5)
- **Bugs Found:** 4 (0 critical, 1 high, 3 medium, 0 low)
- **Security:** Ein Befund (BUG-3, Mengen-Limit), sonst bestanden
- **Production Ready:** NO (Stand 2026-12-26) → **YES für die Website (2026-12-27, Entscheidung der Gründerin/des Gründers)**
- **Offene Punkte (später nachbauen, nicht Teil der Web-Freigabe):** „Modus merken“ (2 Kriterien, braucht Freigabe zur Änderung des Anmelde-Ablaufs) und App-Teil (5 Kriterien)
- **Recommendation:** Erst BUG-1 bis BUG-4 beheben; danach App-Teil und – nach Freigabe – „Modus merken“
- **Stand 2026-12-27 (erneuter QA):** BUG-1 bis BUG-4 behoben, keine offenen Critical/High-Fehler. Web-Teil bereit; offen bleiben „Modus merken“ und der App-Teil (nicht gebaut).

## Deployment
**Umgebung:** Testumgebung (nur Website; App-Teil und „Modus merken“ noch nicht gebaut)
**Deployed:** 2026-12-28
**Shop:** https://test.lokaly.de/mein-laden
**Backend:** Supabase-Projekt „LOKALY Test“ (`qtmkqdovskvviccecucg`)
**Commit:** `da56a22` auf `main` (Vercel baut jeden Push auf `main` automatisch)

**Vor der Bereitstellung geprüft**
- `npm run build` ohne Fehler; `npm run lint` 0 Fehler (2 alte Warnungen).
- QA bestanden (Approved für die Website, 2026-12-27), keine Critical/High-Bugs.
- Keine Geheimnisse in den neuen Commits; keine neuen Umgebungsvariablen nötig.
- Migrationen `retire_highlight_barrierefrei` und `shop_location` im Testprojekt eingespielt; Edge Function `send-emails` (Version 10, Knopf „Zu Mein Laden“) bereitgestellt.
- Mitgeliefert: auch die PROJ-7-Änderungen (einklappbare Spalte, Seitenfeld bleibt beim Wechsel stehen) und das Limit der Adress-Suche (BUG-3).

**Nach der Bereitstellung geprüft**
- test.lokaly.de lädt; `/mein-laden` leitet ohne Anmeldung zur Anmeldung (`weiter=/mein-laden`).
- PROJ-52-E2E-Tests direkt gegen test.lokaly.de, Chrome und Mobile Safari: 36/36 bestanden. Testkonten danach gelöscht.

**Hinweise**
- Das Limit der Adress-Suche liegt im Speicher je Vercel-Instanz (siehe BUG-3); ein gemeinsamer Speicher kann es später ersetzen.
- Offen: „Modus merken“ (braucht Freigabe zur Änderung des Anmelde-Ablaufs), App-Teil, Entscheidung zu „Entwurf verwerfen“ und zum Guthaben nach entzogener Freigabe.
