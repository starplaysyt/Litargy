# COM_TextInput

## 1. Purpose & Responsibility (Single Responsibility)

`TextInput` renders a single-line string `<input type="text">` primitive with dim placeholder styling, variant-aware
border/focus states, and clean string `onChange` / `onLeave` delegates.
It does **not** render field labels, required/readonly indicators, or validation error text (those belong to
`InputLabel`).

## 2. Decomposition Map

- **`TextInput` (`TextInput.tsx`)** — Standalone string input primitive.
- **Shared Input Surface (`src/components/Input/inputBase.module.css` + `.input-control` in `theme.css`)** — Shared box
  model, surface, border, placeholder, hover, focus, readonly, and disabled rules reused across `TextInput`,
  `NumberInput`, and future input-family components (`FormatInput`, `ComboBox`).
- **Parent Wrapper (`COM_InputLabel`)** — Optional parent providing label, tag, and error-driven `.variant-danger`
  cascade.

## 3. Props & Types (`ComponentProps`)

```ts
export type TextInputProps = {
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  variant?: Variant;
  disabled?: boolean;
  readOnly?: boolean;
  maxLength?: number;
  autoFocus?: boolean;
  onChange?: (value: string) => void;
  onLeave?: (value: string) => void;
  className?: string;
};
```

- `value` / `defaultValue` (optional): Controlled or uncontrolled string value.
- `placeholder` (optional): Placeholder text rendered in `--comp-text-dim`.
- `variant` (optional, default `"inherit"`): Color variant applied as `.variant-${variant}` when not `"inherit"`.
- `disabled` (optional, default `false`): Disables input and applies `--comp-disabled-*` + `--opacity-disabled`.
- `readOnly` (optional, default `false`): Prevents editing and applies subtle surface styling (`--comp-surface` +
  `--comp-text-dim`).
- `maxLength`, `autoFocus` (optional): Native HTML input constraints.
- `onChange` (optional): Delegate invoked with the updated `string` on every input change.
- `onLeave` (optional): Delegate invoked with the current `string` on `blur`.
- `className` (optional): Extra class name for layout overrides.

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/Input/inputBase.module.css`
- **Variant variables consumed (`variants.css`):**
    - `--comp-surface-2` (default background), `--comp-surface` (readonly background)
    - `--comp-surface-text` (typed text color), `--comp-text-dim` (placeholder and readonly text)
    - `--comp-border`, `--comp-border-hover`, `--comp-border-focus`, `--comp-glow` (focus ring)
    - `--comp-disabled-bg`, `--comp-disabled-border`, `--comp-disabled-text`
- **Theme classes & tokens consumed (`theme.css`):**
    - `.input-control` (`height: var(--size-input)` = `3.6rem`, `padding: 0 var(--space-3)`, `gap: var(--gap-2)`,
      `border-radius: var(--corner-radius-2)`, `border-width: var(--border-width-2)`)
    - `--font-base`, `--border-glow-width`, `--opacity-disabled`, `--transition-normal`

## 5. Compatibility Matrix

| Context                                             | Behavior                                                                                         | Notes                                                                                         |
|:----------------------------------------------------|:-------------------------------------------------------------------------------------------------|:----------------------------------------------------------------------------------------------|
| Inside `InputLabel`                                 | `width: 100%`; inherits `.variant-danger` automatically when `InputLabel` has `error`.           | Border and focus glow switch to danger colors without extra props on `TextInput`.             |
| Standalone (`TaskBarContainer` / `Modal` / `Panel`) | Self-contained fixed `3.6rem` height box with `--comp-surface-2` background and `--comp-border`. | Can override `variant` independently when needed.                                             |
| Consistency with future `FormatInput` / `ComboBox`  | Uses `.input-control` + `inputBase.module.css`.                                                  | Guarantees matching height (`3.6rem`), radius (`0.8rem`), padding (`1.2rem`), and focus ring. |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { TextInput } from "litargy";

<TextInput
  value={name}
  placeholder="Enter full name"
  onChange={(next) => setName(next)}
  onLeave={(finalValue) => validate(finalValue)}
/>
```

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `Variant` (`src/types/variant.ts`), `src/components/Input/inputBase.module.css`,
  `styles/theme.css`, `styles/variants.css`, `dist/style.css`.
