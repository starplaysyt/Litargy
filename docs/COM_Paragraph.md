# COM_Paragraph

## 1. Purpose & Responsibility (Single Responsibility)

`Paragraph` renders multi-line wrapping text (`children: ReactNode`) as a `<p>` element with centralized size, alignment
(`left | center | right | justify`), weight/bold, uppercase, whitespace preservation (`normal | pre-line | pre-wrap`),
optional line clamping (`maxLines`), dim, and color-variant controls.
It does **not** force single-line non-wrapping display (use `HeaderLabel` for single-line headings/labels).

## 2. Decomposition Map

- **`Paragraph` (`Paragraph.tsx` + `Paragraph.module.css`)** — Renders `<p>` with `overflow-wrap: break-word`,
  `whiteSpace` modes, and optional `-webkit-line-clamp` truncation when `maxLines` is set.
- **`textBase` (`src/components/Text/textBase.module.css`)** — Shared CSS Module mapping `--font-*` sizes, weights
  (`normal`, `semibold`, `bold`), `uppercase`, horizontal alignment, `--comp-text`, and `--comp-text-dim` in one central
  place for both `Paragraph` and `HeaderLabel`.

## 3. Props & Types (`ComponentProps`)

```ts
export type ParagraphProps = {
  children: ReactNode;
  size?: TextSize;              // "small" | "base" | "md" | "lg" | "xl" | "2xl" (default "base")
  align?: TextAlign;            // "left" | "center" | "right" | "justify" (default "left")
  bold?: boolean;
  weight?: TextWeight;          // "normal" | "semibold" | "bold"
  uppercase?: boolean;          // default false
  whiteSpace?: TextWhiteSpace;  // "normal" | "pre-line" | "pre-wrap" (default "normal")
  maxLines?: number;
  variant?: Variant;            // default "inherit"
  dim?: boolean;                // default false
  className?: string;
};
```

- `children` (required): Multi-line text or inline React nodes.
- `size` (optional, default `"base"`): Selects `--font-${size}` from `theme.css`.
- `align` (optional, default `"left"`): Horizontal text alignment (`left | center | right | justify`).
- `weight` / `bold` (optional): Overrides default font weight of the selected `--font-*` token (`weight` takes
  precedence over `bold`).
- `uppercase` (optional, default `false`): Applies uppercase transform and `0.06em` letter spacing.
- `whiteSpace` (optional, default `"normal"`): Controls newline and whitespace wrapping (`normal`, `pre-line`,
  `pre-wrap`).
- `maxLines` (optional): When greater than `0`, clamps text to N lines via `-webkit-line-clamp` with trailing ellipsis.
- `variant` (optional, default `"inherit"`): Color variant applied as `.variant-${variant}`.
- `dim` (optional, default `false`): Uses `--comp-text-dim` instead of `--comp-text`.

## 4. Visual & Styling Contract

- **CSS Modules:** `litargy/src/components/Paragraph/Paragraph.module.css` +
  `litargy/src/components/Text/textBase.module.css`
- **Variant variables consumed (`variants.css`):** `--comp-text`, `--comp-text-dim`
- **Theme tokens consumed (`theme.css`):** `--font-small`, `--font-base`, `--font-md`, `--font-lg`, `--font-xl`,
  `--font-2xl`, `--font-weight-semibold`, `--font-weight-bold`, `--transition-normal`

## 5. Compatibility Matrix

| Context                                      | Behavior                                                                                                          | Notes                                                           |
|:---------------------------------------------|:------------------------------------------------------------------------------------------------------------------|:----------------------------------------------------------------|
| Inside `Container` / `Modal` / `Panel` cards | `min-width: 0; max-width: 100%; overflow-wrap: break-word;` prevents long tokens from overflowing narrow columns. | Supports `maxLines` to keep card heights uniform.               |
| Inside `.variant-*` container                | Inherits `--comp-text` / `--comp-text-dim` when `variant="inherit"`.                                              | Overridden cleanly when an explicit `variant` prop is provided. |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { Paragraph } from "litargy";

<Paragraph size="md" whiteSpace="pre-line" maxLines={3} dim>
  {"Line one.\nLine two with preserved break."}
</Paragraph>
```

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `src/types/typography.ts`, `src/types/variant.ts`, `src/components/Text/textBase.module.css`,
  `styles/theme.css`, `styles/variants.css`, `dist/style.css`.
