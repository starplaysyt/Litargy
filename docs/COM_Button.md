# COM_Button

## 1. Purpose & Responsibility (Single Responsibility)

`Button` renders an interactive `<button>` control supporting optional icon (`Icon`), optional text, three theme-aligned
control sizes (`"1" | "2" | "3"`), `Variant`, `ComponentKind`, `disabled`, `loading` spinner, vertical press feedback,
and `onClick`.
It does **not** render arbitrary `children` or manage container grouping/layout outside its own button box.

## 2. Decomposition Map

- **`Button` (`Button.tsx` + `Button.module.css`)** — Atomic interactive control handling `<button>` semantics,
  `onClick`, `disabled`, `loading` spinner, press/focus/hover states, `ComponentKind`, and `Variant`.
- **`Icon` (`COM_Icon`)** — Reused internally when `icon` is passed and `loading` is `false`, rendered with matching
  `size` and `variant="inherit"` so it stays synchronized with `Button`'s `--comp-text`.

## 3. Props & Types (`ComponentProps`)

```ts
export type ControlSize = "1" | "2" | "3";

export type ButtonProps = {
  text?: string;
  icon?: IconToken;
  iconRotation?: number;
  kind?: ComponentKind;
  variant?: Variant;
  size?: ControlSize;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  loading?: boolean;
  title?: string;
  ariaCurrent?: AriaAttributes["aria-current"];
  onClick?: MouseEventHandler<HTMLButtonElement>;
  className?: string;
};
```

- `text` (optional): Button label text. When omitted or empty, `.iconOnly` enforces a strictly square
  `width === height === --control-size` box.
- `icon` (optional): `IconToken` rendered via `<Icon icon={icon} size={size} />` when `loading` is `false`.
- `kind` (optional, default `"default"`): Appearance mode (`"default" | "primary" | "ghost"`).
- `variant` (optional, default `"inherit"`): Color variant applied as `.variant-${variant}` when not `"inherit"`.
- `size` (optional, default `"2"`): Control preset mapped to `.control-size-1..3`, matching `IconSize`, and typography
  (`font-small-uppercase`, `font-base-uppercase`, `font-md-uppercase`).
- `type` (optional, default `"button"`): Native HTML button type.
- `disabled` (optional, default `false`): Disables interaction and applies `--comp-disabled-*` and `--opacity-disabled`.
- `loading` (optional, default `false`): Sets `disabled` + `aria-busy`, renders a spinning indicator tinted with
  `--comp-text` in place of `icon`, and preserves active variant colors rather than fading into disabled styling.
- `onClick` (optional): Click handler forwarded to `<button>`.
- `className` (optional): Extra class name for parent layout alignment.

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/Button/Button.module.css`
- **Variant variables consumed (`variants.css`):**
    - `"default"`: `--comp-soft`, `--comp-glow` (hover), `--comp-border`, `--comp-border-hover` (hover),
      `--comp-border-focus` (focus-visible), `--comp-text`
    - `"primary"`: `--comp-bg`, `--comp-bg-hover`, `--comp-bg-active`, `--comp-contrast`, `--comp-contrast-hover`,
      `font-weight: var(--font-weight-semibold)` (`600`), plus local override `--comp-text: var(--comp-contrast)` so
      nested `Icon` and `.spinner` inherit contrasting color
    - `"ghost"`: transparent idle background/border with `--comp-text`, transitioning to `--comp-soft` + `--comp-border`
      on hover
    - `disabled`: `--comp-disabled-bg`, `--comp-disabled-border`, `--comp-disabled-text`
- **Theme classes & tokens consumed (`theme.css`, `typography.css`):**
    - `.control-size-1` / `.control-size-2` / `.control-size-3` (`--size-control-1..3`, `--control-gap`,
      `--control-icon-size`, `--control-spinner-size`, `--button-padding-x-1..3`, `--corner-radius-3/2`)
    - `.spinner-size-1` / `.spinner-size-2` / `.spinner-size-3` (`--size-spinner-1..3`: `1.0rem`, `1.2rem`, `1.4rem`)
      rendered inside a smoothly animating `.mediaSlot` so toggling `loading` expands/collapses inline without jarring
      layout snaps
    - `.font-small-uppercase`, `.font-base-uppercase`, `.font-md-uppercase`
    - `--border-width-2`, `--shadow-focus`, `--opacity-disabled`, `--press-offset` (`0.1rem`), `--transition-fast`,
      `--transition-normal`

## 5. Compatibility Matrix

| Context                                      | Behavior                                                                                                                               | Notes                                                                                                                                                                      |
|:---------------------------------------------|:---------------------------------------------------------------------------------------------------------------------------------------|:---------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `Badge` parity (`size="1"`)                  | Uses `--size-control-1` (`2.8rem`), `--corner-radius-3`, `--border-width-2`, `.font-small-uppercase`, and `Icon` `size="1"`.           | Horizontal padding uses `--button-padding-x-1` (`1.0rem`) vs `Badge` `--space-2` (`0.8rem`); icon-only `Button` (`2.8rem × 2.8rem`) matches icon-only `Badge` identically. |
| `body.variant-secondary` & parent containers | Inherits `--comp-*` when `variant="inherit"`, or overrides locally via `variant`.                                                      | Safe inside `Modal`, `TaskBarContainer`, `Panel`, and flex toolbars.                                                                                                       |
| Keyboard & Pointer                           | `:active:not(:disabled)` translates vertically by `--press-offset`; `:focus-visible` shows `--comp-border-focus` and `--shadow-focus`. | Disabled state removes press displacement and hover effects.                                                                                                               |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { Button } from "litargy";

<Button icon="check" text="Save" kind="primary" variant="primary" onClick={handleSave} />
<Button icon="search" size="2" variant="secondary" onClick={handleSearch} />
<Button text="Cancel" kind="ghost" variant="danger" onClick={handleCancel} />
<Button text="Submitting" loading variant="info" kind="primary" />
```

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `Icon` (`COM_Icon`), `IconToken`, `Variant` (`src/types/variant.ts`), `ComponentKind`
  (`src/types/kind.ts`), `styles/theme.css`, `styles/variants.css`, `styles/typography.css`, `dist/style.css`.
