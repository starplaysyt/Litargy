# COM_NumberInput

## 1. Purpose & Responsibility (Single Responsibility)

`NumberInput` renders a numeric input primitive accepting only numbers (`number | null`), supporting decimal/negative
configuration, clamping on leave, ArrowUp/ArrowDown stepping, and clean `onChange` / `onLeave` delegates.
It does **not** render field labels, required/readonly indicators, or validation error messages (those belong to
`InputLabel`).

## 2. Decomposition Map

- **`NumberInput` (`NumberInput.tsx`)** — Standalone numeric input primitive managing strict numeric character
  filtering, focused draft string buffering (for intermediate states like `"-"` or `"12."`), clamping, and
  `number | null` delegates.
- **Shared Input Surface (`src/components/Input/inputBase.module.css` + `.input-control` in `theme.css`)** — Identical
  visual styling to `TextInput`.
- **Parent Wrapper (`COM_InputLabel`)** — Optional parent providing label, tag, and error-driven `.variant-danger`
  cascade.

## 3. Props & Types (`ComponentProps`)

```ts
export type NumberInputProps = {
  value?: number | null;
  defaultValue?: number | null;
  placeholder?: string;
  variant?: Variant;
  disabled?: boolean;
  readOnly?: boolean;
  min?: number;
  max?: number;
  step?: number;
  allowDecimal?: boolean;
  allowNegative?: boolean;
  autoFocus?: boolean;
  onChange?: (value: number | null) => void;
  onLeave?: (value: number | null) => void;
  className?: string;
};
```

- `value` / `defaultValue` (optional): Controlled or uncontrolled `number | null` (`null` represents an empty field).
- `placeholder` (optional): Dim placeholder text.
- `variant` (optional, default `"inherit"`): Color variant applied as `.variant-${variant}` when not `"inherit"`.
- `disabled`, `readOnly`, `autoFocus` (optional): Native input state flags.
- `min`, `max` (optional): Numeric bounds applied on `onLeave` (blur) and `ArrowUp`/`ArrowDown` stepping.
- `step` (optional, default `1`): Increment/decrement step for `ArrowUp` / `ArrowDown`.
- `allowDecimal` (optional, default `true`): Permits decimal separator (`.` or `,` normalized to `.`).
- `allowNegative` (optional, default `true`): Permits leading `-`.
- `onChange` (optional): Delegate invoked with `number | null` whenever the input represents empty (`null`) or a valid
  finite number.
- `onLeave` (optional): Delegate invoked on `blur` after normalizing incomplete drafts (`"-"`/`"."` -> `null`) and
  clamping to `[min, max]`.
- `className` (optional): Extra class name for layout overrides.

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/Input/inputBase.module.css`
- **Variant variables consumed (`variants.css`):**
    - `--comp-surface-2`, `--comp-surface`, `--comp-surface-text`, `--comp-text-dim`
    - `--comp-border`, `--comp-border-hover`, `--comp-border-focus`, `--comp-glow`
    - `--comp-disabled-bg`, `--comp-disabled-border`, `--comp-disabled-text`
- **Theme classes & tokens consumed (`theme.css`):**
    - `.input-control` (`height: var(--size-input)` = `3.6rem`, `padding: 0 var(--space-3)`,
      `border-radius: var(--corner-radius-2)`, `border-width: var(--border-width-2)`)
    - `--font-base`, `--border-glow-width`, `--opacity-disabled`, `--transition-normal`

## 5. Compatibility Matrix

| Context                                             | Behavior                                                                                                          | Notes                                                              |
|:----------------------------------------------------|:------------------------------------------------------------------------------------------------------------------|:-------------------------------------------------------------------|
| Inside `InputLabel`                                 | Visually identical to `TextInput`; inherits `.variant-danger` automatically when `error` is set.                  | Enables uniform multi-column forms mixing text and numeric fields. |
| Standalone (`TaskBarContainer` / `Modal` / `Panel`) | Self-contained fixed `3.6rem` height box with `inputMode="decimal"                                                | "numeric"`.                                                        | Prevents non-numeric characters while keeping typing fluid for decimals and negatives. |
| Keyboard Navigation                                 | `ArrowUp` / `ArrowDown` increments/decrements by `step` respecting `min`, `max`, `allowDecimal`, `allowNegative`. | Ignores stepping when `disabled` or `readOnly`.                    |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { NumberInput } from "litargy";

<NumberInput
  value={age}
  min={0}
  max={120}
  allowDecimal={false}
  allowNegative={false}
  placeholder="Enter age"
  onChange={(val) => setAge(val)}
  onLeave={(finalVal) => saveAge(finalVal)}
/>
```

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `Variant` (`src/types/variant.ts`), `src/components/Input/inputBase.module.css`,
  `styles/theme.css`, `styles/variants.css`, `dist/style.css`.
