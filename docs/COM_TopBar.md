# COM_TopBar

## 1. Purpose & Responsibility (Single Responsibility)

`TopBar` renders a persistent, overflow-adaptive top navigation header with optional brand/title link, horizontal
`NavItem` links (or custom `children`), right-aligned `actions` slot, and responsive mobile sidebar menu trigger.
When horizontal `NavItem`s overflow available width, `TopBar` measures width via `ResizeObserver` and automatically
collapses them into icon-only `Button`s (`collapsed={true}`); if even icon-only buttons overflow ultra-narrow screens,
remaining items move into a portaled overflow menu (`useFloating`) with zero horizontal scrollbar or clipping.
It does **not** manage page body layout or sidebar rendering (those belong to `AppShell` and `Sidebar`).

## 2. Decomposition Map

- **`TopBar` (`TopBar.tsx` + `TopBar.module.css`)** — Renders sticky/static header surface, brand link, scrollable
  `<nav>`, and actions slot.
- **`NavItem` (`COM_NavItem`)** — Renders horizontal route links from `items`.
- **`HeaderLabel` (`COM_HeaderLabel`)** — Renders default uppercase bold title when `title` is provided.
- **`Button` (`COM_Button`)** — Renders mobile `menu` trigger when `showMenuButton` is `true` inside `LayoutContext`.

## 3. Props & Types (`ComponentProps`)

```ts
export type TopBarProps = {
  title?: string;
  brand?: ReactNode;
  brandTo?: string;
  items?: NavItemConfig[];
  children?: ReactNode;
  actions?: ReactNode;
  showMenuButton?: boolean; // default false
  sticky?: boolean;         // default true
  variant?: Variant;        // default "inherit"
  className?: string;
};
```

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/TopBar/TopBar.module.css`
- **Variant variables consumed (`variants.css`):** `--comp-surface`, `--comp-border`
- **Theme tokens consumed (`theme.css`):** `--space-2`, `--space-3`, `--space-5`, `--gap-1..4`, `--border-width-2`,
  `--z-sticky`, `--transition-normal`

## 5. Compatibility Matrix

| Context                | Behavior                                                                                                                                                     | Notes                                                                                                              |
|:-----------------------|:-------------------------------------------------------------------------------------------------------------------------------------------------------------|:-------------------------------------------------------------------------------------------------------------------|
| Inside `TopNavLayout`  | `nav` remains visible and horizontally scrollable on narrow viewports. Automatically consumes `NavigationProvider.topBarItems` when `items` prop is omitted. | `sticky` keeps navigation pinned at `top: 0`. Brand link respects unsaved-changes guards via `NavigationProvider`. |
| Inside `SidebarLayout` | Pass `showMenuButton` to reveal the mobile drawer button at `<= 768px`.                                                                                      | Calls `layout.toggleMobileSidebar()`.                                                                              |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { TopBar, Button } from "litargy";

<TopBar
  title="Litargy"
  brandTo="/"
  items={[{ label: "Overview", to: "/" }]}
  actions={<Button text="Deploy" size="1" kind="primary" variant="primary" />}
/>
```

## 7. Dependencies

- **External:** `react`, `react-router-dom`, `clsx`.
- **Internal Litargy:** `NavItem`, `HeaderLabel`, `Button`, `Panel`, `Stack`, `useFloating`,
  `src/context/LayoutContext.tsx`, `src/context/NavigationContext.tsx`, `src/types/layout.ts`, `src/types/variant.ts`,
  `dist/style.css`.
