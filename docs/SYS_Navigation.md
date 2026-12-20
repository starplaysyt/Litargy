# SYS_Navigation

## 1. Purpose & Scope

`SYS_Navigation` provides a declarative, runtime-mutable navigation system layered over `react-router-dom`. It unifies
user-defined navigation trees (`NavigationRouteNode`), sub-page active pattern matching (`matchPatterns` and nested
`children`), dynamic RBAC/visibility rules (`AccessContext`), safe redirects with automatic 404 forwarding,
unsaved-changes navigation guards (`useUnsavedChanges`), and ready-to-use behavior & access presets.

## 2. Architecture & Decisions Log

| Date       | Decision                                                                                                                                                                                          | Rationale                                                                                                                                                                                                                                           |
|:-----------|:--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 2026-12-10 | Built `NavigationProvider` using `useLocation` / `useNavigate` + custom dirty-source registry rather than React Router `useBlocker`.                                                              | `useBlocker` throws inside `<BrowserRouter>` (requires a Data Router); our custom guard works identically in `<BrowserRouter>`, `<MemoryRouter>`, and Data Routers, and renders a styled Litargy dialog instead of iframe-blocked `window.confirm`. |
| 2026-12-10 | Supported `string` (`matchPath`), `RegExp` (non-`g`/`y` safe clone), predicate `(pathname) => boolean`, and nested `children` for active section matching.                                        | Keeps parent `TopBar` / `Sidebar` items highlighted when navigating into any sub-page or parameterized URL (e.g., `/navigation/details/alpha`).                                                                                                     |
| 2026-12-10 | Exposed `accessProfilePresets` (`guest`, `viewer`, `editor`, `admin`) and `navigationBehaviorPresets` (`standard`, `rbac-hidden`, `rbac-locked`, `strict-exact`, `guest-only`) + builder helpers. | Lets library users start with sensible defaults and mutate `nodes`, `access`, or `policy` at runtime.                                                                                                                                               |
| 2026-12-10 | Added `redirectMissingToNotFound` in `navigate()` / `redirect()` alongside `<NavigationRoutes>` `*` catch-all.                                                                                    | Programmatic redirects to missing routes forward automatically to `policy.notFoundPath` (carrying `state.from`).                                                                                                                                    |

## 3. Configuration / Tokens / Contracts

- **Types (`src/types/navigation.ts`):** `NavigationRouteNode`, `NavPattern`, `NavPlacement`, `NavAccessRule`,
  `AccessContext`, `NavigationPolicy`, `NavigationBehaviorPresetId`, `AccessProfilePresetId`, `PendingNavigation`.
- **Hooks (`src/context/NavigationContext.tsx`):**
    - `useNavigation()` / `useNavigationOptional()`: runtime `nodes`, `setNodes`, `updateNode`, `addNode`, `removeNode`,
      `access`, `setAccess`, `applyAccessPreset`, `policy`, `setPolicy`, `applyBehaviorPreset`, `resetNavigation`,
      `topBarItems`, `sidebarItems`, `sidebarGroups`, `activeTrail`, `navigate`, `redirect`, `hasUnsavedChanges`,
      `setDirty`.
    - `useUnsavedChanges(isDirty, message?)`: registers an automatic dirty guard for the current page/form and
      `beforeunload` browser protection.
    - `useActiveNavItem()`: returns `{ activeTrail, activeSection, currentItem }`.
    - `useSafeNavigate()`: returns `{ navigate, redirect }`.
- **Route Builders & Presets:**
    - `renderNavigationRoutes(nodes, options?)` and `<NavigationRoutes layout={...} />`
    - `navigationBehaviorPresets`, `accessProfilePresets`, `defineNavigation`, `createAccessPreset`,
      `patchNavigationNode`, `evaluateNavAccess`, `resolveNavItems`, `resolveNavGroups`, `matchesPattern`,
      `isNodeActive`, `findActiveTrail`, `collectKnownPaths`, `isKnownPath`.

## 4. Integration & Usage Rules

1. Wrap the app inside `<BrowserRouter>` with
   `<NavigationProvider initialNodes={...} initialAccess={...} behaviorPreset="rbac-locked">`.
2. Mount `<NavigationRoutes layout={<AppShellOrPreset />} />` to dynamically generate `<Route>`s with
   `<AccessRouteGuard>` and 404 handling.
3. Omit `items`/`groups` on `TopBar` and `Sidebar` (or use `syncTopBar` on `SidebarLayout`) to automatically bind them
   to `NavigationProvider`.
4. Call `useUnsavedChanges(isDirty, "...")` inside forms/pages to intercept route changes with the confirmation modal.

## 5. Dependencies

- **External:** `react`, `react-router-dom`.
- **Internal Litargy:** `Panel`, `HeaderLabel`, `Paragraph`, `Stack`, `Button`, `Badge`, `NavItem`, `TopBar`, `Sidebar`,
  `styles/theme.css`.

## 6. Open Questions / Limitations

- Unsaved-changes modal blocks in-app `NavItem` links and `useSafeNavigate()` calls plus browser tab close
  (`beforeunload`). Browser back/forward buttons inside `<BrowserRouter>` require a Data Router (`createBrowserRouter`)
  if hard history interception is needed in the future.
