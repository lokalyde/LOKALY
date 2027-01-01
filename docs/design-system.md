<!--
  LOKALY Design System — Quelle: DESIGN.md (vom Projektinhaber bereitgestellt)
  Gilt für Web (Next.js) UND Mobile App (Expo). Der /frontend-Skill liest diese Datei.

  Projekt-Hinweise:
  - Schriftdateien liegen in assets/fonts/LokalySans/
      WEB/  → .woff  für die Web-App (Gewichte 400, 500, 600, 700, 900)
      TTF/  → .ttf   für die Expo-App
      WEB/lokaly-sans.css → fertige @font-face-Definitionen
  - Logos liegen in assets/logos/ (SVG):
      lokaly-black.svg (Ink #222222), lokaly-teal.svg (Tealy #00626d),
      lokaly-white.svg (für dunkle/Tealy-Flächen)
      Tealy #00626d ist verbindlich; das Teal-Logo wurde darauf angepasst.
  - Die UI-Sprache ist Deutsch. Englische Beispiel-Labels unten (z. B. "All, Products,
    Makers, Shops", "Start selling", "What/Where/How") sind sinngemäß zu übersetzen.
  - Buttons: ENTSCHIEDEN (2026-12-08, Projektinhaber) → Text-Buttons haben 8px Radius
    (wie Eingabefelder). 9999px bleibt nur für Suchleiste, Badges, Avatare und runde
    Icon-Knöpfe. Die Angabe „buttons: 9999px“ in der Radius-Tabelle gilt nicht.
  - Leitbild: ENTSCHIEDEN (2026-12-09, Projektinhaber) → Gestaltung und Bewegung orientieren
    sich an der aktuellen Airbnb-Website (Muster, nicht Marke). Details im Abschnitt
    „Leitbild Airbnb: Interaktion und Bewegung“ weiter unten. Bei Widerspruch gilt dieser
    Abschnitt vor älteren Angaben in dieser Datei.
-->

# LOKALY — Style Reference
> Quiet white market hall with one deep-teal signpost

**Theme:** light

Source measurements are normalized; roles and recommendations are interpreted. Font summary lists are independent, not paired by position. HTML examples are reconstructions, not source components.

LOKALY operates on a white-canvas, photograph-first vocabulary: nearly every screen is a quiet monochrome frame that lets full-bleed imagery of local products, makers and shops carry the experience, with a single saturated deep-teal accent (Tealy) as the only chromatic punctuation for action. Typography is set in the custom geometric sans Lokaly Sans at mostly small, confident sizes — 14px body, 16px UI, 22–28px section titles — with tight negative tracking and generous line-height that keeps dense product cards readable. The interface is flat, borderless, and rounded: 12–14px radii on cards and controls, pill-shaped circular buttons, and soft layered shadows only for elevated overlays like the search bar. Everything else — cards, list items, links — relies on whitespace and hairlines rather than chrome.

## Tokens — Colors

| Name | Value | Token | Role |
|------|-------|-------|------|
| Tealy | `#00626d` | `--color-tealy` | Brand and action color: logo, search submit, active wishlist hearts, and the one primary action per surface. White text on Tealy passes WCAG AA for all sizes |
| Tealy Light | `#2a9eab` | `--color-tealy-light` | Lighter companion of Tealy for hover/focus states of the brand accent, icons, marks and small graphic details. Not for body-size white text (contrast too low) |
| Tealy Gradient | `linear-gradient(100deg, #2a9eab 0%, #00626d 100%)` | `--gradient-tealy` | Brand moments only — logo tile, onboarding and promo banners. Never on buttons, text or cards |
| Ink | `#222222` | `--color-ink` | Primary text, body copy, headings, icon strokes, and inverse backgrounds — a near-black neutral that anchors the entire achromatic system |
| Pebble | `#6a6a6a` | `--color-pebble` | Secondary text, muted labels, helper copy, disabled icon fills, and subdued metadata beneath card titles |
| Mist | `#c1c1c1` | `--color-mist` | Disabled text, placeholder text in inputs, and muted icon strokes where state de-emphasis is required |
| Linen | `#ebebeb` | `--color-linen` | Hairline borders, input underlines, dividers between list rows, and subtle separator lines |
| Ash | `#dddddd` | `--color-ash` | Card surface backgrounds for muted containers, skeleton placeholders, and disabled card states |
| Paper | `#f7f7f7` | `--color-paper` | Page canvas background, footer surface, and hover state for interactive surfaces — the soft off-white that sets the page apart from pure white cards |
| Snow | `#ffffff` | `--color-snow` | Elevated card surfaces, input fields, modals, and the primary surface against the off-white canvas |

## Tokens — Typography

### Lokaly Sans — Custom geometric sans for LOKALY. Body at 14px/400 carries most content; UI labels at 16px/500; section headings step up through 20px/600, 22px/500 with tight -0.02em tracking, and 28px/700 for page-level titles. Negative tracking tightens as size increases, a hallmark of geometric sans at display sizes. · `--font-lokaly-sans`
- **Substitute:** Figtree
- **Weights:** 400, 500, 600, 700
- **Sizes:** 11px, 12px, 13px, 14px, 16px, 20px, 21px, 22px, 28px
- **Line height:** 1.18–1.43
- **Letter spacing:** Display 22px: -0.0200em; body 20px: -0.0090em; all other sizes: normal
- **Role:** Custom geometric sans for LOKALY. Body at 14px/400 carries most content; UI labels at 16px/500; section headings step up through 20px/600, 22px/500 with tight -0.02em tracking, and 28px/700 for page-level titles. Negative tracking tightens as size increases, a hallmark of geometric sans at display sizes.

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing | Token |
|------|--------|--------|------|-------------|----------------|-------|
| caption | Lokaly Sans | — | 11px | 1.18 | 0px | `--text-caption` |
| ui | Lokaly Sans | — | 16px | 1.25 | 0px | `--text-ui` |
| subheading | Lokaly Sans | — | 20px | 1.2 | -0.18px | `--text-subheading` |
| heading-sm | Lokaly Sans | — | 22px | 1.18 | -0.44px | `--text-heading-sm` |
| heading | Lokaly Sans | — | 28px | 1.43 | 0px | `--text-heading` |

## Tokens — Spacing & Shapes

**Base unit:** 4px

**Density:** compact

### Spacing Scale

| Name | Value | Token |
|------|-------|-------|
| 4 | 4px | `--spacing-4` |
| 8 | 8px | `--spacing-8` |
| 12 | 12px | `--spacing-12` |
| 16 | 16px | `--spacing-16` |
| 20 | 20px | `--spacing-20` |
| 24 | 24px | `--spacing-24` |
| 28 | 28px | `--spacing-28` |
| 32 | 32px | `--spacing-32` |
| 40 | 40px | `--spacing-40` |
| 44 | 44px | `--spacing-44` |
| 48 | 48px | `--spacing-48` |

### Border Radius

| Element | Value |
|---------|-------|
| cards | 12px |
| badges | 9999px |
| inputs | 8px |
| avatars | 9999px |
| buttons | 9999px |
| search-bar | 9999px |

### Shadows

| Name | Value | Token |
|------|-------|-------|
| subtle | `rgba(0, 0, 0, 0.02) 0px 0px 0px 1px, rgba(0, 0, 0, 0.04) ...` | `--shadow-subtle` |

### Layout

- **Page max-width:** 1440px
- **Section gap:** 48px
- **Card padding:** 12px
- **Element gap:** 12px

## Components

### Search Bar (Floating Capsule)
**Role:** Primary global search input — the signature element of the homepage

Full-width rounded capsule (border-radius: 9999px), white surface (#ffffff), three segmented fields (What, Where, How) separated by vertical dividers, 16px/500 labels with 14px/400 placeholder text in #6a6a6a. Surrounded by a layered shadow stack at 0/2/4/8px with decreasing opacity. Right-aligned circular submit button in Tealy (#00626d), 48px diameter, white search icon, Tealy Light (#2a9eab) hover state. Container max-width approximately 880px, centered.

### Product Listing Card
**Role:** Repeating content card in horizontal scroll rows (products, makers, shops)

Rounded container at 12–14px radius, no border, white or transparent background. Image area is the full card width at roughly 1:1 aspect with 12px radius, with the heart wishlist icon in the top-right corner. Title below in 14px/500 #222222, truncated to one line. Metadata line (maker or shop, distance) in 14px/400 #6a6a6a. Price line in 14px/400 #222222 with the price in 14px/600 #222222. No padding between image and text — they share a 12px gutter.

### Local Badge
**Role:** Trust badge overlay on product images (e.g. "Local favorite", "From the region")

Small white pill (border-radius: 9999px), white #ffffff background, 12px/600 text in #222222, positioned in the top-left of product card images. Padding approximately 6px 12px. Subtle shadow to separate from the photograph.

### Wishlist Heart Button
**Role:** Save/favorite toggle on listing cards

Circular transparent button (border-radius: 9999px), no background fill, positioned absolute top-right of card image. Heart icon stroke in white when inactive, fill in Tealy (#00626d) with a white 1.5px stroke when active, so it stays visible on dark photos. 48px touch target, icon centered at approximately 20px.

### Top Navigation Bar
**Role:** Primary site navigation

Fixed top bar on white background, 80px height. Left: LOKALY logo in Tealy (#00626d). Center: tab navigation (All, Products, Makers, Shops) with icon + label pairs in 16px/500, active tab underlined with a 2px black (#222222) bar, inactive tabs in #6a6a6a. Right: 'Start selling' link in 14px/500 #222222, language globe icon, and hamburger menu button (circular, 40px, #f7f7f7 background).

### Circular Nav Button
**Role:** Icon-only navigation control for category tabs

Perfectly round button (border-radius: 9999px), 40px diameter, #f7f7f7 background. Icon stroke in #222222 at 16px. Hover lifts to #ebebeb. Used for the hamburger menu and language selector in the top-right.

### Pill Navigation Tab
**Role:** Category selection tab in top nav

Pill-shaped tab with icon + label, active state shows a 2px black underline beneath the icon. Inactive text in #6a6a6a, active in #222222. 16px/500. No background fill — sits directly on white.

### Section Title with Arrow
**Role:** Row heading for horizontal scroll sections

Title in 22px/500 #222222 with tight -0.02em tracking, followed by a right-pointing arrow icon in #222222 at the same baseline. No underline, no decoration — the arrow implies navigability. Right-aligned carousel arrows in circular 40px buttons with #f7f7f7 background and #222222 chevron.

### Carousel Arrow Button
**Role:** Horizontal scroll navigation for listing rows

Circular 32px button, white #ffffff background with subtle shadow, positioned vertically centered on the row. Chevron icon stroke in #222222. Disabled state: #c1c1c1 chevron, reduced opacity.

### Ghost Outline Button
**Role:** Secondary action button

Transparent background, 1px solid #222222 border, #222222 text, border-radius: 8px, padding 0px 16px. 14px/500. No shadow. Hover: #f7f7f7 background fill.

### Filled Inverse Button
**Role:** Primary non-brand action button

Solid #222222 background, white #ffffff text, border-radius: 8px, padding 0px 16px. 14px/500. Used where Tealy would be too loud for the action hierarchy.

### Category Icon Button
**Role:** Grid icon for browse-by-category navigation

Square or rectangular button (border-radius: 8px) with icon centered above label. Icon in #222222 at 24px, label in 12px/400 #6a6a6a. Transparent background. No border.

### Footer Column Link
**Role:** Secondary site links in footer

14px/400 text in #6a6a6a, no underline, no padding. Hover: text color shifts to #222222. Arranged in multi-column grid with 12px row gap. Column headers in 14px/600 #222222.

### Social Icon Link
**Role:** Brand social links in footer

Circular icon-only button (border-radius: 9999px), 32px, transparent background, icon stroke or fill in #222222. Inline horizontal row in footer.

### Language/Currency Selector
**Role:** Locale controls in footer

Inline text + icon pair, 14px/500 #222222, globe icon to the left. No background, no border. Sits between the copyright text and social icons at the very bottom of the page.

## Do's and Don'ts

### Do
- Set body text at 14px/400 in Ink (#222222) with 1.43 line-height — this is the content backbone.
- Use Tealy (#00626d) exclusively for the brand logo, search submit, active wishlist hearts, and one primary action per surface. Use Tealy Light (#2a9eab) only for its hover/focus states and small graphic details.
- Give all product card images a 12px border-radius and let them fill the card edge — no padding between image and text below.
- Use border-radius: 9999px for the search bar, pill buttons, wishlist hearts, and circular icon buttons. Use 12px for listing cards and 8px for ghost buttons.
- Set section headings at 22px/500 with -0.0200em letter-spacing — the tight tracking is a geometric-sans signature at that size.
- Place the page canvas at Paper (#f7f7f7) and cards at Snow (#ffffff) so elevation reads through value contrast, not just shadow.
- Keep product imagery full-bleed within its card frame — no margins, no decorative borders around photographs.

### Don't
- Don't introduce additional accent colors beyond the Tealy family — the near-zero colorfulness of the interface is deliberate; every additional hue dilutes the brand.
- Don't use the Tealy Gradient on buttons, text, icons or cards — it is reserved for brand moments.
- Don't put white body-size text on Tealy Light — use Tealy (#00626d) for any filled control with white text.
- Don't use shadows on listing cards. The visual system uses flat surfaces with whitespace, not elevation, to separate content.
- Don't set body text below 12px — the scale bottoms out at 11px for badges only.
- Don't round corners at inconsistent radii — the system has exactly two sizes for cards (12px and 14px) and full-pill (9999px) for interactive controls.
- Don't use borders on listing cards. Separation comes from the off-white canvas vs white card surface, not from lines.
- Don't apply Tealy to headings, body text or large backgrounds — it is an action color, not a brand paint color.
- Don't use bold (700) for body or metadata text — 700 is reserved for the 28px page titles and 21px card-titles emphasis; everything else is 400–600.

## Surfaces

| Level | Name | Value | Purpose |
|-------|------|-------|---------|
| 0 | Canvas | `#f7f7f7` | Page background — soft off-white that recedes behind all content |
| 1 | Card | `#ffffff` | Product listing cards, search inputs, navigation pills — the primary interactive surface |
| 2 | Muted Surface | `#dddddd` | Skeleton/placeholder card backgrounds and disabled card states |
| 3 | Inverse | `#222222` | Dark mode surfaces, inverse buttons, high-contrast overlays |

## Elevation

- **Search bar:** `0px 0px 0px 1px rgba(0,0,0,0.02), 0px 2px 6px 0px rgba(0,0,0,0.04), 0px 4px 8px 0px rgba(0,0,0,0.10)`
- **Elevated overlay (modal, popover):** `0 8px 28px rgba(0,0,0,0.28)`
- **Dialog-Karte über Bild (Anmelden):** `0 6px 28px rgba(0,0,0,0.14)`
- **Dropdown / menu:** `0 6px 20px rgba(0,0,0,0.2)`
- **Tooltip:** `0 2px 4px rgba(0,0,0,0.18)`

## Leitbild Airbnb: Interaktion und Bewegung

> ENTSCHIEDEN 2026-12-09 (Projektinhaber): Wir orientieren uns bei Aufbau, Formen und Bewegung an der aktuellen Airbnb-Website. Übernommen werden **Muster** (wie sich etwas anfühlt und bewegt), **nicht die Marke**: kein Airbnb-Logo, keine Farbe „Rausch“/Pink, keine Airbnb-Schrift, keine Airbnb-Illustrationen oder -Texte. Farben, Schrift und Logo bleiben LOKALY (Tealy, Lokaly Sans).

### Grundsätze
- **Überschriften in Medium (500)**, nicht Semibold oder Bold – ENTSCHIEDEN 2026-12-09 (Projektinhaber). Gilt für Seitentitel, Leerzustände, Karten-Überschriften der Dialoge und Zwischenüberschriften. Fett (600) bleibt für kleine Beschriftungen wie Kachel-Titel, Links und Knöpfe.
- **Ruhig und weich:** Nichts springt. Was erscheint, blendet ein; was sich öffnet, gleitet auf; was die Größe ändert, wächst mit.
- **Kurz:** Übergänge dauern 150–400 ms. Länger wirkt träge.
- **Eine Bewegung pro Moment:** nie mehrere Elemente gleichzeitig wild animieren.
- **Barrierefrei:** Bei der Systemeinstellung „Bewegung reduzieren“ entfallen alle Animationen (Tailwind `motion-safe:` / `motion-reduce:`). Inhalte sind dann sofort da.

### Zeiten und Kurven
> **Wichtig (seit 2026-12-22):** Eigene Zeiten und Kurven für Übergänge immer als `[transition-duration:400ms]`, `[transition-delay:120ms]`, `[transition-timing-function:cubic-bezier(…)]` schreiben, **nie** als `duration-[…]`, `delay-[…]` oder `ease-[…]`. Seit `tailwindcss-animate` installiert ist, sind diese Kurzformen doppeldeutig, und Tailwind lässt sie stillschweigend weg (dann gelten 150 ms). Feste Stufen wie `duration-200` funktionieren weiter.

| Zweck | Dauer | Kurve | Tailwind |
|-------|-------|-------|----------|
| Farbe/Rahmen bei Hover und Fokus | 150 ms | ease-out | `transition-[…] duration-150` |
| Einblenden (Meldungen, Bilder, Seiteninhalt) | 250 ms | `cubic-bezier(0.2, 0, 0, 1)` | `animate-fade-in` |
| Karte/Dialog erscheint (8 px von unten, leicht wachsend) | 400 ms | `cubic-bezier(0.2, 0, 0, 1)` | `animate-rise-in` |
| Auf-/Zuklappen (Höhe + Deckkraft) | 250 / 200 ms | auf: `cubic-bezier(0.2, 0, 0, 1)`, zu: `cubic-bezier(0.4, 0, 1, 1)` | `animate-collapsible-down/-up` |
| Seitenwechsel (Überblenden, Karte gleitet auf neue Größe) | 250–350 ms | `cubic-bezier(0.2, 0, 0, 1)` | View Transitions (`@view-transition`) |
| Reiter-Linie gleitet zum neuen Reiter | 300 ms | `cubic-bezier(0.2, 0, 0, 1)` | `transition-[transform,width]` |
| Seitenleiste (Computer): Leiste samt Inhalt gleitet herein, Seite schiebt sich gleichzeitig weg | 500 ms | `cubic-bezier(0.4, 0, 0.2, 1)` (weich an und aus) | `[transition-duration:500ms]` |
| Handy/Tablet: Blatt von unten, zwei Drittel hoch, mit Griffleiste (Seitenleisten und alle Fenster gleich), leichter Schleier, Seite bleibt stehen | 500 ms (zu 400 ms) | `cubic-bezier(0.32, 0.72, 0, 1)` (schneller Start, weiches Ankommen) | `globals.css` (`data-sheet`) |
| Laden: Schleier + drei pulsierende Punkte | Schleier nach 150 ms, Punkte 1 s je Runde | ease-in-out | `animate-veil-in`, `animate-dot-pulse` (`LoadingDots`) |

### Muster
- **Dialog-Karte über Bild:** Anmelden und ähnliche Einzel-Aufgaben stehen in einer weißen Karte mittig über einem bildschirmfüllenden Foto mit leichtem weißem Schleier (ca. 40 %). Radius **32 px** (Handy 24 px), weicher Schatten `0 6px 28px rgba(0,0,0,0.14)`, Logo oben, große Überschrift in Medium (500), darunter höchstens ein kurzer Satz.
- **Feld mit Beschriftung im Feld (Floating Label):** Die Beschriftung steht groß im leeren Feld und rutscht beim Fokus oder sobald etwas drinsteht klein an den oberen Rand (150 ms). Feldhöhe 56 px, Radius 8 px, Rahmen Mist; im Fokus Rahmen Ink, optisch 2 px. Keine Platzhaltertexte zusätzlich zur Beschriftung. (Code: `floatingInput` / `floatingLabel` in `src/components/auth/styles.ts`.)
- **Haupt-Button:** ENTSCHIEDEN 2026-12-22 (Projektinhaber) → **keine Buttons in Tealy oder einer anderen Markenfarbe.** Der Haupt-Button einer Fläche ist Ink `#222222` mit weißer Schrift; beim Hover folgt ein sehr zarter heller Lichtschein dem Mauszeiger (Komponente `SpotlightButton`, Variante `brand`). Tealy bleibt für Logo, kleine Marken-Details und Kennzeichnungen.
- **„Fertig“-Buttons:** immer Ink `#222222`, **nie über die volle Breite**, sondern so breit wie ihr Inhalt (mit Mindestbreite), rechts in der Fußleiste.
- **Seitenleisten (Angaben-Listen, z. B. „Highlights hinzufügen“):** ENTSCHIEDEN 2026-12-22 → **kein dunkler Schleier.** Die ganze Leiste samt Inhalt gleitet in 500 ms weich an- und auslaufend (`cubic-bezier(0.4, 0, 0.2, 1)`, geändert 2026-12-22 für ein geschmeidigeres Gleiten) vom rechten Rand herein, **gleichzeitig** schiebt sich der Inhalt nach links, ohne Verzögerung (geändert 2026-12-22). Sie schiebt den Inhalt, statt ihn zu überdecken (Komponente `SidePanel` im Shop-Editor; die Kartenspalte klappt dabei weg). Auf dem Handy gleitet sie bildschirmfüllend von rechts herein. Mittige Fenster (Dialoge) behalten einen weichen Schleier (50 %).
- **Schließen-Kreuz:** ENTSCHIEDEN 2026-12-22 → rundes Feld 40 px **ohne Hintergrund**, beim Hover runder Hintergrund Paper `#F7F7F7`; mit Abstand zum Rand (in Fenstern 20 px). Gemeinsame Klasse `closeButtonClass` (`src/components/close-button.ts`).
- **Menü:** ENTSCHIEDEN 2026-12-22 → Seitenleiste von rechts (480 px, linke Ecken 32 px) über einem **hellen Schleier (25 %)**; große Überschrift (40 px, Handy 34 px), Glocke und Schließen oben rechts, Start-Karte in Paper mit 28 px Ecken. Wechsel zu „Benachrichtigungen“ mit den drei Punkten. Handy: Reiter „Menü“ ganz rechts in der unteren Leiste, Menü als Seite ohne Hereingleiten.
- **Erscheinen schwebender Elemente:** ENTSCHIEDEN 2026-12-22 → nur **zwei Arten**: sofort ohne Übergang (Aufklapp-Menüs, Auswahllisten, Popover, Tooltips, Abzeichen) oder **von unten hereingleiten** (Fenster/Dialoge 250 ms aus dem unteren Bildrand, Blätter und Hinweise von unten). Kein Einblenden, kein Zoomen. Ausnahme: Seitenleisten gleiten von rechts (Menü, Angaben-Listen). **Handy und Tablet im Hochformat (unter 1024 px), ENTSCHIEDEN 2026-12-22:** Seitenleisten (Angaben-Listen, Menü, Konto-Leisten) und alle übrigen schwebenden Elemente gleiten **von unten nach oben** herein und verhalten sich gleich: **Seitenleisten und schwebende Fenster unterscheiden sich hier in Aussehen und Verhalten nicht** (ENTSCHIEDEN 2026-12-22): alle (Angaben-Listen, Menü, Dialoge, Rückfragen, Foto-Upload) sind ein **Blatt, zwei Drittel des Bildschirms hoch** (28 px obere Ecken, oben eine **Griffleiste**: Herunterziehen um ein Viertel der Höhe oder kurzes Wischen schließt, sonst federt es zurück; Überschrift 24 px links, Schließen-Kreuz rechts, Schaltflächen unten; ab 1024 px keine Griffleiste), **leichter Schleier (25 %)**; die Seite dahinter **bleibt stehen** (das Absacken wurde am 2026-12-22 wieder gestrichen). Bewegung: 500 ms hinein, 400 ms hinaus, Kurve `cubic-bezier(0.32, 0.72, 0, 1)`. Komponente `SheetGrabber`. Markierung `data-sheet` am Fenster, Regeln in `globals.css`. Auswahllisten und Aufklapp-Menüs bleiben kleine Listen am Feld.
- **Reiter (Segment-Leiste):** ENTSCHIEDEN 2026-12-22 → graue, runde Leiste (`bg-paper`, 48 px hoch, volle Breite, gleich breite Reiter); der aktive Reiter ist eine reinweiße Pille mit weichem Schatten, die beim Wechsel mit leichtem Federn hinübergleitet (450 ms, Kurve `cubic-bezier(0.34,1.4,0.5,1)` mit kurzem Überschwingen, wie im HTML-Prototyp); die Karten darunter gleiten kurz von unten herein (250 ms). Die Leiste bleibt beim Scrollen oben stehen (Handy: direkt unter der Kopfzeile). Inaktive Schrift `pebble`, aktive `ink`. Erstes Einsatzgebiet: „Shop bearbeiten“ (Dein Shop · Services · Rechtliches). Basis: shadcn-Tabs. **3D-Umschalter (Startseite „Heute“, 2026-12-23, nach Referenzbild der Gründerin/des Gründers):** zwei getrennte runde Knöpfe ohne Symbol mit 12 px Abstand; der nicht gewählte steht hervor (weiß, weicher Schlagschatten, helle Oberkante, leicht schattierte Unterkante), der gewählte ist eingedrückt (hellgrau, Innenschatten von oben, helle Kante unten, minimal kleiner). Wechsel 350 ms mit leichter Feder `cubic-bezier(0.34,1.25,0.5,1)`. 44 px hoch; alle Kanten leicht weichgezeichnet, der eingedrückte Knopf geht mit einem feinen Schatten außen in die Fläche über (Schattenwerte am Referenzbild nachgemessen). Dieselben 3D-Kanten (2026-12-23, `src/components/three-d.ts`): Reiter von „Shop bearbeiten“ = eingelassene Leiste + erhabene, weiter gleitende Pille (nicht eindrückbar); Karten „Deine nächsten Schritte“ erhaben (nicht eindrückbar, beim Überfahren hebt sich die Karte 2 px).
- **Filter-Pillen in Seitenleisten:** ENTSCHIEDEN 2026-12-22 → oben umbrechend (z. B. zwei Reihen); beim Scrollen der Liste gleiten sie weich (320 ms) in **eine Reihe**, waagerecht scrollbar ohne sichtbaren Balken, mit Ausblenden nach rechts (`PillFilter`, `ScrollRow`). Sie stehen fest über der Liste; die Liste scrollt nie darunter durch (eine feine Linie erscheint, sobald gescrollt wird).
- **Auswahl-Listen in Seitenleisten:** eine Spalte, Symbol links, Name daneben, rechts ein runder „+“-Kreis, der zum schwarzen Haken wird (Highlights, Gewerk; Haupt-Gewerk mit schwarzer Pille „Haupt“).
- **Eckenradien schwebender Elemente:** Fenster/Dialoge 32 px (Handy 28 px), Blätter von unten 28 px oben, Menüs und Aufklapplisten 16 px mit 8 px Innenabstand.
- **Eingabefelder:** weißer Hintergrund (nie grau), großzügiger Innenabstand (einzeilig 60 px hoch, 20 px links/rechts; Textfelder 20 px/16 px), Radius 8 px.
- **Bereich wechseln:** Beim Klick auf einen anderen Bereich zeigt der rechte, wechselnde Teil sofort die drei pulsierenden Punkte (mindestens ca. 0,45 s), dann blendet der neue Inhalt ein.
- **Druck-Effekt:** Alle Buttons geben beim Klicken nach (auf 98 % verkleinern, 150 ms), wie bei Airbnb. Ist im shadcn-Button für alle Varianten eingebaut.
- **Code-Eingabe:** 6-stellige Codes in einem großen Feld mit mittigen, weit gesetzten Ziffern; der Code wird bei 6 Ziffern automatisch abgeschickt, der Button bleibt als Alternative. **Shop (Kund:innen und Verkäufer:innen):** ENTSCHIEDEN 2026-12-14 (Projektinhaber) → sechs einzelne Kästchen (shadcn `input-otp`, Komponente `TotpCodeField`); der Cursor springt nach jeder Ziffer weiter, Einfügen füllt alle Kästchen, nach der letzten Ziffer wird beim Anmelden und Einrichten automatisch abgeschickt. Beim Ausschalten der Zwei-Faktor-Anmeldung bleibt der Klick auf „Ausschalten“ nötig. Das Admin-Panel nutzt weiterhin das eine große Feld.
- **Schritte statt Textwüste:** Abläufe mit mehreren Schritten als nummerierte Liste (Zahl im zarten Tealy-Kreis, Zwischenüberschrift in Medium, ein kurzer Satz).
- **Selten Gebrauchtes einklappen:** z. B. „Scannen klappt nicht? Schlüssel anzeigen“, gleitet weich auf.
- **Laden:** Graue Platzhalter (Skeleton) in der Form des späteren Inhalts; der Inhalt blendet dann ein. Keine kreisenden Ladesymbole für ganze Bereiche.
- **Fehler und Hinweise** blenden ein, statt hart zu erscheinen; nach einem falschen Code wird das Feld geleert und der Cursor steht wieder darin.

### Nebenseiten und Arbeitsbereiche (Hilfe-Center, Konto, Händler- und Admin-Bereich)
Vorbild: Airbnb-Gastgeber-Bereich („Heute“, „Kalender“), Hilfe-Center, Kontoeinstellungen. Referenz: Bildschirmaufnahme des Gründers vom 2026-12-09.
- **Nur weißer Seitenhintergrund** (Snow `#ffffff`). Grau nur für runde Knöpfe/Pillen (Cloud `#f2f2f2`, Hover Linen) und für ein schmales Hinweis-Band oben (Paper), wenn es Aufgaben gibt.
- **Kopfzeile:** 80 px hoch, weiß, **ohne** Linie. Seitenränder 24 px (Handy) / 40 px (ab Tablet). Links Logo (104 px breit) plus Bereichsname („Admin“). Reiter **exakt mittig**. Rechts: Textlink zum Wechseln (z. B. „Zu lokaly.de“, 14 px/600), runder Avatar (40 px, Tealy 10 % mit Tealy-Buchstabe), runder grauer Menü-Knopf (40 px, Cloud, Hover Linen).
- **Reiter:** 15 px/500, Abstand 28 px. Inaktiv Pebble, **Hover: Text wird Ink** (kein Hintergrund). Aktiv Ink mit 2 px schwarzer Linie in Textbreite darunter. **Nach dem Klick gleitet die Linie** zum neuen Reiter (300 ms, `cubic-bezier(0.2, 0, 0, 1)`), sofort beim Klick, nicht erst wenn die Seite da ist. Höchstens Start + 4 Bereiche + ein Abschluss-Reiter; weitere Bereiche stehen im Menü. Auf dem Handy wischbare Reiterzeile unter der Kopfzeile.
- **Menü:** 12 px Radius, Schatten `0 6px 20px rgba(0,0,0,0.2)`, Einträge 14 px mit 12/16 px Innenabstand.
- **Seitenwechsel und Laden:** Der alte Inhalt verschwindet, die ganze Seite wird blass (weißer Schleier 60 %) und **drei Punkte pulsieren** in der Mitte (`LoadingDots`). Der Schleier erscheint erst nach 150 ms, damit schnelle Seiten nicht flackern; danach blendet die neue Seite ein. Auch Buttons zeigen beim Laden die drei Punkte statt ihres Textes.
- **Seitentitel:** links, 40 px/500, Laufweite −0.03em (Handy 32 px). Steuerelemente (Filter, Ansicht) stehen in derselben Zeile rechts.
- **Filter als graue Pillen:** 40 px hoch, Cloud, 14 px/600, Hover Linen; gesetzter Filter dunkel (Ink, weißer Text). Filter wirken **sofort** (kein „Filtern“-Knopf); „Zurücksetzen“ erscheint als unterstrichener Textlink, sobald ein Filter gesetzt ist.
- **Leerzustand:** auf Weiß, mittig. Großes Symbol in einem zarten Kreis (Paper, 80–112 px), Titel in Medium (26–32 px/500), darunter 16–18 px Pebble, schmal (max. ca. 370 px), optional ein grauer Knopf (Cloud, 8 px Radius, 16 px/600).
- **Aufgaben-/Hinweiskarten:** weiß, 12 px Radius, sehr weicher Schatten `0 2px 10px rgba(0,0,0,0.08)`, links ein Symbol-Kästchen (Paper, 64 px) mit schwarzem Zähler-Kreis oben links, rechts kleine graue Zeile (Bereich), fetter Titel, farbige Statuszeile. Sie stehen nebeneinander in einem schmalen Paper-Band ganz oben.
- **Status in Listen (Produkte):** ENTSCHIEDEN 2027-01-01 → farbiger Punkt (10 px) vor dem Wort, ohne Pille, wie die Status-Spalte bei Airbnb: Online grün `#008a05`, Bereit Tealy, Entwurf orange `#e07912`, Ausverkauft rot (destructive), Ausgeblendet grau `#b0b0b0`. Auf Foto-Kacheln sitzt der Punkt in der hellen Pille. Ersetzt die Pille ohne Punkt vom 2026-12-31.
- **Tabellen:** ohne Kasten und Hintergrund, Spaltenköpfe Pebble 14 px/500, nur feine Linen-Trennlinien.

### Don't
- Keine Airbnb-Markenelemente (Logo, Pink/Rausch, Airbnb-Schrift, Illustrationen, Texte) übernehmen.
- Keine federnden oder wackelnden Animationen, kein Aufblitzen, keine Animation länger als 400 ms.
- Keine Bewegung, die Inhalte verdeckt oder das Lesen verzögert.

## Imagery

Photography dominates the visual system — full-bleed images of local products, makers at work and shop fronts are the primary content type. All photographs are warm, well-lit and honest, treated with natural color grading (no heavy filters or duotones). Images are tightly cropped at 1:1 aspect ratio for listing cards, filling the card edge with no margin. Icons throughout the interface are outlined, monochrome (#222222 stroke, ~16–20px), used sparingly for navigation categories and UI controls. The logo (Tealy, optionally on the Tealy Gradient) is the only colored graphic element. No illustrations, no 3D renders, no abstract graphics — the visual language is pure photography + minimal monochrome iconography on a soft white canvas.

## Layout

Full-bleed layout — content stretches edge to edge within the viewport up to the 1440px max-width, with internal horizontal padding of approximately 40px on each side at desktop. The hero is the floating search capsule centered on a quiet white canvas with no hero image or headline — the search bar IS the hero. Below the search, the page flows into vertically stacked horizontal-scroll sections (e.g. Popular near you, New makers, Shops in your town, Seasonal picks), each at roughly 320px tall, separated by 48px vertical gaps. Each section uses a 7-up card grid with horizontal overflow and arrow navigation. The footer is a 3-column link grid on #f7f7f7 background, followed by a bottom bar with copyright, language/currency, and social icons. Navigation is a fixed top bar with centered tab navigation and right-aligned utility controls.

## Agent Prompt Guide

**Quick Color Reference:**
text: #222222 (Ink) · background: #ffffff (Snow) / #f7f7f7 (Paper) · border: #ebebeb (Linen) · muted text: #6a6a6a (Pebble) · accent / primary action: #00626d (Tealy) · accent hover: #2a9eab (Tealy Light) · brand gradient: #2a9eab → #00626d

**3–5 Example Component Prompts:**

1. **Create the search bar capsule:** Full-width white capsule, border-radius: 9999px, max-width 880px, centered on #f7f7f7 canvas. Three fields side by side: 'What' label at 16px/500 #222222 with placeholder 'Search products or makers' at 14px/400 #6a6a6a, 'Where' label at 16px/500 #222222 with 'Add location' at 14px/400 #6a6a6a, 'How' label at 16px/500 #222222 with 'Pickup or delivery' at 14px/400 #6a6a6a. Right end: circular submit button 48px diameter, #00626d (Tealy) background, white search icon, hover #2a9eab. Shadow: 0px 0px 0px 1px rgba(0,0,0,0.02), 0px 2px 6px rgba(0,0,0,0.04), 0px 4px 8px rgba(0,0,0,0.10).

2. **Create a product listing card:** Card with no border, no shadow, white background. Image at top, 1:1 aspect, 12px border-radius, filling the card width. White 'Local favorite' pill badge in top-left (border-radius: 9999px, 12px/600 #222222, padding 6px 12px). Transparent circular wishlist button in top-right (48px, heart icon stroke white, fill #00626d when active). Below image: product name at 14px/500 #222222 truncated to one line, then metadata at 14px/400 #6a6a6a (e.g. 'Hofkäserei Müller · 2.4 km'), then price at 14px/400 #222222 with amount in 14px/600 #222222 and a star icon + rating at 14px/400 #222222.

3. **Create the top navigation bar:** Fixed header, 80px tall, white background. Left: LOKALY logo in #00626d (Tealy). Center: four pill tabs — All, Products, Makers, Shops — each with a 24px outlined icon above 12px/400 label. Active tab: #222222 text with 2px #222222 underline beneath icon. Inactive: #6a6a6a text. Right: 'Start selling' text link at 14px/500 #222222, then a circular globe icon button (40px, #f7f7f7 background, #222222 icon), then a circular hamburger menu button (40px, #f7f7f7 background, #222222 icon).

4. **Create a section title with carousel arrows:** Section title at left in 22px/500 #222222 with -0.0200em tracking, followed by a right-pointing arrow icon in #222222 at the same baseline. Right side: two circular arrow buttons (32px, white #ffffff background, subtle shadow), left chevron and right chevron in #222222, vertically centered on the row height.

5. **Create a footer link column:** Three-column grid of links on #f7f7f7 background. Each column starts with a header at 14px/600 #222222, followed by 6–8 links at 14px/400 #6a6a6a with 12px row spacing. Hover state: links transition to #222222. No underlines anywhere.

## Similar Brands

- **Etsy** — Same maker-first, image-led product cards in a light canvas, but Etsy uses an orange accent instead of teal
- **Too Good To Go** — Same local, distance-based discovery with a deep-teal brand color
- **Airbnb** — Same white-canvas, photograph-first card rows and floating search capsule. Leitbild für Interaktion und Bewegung, siehe „Leitbild Airbnb: Interaktion und Bewegung“
- **Linear** — Same near-monochrome UI philosophy with one saturated accent color and geometric sans typography, though Linear is darker

## Quick Start

### CSS Custom Properties

```css
:root {
  /* Colors */
  --color-tealy: #00626d;
  --color-tealy-light: #2a9eab;
  --gradient-tealy: linear-gradient(100deg, #2a9eab 0%, #00626d 100%);
  --color-ink: #222222;
  --color-pebble: #6a6a6a;
  --color-mist: #c1c1c1;
  --color-linen: #ebebeb;
  --color-ash: #dddddd;
  --color-paper: #f7f7f7;
  --color-snow: #ffffff;

  /* Typography — Font Families */
  --font-lokaly-sans: 'Lokaly Sans', 'Figtree', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-caption: 11px;
  --leading-caption: 1.18;
  --tracking-caption: 0px;
  --text-ui: 16px;
  --leading-ui: 1.25;
  --tracking-ui: 0px;
  --text-subheading: 20px;
  --leading-subheading: 1.2;
  --tracking-subheading: -0.18px;
  --text-heading-sm: 22px;
  --leading-heading-sm: 1.18;
  --tracking-heading-sm: -0.44px;
  --text-heading: 28px;
  --leading-heading: 1.43;
  --tracking-heading: 0px;

  /* Typography — Weights */
  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;

  /* Spacing */
  --spacing-unit: 4px;
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-32: 32px;
  --spacing-40: 40px;
  --spacing-44: 44px;
  --spacing-48: 48px;

  /* Layout */
  --page-max-width: 1440px;
  --section-gap: 48px;
  --card-padding: 12px;
  --element-gap: 12px;

  /* Border Radius */
  --radius-sm: 1.5px;
  --radius-md: 4px;
  --radius-lg: 8px;
  --radius-xl: 14px;
  --radius-2xl: 20px;
  --radius-3xl: 32px;
  --radius-full: 50px;
  --radius-full-2: 100px;
  --radius-full-3: 9999px;

  /* Named Radii */
  --radius-cards: 12px;
  --radius-badges: 9999px;
  --radius-inputs: 8px;
  --radius-avatars: 9999px;
  --radius-buttons: 9999px;
  --radius-search-bar: 9999px;

  /* Shadows */
  --shadow-subtle: rgba(0, 0, 0, 0.02) 0px 0px 0px 1px, rgba(0, 0, 0, 0.04) 0px 2px 6px 0px, rgba(0, 0, 0, 0.1) 0px 4px 8px 0px;

  /* Surfaces */
  --surface-canvas: #f7f7f7;
  --surface-card: #ffffff;
  --surface-muted-surface: #dddddd;
  --surface-inverse: #222222;
}
```

### Tailwind v4

```css
@theme {
  /* Colors */
  --color-tealy: #00626d;
  --color-tealy-light: #2a9eab;
  --color-ink: #222222;
  --color-pebble: #6a6a6a;
  --color-mist: #c1c1c1;
  --color-linen: #ebebeb;
  --color-ash: #dddddd;
  --color-paper: #f7f7f7;
  --color-snow: #ffffff;

  /* Typography */
  --font-lokaly-sans: 'Lokaly Sans', 'Figtree', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-caption: 11px;
  --leading-caption: 1.18;
  --tracking-caption: 0px;
  --text-ui: 16px;
  --leading-ui: 1.25;
  --tracking-ui: 0px;
  --text-subheading: 20px;
  --leading-subheading: 1.2;
  --tracking-subheading: -0.18px;
  --text-heading-sm: 22px;
  --leading-heading-sm: 1.18;
  --tracking-heading-sm: -0.44px;
  --text-heading: 28px;
  --leading-heading: 1.43;
  --tracking-heading: 0px;

  /* Spacing */
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-32: 32px;
  --spacing-40: 40px;
  --spacing-44: 44px;
  --spacing-48: 48px;

  /* Border Radius */
  --radius-sm: 1.5px;
  --radius-md: 4px;
  --radius-lg: 8px;
  --radius-xl: 14px;
  --radius-2xl: 20px;
  --radius-3xl: 32px;
  --radius-full: 50px;
  --radius-full-2: 100px;
  --radius-full-3: 9999px;

  /* Shadows */
  --shadow-subtle: rgba(0, 0, 0, 0.02) 0px 0px 0px 1px, rgba(0, 0, 0, 0.04) 0px 2px 6px 0px, rgba(0, 0, 0, 0.1) 0px 4px 8px 0px;
}

/* Gradient (Tailwind has no gradient theme namespace — use as a utility) */
@utility bg-tealy-gradient {
  background-image: linear-gradient(100deg, #2a9eab 0%, #00626d 100%);
}
```
