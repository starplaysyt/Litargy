# COM_ToggleBox

## 1. Purpose & Responsibility (Single Responsibility)

`ToggleBox` renders an accessible boolean switch (`role="switch"`) with a sliding circular thumb, optional inside-track
indicators (`I / O` or custom `onIcon` / `offIcon`), and optional inline `label` and `description`. It does not perform
persistence or validation.

## 2. Decomposition Map

- **`ToggleBox`** (`/home/user/litargy/src/components/ToggleBox/ToggleBox.tsx`): Visually hidden
  `<input type="checkbox" role="switch">`, animated pill track with indicator slots + thumb, and optional text group.
- **Sibling primitive**: `CheckBox` (when tri-state or selection semantics are needed instead of immediate on/off switch
  semantics).

## 3. Props & Types (`ComponentProps`)

```ts
export type ToggleBoxLabelPosition = "right" | "left";

export type ToggleBoxProps = {
  checked?: boolean;
  defaultChecked?: boolean;
  label?: string;
  description?: string;
  labelPosition?: ToggleBoxLabelPosition;
  fullWidth?: boolean;
  size?: ControlSize; // "1" | "2" | "3", default "2"
  variant?: Variant; // default "inherit"
  showIndicators?: boolean; // default true
  onIcon?: IconToken;
  offIcon?: IconToken;
  disabled?: boolean;
  readOnly?: boolean;
  id?: string;
  name?: string;
  title?: string;
  ariaLabel?: string;
  onChange?: (checked: boolean) => void;
  className?: string;
};
```

- Supports controlled (`checked`) and uncontrolled (`defaultChecked`) modes.
- When `showIndicators` is `true` (default), renders an `I` bar on the active side and an `O` ring on the inactive side;
  `onIcon` / `offIcon` override either slot with an `IconToken`. Set `showIndicators={false}` (without custom icons) for
  a clean pill track.
- `readOnly` prevents toggling (`aria-readonly="true"`) without applying disabled opacity.

## 4. Visual & Styling Contract

- **CSS Module**: `/home/user/litargy/src/components/ToggleBox/ToggleBox.module.css`
- **`--comp-*` tokens**: `--comp-border`, `--comp-border-focus`, `--comp-surface`, `--comp-surface-2`,
  `--comp-surface-text`, `--comp-text-dim`, `--comp-text-muted`, `--comp-selection-bg`, `--comp-selection-bg-hover`,
  `--comp-selection-text`, `--comp-disabled-bg`, `--comp-disabled-border`, `--comp-disabled-text`.
- **Theme tokens**: `--border-width-2`, `--corner-radius-pill`, `--corner-radius-full`, `--gap-half`, `--gap-2`,
  `--shadow-1`, `--shadow-focus`, `--opacity-disabled`, `--transition-fast`.

## 5. Compatibility Matrix

- **Settings rows (`Panel` / `Stack`)**: `labelPosition="left"` aligns label on the left and switch on the right
  (`width: 100%` or flex container).
- **Toolbars / `InputLabel`**: Omit `label` and `description` and pass `ariaLabel` for a compact bare switch.

## 6. Usage Examples & Interaction Capabilities

```tsx
<ToggleBox
  checked={snapToGrid}
  variant="success"
  label="Snap to pixel grid"
  description="Align vector points to whole pixels"
  labelPosition="left"
  onIcon="check"
  offIcon="close"
  onChange={setSnapToGrid}
/>
```

- **Keyboard**: `Tab` focuses the switch; `Space` toggles state unless `disabled` or `readOnly`.

## 7. Dependencies

- Internal: `Icon`, `IconToken`, `ControlSize`, `Variant`.
- External: `react`, `clsx`.
