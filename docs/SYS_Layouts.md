# SYS_Layouts

## 1. Purpose & Scope

`SYS_Layouts` defines Litargy's application shell architecture for wrapping `react-router-dom` `<Outlet />` routes with
persistent navigation chrome (`TopBar`, pluggable `Sidebar`), shared `LayoutContext` / `useLayout()` state, responsive
mobile drawer overlays, and ready-made preset shells (`TopNavLayout`, `SidebarLayout`, `MinimalLayout`).

## 2. Architecture & Decisions Log

| Date       | Decision                                                                                   | Rationale                                                                                                                                                                                               |
|:-----------|:-------------------------------------------------------------------------------------------|:--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 2026-12-10 | Added `react-router-dom` (`^6.0.0 \|\| ^7.0.0`) as an external `peerDependency`.           | Enables `AppShell` and presets to render `<Outlet />` natively and `NavItem` to highlight active routes via `useMatch` while still falling back gracefully outside a router via `useInRouterContext()`. |
| 2026-12-10 | Introduced `LayoutProvider` + `useLayout()` / `useLayoutOptional()`.                       | Gives descendant pages, headers, and user-configured sidebars shared control over `preset`, `sidebarCollapsed`, `mobileSidebarOpen`, and `pageTitle`.                                                   |
| 2026-12-10 | Decoupled `AppShell`'s `sidebar` slot (`ReactNode`) from the baseline `Sidebar` component. | Allows library users to plug in custom or future user-configurable sidebar modules without modifying `AppShell` or route definitions.                                                                   |
| 2026-12-10 | Auto-wrapped `AppShell` in an implicit `LayoutProvider` when no outer provider exists.     | Guarantees `useLayout()` works out of the box even for standalone `AppShell` usage.                                                                                                                     |

## 3. Configuration / Tokens / Contracts

```ts
export type LayoutPreset = "top-nav" | "sidebar" | "combined" | "minimal";
export type SidebarPosition = "left" | "right";

export type NavItemConfig = {
  id?: string;
  label: string;
  to?: string;
  end?: boolean;
  icon?: IconToken;
  badge?: string;
  badgeVariant?: Variant;
  disabled?: boolean;
  onClick?: () => void;
};

export type NavGroupConfig = {
  id?: string;
  title?: string;
  items: NavItemConfig[];
};
```

- **Maximum automatic sidebar mode:** `LayoutProvider` accepts `maxAutoSidebarMode?: "full" | "compact" | "hidden"`
  (default `"full"`). This caps only automatic viewport-based resolution in the order `hidden < compact < full`. For
  example, `maxAutoSidebarMode="compact"` resolves to `hidden` at <=768px and `compact` above that; the compact rail can
  still expand as an overlay. `maxAutoSidebarMode="hidden"` always resolves to the hidden drawer in auto mode. Explicit
  `defaultSidebarMode` or `setSidebarModeOverride` values other than `"auto"` bypass the cap. Changing the prop updates
  the resolved mode; changing resolved mode closes an open overlay. Viewport breakpoints refer to the browser window,
  not a nested shell's container.
- **Z-index layering (`theme.css`):** `TopBar` sticky uses `--z-sticky` (`200`); `AppShell` sidebar backdrop uses
  `calc(var(--z-sticky) + 10)` and sidebar overlay/drawer uses `calc(var(--z-sticky) + 11)` so `Modal` (`--z-modal`,
  `300`) always renders above the sidebar.
- **Non-Scrollable SPA Viewport Default (`scrollMode="none"`):** `AppShell` and layout presets default to
  `scrollMode="none"` (`--app-shell-height: 100dvh`, `--app-shell-overflow: hidden`, `<main>` `overflow: hidden`,
  `flex: 1; min-height: 0` on `.pageContent` and `PageContainer`). Pages fill 100% of parent height and wrap scrollable
  regions in `ScrollableContainer` explicitly (or opt into `scrollMode="outlet" | "page"`).
- **Page Transitions:** Route changes animate `<Outlet />` via `pageTransition` (`"fade-slide"` default `200ms`,
  `"fade"`, or `"none"`).
- **Full-Height Sidebar + Overlay Behavior:** Visible `Sidebar` spans 100% of `.shell` height beside the `TopBar` +
  `<main>` + `footer` column. In `compact` mode (`769px..1024px`), a `6rem` spacer preserves content layout while
  `Sidebar` expands from `6rem` to `24rem` as a popup overlay above a blurred backdrop (`--z-modal`). In `hidden` mode
  (`<= 768px`), `Sidebar` opens exclusively via `SidebarToggle` in `TopBar` as a full `24rem` blurred drawer.
- **External `SidebarToggle` (`COM_SidebarToggle`):** Separate component controlling `LayoutContext.sidebarOverlayOpen`,
  placed on `Sidebar` in `compact`/drawer views and on `TopBar` in `hidden` mode, rotating only its `Icon` via
  `iconRotation`.

## 4. Integration & Usage Rules

1. Wrap `<Routes>` in `<LayoutProvider>` when switching layout presets across pages or sharing layout state at the root.
2. Mount a layout shell (`AppShell`, `TopNavLayout`, `SidebarLayout`, or `MinimalLayout`) as the `element` of a parent
   React Router `<Route>` so child routes automatically render into `<Outlet />`.
3. To plug a custom sidebar module into `AppShell` or `SidebarLayout`, pass it via the `sidebar` prop and read
   `useLayout()` (`sidebarCollapsed`, `toggleSidebar`, `closeMobileSidebar`) inside the custom sidebar.

```tsx
<LayoutProvider maxAutoSidebarMode="compact">
  <AppShell header={<TopBar showMenuButton />} sidebar={<Sidebar items={items} />}>
    {children}
  </AppShell>
</LayoutProvider>
```

## 5. Dependencies

- **External:** `react`, `react-router-dom`, `clsx`.
- **Internal Litargy:** `AppShell`, `TopBar`, `Sidebar`, `NavItem`, `PageContainer`, `TopNavLayout`, `SidebarLayout`,
  `MinimalLayout`, `styles/theme.css`, `styles/variants.css`.

## 6. Open Questions / Limitations

- Baseline `Sidebar` intentionally keeps configuration minimal; a dedicated, deeply configurable & decomposed user
  `Sidebar` module will be designed separately and plugged into `AppShell`'s `sidebar` slot.
