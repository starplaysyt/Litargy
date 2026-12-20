# SYS_DesignSystem

## 1. Purpose & Scope

`SYS_DesignSystem` defines the foundational architecture, monorepo layout, TypeScript rules, styling pipeline, 3-layer
color architecture, typography scale, and global theme tokens for the **Litargy** UI component library and its **demo**
application.

## 2. Architecture & Decisions Log

| Date       | Decision                                                                                                                                                                                                                                                                                            | Rationale                                                                                                                                                     |
|:-----------|:----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|:--------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 2026-12-10 | Monorepo at root with `litargy/`, `demo/`, and `docs/` managed via `npm` workspaces (`pnpm` not installed in environment).                                                                                                                                                                          | Separates library packaging from showcase application while using built-in tooling.                                                                           |
| 2026-12-10 | `litargy` builds with Vite Library Mode + `vite-plugin-dts` into `dist/`, copying raw global styles into `dist/styles/`.                                                                                                                                                                            | Allows `demo` to consume the compiled library artifact and global CSS separately.                                                                             |
| 2026-12-10 | `1rem = 10px` via `html { font-size: 62.5%; }`.                                                                                                                                                                                                                                                     | Simplifies `rem`-based sizing math across all components while preserving browser accessibility scaling.                                                      |
| 2026-12-10 | Simple TypeScript component rule: exported arrow functions (`export const Component = (props: ComponentProps) => ...`) with `type` props, no classes or unnecessary interfaces, no inline code comments except brief export summaries.                                                              | Keeps component code concise and shifts architectural details to `docs/`.                                                                                     |
| 2026-12-10 | Strict 3-layer color architecture: `Theme Tokens (.dark) -> Variants (.variant-*) -> Component Styles (CSS Modules)`.                                                                                                                                                                               | Decouples component CSS from theme palettes so any component can inherit or override its color scheme inside any container.                                   |
| 2026-12-10 | `variant` prop type supports `"primary"                                                                                                                                                                                                                                                             | "secondary"                                                                                                                                                   | "danger" | "warning" | "info" | "success" | "inherit" | (string & {})`, defaulting to `"inherit"`. `body` applies `.dark` and `.variant-secondary`. | Enables natural CSS cascade inheritance by default and explicit per-component or custom overrides. |
| 2026-12-10 | Local variable font `"Roboto Mono"` sourced from `@fontsource-variable/roboto-mono` `.woff2` files via `@font-face`, zero CDN.                                                                                                                                                                      | Guarantees offline/self-contained rendering and variable weight (`100 700`) support for Cyrillic, Latin, Greek, and Vietnamese ranges.                        |
| 2026-12-10 | `demo/index.html` loads `/src/index.css` via `<link>`, which `@import`s `litargy/styles/index.css`.                                                                                                                                                                                                 | Keeps global theme/variant/base styles global and configurable outside CSS Modules.                                                                           |
| 2026-12-10 | `--comp-text` maps to `--color-text` in `.variant-secondary` and to the variant palette color (`--color-accent`, `--color-danger`, `--color-warning`, `--color-info`, `--color-success`) in all other variants; `--comp-contrast` holds text/foreground color over filled `--comp-bg` surfaces.     | Tints foreground elements like `Icon` and variant text directly by color scheme while preserving contrast on filled controls.                                 |
| 2026-12-10 | Harmonized `.dark` status palettes (`danger`: `#F85149`, `warning`: `#FB923C`, `info`: `#38BDF8`, `success`: `#22C55E`) and `overlay`/`disabled` tokens using the same `#RRGGBB14`/`1F`/`66` alpha convention as `accent`, visually showcased on `/tokens` in `demo`.                               | Distinguishes `warning` orange from `#facc14` yellow accent and aligns soft/glow/border opacity across all variants.                                          |
| 2026-12-10 | Added typography scale `--font-md` (`1.4rem`), `--font-lg` (`1.6rem`), `--font-xl` (`2.0rem`), `--font-2xl` (`2.4rem`) and corresponding `.font-*` / `.font-*-uppercase` classes alongside existing `small`, `base`, and `dim` roles.                                                               | Provides clear visual hierarchy using local variable font weights (`400`–`700`).                                                                              |
| 2026-12-10 | Established the `ComponentKind` (`"default"                                                                                                                                                                                                                                                         | "primary"                                                                                                                                                     | "ghost"`) appearance contract via optional `kind` prop on supported components. | Separates color palette selection (`variant`) from structural role mapping inside component CSS Modules. |
| 2026-12-10 | Strict separation of theme vs color variants: all non-color geometry/sizing classes and tokens (radii, spacing, gaps, sizes such as `.icon-size-1..3`, `.spinner-size-1..3`, `.control-size-1..3`, borders, motion) belong to `theme.css`; `variants.css` governs colors (`--comp-*`) exclusively.  | Prevents color variants from overriding layout/sizing and keeps non-color presets globally configurable in theme styles.                                      |
| 2026-12-10 | Global `transition: all var(--transition-normal)` applied in `base.css` (overridable per component where needed, e.g. `:active` press or continuous keyframe animations).                                                                                                                           | Ensures smooth transitions across variant, kind, and state updates without jarring snaps.                                                                     |
| 2026-12-10 | `kind="primary"` applies `font-weight: var(--font-weight-semibold)` (`600`) on `Button` and `Badge`, while `"default"` and `"ghost"` remain `400`.                                                                                                                                                  | Increases visual emphasis on solid primary surfaces without distorting monospace alignment.                                                                   |
| 2026-12-10 | Added `--comp-surface-text` to `variants.css` and `.input-control` (`height: var(--size-input)` = `3.6rem`, `--space-3` padding, `--corner-radius-2`) to `theme.css` as the shared visual foundation for input-family primitives (`TextInput`, `NumberInput`, future `FormatInput` and `ComboBox`). | Keeps typed input text legible when `InputLabel` switches to `.variant-danger` on validation error and guarantees uniform geometry across all input controls. |
| 2026-12-10 | Tuned control/icon/spinner/input scale (`--size-control-1..3`: `2.8`/`3.2`/`3.8rem`, `--size-input`: `3.6rem`, `--size-icon-1..3`: `1.4`/`1.6`/`2.0rem`, `--size-spinner-1..3`: `1.0`/`1.2`/`1.4rem`, `--button-padding-x-1..3`: `1.0`/`1.2`/`1.6rem`).                                             | Balanced proportions between overly large initial sizes and overly tight compact sizes.                                                                       |

