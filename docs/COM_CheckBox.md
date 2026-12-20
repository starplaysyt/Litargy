# COM_CheckBox

## 1. Purpose & Responsibility (Single Responsibility)

`CheckBox` renders a boolean or tri-state (`indeterminate`) checkbox control with optional inline `label` and
`description`. When text props are omitted, it operates as a compact bare control suitable for table cells
(`ObjectTableBody`) or external wrappers (`InputLabel`). It does not manage form validation messages or field grouping
itself.

## 2. Decomposition Map

- **`CheckBox`** (`/home/user/litargy/src/components/CheckBox/CheckBox.tsx`): Native `<input type="checkbox">` paired
  with a custom styled visual box (`Icon` check mark or horizontal indeterminate dash) and optional text group.
- **Consumers**: `ObjectTableBody` (row and select-all checkboxes), `InputLabel`, and settings/form layouts.

## 3. Props & Types (`ComponentProps`)

```ts
export type CheckBoxLabelPosition = "right" | "left";

export type CheckBoxProps = {
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  label?: string;
  description?: string;
  labelPosition?: CheckBoxLabelPosition;
  fullWidth?: boolean;
  size?: ControlSize; // "1" | "2" | "3", default "2"
  variant?: Variant; // default "inherit"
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

- Supports both controlled (`checked` + `onChange`) and uncontrolled (`defaultChecked`) modes.
- `indeterminate` synchronizes `HTMLInputElement.indeterminate` and displays a horizontal dash inside the box.
- `readOnly` blocks pointer and keyboard toggles (`aria-readonly="true"`) while keeping readable contrast distinct from
  `disabled`.

## 4. Visual & Styling Contract

- **CSS Module**: `/home/user/litargy/src/components/CheckBox/CheckBox.module.css`
- **`--comp-*` tokens**: `--comp-border`, `--comp-border-focus`, `--comp-surface`, `--comp-surface-2`,
  `--comp-surface-text`, `--comp-text-muted`, `--comp-selection-bg`, `--comp-selection-bg-hover`,
  `--comp-selection-text`, `--comp-disabled-bg`, `--comp-disabled-border`, `--comp-disabled-text`.
- **Theme tokens**: `--border-width-2`, `--corner-radius-3`, `--gap-half`, `--gap-2`, `--shadow-focus`,
  `--opacity-disabled`, `--transition-fast`, `--press-offset`.

## 5. Compatibility Matrix

- **`ObjectTableBody`**: Used in bare mode (`ariaLabel`) for row and select-all checkboxes.
- **`InputLabel` / `Panel` / `Stack` / `Modal`**: Adapts to parent `.variant-*` context or explicit `variant` prop;
  `labelPosition="left"` flips order with `justify-content: space-between`.

## 6. Usage Examples & Interaction Capabilities

```tsx
<CheckBox
  checked={allSelected}
  indeterminate={someSelected}
  variant="primary"
  label="Select all items"
  description="Includes hidden layers"
  onChange={handleToggleAll}
/>
```

- **Keyboard**: `Tab` moves focus with focus ring (`:focus-visible`); `Space` toggles unless `disabled` or `readOnly`.

## 7. Dependencies

- Internal: `Icon`, `ControlSize`, `Variant`.
- External: `react`, `clsx`.
