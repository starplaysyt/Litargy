import type {IconToken} from "../components/Icon/iconRegistry";
import type {Variant} from "./variant";

/** Spacing token keys matching `--space-1` through `--space-6` in theme.css (`"0"` disables spacing). */
export type SpaceToken = "0" | "1" | "2" | "3" | "4" | "5" | "6";

/** Corner radius token keys matching `--corner-radius-1` through `--corner-radius-3` (`"0"` disables rounding). */
export type RadiusToken = "0" | "1" | "2" | "3";

/** Surface elevation levels mapped to `--comp-surface`, `--comp-surface-2`, and `--comp-surface-3`. */
export type ContainerSurface = "1" | "2" | "3";

/** Visual background and border mode for surface containers. */
export type ContainerAppearance = "solid" | "soft" | "ghost";

/** Elevation shadow presets mapped to `--shadow-1` and `--shadow-2`. */
export type ContainerShadow = "none" | "1" | "2";

/** Overflow behavior for surface containers. */
export type ContainerOverflow = "visible" | "hidden" | "auto";

/** Flex axis direction for Stack. */
export type StackDirection = "row" | "column";

/** Cross-axis alignment options for Stack and Grid. */
export type LayoutAlign = "start" | "center" | "end" | "stretch" | "baseline";

/** Main-axis distribution options for Stack. */
export type StackJustify = "start" | "center" | "end" | "between" | "around";

/** Column sizing mode for Grid. */
export type GridColumns = number | "auto-fit" | "auto-fill";

/** Max-width presets for PageContainer. */
export type PageMaxWidth = "sm" | "md" | "lg" | "xl" | "full";

/** Built-in application shell layout preset identifiers. */
export type LayoutPreset = "top-nav" | "sidebar" | "combined" | "minimal";

/** Placement side of the sidebar slot inside AppShell. */
export type SidebarPosition = "left" | "right";

/** Responsive display states for Sidebar: always full, partial icon rail, or hidden behind drawer trigger. */
export type SidebarResponsiveMode = "full" | "compact" | "hidden";

/** Configuration object describing a navigation link or action item inside TopBar or Sidebar. */
export type NavItemConfig = {
    id?: string;
    label: string;
    to?: string;
    end?: boolean;
    icon?: IconToken;
    badge?: string;
    badgeVariant?: Variant;
    active?: boolean;
    disabled?: boolean;
    onClick?: () => void;
    children?: NavItemConfig[];
};

/** Configuration object describing a titled group of navigation items inside Sidebar. */
export type NavGroupConfig = {
    id?: string;
    title?: string;
    items: NavItemConfig[];
};
