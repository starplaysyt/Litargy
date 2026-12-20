# COM_AppShell

## 1. Purpose & Responsibility (Single Responsibility)

`AppShell` is the structural layout shell placing `sidebar` at full height alongside the `header` (`TopBar`) + `<main>`
(`Outlet`) + `footer` column, managing popup overlay & blurred backdrop behavior in `compact` and `hidden` sidebar
modes, non-scrollable full-height flex containment by default (`scrollMode="none"`), and route entrance transitions.
It does **not** dictate navigation markup (delegated to `TopBar`, `Sidebar`, `SidebarToggle`, or user-provided nodes) or
inner page scrolling / max-width constraints (delegated to `ScrollableContainer` and `PageContainer`).

## 2. Decomposition Map

- **`AppShell` (`AppShell.tsx` + `AppShell.module.css`)** — Renders flex shell, desktop sidebar container, `<main>`
  region (`children` or `<Outlet />`), and `<= 768px` modal drawer with `Escape`/backdrop dismissal.
- **`LayoutProvider` (`src/context/LayoutContext.tsx`)** — Automatically supplied when `AppShell` is rendered without an
  outer `LayoutProvider`.

## 3. Props & Types (`ComponentProps`)

```ts
export type AppShellProps = {
  header?: ReactNode;
  sidebar?: ReactNode;
  footer?: ReactNode;
  sidebarPosition?: SidebarPosition;   // "left" | "right" (default "left")
  scrollMode?: ShellScrollMode;        // "none" | "outlet" | "page" (default "none")
  pageTransition?: PageTransitionMode; // "fade-slide" | "fade" | "none" (default "fade-slide")
  variant?: Variant;                   // default "inherit"
  children?: ReactNode;                // defaults to <Outlet /> when inside Router
  className?: string;
};
```

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/AppShell/AppShell.module.css`
- **Theme tokens consumed (`theme.css`):** `--color-page-bg`, `--color-overlay`, `--blur-overlay`, `--shadow-2`,
  `--z-modal`, `--duration-normal`, `--ease-standard`, `--app-shell-height` (`100dvh`), `--app-shell-overflow`
  (`hidden`), `--app-outlet-overflow-y` (`auto`), `--app-outlet-overflow-x` (`hidden`)
- **SPA Fixed Viewport & Overridability:** By default (`scrollMode="none"`), `.shell` locks to `--app-shell-height`,
  `<main>` does not scroll (`overflow: hidden`), and `.pageContent` provides a `flex: 1; min-height: 0` column so pages
  either fill 100% of the viewport or opt into scrolling via `ScrollableContainer`. Consumers can also pass
  `scrollMode="outlet"` (vertical `<main>` scroll) or `scrollMode="page"` (document scroll).

## 5. Compatibility Matrix

| Context                                                  | Behavior                                                           | Notes                                                          |
|:---------------------------------------------------------|:-------------------------------------------------------------------|:---------------------------------------------------------------|
| React Router parent `<Route element={<AppShell ... />}>` | Automatically renders `<Outlet />` when `children` is omitted.     | Safe outside a Router (`useInRouterContext()` guard).          |
| Custom `sidebar` ReactNode                               | Renders the same node in desktop rail or mobile slide-over drawer. | Custom sidebars can control drawer/collapse via `useLayout()`. |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { AppShell, TopBar } from "litargy";

<AppShell header={<TopBar title="Console" />} sidebar={<MyCustomSidebar />} />
```

## 7. Dependencies

- **External:** `react`, `react-router-dom`, `clsx`.
- **Internal Litargy:** `src/context/LayoutContext.tsx`, `src/types/layout.ts`, `src/types/variant.ts`,
  `styles/theme.css`, `dist/style.css`.
