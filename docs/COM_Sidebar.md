# COM_Sidebar

## 1. Purpose & Responsibility (Single Responsibility)

`Sidebar` provides a full-height, 3-state responsive vertical navigation rail (`full`, `compact`, `hidden`) supporting
flat `items`, titled `groups` (left-aligned group labels), expandable nested sub-navigation (`children` toggled via a
right-side chevron button), `header`/`footer`/`children` slots, centered icon-only rail buttons in `compact` mode, and
external `SidebarToggle` synchronization.

- **State 1 (`full`, `> 1024px`):** Always expanded (`width="24rem"`), toggle hidden.
- **State 2 (`compact`, `769px..1024px`):** Occupies a fixed `6rem` layout slot (no content jump) and floats as an
  overlay popup (`6rem -> 24rem`) above a blurred backdrop when opened via `SidebarToggle`; closing returns it to
  `6rem`.
- **State 3 (`hidden`, `<= 768px`):** Hidden inline; opens exclusively via `SidebarToggle` in `TopBar` as a full-width
  (`24rem`) blurred modal drawer (`SidebarDrawerContext`), closing back to hidden via `SidebarToggle`, backdrop,
  `Escape`, or navigation.
  Automatic responsive mode can be capped through `LayoutProvider maxAutoSidebarMode`; see `SYS_Layouts`. This cap does
  not limit the expanded overlay width or explicit mode overrides.

It is intentionally decoupled from `AppShell` so users can either configure it directly or replace it via `AppShell`'s
`sidebar` slot with a custom sidebar implementation.

## 2. Decomposition Map

- **`Sidebar` (`Sidebar.tsx` + `Sidebar.module.css`)** — Renders `<aside>` width transitions, header/collapse trigger,
  grouped vertical `NavItem` lists, and footer slot.
- **`NavItem` (`COM_NavItem`)** — Renders vertical navigation entries with collapsed tooltip/icon-only support.
- **`HeaderLabel` / `Button` (`COM_HeaderLabel`, `COM_Button`)** — Group section headers and collapse chevron button.

## 3. Props & Types (`ComponentProps`)

```ts
export type SidebarProps = {
  items?: NavItemConfig[];
  groups?: NavGroupConfig[];
  header?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  collapsible?: boolean;   // default true
  width?: string;          // default "24rem"
  collapsedWidth?: string; // default "6rem"
  variant?: Variant;       // default "inherit"
  className?: string;
};
```

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/Sidebar/Sidebar.module.css`
- **Variant variables consumed (`variants.css`):** `--comp-surface`, `--comp-border`
- **Theme tokens consumed (`theme.css`):** `--space-1..3`, `--gap-1`, `--gap-2`, `--gap-4`, `--border-width-2`,
  `--transition-normal`

## 5. Compatibility Matrix

| Context                                              | Behavior                                                                                                                                                                                                       | Notes                                                                              |
|:-----------------------------------------------------|:---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|:-----------------------------------------------------------------------------------|
| Controlled vs `LayoutContext` & `NavigationProvider` | Uses `collapsed`/`onToggleCollapse` when provided; otherwise binds to `useLayoutOptional()`. Automatically consumes `NavigationProvider.sidebarGroups` when `items`, `groups`, and `children` are all omitted. | Safe both inside and outside `LayoutProvider` / `NavigationProvider`.              |
| Custom `children`                                    | Allows rendering custom sidebar widgets alongside or instead of `items`/`groups`.                                                                                                                              | Serves as the extension hook until dedicated decomposed sidebar widgets are added. |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { Sidebar } from "litargy";

<Sidebar
  groups={[{ title: "Core", items: [{ label: "Home", to: "/", icon: "menu" }] }]}
/>
```

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `NavItem`, `HeaderLabel`, `Button`, `src/context/LayoutContext.tsx`, `src/types/layout.ts`,
  `src/types/variant.ts`, `dist/style.css`.
