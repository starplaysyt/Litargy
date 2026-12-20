import {matchPath} from "react-router-dom";
import type {NavigationPolicy, NavigationRouteNode, NavPattern} from "../types/navigation";

const stripQueryAndHash = (target: string): string => {
    const [withoutHash] = target.split("#");
    const [pathname] = withoutHash.split("?");
    return pathname || "/";
};

/** Tests whether a pathname matches a string pattern, RegExp, or custom predicate. */
export const matchesPattern = (pathname: string, pattern: NavPattern): boolean => {
    const normalizedPath = stripQueryAndHash(pathname);

    if (typeof pattern === "function") {
        return pattern(normalizedPath);
    }

    if (pattern instanceof RegExp) {
        const safeRegex = new RegExp(pattern.source, pattern.flags.replace(/[gy]/g, ""));
        return safeRegex.test(normalizedPath);
    }

    return Boolean(matchPath({path: pattern, end: false}, normalizedPath));
};

/** Checks whether a NavigationRouteNode should appear active for the current pathname based on its path, matchPatterns, and child routes. */
export const isNodeActive = (
    node: NavigationRouteNode,
    pathname: string,
    policy: NavigationPolicy
): boolean => {
    const normalizedPath = stripQueryAndHash(pathname);

    if (node.to) {
        const exact = node.end ?? (node.to === "/" ? true : policy.exactMatchDefault);
        if (matchPath({path: stripQueryAndHash(node.to), end: exact}, normalizedPath)) {
            return true;
        }
    }

    if (node.matchPatterns?.some((pattern) => matchesPattern(normalizedPath, pattern))) {
        return true;
    }

    if (policy.includeChildrenInMatch && node.children?.length) {
        return node.children.some((child) => isNodeActive(child, normalizedPath, policy));
    }

    return false;
};

/** Returns the ordered hierarchy of active NavigationRouteNodes from top section down to the deepest matching child. */
export const findActiveTrail = (
    nodes: NavigationRouteNode[],
    pathname: string,
    policy: NavigationPolicy
): NavigationRouteNode[] => {
    for (const node of nodes) {
        if (!isNodeActive(node, pathname, policy)) continue;

        if (node.children?.length) {
            const childTrail = findActiveTrail(node.children, pathname, policy);
            if (childTrail.length > 0) {
                return [node, ...childTrail];
            }
        }

        return [node];
    }

    return [];
};

/** Collects all registered route patterns and paths from a navigation tree. */
export const collectKnownPaths = (
    nodes: NavigationRouteNode[],
    extraPaths: string[] = []
): string[] => {
    const collected = new Set<string>(extraPaths.map(stripQueryAndHash));

    const visit = (list: NavigationRouteNode[]) => {
        for (const node of list) {
            if (node.to) {
                collected.add(stripQueryAndHash(node.to));
            }
            if (node.children?.length) {
                visit(node.children);
            }
        }
    };

    visit(nodes);
    return Array.from(collected);
};

/** Verifies whether a target URL matches any registered path or dynamic route pattern. */
export const isKnownPath = (target: string, knownPaths: string[]): boolean => {
    const normalizedTarget = stripQueryAndHash(target);
    return knownPaths.some((pattern) =>
        Boolean(matchPath({path: pattern, end: true}, normalizedTarget))
    );
};