## 3. Configuration / Tokens / Contracts

### 3.1 Workspace Structure

- `litargy/` — UI library source (`src/types/`, `src/styles/`, future `src/components/`) and build output (`dist/`).
- `demo/` — React + TypeScript + Vite + `clsx` + `react-router-dom` showcase consuming built `litargy`.
- `docs/` — System (`SYS_*`), component (`COM_*`), and template (`_TEMPLATE_*`) markdown documentation.

### 3.2 Global Style Layers (`litargy/src/styles/` -> `litargy/dist/styles/`)

Loaded in exact order by `styles/index.css`:

1. `fonts.css` — `@font-face` declarations for `"Roboto Mono"` (normal & italic, `100 700` variable weights, local
   `./fonts/*.woff2`).
2. `theme.css` — `.dark` class defining all design tokens (including `--font-weight-semibold`/`bold`,
   `--size-spinner-1..3`, `--button-padding-x-1..3`, `--press-offset`), plus global non-color sizing utility classes
   (`.icon-size-1..3`, `.spinner-size-1..3`, `.control-size-1..3`, `.input-control`).
3. `variants.css` — `.variant-primary`, `.variant-secondary`, `.variant-danger`, `.variant-warning`, `.variant-info`,
   `.variant-success` mapping theme tokens to `--comp-*` component color variables exclusively (never spacing, radii, or
   sizes).
