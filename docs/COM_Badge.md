# COM_Badge

## 1. Purpose & Responsibility (Single Responsibility)

`Badge` renders a compact, non-interactive `<span>` status or label element displaying an optional icon, optional text,
or both, styled via `Variant` and `ComponentKind`.
It does **not** render arbitrary `children` or handle interactive click/action semantics (those belong to future
interactive components such as `Button`).

## 2. Decomposition Map

- **`Badge` (`Badge.tsx` + `Badge.module.css`)** — Atomic presentational component responsible for layout, alignment,
  `kind` styling (`default`, `primary`, `ghost`), and `variant` application.
- **`Icon` (`COM_Icon`)** — Reused internally when `icon` prop is provided, rendered at `size="1"` with
  `variant="inherit"` so it adapts automatically to `Badge`'s active `--comp-text` color (including `--comp-contrast`
  inversion inside `kind="primary"`).

## 3. Props & Types (`ComponentProps`)

```ts
export type BadgeProps = {
  text?: string;
  icon?: IconToken;
  kind?: ComponentKind;
  variant?: Variant;
  className?: string;
};
```

- `text` (optional): Label string rendered inside a `<span>`. Omitted or empty renders icon-only compact padding.
- `icon` (optional): `IconToken` passed to internal `<Icon icon={icon} size="1" />`.
- `kind` (optional, default `"default"`): Appearance mode (`"default" | "primary" | "ghost"`).
- `variant` (optional, default `"inherit"`): Color variant applied as `.variant-${variant}` when not `"inherit"`.
- `className` (optional): Extra class name for layout placement in parent containers.

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/Badge/Badge.module.css`
- **Variant variables consumed (`variants.css`):**
    - `"default"` (base `.badge`): `--comp-soft`, `--comp-glow` (hover), `--comp-border`, `--comp-border-hover` (hover),
      `--comp-text`
    - `"primary"` (`.badge.primary`): `--comp-bg`, `--comp-bg-hover` (hover), `--comp-contrast`, `--comp-contrast-hover`
      (hover), `font-weight: var(--font-weight-semibold)` (`600`), plus local override
      `--comp-text: var(--comp-contrast)` so nested `Icon` inherits contrasting color
    - `"ghost"` (`.ghost`): transparent idle background/border with `--comp-text`, transitioning to `--comp-soft` +
      `--comp-border` on hover
- **Theme tokens & typography consumed (`theme.css`, `typography.css`):**
    - `.font-small-uppercase` (`1.0rem` uppercase Roboto Mono)
    - `--size-control-1` (`2.8rem` fixed height, min-width, and square `width === height` when icon-only)
    - `--space-2` (`0.8rem` horizontal padding with text), `--gap-1` (`0.4rem`)
    - `--corner-radius-3` (`0.6rem`), `--border-width-2` (`0.1rem`), `--transition-fast`

## 5. Compatibility Matrix

| Context                                                                | Behavior                                                                                                           | Notes                                                                      |
|:-----------------------------------------------------------------------|:-------------------------------------------------------------------------------------------------------------------|:---------------------------------------------------------------------------|
| `body.variant-secondary` (standalone)                                  | Inherits `--comp-*` from `body` when `variant="inherit"`.                                                          | Matches neutral dark panel boundary style.                                 |
| Colored parent container (`.variant-primary`, `.variant-danger`, etc.) | Inherits parent `--comp-*` variables unless `variant` is explicitly overridden.                                    | Nested `Icon` stays synchronized with `Badge` color in all `kind` modes.   |
| Alongside future `Button` controls                                     | Uses `min-height: var(--size-control-1)` (`2.8rem`), `--corner-radius-3`, `--border-width-2`, and `--size-icon-1`. | Ensures visual height and padding parity with compact `Button` size `"1"`. |
| `TaskBarContainer` / `Modal` / `Panel`                                 | `display: inline-flex`, `white-space: nowrap`, non-shrinking `Icon`.                                               | Safe inside flex rows and toolbars without wrapping or collapsing.         |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { Badge } from "litargy";

<Badge icon="check" text="Ready" variant="success" />
<Badge icon="warning" text="Alert" variant="warning" kind="primary" />
<Badge icon="search" variant="info" kind="ghost" />
<Badge icon="star" variant="primary" />
<Badge text="Label" />
```

`Badge` is non-interactive (`<span>`). Hover transitions exist purely for visual consistency with `ComponentKind`
(`ghost` -> idle `default` on hover; `default` -> `--comp-glow` / `--comp-border-hover`; `primary` ->
`--comp-bg-hover`).

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `Icon` (`COM_Icon`), `IconToken`, `Variant` (`src/types/variant.ts`), `ComponentKind`
  (`src/types/kind.ts`), `styles/theme.css`, `styles/variants.css`, `styles/typography.css`, `dist/style.css`.
