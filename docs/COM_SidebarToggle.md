# COM_SidebarToggle

## 1. Purpose & Responsibility (Single Responsibility)

`SidebarToggle` is an external trigger component that reads and updates `LayoutContext` (`sidebarMode`,
`sidebarOverlayOpen`, `toggleSidebarOverlay`, `closeSidebarOverlay`) to open or close the popup `Sidebar` overlay
depending on the active responsive mode (`full`, `compact`, `hidden`).
It does **not** render the sidebar itself or rotate the button container; chevron rotation is applied solely to the
inner `Icon` via `Button`'s `iconRotation` prop.

## 2. Decomposition Map

- **`SidebarToggle` (`SidebarToggle.tsx`)** — Evaluates `placement` (`"topbar" | "sidebar" | "auto"`), `sidebarMode`,
  and `SidebarDrawerContext` to decide whether and which icon (`menu`, `close`, or rotating `chevron-down`) to render.
- **`Button` (`COM_Button`)** — Renders the interactive trigger button with `iconRotation`.

## 3. Props & Types (`ComponentProps`)

```ts
export type SidebarTogglePlacement = "topbar" | "sidebar" | "auto";

export type SidebarToggleProps = {
  placement?: SidebarTogglePlacement; // default "auto"
  size?: ControlSize;                 // default "1"
  kind?: ComponentKind;               // default "ghost"
  variant?: Variant;                  // default "inherit"
  isOpen?: boolean;
  onToggle?: () => void;
  className?: string;
};
```

- **Mode `"full"`:** Returns `null` (sidebar is pinned open).
- **Mode `"compact"`:** Renders on `Sidebar` (`placement="sidebar" | "auto"`) with `chevron-down` (`iconRotation`: `-90`
  closed, `90` open); returns `null` in `TopBar` (`placement="topbar"`).
- **Mode `"hidden"`:** Renders `menu` in `TopBar` (`placement="topbar" | "auto"`) and `close` inside the open drawer
  (`placement="sidebar"` when `SidebarDrawerContext` is `true`).

## 4. Visual & Styling Contract

- **Inherited styling:** Delegates visual styling cleanly to `Button` (`COM_Button`) and `Icon` (`COM_Icon`).

## 5. Compatibility Matrix

| Context                            | Behavior                                                                                                    | Notes                                |
|:-----------------------------------|:------------------------------------------------------------------------------------------------------------|:-------------------------------------|
| Inside `TopBar` (`showMenuButton`) | Appears only when `sidebarMode === "hidden"`.                                                               | Opens the full-width blurred drawer. |
| Inside `Sidebar` header            | Appears in `compact` mode (expands/collapses overlay) and inside `hidden`-mode open drawer (closes drawer). | Hidden in `full` mode.               |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { SidebarToggle } from "litargy";

<SidebarToggle placement="topbar" />
```

## 7. Dependencies

- **External:** `react`.
- **Internal Litargy:** `Button` (`COM_Button`), `SidebarDrawerContext`, `LayoutContext`, `src/types/kind.ts`,
  `src/types/variant.ts`.
