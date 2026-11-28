# Changelog

## 3.2.0

### Added

- SiYuan native icons: rating icons and the achievement marker can now use any icon from the current SiYuan icon set, with a searchable picker (`<svg><use href="#icon…">`).
- Achievement marker icon: choose a built-in glyph (check, star, heart, flame, dot, flag), a 1–2 character custom glyph, or a SiYuan native icon; it renders inside the coloured marker.
- Collapsible settings sections: basic format, graph settings, value fallbacks, hover details and conditional color can each be folded; fallbacks and hover details start folded.

### Changed

- Settings panel compacted: shorter rows and headers, smaller mode cards and preview glyphs, tighter group spacing. The panel now fits on a normal screen and keeps scrolling on short screens.
- `Rating icon` is now a picker combining built-in glyphs, custom glyph and SiYuan native icons; the custom input row only appears when `Custom` is selected.
- Version bumped to 3.2.0.

## 3.1.0

### Added

- Unit formatting: prefix / suffix (up to 8 characters) applied on top of every native number format.
- Big-number abbreviation: Chinese `万 / 亿` and English `k / M / B`; `12,800 → 1.28万 / 12.8k`.
- Hover details (tooltip) on bar, ring and rating graphics: raw value, share (value ÷ divisor), share of column maximum and column rank.
- Empty value fallback: configurable `—` or blank; blanks no longer paint a full track.
- Zero value mark: start tick plus muted `0`, shown even when the value label is hidden.
- Extreme marks: bold maximum and muted minimum, computed per column and per view.
- Rating / icon display mode: star, dot, heart, flame, check or a custom 1–2 character glyph, 1–10 icons, half-icon support.
- Two new templates: **Star rating** and **Priority flames**.
- Column statistics are scoped to one view, so table, list, gallery and kanban never mix ranks.

### Changed

- Settings panel reorganized into sections: basic format, display mode, graph settings, value fallbacks, hover details, style template, conditional color.
- `Display as` now has four modes and uses a four-column grid.
- Cell selection widened to every number cell inside an attribute view, excluding headers, footers, utility rows and the calendar view.
- Switch controls now use non-label wrappers so click handling cannot double-toggle.
- Config schema version bumped to 2; existing field configurations migrate with defaults.
- Version bumped to 3.1.0.

### Fixed

- Cells no longer lose the plugin class when re-rendering, keeping native text hidden and hover delegated correctly.

## 3.0.0

### Added

- Table, list, gallery and kanban view rendering.
- Command palette field picker: **Number format: choose field**.
- Two-way native `numberFormat` synchronization:
  - plugin format changes write through `/api/transactions`;
  - native changes are detected via `ws-main` and synced back.
- Signed bars with a centre-zero track for positive/negative values.
- 14 preset colors plus custom colors for single, range and fallback colors.
- Reusable style templates: classic bar, traffic light, ring, minimal, signed and compact.
- Compact rendering for narrow list columns.
- `ResizeObserver`-based recalculation for all supported views.

### Changed

- Plugin author is now WJK.
- Number cell selector now supports `data-col-id` and `data-field-id`.
- Panel grows with template and signed-bar controls and scrolls on short screens.
- Version bumped to 3.0.0.

## 2.0.0

### Fixed

- Fixed the **Show value** switch not responding to clicks. The switch now toggles immediately and stays in sync with the configuration.
- Fixed ring cells being clipped or not adapting to content. Ring rows now grow, have a minimum of 1.5 text line-heights, scale the ring with column width, and wrap/stack long values.
- Fixed the conditional-color rule type switch losing its values when switching between single-threshold and between ranges.

### Added

- Value alignment: left / right, enabled only when Show value is on and a graphic mode is active.
- Conditional coloring with multiple rules:
  - less than, less than or equal, between, greater than or equal, greater than;
  - add, remove and reorder rules;
  - preset and custom colors per rule;
  - fallback color;
  - achievement marker with configurable threshold.
- Custom colors for the single-color mode, rule colors and fallback color.
- Adaptive ring sizing and stacked layout for narrow columns.
- ResizeObserver-based recalculation when column width changes.

### Changed

- Panel widened to fit conditional rule controls and made vertically scrollable.
- Configuration schema extended; v1 configurations are migrated automatically with defaults.

## 1.0.0

- Initial table-view number field rendering: bars, rings, 22 native number formats, decimals, preset colors, divisor, optional value, per-field persistence.
