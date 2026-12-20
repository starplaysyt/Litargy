# COM_HeaderLabel

## 1. Purpose & Responsibility (Single Responsibility)

`HeaderLabel` renders single-line, non-wrapping heading or label text (`children: ReactNode`) with centralized size,
alignment, weight/bold, uppercase, truncation, dim, and color-variant controls.
It does **not** wrap into multiple lines or render surrounding card/panel layout (multi-line text belongs to
`Paragraph`).

## 2. Decomposition Map

- **`HeaderLabel` (`HeaderLabel.tsx` + `HeaderLabel.module.css`)** — Renders the semantic tag (`as`), single-line
  `white-space: nowrap`, and optional ellipsis truncation (`truncate`).
- **`textBase` (`src/components/Text/textBase.module.css`)** — Shared CSS Module mapping `--font-*` sizes, weights
  (`normal`, `semibold`, `bold`), `uppercase`, horizontal alignment, `--comp-text`, and `--comp-text-dim` in one central
  place for both `HeaderLabel` and `Paragraph`.

## 3. Props & Types (`ComponentProps`)

```ts
export type HeaderLabelProps = {
  children: ReactNode;
  as?: HeaderTag;       // "h1" | "h2" | "h3" | "h4" | "span" | "div" (default "span")
  size?: TextSize;      // "small" | "base" | "md" | "lg" | "xl" | "2xl" (default "lg")
  align?: HeaderAlign;  // "left" | "center" | "right" (default "left")
  bold?: boolean;
  weight?: TextWeight;  // "normal" | "semibold" | "bold"
  uppercase?: boolean;  // default false
  truncate?: boolean;   // default true
  variant?: Variant;    // default "inherit"
  dim?: boolean;        // default false
  className?: string;
};
```

- `children` (required): Text or inline React content rendered inside the header tag.
- `as` (optional, default `"span"`): Semantic HTML element rendered.
- `size` (optional, default `"lg"`): Selects `--font-${size}` from `theme.css`.
- `align` (optional, default `"left"`): Horizontal text alignment (`left | center | right`).
- `weight` / `bold` (optional): Overrides default font weight of the selected `--font-*` token (`weight` takes
  precedence over `bold`).
- `uppercase` (optional, default `false`): Applies uppercase transform and `0.06em` letter spacing.
- `truncate` (optional, default `true`): Applies `overflow: hidden; text-overflow: ellipsis;` on single-line overflow.
- `variant` (optional, default `"inherit"`): Color variant applied as `.variant-${variant}`.
- `dim` (optional, default `false`): Uses `--comp-text-dim` instead of `--comp-text`.

## 4. Visual & Styling Contract

- **CSS Modules:** `litargy/src/components/HeaderLabel/HeaderLabel.module.css` +
  `litargy/src/components/Text/textBase.module.css`
- **Variant variables consumed (`variants.css`):** `--comp-text`, `--comp-text-dim`
- **Theme tokens consumed (`theme.css`):** `--font-small`, `--font-base`, `--font-md`, `--font-lg`, `--font-xl`,
  `--font-2xl`, `--font-weight-semibold`, `--font-weight-bold`, `--transition-normal`

## 5. Compatibility Matrix

| Context                                                        | Behavior                                                                                                                        | Notes                                                                                      |
|:---------------------------------------------------------------|:--------------------------------------------------------------------------------------------------------------------------------|:-------------------------------------------------------------------------------------------|
| Inside Flex Row (`Modal` header, `TaskBar`, `Panel` title bar) | `display: block; min-width: 0; max-width: 100%;` allows single-line ellipsis truncation without pushing sibling buttons/badges. | Combine with `flex: 1` via `className` if the label should expand to fill remaining space. |
| Inside `.variant-*` container                                  | Inherits `--comp-text` / `--comp-text-dim` when `variant="inherit"`.                                                            | Overridden cleanly when an explicit `variant` prop is provided.                            |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { HeaderLabel } from "litargy";

<HeaderLabel as="h2" size="xl" bold uppercase variant="primary">
  Cluster Status
</HeaderLabel>
```

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `src/types/typography.ts`, `src/types/variant.ts`, `src/components/Text/textBase.module.css`,
  `styles/theme.css`, `styles/variants.css`, `dist/style.css`.
