# COM_ScrollableContainer

## 1. Purpose & Responsibility (Single Responsibility)

`ScrollableContainer` is a transparent, decoration-free flex container that makes a chosen layout region scrollable
(`vertical`, `horizontal`, or `both`) without pushing its parent beyond viewport height.
It does **not** add borders, backgrounds, or elevation (use `Panel` inside or around it when visual card chrome is
desired).

## 2. Decomposition Map

- **`ScrollableContainer` (`ScrollableContainer.tsx` + `ScrollableContainer.module.css`)** — Applies
  `flex: 1; min-height: 0; min-width: 0` (when `fill={true}`), overflow axes, scrollbar style (`auto` | `thin` |
  `hidden`), and optional token `padding` / `gap`.

## 3. Props & Types (`ComponentProps`)

```ts
export type ScrollDirection = "vertical" | "horizontal" | "both";
export type ScrollbarVisibility = "auto" | "thin" | "hidden";
export type ScrollableContainerTag = "div" | "section" | "main" | "aside";

export type ScrollableContainerProps = {
  children: ReactNode;
  direction?: ScrollDirection;     // default "vertical"
  scrollbar?: ScrollbarVisibility; // default "thin"
  fill?: boolean;                  // default true
  padding?: SpaceToken;            // "0".."6" (default "0")
  gap?: SpaceToken;                // "0".."6" (default "0")
  as?: ScrollableContainerTag;     // default "div"
  className?: string;
};
```

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/ScrollableContainer/ScrollableContainer.module.css`
- **Tokens consumed:** `--comp-border-hover` (thin scrollbar thumb), `--space-1..6`.

## 5. Compatibility Matrix

| Context                                               | Behavior                                                                                      | Notes                                                                       |
|:------------------------------------------------------|:----------------------------------------------------------------------------------------------|:----------------------------------------------------------------------------|
| Inside non-scrolling `AppShell` (`scrollMode="none"`) | Claims remaining parent height (`fill={true}`) and scrolls internally.                        | Allows split-pane workspaces and pinned headers/footers.                    |
| Wrapping centered `PageContainer`                     | Keeps scrollbar at the viewport edge while centering document content inside `PageContainer`. | Recommended pattern for standard scrolling pages under `scrollMode="none"`. |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { PageContainer, ScrollableContainer } from "litargy";

<ScrollableContainer padding="5">
  <PageContainer maxWidth="lg" padding="0" gap="4">
    {/* Page sections */}
  </PageContainer>
</ScrollableContainer>
```

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `src/types/layout.ts`, `styles/theme.css`, `dist/style.css`.
