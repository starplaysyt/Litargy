# COM_TextArea

## 1. Purpose & Responsibility (Single Responsibility)

`TextArea` renders a styled multiline text field consistent with `TextInput`, supporting manual resize modes, optional
`autoGrow` height expansion bounded by `minRows`/`maxRows`, and an optional character counter (`showCount`). Label,
required/readonly badges, and validation messages belong to `InputLabel`.

## 2. Decomposition Map

- **`TextArea`** (`/home/user/litargy/src/components/TextArea/TextArea.tsx`): Wraps native `<textarea>` with optional
  counter footer and auto-grow height measurement.
- **Shared style base**: `/home/user/litargy/src/components/Input/inputBase.module.css`.
- **Parent wrapper**: `InputLabel` (handles label, tag, and `danger` error state).

## 3. Props & Types (`ComponentProps`)

```ts
export type TextAreaResize = "none" | "vertical" | "horizontal" | "both";

export type TextAreaProps = {
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  variant?: Variant; // default "inherit"
  disabled?: boolean;
  readOnly?: boolean;
  rows?: number; // default 4
  minRows?: number;
  maxRows?: number;
  autoGrow?: boolean; // default false
  resize?: TextAreaResize; // default "vertical" (or "none" when autoGrow is true)
  showCount?: boolean; // default false
  maxLength?: number;
  autoFocus?: boolean;
  spellCheck?: boolean;
  wrap?: "soft" | "hard" | "off";
  id?: string;
  name?: string;
  ariaLabel?: string;
  onChange?: (value: string) => void;
  onLeave?: (value: string) => void;
  className?: string;
};
```

- Supports controlled (`value` + `onChange`) and uncontrolled (`defaultValue`) modes.
- Fires `onLeave(value)` on blur, matching `TextInput`.

## 4. Visual & Styling Contract

- **CSS Modules**: `inputBase.module.css` + `/home/user/litargy/src/components/TextArea/TextArea.module.css`.
- **`--comp-*` tokens**: `--comp-border`, `--comp-border-hover`, `--comp-border-focus`, `--comp-glow`, `--comp-surface`,
  `--comp-surface-2`, `--comp-surface-text`, `--comp-text`, `--comp-text-dim`, `--comp-disabled-bg`,
  `--comp-disabled-border`, `--comp-disabled-text`.
- **Theme tokens**: `--font-base`, `--space-2`, `--space-3`, `--space-4`, `--gap-1`, `--corner-radius-2`,
  `--border-width-2`, `--border-glow-width`, `--size-input`, `--opacity-disabled`, `--transition-normal`.
- Explicitly excludes `width`/`height` from CSS transitions so drag-resizing remains responsive.

## 5. Compatibility Matrix

- **`InputLabel`**: Automatically turns red on `error` via `.variant-danger` inheritance.
- **`Panel` / `Modal` / `ScrollableContainer`**: `width: 100%` fits fluidly in grid or stack layouts.

## 6. Usage Examples & Interaction Capabilities

```tsx
<InputLabel label="DESCRIPTION" tag="required" error={descError}>
  <TextArea
    value={description}
    placeholder="Write project notes or metadata..."
    autoGrow
    minRows={3}
    maxRows={8}
    maxLength={500}
    showCount
    onChange={setDescription}
    onLeave={validateDescription}
  />
</InputLabel>
```

## 7. Dependencies

- Internal: `inputBase.module.css`, `Variant`.
- External: `react`, `clsx`.
