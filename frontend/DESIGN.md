# Dashboard design: the survey sheet

The dashboard is an instrument for a flood control room, not a SaaS app. It is drawn like a
Survey of India topographic sheet: one sheet divided by hairline rules into numbered regions,
a title block, a neatline around the map, and the readings of a staff gauge and a rain-gauge
chart recorder. Ward engineers and traffic police glance at it between phone calls during a
storm, so it has to read in two seconds, and it must never look playful.

What the numbers mean (from `contract/CONTRACT.md` and `model/README.md`), and how the
visuals carry it:

- **Risk = RainTrigger × Susceptibility.** The detail panel shows the product as a worked line
  (`0.640 × 0.815 = 0.522 → HIGH`) above two gauges, one per factor. The Susceptibility gauge
  has the three gauges it is built from (flood history, low-lying, catchment) set in beneath
  it; the weights are not printed because they are not in the payload.
- **RainTrigger** is how far the effective intensity sits between I0 (trigger 0) and I1
  (trigger 1). The rain-trigger gauge carries I0 and I1 reference marks at its two ends, so
  the scale reads as "I0 to I1" and the effective intensity is printed under it in mm/h. The
  UI never hard-codes threshold values (contract rule), so the marks are labelled I0 and I1
  without numbers.
- **Levels** (LOW, WATCH, HIGH, CRITICAL) are the API's verdict. The UI colours by the level
  it receives and never re-derives it.
- **City status** comes from the highest rain trigger across spots. The status band shows it
  as rain hatching that gets denser as the status rises.
- **Replay lead time.** The ground-truth times are news publication times, so lead times are
  upper bounds. The hyetograph scrubber lets the viewer see warnings arrive before the report
  ticks, and the copy never says "before flooding began".

## Hard rules

- `border-radius: 0` everywhere, including buttons, inputs, chips and Leaflet tooltips and
  popups. The only round things are the LOW circle marker, the CRITICAL ripple and the dashed
  ground-truth report ring.
- No `backdrop-filter`, no `box-shadow`, no gradients on surfaces. `repeating-linear-gradient`
  is used only to draw hatching, which is a pattern, not a surface.
- No floating cards. Regions are cells of one grid separated by 1px rules.
- No emoji and no ornamental icons. An icon appears only where it replaces a word (the level
  shapes).
- Every number is in IBM Plex Mono with `font-variant-numeric: tabular-nums`, through the
  `.wl-num` class or the `--font-mono` token.
- Colours exist only as custom properties in `src/styles/tokens.css`. Components and region
  CSS use `var(--…)`, never a hex value.
- Motion: 120 ms for state changes (`--dur`), linear or ease-out, no bounce, no entrance
  animation. The CRITICAL ripple is the only loop, and it is removed under
  `prefers-reduced-motion: reduce`.

## Tokens

### Colour

Two themes share one set of level colours. **Paper** (light) is the default when the system is
light. **Control room** (dark) is the default when the system is dark, and is forced by
`?present=1`. A toggle in the title block overrides the system setting for the session
(stored in `localStorage`, falling back silently).

| Token | Paper (light) | Control room (dark) | Use |
|---|---|---|---|
| `--bg` | `#F3F1EA` | `#101418` | the sheet |
| `--surface` | `#FBFAF6` | `#161B21` | inputs, knockouts, selected-free fills |
| `--ink` | `#15191E` | `#E8E5DC` | primary text, strong rules, marker outline |
| `--ink-2` | `#4B535D` | `#A8B0B9` | secondary text |
| `--ink-3` | `#5F6670` | `#8A939D` | labels, small caps |
| `--rule` | `#C9C4B8` | `#2C343D` | hairline rules (decorative) |
| `--rule-strong` | `#8E8A80` | `#4A545F` | section rules, gauge ticks |
| `--accent` | `#1D5C9E` | `#6FAAE6` | monsoon blue: interaction, focus, links, scrubber cursor |
| `--on-accent` | `#FFFFFF` | `#101418` | text on accent fill |
| `--invert-bg` / `--invert-ink` | `--ink` / `--bg` | `--ink` / `--bg` | selected ledger row |

Measured contrast (WCAG relative luminance):

| Pair | Paper | Control room |
|---|---|---|
| `--ink` on `--bg` | 15.6 | 14.7 |
| `--ink-2` on `--bg` | 6.9 | 8.4 |
| `--ink-3` on `--bg` | 5.1 | 5.9 |
| `--accent` on `--bg` | 6.0 | 7.6 |
| `--on-accent` on `--accent` | 6.8 | 7.6 |

