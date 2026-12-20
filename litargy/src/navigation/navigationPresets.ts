import type {NavGroupConfig, NavItemConfig} from "../types/layout";
import type {
    AccessContext,
    AccessProfilePresetId,
    NavAccessRule,
    NavigationBehaviorPresetId,
    NavigationPolicy,
    NavigationRouteNode,
    NavPlacement
} from "../types/navigation";
import {isNodeActive} from "./matchNavigation";

/** Built-in NavigationPolicy presets for common routing and RBAC behaviors. */
export const navigationBehaviorPresets: Record<NavigationBehaviorPresetId, NavigationPolicy> = {
    standard: {
        deniedMode: "hide",
        exactMatchDefault: false,
        includeChildrenInMatch: true,
        redirectMissingToNotFound: true,
        notFoundPath: "/404",
        promptUnsavedChanges: true,
        unsavedMessage: "You have unsaved changes. Are you sure you want to leave this page?"
    },
    "rbac-hidden": {
        deniedMode: "hide",
        exactMatchDefault: false,
        includeChildrenInMatch: true,
        redirectMissingToNotFound: true,
        notFoundPath: "/404",
        promptUnsavedChanges: true,
        unsavedMessage: "You have unsaved changes. Are you sure you want to leave this page?"
    },
    "rbac-locked": {
        deniedMode: "disable",
        exactMatchDefault: false,
        includeChildrenInMatch: true,
        redirectMissingToNotFound: true,
        notFoundPath: "/404",
        promptUnsavedChanges: true,
        unsavedMessage: "You have unsaved changes. Are you sure you want to leave this page?"
    },
    "strict-exact": {
        deniedMode: "hide",
        exactMatchDefault: true,
        includeChildrenInMatch: true,
        redirectMissingToNotFound: true,
        notFoundPath: "/404",
        promptUnsavedChanges: true,
        unsavedMessage: "You have unsaved changes. Are you sure you want to leave this page?"
    },
    "guest-only": {
        deniedMode: "hide",
        exactMatchDefault: false,
        includeChildrenInMatch: true,
        redirectMissingToNotFound: true,
        notFoundPath: "/404",
        unauthorizedPath: "/",
        promptUnsavedChanges: false,
        unsavedMessage: "You have unsaved changes. Are you sure you want to leave this page?"
    }
};

/** Built-in AccessContext profiles for testing and rapid role-based setup. */
export const accessProfilePresets: Record<AccessProfilePresetId, AccessContext> = {
    guest: {
        isAuthenticated: false,
        roles: [],
        permissions: []
    },
    viewer: {
        isAuthenticated: true,
        roles: ["viewer"],
        permissions: ["read"]
    },
    editor: {
        isAuthenticated: true,
        roles: ["editor"],
        permissions: ["read", "write"]
    },
    admin: {
        isAuthenticated: true,
        roles: ["admin"],
        permissions: ["read", "write", "manage_users", "billing", "settings"]
    }
};

/** Result of evaluating a NavAccessRule against an AccessContext. */
export type NavAccessEvaluation = {
    allowed: boolean;
    mode: "allow" | "hide" | "disable";
    redirectTo?: string;
};

/** Evaluates whether a navigation node is allowed, hidden, or disabled under the current AccessContext. */
export const evaluateNavAccess = (
    rule: NavAccessRule | undefined,
    access: AccessContext,
    defaultDeniedMode: "hide" | "disable"
): NavAccessEvaluation => {
    if (!rule) {
        return {allowed: true, mode: "allow"};
    }

    let allowed = true;

    if (rule.requireAuth && !access.isAuthenticated) {
        allowed = false;
    }

    if (allowed && rule.guestOnly && access.isAuthenticated) {
        allowed = false;
    }

    if (allowed && rule.roles && rule.roles.length > 0) {
        const hasRole = rule.roles.some((role) => access.roles.includes(role));
        if (!hasRole) allowed = false;
    }

    if (allowed && rule.permissions && rule.permissions.length > 0) {
        const hasPermissions = rule.requireAllPermissions
            ? rule.permissions.every((perm) => access.permissions.includes(perm))
            : rule.permissions.some((perm) => access.permissions.includes(perm));
        if (!hasPermissions) allowed = false;
    }

    if (allowed && rule.when && !rule.when(access)) {
        allowed = false;
    }

    if (allowed) {
        return {allowed: true, mode: "allow"};
    }

    return {
        allowed: false,
        mode: rule.deniedMode ?? defaultDeniedMode,
        redirectTo: rule.redirectTo
    };
};

const matchesPlacement = (nodePlacement: NavPlacement | undefined, target: "topbar" | "sidebar"): boolean => {
    const resolved = nodePlacement ?? "both";
    if (resolved === "hidden") return false;
    if (resolved === "both") return true;
    return resolved === target;
};

const sortByOrder = (nodes: NavigationRouteNode[]): NavigationRouteNode[] => {
    return [...nodes].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
};

