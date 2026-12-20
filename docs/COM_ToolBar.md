# COM_ToolBar

## 1. Purpose & Responsibility (Single Responsibility)

`ToolBar` provides a semantic `role="toolbar"` container oriented horizontally or vertically for grouping action
buttons, toggle controls, segmented switches, inputs, and separators across multiple visual bar surfaces (`solid`,
`elevated`, `floating`, `ghost`, `attached`). It manages orientation context and WAI-ARIA arrow-key focus navigation
across toolbar controls, without owning business logic of child tools.

## 2. Decomposition Map

- **`ToolBarContext`** (`/home/user/litargy/src/components/ToolBar/ToolBarContext.ts`): Shares `orientation`,
  `appearance`, and `size` to child helpers.
- **`ToolBar`** (`/home/user/litargy/src/components/ToolBar/ToolBar.tsx`): Main toolbar surface with `role="toolbar"`,
  orientation styling, and keyboard focus cycling.
- **`ToolBarGroup`** (`/home/user/litargy/src/components/ToolBar/ToolBarGroup.tsx`): Groups related tools with optional
  `label` and `joined` tray styling.
- **`ToolBarSeparator`** (`/home/user/litargy/src/components/ToolBar/ToolBarSeparator.tsx`): Renders a perpendicular
  hairline separator automatically matching `ToolBar` orientation.
- **`ToolBarSpacer`** (`/home/user/litargy/src/components/ToolBar/ToolBarSpacer.tsx`): Flexible `flex: 1` spacer pushing
  trailing groups to the opposite end.

## 3. Props & Types (`ComponentProps`)

```ts
export type ToolBarOrientation = "horizontal" | "vertical";
export type ToolBarAppearance = "solid" | "elevated" | "floating" | "ghost" | "attached";

export type ToolBarProps = {
  children: ReactNode;
  orientation?: ToolBarOrientation; // default "horizontal"
  appearance?: ToolBarAppearance; // default "solid"
  size?: ControlSize; // "1" | "2" | "3", default "2"
  wrap?: boolean; // default false
  fullWidth?: boolean; // default false
  sticky?: boolean; // default false
  variant?: Variant; // default "inherit"
  ariaLabel?: string;
  className?: string;
};

export type ToolBarGroupProps = {
  children: ReactNode;
  orientation?: ToolBarOrientation;
  joined?: boolean; // default false
  gap?: SpaceToken;
  label?: string;
  className?: string;
};

export type ToolBarSeparatorProps = {
  orientation?: ToolBarOrientation;
  className?: string;
};
```

## 4. Visual & Styling Contract

- **CSS Modules**: `ToolBar.module.css`, `ToolBarGroup.module.css`, `ToolBarSeparator.module.css`.
- **Appearances**:
    - `solid`: `--comp-surface` + `--comp-border`.
    - `elevated`: `--comp-surface-elevated` + `--comp-border` + `--shadow-1`.
    - `floating`: `--comp-surface-elevated` + `--comp-border-hover` + `--shadow-2`.
    - `ghost`: transparent background & border, zero padding (for embedding inside existing containers).
    - `attached`: flush edge-to-edge bar (`border-radius: 0`, bottom or right `--comp-divider` hairline).
- **Theme tokens**: `--space-half..2`, `--gap-1..4`, `--corner-radius-1..3`, `--border-width-2`, `--shadow-1..2`,
  `--z-sticky`, `--transition-normal`.

## 5. Compatibility Matrix

- **`WorkspacePage` / `AppShell` / `Panel` / `Modal`**: Use `appearance="attached"` with `fullWidth` for docked top/side
  bars, `appearance="floating"` for canvas overlays, and `orientation="vertical"` for side tool docks.
- **Child controls**: Compatible with `Button`, `CheckBox`, `ToggleBox`, `SegmentedControl`, `ColorInput`, `ComboBox`,
  and `Badge`.

## 6. Usage Examples & Interaction Capabilities

```tsx
<ToolBar appearance="elevated" fullWidth>
  <ToolBarGroup joined label="Tools">
    <Button icon="menu" size="1" kind="primary" variant="primary" />
    <Button icon="search" size="1" kind="ghost" />
  </ToolBarGroup>
  <ToolBarSeparator />
  <ToolBarSpacer />
  <Button icon="check" text="Save" size="1" kind="primary" variant="primary" />
</ToolBar>
```

- **Keyboard**: `ArrowLeft`/`ArrowRight` (horizontal) or `ArrowUp`/`ArrowDown` (vertical), plus `Home`/`End`, move focus
  across toolbar buttons/switches/radios while leaving text inputs and sliders untouched.

## 7. Dependencies

- Internal: `ControlSize`, `SpaceToken`, `Variant`.
- External: `react`, `clsx`.
