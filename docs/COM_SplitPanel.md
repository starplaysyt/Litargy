# COM_SplitPanel

## 1. Purpose & Responsibility (Single Responsibility)

`SplitPanel` lays out an arbitrary number of ordered child panels across 100% of its parent container along either the
`"horizontal"` or `"vertical"` axis, placing draggable, keyboard-accessible resize dividers (`SplitHandle`) between
adjacent panes. It manages proportional percentage state (`sum = 100%`), pixel `minSize`/`maxSize` clamping,
double-click resets, and optional collapsible panes (`SplitPane`).

## 2. Decomposition Map

- **`SplitPanel`** (`/home/user/litargy/src/components/SplitPanel/SplitPanel.tsx`): Measures container size, normalizes
  percentage shares, clamps adjacent pair drags, and renders ordered panes and handles.
- **`SplitPane`** (`/home/user/litargy/src/components/SplitPanel/SplitPane.tsx`): Optional wrapper supplying per-pane
  `defaultSize` (`%`), `minSize` (`px`), `maxSize` (`px`), and `collapsible`.
- **`SplitHandle`** (`/home/user/litargy/src/components/SplitPanel/SplitHandle.tsx`): `role="separator"` drag handle
  with pointer capture, keyboard stepping, double-click reset, and collapse chevron buttons.

## 3. Props & Types (`ComponentProps`)

```ts
export type SplitPanelOrientation = "horizontal" | "vertical";
export type SplitHandleAppearance = "pill" | "line" | "gutter";

export type SplitPanelProps = {
  children: ReactNode;
  orientation?: SplitPanelOrientation; // default "horizontal"
  sizes?: number[]; // percentage array
  defaultSizes?: number[]; // percentage array
  minSize?: number; // default 64 (px)
  handleAppearance?: SplitHandleAppearance; // default "pill"
  variant?: Variant; // default "inherit"
  onResize?: (sizes: number[]) => void;
  onResizeEnd?: (sizes: number[]) => void;
  className?: string;
};

export type SplitPaneProps = {
  children: ReactNode;
  defaultSize?: number; // percentage 0..100
  minSize?: number; // px
  maxSize?: number; // px
  collapsible?: boolean;
  className?: string;
};
```

- Accepts plain child elements directly (equal `100 / N` split) or `<SplitPane>` wrappers for per-pane constraints.
- Controlled via `sizes` + `onResize`, or uncontrolled via `defaultSizes` / `SplitPane.defaultSize`.

## 4. Visual & Styling Contract

- **CSS Modules**: `SplitPanel.module.css`, `SplitHandle.module.css`.
- **`--comp-*` tokens**: `--comp-surface`, `--comp-surface-elevated`, `--comp-surface-hover`, `--comp-surface-text`,
  `--comp-divider`, `--comp-border`, `--comp-border-hover`, `--comp-border-focus`, `--comp-glow`.
- **Theme tokens**: `--border-width-2`, `--corner-radius-pill`, `--corner-radius-full`, `--gap-half`,
  `--transition-fast`.
- Panes disable flex transition (`transition: none`) so dragging tracks the pointer at full frame rate.

## 5. Compatibility Matrix

- **Non-scrollable layouts (`AppShell scrollMode="none"`, `WorkspacePage`)**:
  `width: 100%; height: 100%; flex: 1; min-width: 0; min-height: 0;` fills the enclosing workspace and supports
  arbitrary horizontal/vertical nesting.
- **Pane contents**: Single child per pane stretches to 100% width and height automatically
  (`.pane > :only-child { flex: 1 }`), compatible with `Panel`, `ScrollableContainer`, `ObjectTable`, and nested
  `SplitPanel`.

## 6. Usage Examples & Interaction Capabilities

```tsx
<SplitPanel orientation="horizontal" defaultSizes={[25, 75]}>
  <SplitPane minSize={140} collapsible>
    <ScrollableContainer padding="3">Sidebar</ScrollableContainer>
  </SplitPane>
  <SplitPane minSize={240}>
    <Panel surface="1" padding="4">Workspace</Panel>
  </SplitPane>
</SplitPanel>
```

- **Pointer**: Drag handle to resize adjacent panes; drag a collapsible pane past `45%` of `minSize` to snap-collapse;
  double-click handle to reset to initial proportions.
- **Keyboard**: `ArrowLeft`/`ArrowRight` (horizontal) or `ArrowUp`/`ArrowDown` (vertical) steps by `1%` (`5%` with
  `Shift`); `Home`/`End` moves to bounds; `Enter` toggles collapse when adjacent pane is `collapsible`.

## 7. Dependencies

- Internal: `Variant`.
- External: `react`, `clsx`.
