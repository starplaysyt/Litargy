import type {ReactNode} from "react";
import type {IconToken} from "../components/Icon/iconRegistry";
import type {Variant} from "./variant";

/** Pattern matching rule used to keep a navigation item active on nested sub-pages. */
export type NavPattern = string | RegExp | ((pathname: string) => boolean);

/** Target navigation surfaces where an item can appear. */
export type NavPlacement = "topbar" | "sidebar" | "both" | "hidden";

/** Policy for handling navigation items that fail access evaluation. */
export type NavDeniedMode = "hide" | "disable";

/** Runtime authorization/attribute state evaluated against navigation access rules. */
export type AccessContext = {
    isAuthenticated: boolean;
    roles: string[];
    permissions: string[];
    attributes?: Record<string, unknown>;
};

/** Declarative access rule attached to a navigation node. */
export type NavAccessRule = {
    requireAuth?: boolean;
    guestOnly?: boolean;
    roles?: string[];
    permissions?: string[];
    requireAllPermissions?: boolean;
    when?: (context: AccessContext) => boolean;
    deniedMode?: NavDeniedMode;
    redirectTo?: string;
};

/** Declarative navigation entry binding menu UI, sub-page patterns, access rules, and optional React Router page element. */
export type NavigationRouteNode = {
    id: string;
    label: string;
    to?: string;
    end?: boolean;
    icon?: IconToken;
    badge?: string;
    badgeVariant?: Variant;
    placement?: NavPlacement;
    group?: string;
    order?: number;
    disabled?: boolean;
    hidden?: boolean;
    matchPatterns?: NavPattern[];
    element?: ReactNode;
    access?: NavAccessRule;
    children?: NavigationRouteNode[];
    meta?: Record<string, unknown>;
};

/** Configurable behavior policy controlling matching, authorization display, redirects, and unsaved-changes guards. */
export type NavigationPolicy = {
    deniedMode: NavDeniedMode;
    exactMatchDefault: boolean;
    includeChildrenInMatch: boolean;
    redirectMissingToNotFound: boolean;
    notFoundPath: string;
    unauthorizedPath?: string;
    promptUnsavedChanges: boolean;
    unsavedMessage: string;
};

/** Built-in behavior preset identifiers for NavigationProvider. */
export type NavigationBehaviorPresetId =
    | "standard"
    | "rbac-hidden"
    | "rbac-locked"
    | "strict-exact"
    | "guest-only";

/** Built-in access profile preset identifiers for quick role switching and testing. */
export type AccessProfilePresetId = "guest" | "viewer" | "editor" | "admin";

/** Pending navigation request paused while awaiting unsaved-changes confirmation. */
export type PendingNavigation = {
    to: string;
    message: string;
    confirm: () => void;
    cancel: () => void;
};