Level colours (same in both themes, each at least 3:1 against both backgrounds):

| Level | Token | Value | vs paper | vs slate | Shape | Text on a fill of it |
|---|---|---|---|---|---|---|
| LOW | `--lv-low` | `#7A818A` | 3.5 | 4.7 | circle | `#101418` (4.7) |
| WATCH | `--lv-watch` | `#A97800` | 3.5 | 4.7 | triangle | `#101418` (4.7) |
| HIGH | `--lv-high` | `#DA6A10` | 3.1 | 5.3 | square | `#101418` (5.3) |
| CRITICAL | `--lv-critical` | `#C8203F` | 5.0 | 3.3 | diamond | `#FFFFFF` (5.6) |

HIGH and CRITICAL are separated for red-green colour blindness by lightness, not hue: their
luminance ratio is 1.6, and simulated (Machado 2009, full severity) they stay ΔE 32
(deuteranopia) and ΔE 48 (protanopia) apart. Shape and text are always present as well.

Ground-truth report rings use `--report` (= `--accent`), dashed.

City status colours reuse the level set: RAIN WATCH `--lv-watch`, ALERT `--lv-high`, SEVERE
`--lv-critical`. STANDBY uses no colour.

### Type

| Token | Family | Use |
|---|---|---|
| `--font-sans` | IBM Plex Sans 400/500/600 | body, names |
| `--font-label` | IBM Plex Sans Condensed 500/600 | small-caps labels, buttons, section heads |
| `--font-mono` | IBM Plex Mono 400/500/600 | every number |
| `--font-deva` | Noto Sans Devanagari 400/600 | any `[lang="hi"]` |

All self-hosted through `@fontsource`. Five sizes only:

| Token | px | Use |
|---|---|---|
| `--fs-1` | 11 | small-caps labels (uppercase, `letter-spacing: .08em`) |
| `--fs-2` | 13 | table cells, secondary text, buttons |
| `--fs-3` | 15 | body, hotspot names |
| `--fs-4` | 20 | hotspot name in detail, project name |
| `--fs-5` | 28 | rank numerals, status word |

`.wl-present` multiplies every size by 1.3 (`--fs-scale`). Weight (400/500/600) and case carry
the rest of the hierarchy. Line height is 1.35 for text and 1 for numerals in cells.

### Space and rules

- Grid unit 4px: `--sp-1` 4, `--sp-2` 8, `--sp-3` 12, `--sp-4` 16, `--sp-5` 24, `--sp-6` 32.
- `--hair`: `1px solid var(--rule)` between rows and fields.
- `--line`: `1px solid var(--rule-strong)` between regions of the sheet.
- `--heavy`: `2px solid var(--ink)` for the neatline and the left rule on HIGH and CRITICAL
  ledger rows (in the level colour).
- Focus: `outline: 2px solid var(--accent); outline-offset: 1px`, square, on every focusable
  element via `:focus-visible`.

## Layout

The app is one sheet: `.wl-app` holds the title block, then `.wl-sheet`, a CSS grid whose
cells are the numbered regions.

| Region | Number | Content |
|---|---|---|
| City | 01 | status band |
| Map | 02 | map inside a neatline |
| Ranking | 03 | ledger (or detail when a spot is selected, as today) |
| Pumps | 04 | pump count and plan |
| Detail | 05 | detail panel |
| Replay | 06 | sheet stamp, hyetograph scrubber, results, reports |

**1440 px and up.** Columns `minmax(0, 1fr) 480px`. The sheet fills the viewport height under
the title block. Rows: band across both columns; then the map column (map, and in replay the
06 strip beneath it) and the side column (03 or 05, then 04), which scrolls on its own.

```
┌ title block ───────────────────────────────────────────────────────────┐
├ 01 CITY  ////////// ALERT ////////// trigger 0.64 · 9 raining ─────────┤
├ 02 MAP ─────────────────────────────────────┬ 03 RANKING ──────────────┤
│                                             │ ledger                   │
│        neatline + map                       │                          │
│                                             ├ 04 PUMPS ────────────────┤
├ 06 REPLAY (replay only) hyetograph ─────────┤                          │
└─────────────────────────────────────────────┴──────────────────────────┘
```

**1024 px.** Same grid, side column 400px.

**Below 900 px (375 px target).** One column in this order: title block, 02 map (56 vh, at
least 320 px), 01 status band, 06 replay, 03 ranking or 05 detail, 04 pumps. The page scrolls.

