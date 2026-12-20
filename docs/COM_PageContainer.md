# COM_PageContainer

## 1. Purpose & Responsibility (Single Responsibility)

`PageContainer` provides a centered max-width page wrapper (`maxWidth` presets `sm | md | lg | xl | full`) with
consistent outer token `padding` and vertical grid `gap`.
It does **not** render card surfaces, borders, or navigation headers (compose with `Section`, `Panel`, and `Stack`
inside it).

## 2. Decomposition Map

- **`PageContainer` (`PageContainer.tsx` + `PageContainer.module.css`)** — Applies `margin: 0 auto`, max-width preset,
  outer padding, and vertical grid gap.

## 3. Props & Types (`ComponentProps`)

```ts
export type PageContainerProps = {
  children: ReactNode;
  maxWidth?: PageMaxWidth; // "sm" (64rem) | "md" (80rem) | "lg" (96rem) | "xl" (120rem) | "full" (default "lg")
  padding?: SpaceToken;    // "0".."6" (default "5")
  gap?: SpaceToken;        // "0".."6" (default "4")
  fill?: boolean;          // default false; flex: 1 + min-height: 0 when true
  as?: PageContainerTag;   // "div" | "main" | "section" (default "div")
  className?: string;
};
```

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/PageContainer/PageContainer.module.css`
- **Theme tokens consumed (`theme.css`):** `--space-1..6`

## 5. Compatibility Matrix

| Context               | Behavior                                                                     | Notes                                                           |
|:----------------------|:-----------------------------------------------------------------------------|:----------------------------------------------------------------|
| Top-level route views | Centers content up to `96rem` (`lg`) with `2.4rem` (`5`) padding by default. | Use `padding="0"` when nesting inside an existing padded shell. |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { PageContainer, Section } from "litargy";

<PageContainer as="main" maxWidth="lg" padding="5" gap="4">
  <Section title="Overview">...</Section>
</PageContainer>
```

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `src/types/layout.ts`, `styles/theme.css`, `dist/style.css`.
