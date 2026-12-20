# COM_Divider

## 1. Purpose & Responsibility (Single Responsibility)

`Divider` renders a hairline (`--border-width-2`) horizontal or vertical separator with an optional centered uppercase
`HeaderLabel` and variant color support.
It does **not** add outer margins or container padding (parent `Stack` / `Grid` gap controls spacing).

## 2. Decomposition Map

- **`Divider` (`Divider.tsx` + `Divider.module.css`)** — Renders `role="separator"` horizontal line, vertical line, or
  labeled horizontal line.
- **`HeaderLabel` (`COM_HeaderLabel`)** — Renders the optional centered small uppercase dimmed label.

## 3. Props & Types (`ComponentProps`)

```ts
export type DividerProps = {
  orientation?: DividerOrientation; // "horizontal" | "vertical" (default "horizontal")
  variant?: Variant;                // default "inherit"
  label?: string;                   // supported when orientation="horizontal"
  className?: string;
};
```

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/Divider/Divider.module.css`
- **Variant variables consumed (`variants.css`):** `--comp-border`
- **Theme tokens consumed (`theme.css`):** `--border-width-2`, `--gap-3`, `--space-4`

## 5. Compatibility Matrix

| Context                        | Behavior                                                                | Notes                                                                                   |
|:-------------------------------|:------------------------------------------------------------------------|:----------------------------------------------------------------------------------------|
| Inside `Stack direction="row"` | `orientation="vertical"` uses `align-self: stretch` to span row height. | Inside `Stack direction="column"`, default `orientation="horizontal"` spans full width. |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { Divider } from "litargy";

<Divider label="Or continue with" variant="info" />
```

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `HeaderLabel` (`COM_HeaderLabel`), `src/types/variant.ts`, `styles/theme.css`,
  `styles/variants.css`, `dist/style.css`.
