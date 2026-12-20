# COM_LayoutPresets

## 1. Purpose & Responsibility (Single Responsibility)

`TopNavLayout`, `SidebarLayout`, and `MinimalLayout` are high-level React Router `<Outlet />` shell presets composed
from `AppShell`, `TopBar`, `Sidebar`, and `PageContainer` for common application page architectures.
They do **not** implement custom business logic or routing tables (consumers mount them as parent
`<Route element={...}>` wrappers).

## 2. Decomposition Map

- **`TopNavLayout` (`src/components/Layouts/TopNavLayout.tsx`)** — Sticky `TopBar` + centered `PageContainer` +
  `children ?? <Outlet />`.
- **`SidebarLayout` (`src/components/Layouts/SidebarLayout.tsx` + `SidebarLayout.module.css`)** — Pluggable `sidebar`
  slot (or declarative `Sidebar` from `sidebarItems`/`sidebarGroups`) + optional `TopBar` (auto-shows mobile menu
  trigger at `<= 768px` even when desktop header is omitted) + `PageContainer` + `children ?? <Outlet />`.
- **`MinimalLayout` (`src/components/Layouts/MinimalLayout.tsx`)** — Focused `PageContainer` (`maxWidth="sm"` default)
  with optional `header`/`footer` slots and `children ?? <Outlet />`.

## 3. Props & Types (`ComponentProps`)

- `TopNavLayoutProps`: `title`, `brand`, `brandTo`, `items`, `actions`, `footer`, `maxWidth`, `padding`, `gap`,
  `stickyHeader`, `scrollMode` (default `"none"`), `pageTransition`, `variant`, `children`, `className`.
- `SidebarLayoutProps`: `sidebar` (custom pluggable `ReactNode`), `sidebarItems`, `sidebarGroups`, `sidebarHeader`,
  `sidebarFooter`, `sidebarPosition`, `collapsible`, `title`, `brand`, `brandTo`, `topBarItems`, `syncTopBar` (allows
  `TopBar` inside `SidebarLayout` to also consume `NavigationProvider.topBarItems`), `actions`, `header`, `footer`,
  `showTopBar`, `maxWidth`, `padding`, `gap`, `scrollMode` (default `"none"`), `pageTransition`, `variant`, `children`,
  `className`.
- `MinimalLayoutProps`: `header`, `footer`, `maxWidth`, `padding`, `gap`, `scrollMode` (default `"none"`),
  `pageTransition`, `variant`, `children`, `className`.

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/Layouts/SidebarLayout.module.css`
- **Inherited styling:** Composes `AppShell`, `TopBar`, `Sidebar`, and `PageContainer`.

## 5. Compatibility Matrix

| Preset          | Primary Use Case                                                | Mobile Behavior                                                         |
|:----------------|:----------------------------------------------------------------|:------------------------------------------------------------------------|
| `TopNavLayout`  | Marketing/docs/compact apps with horizontal nav.                | Horizontally scrollable nav inside sticky `TopBar`.                     |
| `SidebarLayout` | Dashboards & multi-section apps with custom or grouped sidebar. | Desktop sidebar becomes modal drawer triggered by `TopBar` menu button. |
| `MinimalLayout` | Auth, onboarding, focused wizards, or error views.              | Centered responsive `PageContainer`.                                    |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { SidebarLayout } from "litargy";
import { Route, Routes } from "react-router-dom";

<Routes>
  <Route element={<SidebarLayout title="App" sidebarItems={items} />}>
    <Route path="/" element={<HomePage />} />
  </Route>
</Routes>
```

## 7. Dependencies

- **External:** `react`, `react-router-dom`.
- **Internal Litargy:** `AppShell`, `TopBar`, `Sidebar`, `PageContainer`, `src/types/layout.ts`, `src/types/variant.ts`,
  `dist/style.css`.
