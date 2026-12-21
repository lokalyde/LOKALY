# PROJ-52: Verkäufer-Startseite mit Menü

## Status: Architected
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

## QA Test Results
_To be added by /qa_

## Deployment
_To be added by /deploy_
