# COM_NavItem

## 1. Purpose & Responsibility (Single Responsibility)

`NavItem` composes Litargy's `Button` component with route-aware navigation (`react-router-dom`), active route
detection, optional trailing `Badge`, horizontal/vertical orientation, collapsed icon-only button mode (`title`
tooltip), and `NavigationProvider` unsaved-changes/404 interception.
It does **not** manage navigation container layout (delegated to `TopBar` and `Sidebar`).

## 2. Decomposition Map

- **`NavItem` (`NavItem.tsx` + `NavItem.module.css`)** — Branches cleanly between Router-aware navigation
  (`useResolvedPath`, `useMatch`, `useNavigate`) and non-router button/link actions, delegating all visual states to
  `Button`.
- **`Button` / `Badge` (`COM_Button`, `COM_Badge`)** — Interactive button surface (`ghost` idle, `default` active,
  `.iconOnly` when collapsed) and optional status counter.

## 3. Props & Types (`ComponentProps`)

```ts
export type NavItemProps = {
  label: string;
  to?: string;
  end?: boolean;
  icon?: IconToken;
  badge?: string;
  badgeVariant?: Variant;
  active?: boolean;
  collapsed?: boolean;              // default false
  orientation?: NavItemOrientation; // "horizontal" | "vertical" (default "horizontal")
  variant?: Variant;                // default "inherit" (resolves to "primary" when active)
  disabled?: boolean;               // default false
  onClick?: () => void;
  className?: string;
};
```

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/NavItem/NavItem.module.css`
- **Variant variables consumed (`variants.css`):** `--comp-text`, `--comp-text-dim`, `--comp-surface-2`,
  `--comp-surface-text`, `--comp-soft`, `--comp-border`
- **Theme tokens consumed (`theme.css`):** `--size-control-2`, `--size-control-3`, `--space-3`, `--gap-2`,
  `--corner-radius-2`, `--corner-radius-3`, `--border-width-2`, `--font-base`, `--font-weight-semibold`,
  `--opacity-disabled`, `--transition-normal`

## 5. Compatibility Matrix

| Context                           | Behavior                                                                                                                                                         | Notes                                                                                                                             |
|:----------------------------------|:-----------------------------------------------------------------------------------------------------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------------------------------------|
| Inside `<BrowserRouter>`          | Automatically detects active state via `useMatch({ path, end: end ?? to === "/" })`, or honors pre-computed `active` from `NavigationProvider` pattern matching. | Calls `navigation.navigate(to)` (enforcing unsaved-changes guards and 404 redirects) and `layout?.closeMobileSidebar()` on click. |
| Outside `<Router>` or action-only | Falls back to `<a>` or `<button type="button">` without throwing router hook errors.                                                                             | Accepts explicit `active` prop.                                                                                                   |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { NavItem } from "litargy";

<NavItem label="Inputs" to="/inputs" icon="info" badge="4" badgeVariant="info" />
```

## 7. Dependencies

- **External:** `react`, `react-router-dom`, `clsx`.
- **Internal Litargy:** `Icon`, `Badge`, `src/context/LayoutContext.tsx`, `src/types/variant.ts`, `dist/style.css`.
