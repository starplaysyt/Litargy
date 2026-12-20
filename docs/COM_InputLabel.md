# COM_InputLabel

## 1. Purpose & Responsibility (Single Responsibility)

`InputLabel` is a field wrapper (`<label>`) responsible for displaying a top header (`label` on the left, optional
`required`/`readonly` tag on the right), rendering a single input-family child (`TextInput`, `NumberInput`, or future
`FormatInput` / `ComboBox` / pickers), displaying validation error text below, and driving error highlighting via
`.variant-danger`.
It does **not** manage input value parsing, keyboard input filtering, or the input box's own border/surface styling.

## 2. Decomposition Map

- **`InputLabel` (`InputLabel.tsx` + `InputLabel.module.css`)** — Owns field chrome (header label, `tag`, validation
  `error` display, and automatic `.variant-danger` cascade on error).
- **Child Input Primitives (`COM_TextInput`, `COM_NumberInput`, `COM_FormatInput`, `COM_ComboBox`, etc.)** — Own value
  entry, input constraints, `onChange`/`onLeave` delegates, and the shared `.input-control` surface, inheriting
  `--comp-*` colors from `InputLabel`.

## 3. Props & Types (`ComponentProps`)

```ts
export type InputLabelTag = "required" | "readonly";

export type InputLabelProps = {
  label?: string;
  tag?: InputLabelTag;
  error?: string;
  variant?: Variant;
  children: ReactNode;
  className?: string;
};
```

- `label` (optional): Header caption rendered on the left in uppercase dim typography (`font-base-uppercase`).
- `tag` (optional): `"required"` (accent yellow `#facc14` via `.variant-primary`) or `"readonly"` (dim text via
  `--comp-text-dim`) rendered on the top right.
- `error` (optional): Validation error message displayed below `children`. When non-empty, `InputLabel` overrides its
  effective variant to `"danger"` so any child with `variant="inherit"` highlights its border and focus glow in danger
  red.
- `variant` (optional, default `"inherit"`): Color variant applied when `error` is empty.
- `children` (required): Input component wrapped by the `<label>`.
- `className` (optional): Extra class name for parent grid/flex layouts.

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/InputLabel/InputLabel.module.css`
- **Variant variables consumed (`variants.css`):**
    - `--comp-text-dim` (label text and `"readonly"` tag)
    - `--comp-text` (`error` message text, which resolves to `--color-danger` under `.variant-danger`, and `"required"`
      tag via `.variant-primary`)
- **Theme tokens & typography consumed (`theme.css`, `typography.css`):**
    - `--gap-1` (`0.4rem`) between header, input child, and error message
    - `.font-small-uppercase`, `.font-small`

## 5. Compatibility Matrix

| Context                                     | Behavior                                                                                | Notes                                                                                       |
|:--------------------------------------------|:----------------------------------------------------------------------------------------|:--------------------------------------------------------------------------------------------|
| Wrapping `TextInput` / `NumberInput`        | Clicking the header label focuses the wrapped `<input>`.                                | Child uses `variant="inherit"` by default and highlights automatically when `error` is set. |
| Future `FormatInput` / `ComboBox` / Pickers | Accepts any `ReactNode` child; `.variant-danger` cascades uniformly via CSS `--comp-*`. | Ensures uniform field header, spacing, and validation UX across all input types.            |
| `Modal` / `Panel` / Grid forms              | `width: 100%`, `display: grid`.                                                         | Stretches cleanly to parent column width.                                                   |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { InputLabel, TextInput, NumberInput } from "litargy";

<InputLabel label="Full Name" tag="required" error={nameError}>
  <TextInput value={name} placeholder="Enter full name" onChange={setName} onLeave={validateName} />
</InputLabel>

<InputLabel label="Account ID" tag="readonly">
  <TextInput value="usr_123" readOnly />
</InputLabel>

<InputLabel label="Limit" variant="info">
  <NumberInput value={limit} onChange={setLimit} />
</InputLabel>
```

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `Variant` (`src/types/variant.ts`), `styles/theme.css`, `styles/variants.css`,
  `styles/typography.css`, `dist/style.css`.
