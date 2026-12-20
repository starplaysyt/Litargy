# COM_Stack

## 1. Purpose & Responsibility (Single Responsibility)

`Stack` is a one-dimensional flex layout container (`direction="row" | "column"`) responsible purely for child spacing
(`gap`), alignment (`align`), justification (`justify`), wrapping (`wrap`), and full-width stretching (`fullWidth`).
It does **not** render backgrounds, borders, or shadows (compose with `Panel` when surface styling is needed).

## 2. Decomposition Map

- **`Stack` (`Stack.tsx` + `Stack.module.css`)** — Renders a flex container mapped to `--space-1..6` gap tokens and
  semantic HTML container tags.

## 3. Props & Types (`ComponentProps`)

```ts
export type StackProps = {
  children: ReactNode;
  direction?: StackDirection; // "row" | "column" (default "column")
  gap?: SpaceToken;           // "0".."6" (default "3")
  align?: LayoutAlign;        // "start" | "center" | "end" | "stretch" | "baseline" (default "stretch")
  justify?: StackJustify;     // "start" | "center" | "end" | "between" | "around" (default "start")
  wrap?: boolean;             // default false
  fullWidth?: boolean;        // default false
  as?: StackTag;              // "div" | "section" | "nav" | "header" | "footer" (default "div")
  className?: string;
};
```

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/Stack/Stack.module.css`
- **Theme tokens consumed (`theme.css`):** `--space-1..6`

## 5. Compatibility Matrix

| Context                              | Behavior                                                                          | Notes                                                   |
|:-------------------------------------|:----------------------------------------------------------------------------------|:--------------------------------------------------------|
| Inside `Panel` / `Section` / `Modal` | `min-width: 0` prevents flex items like truncated `HeaderLabel` from overflowing. | Combine with `wrap` for responsive button/badge groups. |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { Stack, Button } from "litargy";

<Stack direction="row" align="center" justify="between" wrap gap="2">
  <Button text="Cancel" kind="ghost" />
  <Button text="Save" variant="primary" kind="primary" />
</Stack>
```

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `src/types/layout.ts`, `styles/theme.css`, `dist/style.css`.