## Signature elements

1. **Title block.** A row of fields divided by hairline rules, each a small-caps label over a
   value: project name; `DELHI · NCT`; `28.62°N 77.20°E` (mono); data mode `LIVE`,
   `FIXTURES` or `REPLAY`; `AS OF` time in IST (mono); then the controls: view (Now /
   Replay), sample (fixtures only, hidden in present), names (English / हिंदी), theme
   (paper / control room, hidden in present), and the signed-in user with Sign out. Fields
   wrap into rows at 375 px, still divided by rules.
2. **City status band.** Full width. STANDBY is a single `--line` rule with the word on it and
   no fill. RAIN WATCH, ALERT and SEVERE fill the band with 45° hatching in the status colour:
   1px lines every 9 px, 2px every 6 px and 3px every 5 px. The status word sits on a
   `--surface` knockout with an ink border so it stays legible. Highest rain trigger, spots
   raining and next update follow in mono on the same knockout strip.
3. **Staff-gauge bars.** A straight track with ticks every 0.1, a longer tick and label at 0,
   0.5 and 1, and a hard-edged fill in `--ink` (no rounding). The rain-trigger gauge adds I0
   and I1 reference marks at its ends. Each gauge keeps `role="meter"` and its name. Above the
   gauges, the worked formula in mono: `0.640 × 0.815 = 0.522 → HIGH`.
4. **Ranking ledger.** A table-like list (`ol` with `li` > `button` rows laid out on a shared
   grid): rank (large mono), shape marker, name, level, risk, peak, pumps. Hairline rules
   between rows, a 2px left rule in the level colour on HIGH and CRITICAL rows, and the selected
   row inverted. Column headings are a non-interactive row above the list.
5. **Hyetograph scrubber.** In replay, an SVG bar chart behind the hour scrubber: one bar per
   frame for `city.rain_trigger_max` (0 to 1), short tick marks under the axis at each
   ground-truth `first_report_at`, and the current hour as a vertical accent cursor. The range
   input sits over the chart (same width) so dragging it scrubs the chart. "Replay of <date>"
   is a fixed stamp strip at the top of region 06, boxed like a sheet stamp.
6. **Map.** A muted basemap so the markers carry the colour. CARTO Positron and Dark Matter
   were the plan, but `basemaps.cartocdn.com` now serves an "API KEY REQUIRED" image without
   a key, so the map uses OpenStreetMap standard tiles with a CSS `filter` on the tile pane
   only (`--tile-filter` in `map.css`): greyscale, low contrast and slightly warm for paper;
   greyscale and inverted for control room. Attribution "© OpenStreetMap contributors". A 2px neatline frames the map with lat/lon tick
   labels on its edges (mono, an adaptive 0.01° to 1° step with at least 64 px between
   labels, 0.05° at the default view; updated on move and zoom). Latitude labels on the left
   and right edges are set vertically, as in a printed sheet's margin. Marker shapes are the
   level shapes in the level colour with a hard 1.5px `--ink` outline. CRITICAL markers carry
   one slow ripple ring (2.4 s, ease-out, scale 1 → 2.2, fading out). Ground-truth rings stay
   dashed in `--report`. Pumped spots get a small square badge with the pump count in mono.
7. **Section heads.** Each region starts with a mono number and a small-caps title:
   `01 CITY`, `02 MAP`, `03 RANKING`, `04 PUMPS`, `05 DETAIL`, `06 REPLAY`. The number is
   `aria-hidden`; the title is the region's heading.

## States

- **Loading.** The sheet frame is drawn with the section heads, and the regions show
  `Loading…` in `--ink-3`. No spinners.
- **Error.** A full-width strip under the title block with a 2px `--lv-critical` left rule and
  the plain message, `role="alert"`.
- **Empty.** Written in plain words: the pump panel says "No spots at HIGH or above. 6 pumps
  idle." when nothing needs a pump; the ranking head says how many spots are at HIGH or above,
  or "No spots at HIGH or above" in dry weather.
- **Sign-in.** The same title block (without controls), then the form as a section of the
  sheet aligned left, not a centred card.

## Files

`src/styles/tokens.css` (tokens and themes), `base.css` (fonts, reset, controls, focus),
`layout.css` (sheet grid, section heads, states), and one file per region: `titleblock.css`,
`band.css`, `map.css`, `ledger.css`, `detail.css`, `pumps.css`, `replay.css`, `signin.css`.
`src/index.css` only imports them.
