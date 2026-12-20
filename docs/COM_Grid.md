# COM_Grid

## 1. Purpose & Responsibility (Single Responsibility)

`Grid` is a two-dimensional CSS Grid layout container supporting either a fixed column count or responsive `auto-fit` /
`auto-fill` tracks with token gaps.
It does **not** render surface backgrounds or borders (compose with `Panel` for card surfaces).

## 2. Decomposition Map

- **`Grid` (`Grid.tsx` + `Grid.module.css`)** — Applies `display: grid`, `--space-1..6` gap tokens, cross-axis
  alignment, and safe `minmax(min(minChildWidth, 100%), 1fr)` track sizing.

## 3. Props & Types (`ComponentProps`)

```ts
export type GridProps = {
  children: ReactNode;
  columns?: GridColumns;      // number | "auto-fit" | "auto-fill" (default "auto-fit")
  minChildWidth?: string;     // CSS length (default "24rem")
  gap?: SpaceToken;           // "0".."6" (default "3")
  align?: LayoutAlign;        // "start" | "center" | "end" | "stretch" | "baseline" (default "stretch")
  as?: GridTag;               // "div" | "section" (default "div")
  className?: string;
};
```

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/Grid/Grid.module.css`
- **Theme tokens consumed (`theme.css`):** `--space-1..6`

## 5. Compatibility Matrix

| Context          | Behavior                                                                                              | Notes                                     |
|:-----------------|:------------------------------------------------------------------------------------------------------|:------------------------------------------|
| Narrow viewports | Uses `min(minChildWidth, 100%)` inside `minmax(...)` to prevent horizontal overflow on small screens. | Set `columns={N}` for fixed column grids. |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { Grid, Panel } from "litargy";

<Grid columns="auto-fit" minChildWidth="26rem" gap="4">
  <Panel>Card 1</Panel>
  <Panel>Card 2</Panel>
</Grid>
```

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `src/types/layout.ts`, `styles/theme.css`, `dist/style.css`.