const resolveChildNavItems = (
    children: NavigationRouteNode[] | undefined,
    target: "topbar" | "sidebar",
    pathname: string,
    access: AccessContext,
    policy: NavigationPolicy
): NavItemConfig[] | undefined => {
    if (!children?.length) return undefined;

    const resolved: NavItemConfig[] = [];

    for (const child of sortByOrder(children)) {
        if (child.hidden) continue;
        if (!matchesPlacement(child.placement, target)) continue;
        if (child.to && child.to.includes(":")) continue;

        const evaluation = evaluateNavAccess(child.access, access, policy.deniedMode);
        if (evaluation.mode === "hide") continue;

        resolved.push({
            id: child.id,
            label: child.label,
            to: child.to,
            end: child.end,
            icon: child.icon,
            badge: child.badge,
            badgeVariant: child.badgeVariant,
            active: isNodeActive(child, pathname, policy),
            disabled: Boolean(child.disabled) || evaluation.mode === "disable",
            children: resolveChildNavItems(child.children, target, pathname, access, policy)
        });
    }

    return resolved.length > 0 ? resolved : undefined;
};

/** Resolves flat NavItemConfig entries for TopBar or Sidebar after applying placement, access rules, and active pattern matching. */
export const resolveNavItems = (
    nodes: NavigationRouteNode[],
    target: "topbar" | "sidebar",
    pathname: string,
    access: AccessContext,
    policy: NavigationPolicy
): NavItemConfig[] => {
    const resolved: NavItemConfig[] = [];

    for (const node of sortByOrder(nodes)) {
        if (node.hidden) continue;
        if (!matchesPlacement(node.placement, target)) continue;

        const evaluation = evaluateNavAccess(node.access, access, policy.deniedMode);
        if (evaluation.mode === "hide") continue;

        resolved.push({
            id: node.id,
            label: node.label,
            to: node.to,
            end: node.end,
            icon: node.icon,
            badge: node.badge,
            badgeVariant: node.badgeVariant,
            active: isNodeActive(node, pathname, policy),
            disabled: Boolean(node.disabled) || evaluation.mode === "disable",
            children:
                target === "sidebar"
                    ? resolveChildNavItems(node.children, target, pathname, access, policy)
                    : undefined
        });
    }

    return resolved;
};

/** Resolves grouped NavGroupConfig sections for Sidebar based on each node's `group`, placement, access rules, and active pattern matching. */
export const resolveNavGroups = (
    nodes: NavigationRouteNode[],
    pathname: string,
    access: AccessContext,
    policy: NavigationPolicy
): NavGroupConfig[] => {
    const groupsMap = new Map<string, NavItemConfig[]>();

    for (const node of sortByOrder(nodes)) {
        if (node.hidden) continue;
        if (!matchesPlacement(node.placement, "sidebar")) continue;

        const evaluation = evaluateNavAccess(node.access, access, policy.deniedMode);
        if (evaluation.mode === "hide") continue;

        const groupTitle = node.group ?? "";
        const existing = groupsMap.get(groupTitle) ?? [];
        existing.push({
            id: node.id,
            label: node.label,
            to: node.to,
            end: node.end,
            icon: node.icon,
            badge: node.badge,
            badgeVariant: node.badgeVariant,
            active: isNodeActive(node, pathname, policy),
            disabled: Boolean(node.disabled) || evaluation.mode === "disable",
            children: resolveChildNavItems(node.children, "sidebar", pathname, access, policy)
        });
        groupsMap.set(groupTitle, existing);
    }

    return Array.from(groupsMap.entries()).map(([title, items]) => ({
        id: title || "default",
        title: title || undefined,
        items
    }));
};

/** Helper to define typed navigation route trees cleanly. */
export const defineNavigation = (nodes: NavigationRouteNode[]): NavigationRouteNode[] => nodes;

/** Helper to clone and extend an existing AccessContext or preset profile. */
export const createAccessPreset = (
    base: AccessProfilePresetId | AccessContext,
    overrides?: Partial<AccessContext>
): AccessContext => {
    const source = typeof base === "string" ? accessProfilePresets[base] : base;
    return {
        isAuthenticated: overrides?.isAuthenticated ?? source.isAuthenticated,
        roles: overrides?.roles ?? [...source.roles],
        permissions: overrides?.permissions ?? [...source.permissions],
        attributes: overrides?.attributes ?? (source.attributes ? {...source.attributes} : undefined)
    };
};

/** Helper to patch or update a specific NavigationRouteNode anywhere in a nested tree by id. */
export const patchNavigationNode = (
    nodes: NavigationRouteNode[],
    id: string,
    updater: Partial<NavigationRouteNode> | ((current: NavigationRouteNode) => NavigationRouteNode)
): NavigationRouteNode[] => {
    return nodes.map((node) => {
        const nextNode =
            node.id === id
                ? typeof updater === "function"
                    ? updater(node)
                    : {...node, ...updater}
                : node;

        if (nextNode.children?.length) {
            return {
                ...nextNode,
                children: patchNavigationNode(nextNode.children, id, updater)
            };
        }

        return nextNode;
    });
};
