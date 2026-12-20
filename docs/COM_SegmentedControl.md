# COM_SegmentedControl

## 1. Purpose & Responsibility (Single Responsibility)

`SegmentedControl<T>` provides single-choice selection across a discrete set of options arranged in a single-row or
multi-column CSS Grid. It supports three visual display modes (`joined`, `separated`, `underline`), optional icons and
descriptions, and full keyboard `radiogroup` navigation. It does not render panel content for each option (unlike a full
`Tabs` view switcher).

## 2. Decomposition Map

- **`SegmentedControl<T>`** (`/home/user/litargy/src/components/SegmentedControl/SegmentedControl.tsx`):
  `role="radiogroup"` grid container rendering `role="radio"` option buttons with roving `tabIndex`.
- **Internal primitives used**: `Icon` (optional option icon), `ControlSize`, `Variant`, `SpaceToken`.

## 3. Props & Types (`ComponentProps`)

```ts
export type SegmentedControlAppearance = "joined" | "separated" | "underline";
export type SegmentedControlColumns = number | "auto";

export type SegmentedControlOption<T extends string = string> = {
  value: T;
  label?: string;
  icon?: IconToken;
  description?: string;
  disabled?: boolean;
  title?: string;
};

export type SegmentedControlProps<T extends string = string> = {
  options: readonly SegmentedControlOption<T>[];
  value?: T;
  defaultValue?: T;
  appearance?: SegmentedControlAppearance; // default "joined"
  columns?: SegmentedControlColumns; // default "auto"
  gap?: SpaceToken;
  fullWidth?: boolean;
  size?: ControlSize; // "1" | "2" | "3", default "2"
  variant?: Variant; // default "inherit"
  disabled?: boolean;
  readOnly?: boolean;
  ariaLabel?: string;
  onChange?: (value: T) => void;
  className?: string;
};
```

- `columns="auto"` arranges options in an equal-width single horizontal row; passing a positive number (e.g.,
  `columns={3}`) creates a 2D `repeat(N, minmax(0, 1fr))` grid.
- Supports controlled (`value` + `onChange`) and uncontrolled (`defaultValue`, falling back to `options[0]?.value`)
  state.

## 4. Visual & Styling Contract

- **CSS Module**: `/home/user/litargy/src/components/SegmentedControl/SegmentedControl.module.css`
- **Display modes**:
    - `joined`: Shared recessed tray (`--comp-surface` + `--comp-border`) containing contiguous segments; active option
      highlighted with `--comp-selection-bg` / `--comp-selection-text`.
    - `separated`: Independent grid buttons (`--comp-surface-2` + `--comp-border`) spaced by `gap` (default `--gap-2`);
      active option filled with `--comp-selection-bg` / `--comp-selection-text`.
    - `underline`: Low-chrome strip with `--comp-divider` bottom hairline per option; active option receives
      `--comp-soft` fill, `--comp-selection-bg` text/icon tint, and a `0.2rem` bottom accent bar.
- **Theme tokens**: `--size-control-1..3`, `--button-padding-x-1..3`, `--corner-radius-2..3`, `--border-width-1..2`,
  `--gap-half..2`, `--space-2`, `--shadow-focus`, `--opacity-disabled`, `--transition-fast`, `--press-offset`.

## 5. Compatibility Matrix

- **Toolbars / Headers**: Use `size="1"` with `appearance="joined"` or icon-only options.
- **Inspectors / Grids**: Use `columns={2}` or `{3}` with `appearance="separated"` or `"joined"` and optional
  `description` lines.
- **Sub-navigation / Mode bars**: Use `appearance="underline"` with `fullWidth`.

## 6. Usage Examples & Interaction Capabilities

```tsx
<SegmentedControl
  options={[
    { value: "list", label: "List", icon: "menu" },
    { value: "grid", label: "Grid", icon: "star" }
  ]}
  value={viewMode}
  appearance="joined"
  onChange={setViewMode}
/>
```

- **Keyboard**: Roving `tabIndex` across non-disabled options; `ArrowLeft`/`ArrowUp`, `ArrowRight`/`ArrowDown`, `Home`,
  and `End` move focus and update selection (unless `disabled` or `readOnly`).

## 7. Dependencies

- Internal: `Icon`, `IconToken`, `ControlSize`, `SpaceToken`, `Variant`.
- External: `react`, `clsx`.
