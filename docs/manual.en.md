# Database Number Format (db-number-bar) v3.2

Author: **WJK**

Render number fields in SiYuan attribute views as bar charts, ring indicators or rating icons, using native-compatible number formats.

v3.2 adds:

- Compact settings panel with collapsible sections for basic format, graph, fallbacks, hover details and conditional color
- SiYuan native icons for rating icons and the achievement marker, with a searchable icon picker
- Built-in, custom or native icon choices shared by both icon entry points

v3.1 adds:

- Prefix / suffix units and big-number abbreviation (`12,800 → 1.28万 / 12.8k`)
- Hover details: raw value, share, share of column max and column rank
- Empty / zero / extreme value fallbacks
- Rating and icon mapping (star, dot, heart, flame, check, flag or custom glyph)

v3 adds:

- Table, list, gallery and kanban rendering
- Two-way sync with the native field number format
- Signed bars for negative values
- 14 preset colors plus custom colors
- One-click style templates

![Plugin preview](preview.png)

## Multi-view support

| View | Support | Notes |
| --- | --- | --- |
| Table | ✅ | Number format from the field header menu |
| Gallery | ✅ | Bars/rings inside cards |
| Kanban | ✅ | Bars/rings inside cards |
| List | ✅ | Inline rendering; compact graphic for very narrow columns |

- Configuration:
  - Table: click a number field header → native menu → **Number format**
  - Any view: command palette → **Number format: choose field**
- A field's configuration is shared by all views.
- Narrow list columns hide the value label and show a mini graphic; widening the column restores the full layout.
- Column resizing is handled with `ResizeObserver`.

## Two-way native format sync

- Changing **Number format** in the plugin writes the field's native `numberFormat` through a SiYuan transaction, keeping native text and exports consistent.
- Native format changes are detected through `ws-main` transaction events and synced back into the plugin configuration.
- Opening the panel reads the native format again as the authoritative value.
- Only `numberFormat` is synchronized; decimals, colors, divisor and other plugin options remain independent.
- Failed writes leave the plugin configuration intact and log an error.

## Signed bars

- Enable **Signed bars** to use a centre-zero track:
  - positive values extend right;
  - negative values extend left;
  - each side is capped at half the track.
- The divisor is the maximum per side. With divisor 100, `-50` fills 50% of the left half.
- Bars only; the option is disabled for rings.

## Prefix / suffix / abbreviation

- **Prefix** and **suffix** (up to 8 characters each) wrap the formatted value, e.g. `¥12,800.00/person`, `85.5 pts`.
- **Big-number abbreviation**: off, Chinese (`12,800 → 1.28万`, `128,000,000 → 1.28亿`) or English (`12.8k`, `128M`).
- The currency symbol stays in front (`CN¥1.28万`); percentages are never abbreviated.
- Abbreviation ignores the decimals setting: at most 2 decimals with trailing zeros trimmed (`1.28万`, `12.8k`).

## Hover details

Hovering a bar, ring or rating shows four rows: raw value, share (value ÷ divisor), share of the view's column maximum, and column rank (ties share a rank). Statistics are per view and per column, so different views never mix. The tooltip can be disabled in the panel.

## Empty / zero / extreme fallbacks

- **Empty value**: dash `—` or blank; blanks never paint a full track.
- **Mark zero**: draws a start tick and shows a muted `0`, even when the value label is hidden.
- **Bold max / muted min**: apply when a column has at least two distinct values; text only, colors stay unchanged.

## Rating / icon mapping

A fourth **Display as** type. Total icons 1–10 (default 5), mapped by `value ÷ divisor × icons`, with half-icon support. Built-in glyphs: star, dot, heart, flame, check, flag, plus a custom 1–2 character glyph or any SiYuan native icon picked from a searchable grid (rendered as `<svg><use href="#icon…">`). The achievement marker under **Conditional color** supports the same choices. Filled icons use the field color; empty icons reuse it at low opacity.

## Style templates

- Classic bar
- Traffic light
- Ring progress
- Minimal graphic
- Signed bars
- Compact right
- Star rating (divisor 5, 5 stars)
- Priority flames (divisor 5, 5 flames, no value label)

Templates only change display style and never alter the number format or decimals. They remain editable after applying.

## Colors

- 14 presets plus custom hex colors for single color, rule color and fallback color.
- Achievement marker text automatically switches between dark and white for contrast.

## Existing features

- Number / Bar / Ring / Rating modes.
- All 22 native number formats plus prefix, suffix and big-number abbreviation.
- Default or 0–4 decimals.
- Custom divisor.
- Optional value label and left/right alignment.
- Conditional coloring with first-match ranges, fallback color and achievement marker.
- Adaptive rings: minimum 1.5 line-heights, 24–34 px sizing, wrapping and stacked narrow layouts.
- Per-field persistence.

## Install

1. Copy `db-number-bar` to:

   ```text
   {workspace}/data/plugins/db-number-bar
   ```

2. Enable **Database Number Format** in **Settings → Marketplace → Downloaded**.
3. Or import `package.zip` from the downloaded plugin page.

## Usage

1. Open the field settings from the table header or the command palette.
2. Choose number format, display mode, color, divisor, value visibility and alignment.
3. Optionally enable **Conditional color**, **Signed bars** or apply a **Style template**.
4. Close the panel. Changes apply immediately and are saved automatically.

## Conditional rules

- Rules match from top to bottom; the first match wins.
- **Between** includes both bounds.
- Unmatched values use the fallback color.
- Empty cells render no graphic by default; **Empty value → dash** switches to `—`.
- Disabling conditional coloring restores the single color while keeping rules.
- The achievement marker appears only when conditional coloring is enabled and the value is greater than or equal to the threshold.

## Compatibility

- SiYuan 3.8.5+ (verified on 3.8.11).
- Desktop, browser desktop and mobile.
- Disabled in the publish service by default.

## Develop

```bash
node build.mjs
node tests/number-format.test.mjs
# DOM smoke test (optional, requires jsdom)
npm i jsdom --no-save
node tests/dom-smoke.mjs
```

`index.js` is generated because SiYuan evaluates plugin entry files as CommonJS. Source lives in `src/number-format.js` and `src/plugin.js`.

## Limitations

- Calendar view is not supported yet.
- Print/export keep native text rendering.
- Rings do not express sign; signed mode is bar-only.
- Very narrow list columns hide the numeric label by design.
- Native sync covers only the number format, not plugin-only options.
- Conditional rules are first-match only.
- Hover details apply to graphics only (bar / ring / rating); the Number mode keeps native text.
- Bold max / muted min need at least two distinct values in the column.
- Abbreviation offers Chinese (万 / 亿) and English (k / M / B) only.

## Privacy

No external network access. Original values and field types are not modified; only the native number format is updated through a SiYuan transaction.

## License

MIT. See [LICENSE](LICENSE).
