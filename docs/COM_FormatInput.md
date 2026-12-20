# COM_FormatInput

## 1. Purpose & Responsibility (Single Responsibility)

`FormatInput` renders a single-line string `<input type="text">` primitive (with browser autocomplete disabled) that
validates its current value against a provided `RegExp` when the user leaves the field (`onLeave`) and reports
`(value, isMatch)`.
It does **not** perform auto-completion, render error messages, or tint itself red on mismatch; error rendering and
`.variant-danger` highlighting are delegated to `InputLabel`.

## 2. Decomposition Map

- **`FormatInput` (`FormatInput.tsx`)** — Standalone formatted input primitive owning regex evaluation on blur and
  `(value: string, isMatch: boolean)` reporting.
- **Shared Input Surface (`src/components/Input/inputBase.module.css` + `.input-control` in `theme.css`)** — Identical
  visual styling to `TextInput` and `NumberInput`.
- **Parent Wrapper (`COM_InputLabel`)** — Receives validation state derived from `onLeave`'s `isMatch` and handles error
  text + `.variant-danger` border/focus highlight.

## 3. Props & Types (`ComponentProps`)

```ts
export type FormatInputProps = {
  pattern: RegExp;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  variant?: Variant;
  disabled?: boolean;
  readOnly?: boolean;
  maxLength?: number;
  autoFocus?: boolean;
  onChange?: (value: string) => void;
  onLeave?: (value: string, isMatch: boolean) => void;
  className?: string;
};
```

- `pattern` (required): `RegExp` evaluated strictly against the raw string value on `blur` (`onLeave`). Global/sticky
  flags (`g`, `y`) are stripped internally so repeated checks never drift via `lastIndex`.
- `value` / `defaultValue` (optional): Controlled or uncontrolled string value.
- `placeholder` (optional): Placeholder text rendered in `--comp-text-dim`.
- `variant` (optional, default `"inherit"`): Color variant applied as `.variant-${variant}` when not `"inherit"`.
- `disabled`, `readOnly`, `maxLength`, `autoFocus` (optional): Standard input flags/constraints.
- `onChange` (optional): Delegate invoked with the current `string` on every input change.
- `onLeave` (optional): Delegate invoked on `blur` with `(value: string, isMatch: boolean)` where `isMatch` is the
  direct result of testing `pattern` against the raw `value` (including empty string `""`).
- `className` (optional): Extra class name for layout overrides.

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/Input/inputBase.module.css`
- **Variant variables consumed (`variants.css`):**
    - `--comp-surface-2`, `--comp-surface`, `--comp-surface-text`, `--comp-text-dim`
    - `--comp-border`, `--comp-border-hover`, `--comp-border-focus`, `--comp-glow`
    - `--comp-disabled-bg`, `--comp-disabled-border`, `--comp-disabled-text`
- **Theme classes & tokens consumed (`theme.css`):**
    - `.input-control` (`height: var(--size-input)` = `3.6rem`, `padding: 0 var(--space-3)`, `gap: var(--gap-2)`,
      `border-radius: var(--corner-radius-2)`, `border-width: var(--border-width-2)`)
    - `--font-base`, `--border-glow-width`, `--opacity-disabled`, `--transition-normal`

## 5. Compatibility Matrix

| Context                                             | Behavior                                                                                                                             | Notes                                                                             |
|:----------------------------------------------------|:-------------------------------------------------------------------------------------------------------------------------------------|:----------------------------------------------------------------------------------|
| Inside `InputLabel`                                 | Visually identical to `TextInput` and `NumberInput`; highlights automatically when parent sets `error` from `onLeave(..., isMatch)`. | Keeps validation state external and clean.                                        |
| Standalone (`TaskBarContainer` / `Modal` / `Panel`) | Self-contained fixed `3.6rem` height box with `autoComplete="off"`.                                                                  | Can drive external validation banners or submit guards via `onLeave`.             |
| Consistency with future `ComboBox` / Pickers        | Shares `.input-control` and `inputBase.module.css`.                                                                                  | Uniform height (`3.6rem`), radius (`0.8rem`), padding (`1.2rem`), and focus ring. |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { FormatInput, InputLabel } from "litargy";

<InputLabel label="Email" tag="required" error={emailError}>
  <FormatInput
    value={email}
    pattern={/^[^\s@]+@[^\s@]+\.[^\s@]+$/}
    placeholder="user@domain.com"
    onChange={(next) => {
      setEmail(next);
      setEmailError(undefined);
    }}
    onLeave={(_val, isMatch) => {
      setEmailError(isMatch ? undefined : "Invalid email format");
    }}
  />
</InputLabel>
```

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `Variant` (`src/types/variant.ts`), `src/components/Input/inputBase.module.css`,
  `styles/theme.css`, `styles/variants.css`, `dist/style.css`.