4. `base.css` — `box-sizing: border-box`, global `transition: all var(--transition-normal)`,
   `html { font-size: 62.5%; }`, `body` base background/color/font, form element inheritance.
5. `typography.css` — `.font-base`, `.font-base-uppercase`, `.font-dim`, `.font-dim-uppercase`, `.font-small`,
   `.font-small-uppercase`.

### 3.3 Theme Tokens (`.dark` in `theme.css`)

- **Surfaces & Borders & Text:**
    - `--color-page-bg`, `--color-panel`, `--color-panel-2`, `--color-panel-3`, `--color-surface-elevated`,
      `--color-surface-hover`, `--color-overlay`
    - `--color-border`, `--color-border-hover`, `--color-border-focus`
    - `--color-text`, `--color-text-muted`, `--color-text-dim`
    - `--color-disabled-bg`, `--color-disabled-text`, `--color-disabled-border`
- **Palette Matrices (`accent`, `secondary`, `danger`, `warning`, `info`, `success`):**
    - Each family defines base, `-hover`, `-active`, `-contrast`, `-contrast-hover`, `-soft`, `-glow`, `-border`,
      `-border-hover`.
- **Geometry & Borders:**
    - `--corner-radius-1` (`1.2rem`, panels), `--corner-radius-2` (`0.8rem`, components), `--corner-radius-3` (`0.6rem`,
      internal components), `--corner-radius-pill` (`100rem`), `--corner-radius-full` (`50%`)
    - `--border-width-1` (`0.2rem`, panels), `--border-width-2` (`0.1rem`, components), `--border-glow-width` (`0.2rem`)
- **Typography:**
    - `--font-family-mono` (`"Roboto Mono", monospace`), `--font-family-sans`
    - `--font-small` (`1.0rem`), `--font-base` (`1.2rem`), `--font-dim` (`1.2rem`), `--font-md` (`1.4rem`), `--font-lg`
      (`1.6rem`), `--font-xl` (`2.0rem`), `--font-2xl` (`2.4rem`) (valid CSS `font` shorthands; `typography.css`
      provides `.font-*` and `.font-*-uppercase` classes)
- **Spacing, Gaps & Sizes:**
    - `--space-half` (`0.2rem`), `--space-1`..`--space-6` (`0.4rem`..`3.2rem`), `--button-padding-x-1` (`1.0rem`),
      `--button-padding-x-2` (`1.2rem`), `--button-padding-x-3` (`1.6rem`)
    - `--gap-half` (`0.2rem`), `--gap-1`..`--gap-4` (`0.4rem`..`1.6rem`)
    - `--size-control-1`..`--size-control-3` (`2.8rem`, `3.2rem`, `3.8rem`), `--size-input` (`3.6rem`)
    - `--size-picker-header` (`2.8rem`), `--size-picker-subhead` (`2.0rem`), `--size-picker-body-height` (`18.4rem`),
      `--size-calendar-width` (`22.8rem`), `--size-calendar-cell` (`2.5rem`), `--size-time-column-width` (`4.8rem`),
      `--size-time-option` (`2.5rem`)
    - `--size-icon-1`..`--size-icon-3` (`1.4rem`, `1.6rem`, `2.0rem`), `--size-spinner-1`..`--size-spinner-3` (`1.0rem`,
      `1.2rem`, `1.4rem`)
- **Effects, Motion & Z-Index:**
    - `--shadow-1`, `--shadow-2`, `--shadow-glow-accent`, `--shadow-focus`
    - `--opacity-disabled`, `--blur-overlay`
    - `--duration-fast`, `--duration-normal`, `--ease-standard`, `--transition-fast`, `--transition-normal`,
      `--press-offset` (`0.1rem`)
    - `--z-base`, `--z-dropdown`, `--z-sticky`, `--z-modal`, `--z-toast`

### 3.4 Variant Layer (`--comp-*` Variables in `variants.css`)

Component CSS Modules must consume `--comp-*` for all colors instead of `--color-*` theme tokens:

