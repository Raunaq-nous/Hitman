# Design system: The field at night

Every screen is a mown field at night. Choices and rankings are **lanes** on it. **The red ball is always you**: it marks your call, your place, your confidence and where you stopped the match. **Yellow only ever marks the better read**, or the place where a decision is made or graded. A new fan should be able to read any screen from those three rules.

## How it is built
- `.on-field` gives a block the night palette in either theme: page headers, tickets, verdicts, lanes, navigation, footer, scoreboards.
- Everything else sits on paper (light) or deep turf (dark). Square edges, thin rules, no gradients except the mown lanes, no glass, no glow.
- `PageHead` (`src/ui/field/PageHead.tsx`) opens every page with one picture from `public/field`, the title and what you need first.
- `Ball` and `LaneResults` (`src/ui/field`) draw you and the graded options. Colour is never the only sign: the ball, a label or a word always says it too.
- Share images use `OgCard` (`src/ui/ogCard.tsx`); the app icon is the ball on three lanes.

## Tokens (CSS variables; light and dark, in `src/ui/tokens.css`)
| Token | Hex | Use |
|---|---|---|
| `--grass` | #1F6B34 | Brand green: rules, filled bars |
| `--lane-1` `--lane-2` `--lane-3` | #1C6331 #237039 #195A2B | Mown lanes |
| `--chalk` | #F1F5E8 | Text and lines on grass |
| `--ball` / `--ball-seam` | #C22F3C / #F3E2BD | You |
| `--ink-night` | #07140D | Night: headers and dark background (never pure black) |
| `--snow` | #F6F5EA | Light background |
| `--ink` | #10291C | Text on light |
| `--opener` | #1E9A55 | The Opener |
| `--closer` | #E06A10 | The Closer |
| `--architect` | #2C58D4 | The Architect |
| `--professor` | #7540CC | The Professor |
| `--iceman` | #1F8FC4 | The Iceman |
| `--call` | #FFD23F | The better read, and where a decision is made or graded |
| `--receipt` | #A3B3A0 light, #5D7A63 dark | Receipt rules |
| `--brick` | #A92A36 light, #FF9A8C dark (contrast checked) | Errors and losses (never pure red) |
Rules: no pure black or pure red; one hero colour (call yellow); each persona owns its colour; all text meets WCAG AA contrast in both themes.

## Pictures
Eighteen photographs in `public/field`, made for this product in Figma: one stadium, one light, one red ball. They are decorative (empty alt text) and never stand in for a real match, ground or person. A new page reuses one of them or adds one in the same light.

## Type (self-hosted via fontsource)
Archivo at a medium weight with tight tracking for headings, numerals and UI, in sentence case; Literata for long reading; JetBrains Mono for receipts only. Tabular numerals for all scores and ratings.

## Components
Lanes (choices and graded results) · Ball (you) · Ticket (call card) · Stamp (“LOCKED”, “GRADED”, “CLASSIFIED”) · Receipt and Receipt Drawer · Leverage Meter · Swing Seismograph (WP chart with counterfactual ghost) · Timing Tower (leaderboard, your row on grass) · XI field (team builder) · Persona Chip · Pictograms (original, on one grid) · Data-state badge · Stream-Delay Honesty Badge · Split-flap language toggle · Share card.

## The twelve screens
1 Ticket Call · 2 Swing Seismograph · 3 Receipt Drawer · 4 Timing-Tower League · 5 Dossier Reveal · 6 Pictogram Onboarding · 7 Counterfactual Ghost (in Review) · 8 Leverage Meter · 9 Persona Switchboard · 10 “Called it” share cards · 11 Split-flap language toggle · 12 Stream-Delay Honesty Badge.

## Motion and accessibility
Motion explains state changes (lock, reveal, rank change) and respects `prefers-reduced-motion`. Every interactive element is keyboard reachable with a visible focus ring. Automated axe checks run in e2e. Mobile-first (390 px) and desktop (1280 px) screenshots are evidence for every UI feature.

## Inspiration (study, don’t copy)
The Lando Norris site by OFF+BRAND (motion with restraint), Munich ’72 pictograms and grid, F1 timing-tower graphics, editorial sports magazines (MUNDIAL, Racquet), The Pudding (explanatory visuals), Linear (calm hierarchy), Spotify Wrapped and Strava Year in Sport (personal recaps). See `docs/research/` for the dossier.