- `--comp-bg`, `--comp-bg-hover`, `--comp-bg-active`, `--comp-soft`, `--comp-glow`
- `--comp-surface`, `--comp-surface-2`, `--comp-surface-3`, `--comp-surface-elevated`, `--comp-surface-hover`,
  `--comp-surface-text`
- `--comp-text`, `--comp-text-muted`, `--comp-text-dim`, `--comp-contrast`, `--comp-contrast-hover`
- `--comp-selection-bg`, `--comp-selection-bg-hover`, `--comp-selection-text`
- `--comp-border`, `--comp-border-hover`, `--comp-border-focus`
- `--comp-disabled-bg`, `--comp-disabled-text`, `--comp-disabled-border`
- `--comp-shadow-glow`

When a component uses `variant="inherit"` (default), it does not apply a `.variant-*` class, allowing `--comp-*` values
to cascade naturally from its nearest ancestor (falling back to `body.variant-secondary`).

### 3.5 TypeScript `Variant` & `ComponentKind` Types

- `litargy/src/types/variant.ts`:

```ts
export type Variant =
  | "primary"
  | "secondary"
  | "danger"
  | "warning"
  | "info"
  | "success"
  | "inherit"
  | (string & {});
```

- `litargy/src/types/kind.ts`:

```ts
export type ComponentKind = "default" | "primary" | "ghost";
```

### 3.6 `ComponentKind` Styling Contract (Component-Level Appearance)

Only components that opt into configurable appearance expose `kind?: ComponentKind` (defaulting to `"default"`).
`ComponentKind` is independent of `Variant`: `variant` selects which `--comp-*` palette is active, while `kind` selects
how the component CSS Module maps those `--comp-*` variables:

- **`"default"`** — No modifier class is added beyond the base component CSS Module class. Uses boundary/soft surface
  styling: `background-color: var(--comp-soft)`, `border-color: var(--comp-border)`, `color: var(--comp-text)` (hover:
  `--comp-glow` / `--comp-border-hover`).
- **`"primary"`** — Adds `.primary` from the component's CSS Module. Uses solid accent/status fill:
  `background-color: var(--comp-bg)` (hover: `--comp-bg-hover`, active: `--comp-bg-active`),
  `color: var(--comp-contrast)`, `font-weight: var(--font-weight-semibold)` (`600`), and overrides
  `--comp-text: var(--comp-contrast)` locally so nested `variant="inherit"` children (such as `Icon`) automatically
  inherit contrasting color.
- **`"ghost"`** — Adds `.ghost` from the component's CSS Module. Idle state renders text/icon only
  (`background-color: transparent`, `border-color: transparent`, `color: var(--comp-text)`). On `:hover`, it transitions
  to the idle `"default"` appearance (`background-color: var(--comp-soft)`, `border-color: var(--comp-border)`).

## 4. Integration & Usage Rules

1. Apply `.dark` and `.variant-secondary` on `<body>` (or root container).
2. Link global CSS via `<link rel="stylesheet" href="/src/index.css" />` in `demo/index.html`, importing both
   `litargy/styles/index.css` and `litargy/style.css` (compiled component CSS Modules).
3. All component dimensions, paddings, gaps, radii, and border widths must use `rem` (`1rem = 10px`) or theme variables.

## 5. Dependencies

- **Runtime / Peer:** `react`, `react-dom`, `clsx`, `react-router-dom` (`demo`).
- **Build & Tooling:** `vite`, `typescript`, `@vitejs/plugin-react`, `vite-plugin-dts`,
  `@fontsource-variable/roboto-mono` (source of local `.woff2` files).

## 6. Open Questions / Limitations

- Dark theme values for status palettes (`danger`, `warning`, `info`, `success`), spacing, sizes, shadows, and motion
  are initial placeholders and will be tuned once visual component demos exist.
- Additional themes (e.g., light theme) are not yet defined; currently only `.dark` is implemented.
