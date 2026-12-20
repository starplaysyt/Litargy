import {createContext, type ReactNode, useCallback, useContext, useEffect, useId, useMemo, useState} from "react";
import {Navigate, Route, Routes, useInRouterContext, useLocation, useNavigate} from "react-router-dom";
import {Badge} from "../components/Badge/Badge";
import {Button} from "../components/Button/Button";
import {HeaderLabel} from "../components/HeaderLabel/HeaderLabel";
import {Panel} from "../components/Panel/Panel";
import {Paragraph} from "../components/Paragraph/Paragraph";
import {Stack} from "../components/Stack/Stack";
import {collectKnownPaths, findActiveTrail, isKnownPath} from "../navigation/matchNavigation";
import {
    accessProfilePresets,
    evaluateNavAccess,
    navigationBehaviorPresets,
    patchNavigationNode,
    resolveNavGroups,
    resolveNavItems
} from "../navigation/navigationPresets";
import type {NavGroupConfig, NavItemConfig} from "../types/layout";
import type {
    AccessContext,
    AccessProfilePresetId,
    NavigationBehaviorPresetId,
    NavigationPolicy,
    NavigationRouteNode,
    PendingNavigation
} from "../types/navigation";
import styles from "./UnsavedPrompt.module.css";

/** Options passed to programmatic navigate / redirect helpers in NavigationContext. */
export type SafeNavigateOptions = {
    replace?: boolean;
    bypassUnsavedGuard?: boolean;
    state?: unknown;
};

/** Full runtime state and control surface exposed by NavigationProvider and useNavigation(). */
export type NavigationContextValue = {
    nodes: NavigationRouteNode[];
    setNodes: (
        next:
            | NavigationRouteNode[]
            | ((current: NavigationRouteNode[]) => NavigationRouteNode[])
    ) => void;
    updateNode: (
        id: string,
        updater:
            | Partial<NavigationRouteNode>
            | ((current: NavigationRouteNode) => NavigationRouteNode)
    ) => void;
    addNode: (node: NavigationRouteNode, parentId?: string) => void;
    removeNode: (id: string) => void;
    access: AccessContext;
    setAccess: (next: AccessContext | ((current: AccessContext) => AccessContext)) => void;
    applyAccessPreset: (presetId: AccessProfilePresetId) => void;
    policy: NavigationPolicy;
    setPolicy: (
        next: Partial<NavigationPolicy> | ((current: NavigationPolicy) => NavigationPolicy)
    ) => void;
    applyBehaviorPreset: (presetId: NavigationBehaviorPresetId) => void;
    resetNavigation: () => void;
    pathname: string;
    topBarItems: NavItemConfig[];
    sidebarItems: NavItemConfig[];
    sidebarGroups: NavGroupConfig[];
    activeTrail: NavigationRouteNode[];
    knownPaths: string[];
    hasUnsavedChanges: boolean;
    pendingNavigation: PendingNavigation | null;
    setDirty: (sourceId: string, isDirty: boolean, message?: string) => void;
    clearAllDirty: () => void;
    requestNavigation: (to: string, onProceed: () => void) => boolean;
    navigate: (to: string, options?: SafeNavigateOptions) => void;
    redirect: (to: string, options?: Omit<SafeNavigateOptions, "replace">) => void;
};

/** Props for the NavigationProvider component. */
export type NavigationProviderProps = {
    children: ReactNode;
    initialNodes?: NavigationRouteNode[];
    initialAccess?: AccessContext;
    behaviorPreset?: NavigationBehaviorPresetId;
    policy?: Partial<NavigationPolicy>;
    extraKnownPaths?: string[];
    renderUnsavedPrompt?: (pending: PendingNavigation) => ReactNode;
};

const NavigationContext = createContext<NavigationContextValue | null>(null);

const removeNodeById = (
    nodes: NavigationRouteNode[],
    id: string
): NavigationRouteNode[] => {
    return nodes
        .filter((node) => node.id !== id)
        .map((node) =>
            node.children?.length
                ? {...node, children: removeNodeById(node.children, id)}
                : node
        );
};

const insertNode = (
    nodes: NavigationRouteNode[],
    newNode: NavigationRouteNode,
    parentId?: string
): NavigationRouteNode[] => {
    if (!parentId) {
        return [...nodes, newNode];
    }

    return nodes.map((node) => {
        if (node.id === parentId) {
            return {
                ...node,
                children: [...(node.children ?? []), newNode]
            };
        }
        if (node.children?.length) {
            return {
                ...node,
                children: insertNode(node.children, newNode, parentId)
            };
        }
        return node;
    });
};

const DefaultUnsavedDialog = ({pending}: { pending: PendingNavigation }) => (
    <div className={styles.backdrop} role="dialog" aria-modal="true">
        <Panel surface="1" padding="4" radius="1" shadow="2" variant="warning" className={styles.dialog}>
            <Stack gap="3">
                <Stack direction="row" align="center" justify="between" gap="2">
                    <HeaderLabel as="h2" size="md" bold uppercase>
                        Unsaved Changes
                    </HeaderLabel>
                    <Badge icon="warning" text="Guard" variant="warning"/>
                </Stack>
                <Paragraph size="base">{pending.message}</Paragraph>
                <Paragraph size="small" dim>
                    Target route: {pending.to}
                </Paragraph>
                <Stack direction="row" justify="end" gap="2">
                    <Button text="Stay on Page" kind="ghost" onClick={pending.cancel}/>
                    <Button
                        text="Discard & Leave"
                        kind="primary"
                        variant="warning"
                        onClick={pending.confirm}
                    />
                </Stack>
            </Stack>
        </Panel>
    </div>
);

type CoreNavigationProviderProps = NavigationProviderProps & {
    pathname: string;
    performRouterNavigate: (to: string, options?: { replace?: boolean; state?: unknown }) => void;
};

const CoreNavigationProvider = ({
                                    children,
                                    initialNodes = [],
                                    initialAccess = accessProfilePresets.guest,
                                    behaviorPreset = "standard",
                                    policy: policyOverride,
                                    extraKnownPaths = [],
                                    renderUnsavedPrompt,
                                    pathname,
                                    performRouterNavigate
                                }: CoreNavigationProviderProps) => {
    const basePolicy = useMemo<NavigationPolicy>(
        () => ({
            ...navigationBehaviorPresets[behaviorPreset],
            ...policyOverride
        }),
        [behaviorPreset, policyOverride]
    );

    const [nodes, setNodes] = useState<NavigationRouteNode[]>(initialNodes);
    const [access, setAccess] = useState<AccessContext>(initialAccess);
    const [policy, setPolicyState] = useState<NavigationPolicy>(basePolicy);
    const [dirtyMap, setDirtyMap] = useState<Record<string, string | undefined>>({});
    const [pendingNavigation, setPendingNavigation] = useState<PendingNavigation | null>(null);

    const setPolicy = useCallback(
        (
            next:
                | Partial<NavigationPolicy>
                | ((current: NavigationPolicy) => NavigationPolicy)
        ) => {
            setPolicyState((current) =>
                typeof next === "function" ? next(current) : {...current, ...next}
            );
        },
        []
    );

    const applyAccessPreset = useCallback((presetId: AccessProfilePresetId) => {
        const preset = accessProfilePresets[presetId];
        setAccess({
            isAuthenticated: preset.isAuthenticated,
            roles: [...preset.roles],
            permissions: [...preset.permissions],
            attributes: preset.attributes ? {...preset.attributes} : undefined
        });
    }, []);

    const applyBehaviorPreset = useCallback((presetId: NavigationBehaviorPresetId) => {
        setPolicyState({...navigationBehaviorPresets[presetId]});
    }, []);

    const resetNavigation = useCallback(() => {
        setNodes(initialNodes);
        setAccess(initialAccess);
        setPolicyState(basePolicy);
        setDirtyMap({});
        setPendingNavigation(null);
    }, [basePolicy, initialAccess, initialNodes]);

    const updateNode = useCallback(
        (
            id: string,
            updater:
                | Partial<NavigationRouteNode>
                | ((current: NavigationRouteNode) => NavigationRouteNode)
        ) => {
            setNodes((current) => patchNavigationNode(current, id, updater));
        },
        []
    );

    const addNode = useCallback((node: NavigationRouteNode, parentId?: string) => {
        setNodes((current) => insertNode(current, node, parentId));
    }, []);

    const removeNode = useCallback((id: string) => {
        setNodes((current) => removeNodeById(current, id));
    }, []);

    const setDirty = useCallback((sourceId: string, isDirty: boolean, message?: string) => {
        setDirtyMap((current) => {
            if (!isDirty) {
                if (!(sourceId in current)) return current;
                const copy = {...current};
                delete copy[sourceId];
                return copy;
            }
            return {...current, [sourceId]: message};
        });
    }, []);

    const clearAllDirty = useCallback(() => {
        setDirtyMap({});
    }, []);

    const dirtyEntries = Object.values(dirtyMap);
    const hasUnsavedChanges = dirtyEntries.length > 0;
    const activeDirtyMessage =
        dirtyEntries.find((msg) => Boolean(msg)) ?? policy.unsavedMessage;

    useEffect(() => {
        if (!hasUnsavedChanges || !policy.promptUnsavedChanges) return;

        const handleBeforeUnload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = "";
        };

        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [hasUnsavedChanges, policy.promptUnsavedChanges]);

    const knownPaths = useMemo(
        () => collectKnownPaths(nodes, [policy.notFoundPath, ...extraKnownPaths]),
        [extraKnownPaths, nodes, policy.notFoundPath]
    );

    const executeNavigation = useCallback(
        (to: string, options?: SafeNavigateOptions) => {
            if (
                policy.redirectMissingToNotFound &&
                knownPaths.length > 0 &&
                !isKnownPath(to, knownPaths)
            ) {
                performRouterNavigate(policy.notFoundPath, {
                    replace: true,
                    state: {from: to, reason: "not-found"}
                });
                return;
            }

            performRouterNavigate(to, {
                replace: options?.replace,
                state: options?.state
            });
        },
        [knownPaths, performRouterNavigate, policy.notFoundPath, policy.redirectMissingToNotFound]
    );

    const requestNavigation = useCallback(
        (to: string, onProceed: () => void): boolean => {
            if (!hasUnsavedChanges || !policy.promptUnsavedChanges) {
                onProceed();
                return true;
            }

            setPendingNavigation({
                to,
                message: activeDirtyMessage,
                confirm: () => {
                    setPendingNavigation(null);
                    setDirtyMap({});
                    onProceed();
                },
                cancel: () => {
                    setPendingNavigation(null);
                }
            });

            return false;
        },
        [activeDirtyMessage, hasUnsavedChanges, policy.promptUnsavedChanges]
    );

    const navigate = useCallback(
        (to: string, options?: SafeNavigateOptions) => {
            if (options?.bypassUnsavedGuard) {
                executeNavigation(to, options);
                return;
            }

            requestNavigation(to, () => executeNavigation(to, options));
        },
        [executeNavigation, requestNavigation]
    );

    const redirect = useCallback(
        (to: string, options?: Omit<SafeNavigateOptions, "replace">) => {
            navigate(to, {...options, replace: true});
        },
        [navigate]
    );

    const topBarItems = useMemo(
        () => resolveNavItems(nodes, "topbar", pathname, access, policy),
        [access, nodes, pathname, policy]
    );

    const sidebarItems = useMemo(
        () => resolveNavItems(nodes, "sidebar", pathname, access, policy),
        [access, nodes, pathname, policy]
    );

    const sidebarGroups = useMemo(
        () => resolveNavGroups(nodes, pathname, access, policy),
        [access, nodes, pathname, policy]
    );

    const activeTrail = useMemo(
        () => findActiveTrail(nodes, pathname, policy),
        [nodes, pathname, policy]
    );

    const value = useMemo<NavigationContextValue>(
        () => ({
            nodes,
            setNodes,
            updateNode,
            addNode,
            removeNode,
            access,
            setAccess,
            applyAccessPreset,
            policy,
            setPolicy,
            applyBehaviorPreset,
            resetNavigation,
            pathname,
            topBarItems,
            sidebarItems,
            sidebarGroups,
            activeTrail,
            knownPaths,
            hasUnsavedChanges,
            pendingNavigation,
            setDirty,
            clearAllDirty,
            requestNavigation,
            navigate,
            redirect
        }),
        [
            access,
            activeTrail,
            addNode,
            applyAccessPreset,
            applyBehaviorPreset,
            clearAllDirty,
            hasUnsavedChanges,
            knownPaths,
            navigate,
            nodes,
            pathname,
            pendingNavigation,
            policy,
            redirect,
            removeNode,
            requestNavigation,
            resetNavigation,
            setDirty,
            setPolicy,
            sidebarGroups,
            sidebarItems,
            topBarItems,
            updateNode
        ]
    );

    return (
        <NavigationContext.Provider value={value}>
            {children}
            {pendingNavigation &&
                (renderUnsavedPrompt ? (
                    renderUnsavedPrompt(pendingNavigation)
                ) : (
                    <DefaultUnsavedDialog pending={pendingNavigation}/>
                ))}
        </NavigationContext.Provider>
    );
};

const RouterAwareNavigationProvider = (props: NavigationProviderProps) => {
    const location = useLocation();
    const routerNavigate = useNavigate();

    const performRouterNavigate = useCallback(
        (to: string, options?: { replace?: boolean; state?: unknown }) => {
            routerNavigate(to, options);
        },
        [routerNavigate]
    );

    return (
        <CoreNavigationProvider
            {...props}
            pathname={location.pathname}
            performRouterNavigate={performRouterNavigate}
        />
    );
};

/** Provides dynamic navigation schema, pattern matching, access evaluation, safe redirects, and unsaved-changes guards. */
export const NavigationProvider = (props: NavigationProviderProps) => {
    const inRouter = useInRouterContext();

    if (inRouter) {
        return <RouterAwareNavigationProvider {...props} />;
    }

    return (
        <CoreNavigationProvider
            {...props}
            pathname="/"
            performRouterNavigate={() => {
            }}
        />
    );
};

/** Returns the active NavigationContext or null when rendered outside NavigationProvider. */
export const useNavigationOptional = (): NavigationContextValue | null => {
    return useContext(NavigationContext);
};

/** Returns the active NavigationContext, throwing an error if used outside NavigationProvider. */
export const useNavigation = (): NavigationContextValue => {
    const context = useContext(NavigationContext);
    if (!context) {
        throw new Error("useNavigation must be used inside a NavigationProvider.");
    }
    return context;
};

/** Registers an unsaved-changes guard while `isDirty` is true, prompting before route transitions or tab close. */
export const useUnsavedChanges = (isDirty: boolean, message?: string) => {
    const sourceId = useId();
    const navigation = useNavigationOptional();
    const setDirty = navigation?.setDirty;

    useEffect(() => {
        if (!setDirty) return;
        setDirty(sourceId, isDirty, message);
        return () => {
            setDirty(sourceId, false);
        };
    }, [isDirty, message, setDirty, sourceId]);
};

/** Returns the active section hierarchy trail and deepest active NavigationRouteNode for the current route. */
export const useActiveNavItem = () => {
    const {activeTrail} = useNavigation();
    return {
        activeTrail,
        activeSection: activeTrail[0],
        currentItem: activeTrail[activeTrail.length - 1]
    };
};

/** Returns guarded navigate and redirect helpers that validate target routes and unsaved-changes state. */
export const useSafeNavigate = () => {
    const {navigate, redirect} = useNavigation();
    return {navigate, redirect};
};

const DefaultNotFoundView = () => {
    const location = useLocation();
    const navigation = useNavigationOptional();
    const missingFrom = (location.state as { from?: string } | null)?.from;

    return (
        <Panel surface="1" padding="5" radius="1" variant="danger" appearance="soft">
            <Stack gap="3">
                <Stack direction="row" align="center" justify="between" gap="2">
                    <HeaderLabel as="h1" size="xl" bold uppercase>
                        404 — Page Not Found
                    </HeaderLabel>
                    <Badge icon="error" text="Not Found" variant="danger" kind="primary"/>
                </Stack>
                <Paragraph size="base">
                    {missingFrom
                        ? `Redirect target "${missingFrom}" does not match any registered page.`
                        : `The path "${location.pathname}" does not match any registered route.`}
                </Paragraph>
                <Stack direction="row" gap="2">
                    <Button
                        text="Go Home"
                        kind="primary"
                        variant="primary"
                        onClick={() => navigation?.navigate("/", {bypassUnsavedGuard: true})}
                    />
                </Stack>
            </Stack>
        </Panel>
    );
};

const DefaultUnauthorizedView = ({node}: { node: NavigationRouteNode }) => {
    const navigation = useNavigationOptional();

    return (
        <Panel surface="1" padding="5" radius="1" variant="warning" appearance="soft">
            <Stack gap="3">
                <Stack direction="row" align="center" justify="between" gap="2">
                    <HeaderLabel as="h1" size="xl" bold uppercase>
                        Access Restricted
                    </HeaderLabel>
                    <Badge icon="warning" text="403" variant="warning" kind="primary"/>
                </Stack>
                <Paragraph size="base">
                    Your current access profile does not permit viewing &quot;{node.label}&quot;.
                </Paragraph>
                <Stack direction="row" gap="2">
                    <Button
                        text="Return Home"
                        kind="primary"
                        variant="primary"
                        onClick={() => navigation?.navigate("/", {bypassUnsavedGuard: true})}
                    />
                </Stack>
            </Stack>
        </Panel>
    );
};

const AccessRouteGuard = ({
                              node,
                              unauthorizedElement
                          }: {
    node: NavigationRouteNode;
    unauthorizedElement?: ReactNode;
}) => {
    const {access, policy, pathname} = useNavigation();
    const evaluation = evaluateNavAccess(node.access, access, policy.deniedMode);

    if (!evaluation.allowed) {
        const redirectTarget = evaluation.redirectTo ?? policy.unauthorizedPath;
        if (redirectTarget && redirectTarget !== pathname) {
            return (
                <Navigate
                    to={redirectTarget}
                    replace
                    state={{from: pathname, reason: "unauthorized"}}
                />
            );
        }

        return <>{unauthorizedElement ?? <DefaultUnauthorizedView node={node}/>}</>;
    }

    return <>{node.element}</>;
};

const flattenRouteNodes = (nodes: NavigationRouteNode[]): NavigationRouteNode[] => {
    const flat: NavigationRouteNode[] = [];

    for (const node of nodes) {
        if (node.to && node.element !== undefined) {
            flat.push(node);
        }
        if (node.children?.length) {
            flat.push(...flattenRouteNodes(node.children));
        }
    }

    return flat;
};

/** Props for renderNavigationRoutes and NavigationRoutes. */
export type RenderNavigationRoutesOptions = {
    notFoundElement?: ReactNode;
    unauthorizedElement?: ReactNode;
    notFoundPath?: string;
};

/** Generates React Router <Route> elements from a NavigationRouteNode tree with access guards and 404 fallback. */
export const renderNavigationRoutes = (
    nodes: NavigationRouteNode[],
    options?: RenderNavigationRoutesOptions
) => {
    const notFoundPath = options?.notFoundPath ?? "/404";
    const flatNodes = flattenRouteNodes(nodes);
    const notFoundNode = options?.notFoundElement ?? <DefaultNotFoundView/>;

    return (
        <>
            {flatNodes.map((node) => (
                <Route
                    key={node.id}
                    path={node.to}
                    element={
                        <AccessRouteGuard
                            node={node}
                            unauthorizedElement={options?.unauthorizedElement}
                        />
                    }
                />
            ))}
            <Route path={notFoundPath} element={notFoundNode}/>
            <Route path="*" element={<Navigate to={notFoundPath} replace/>}/>
        </>
    );
};

/** Props for the NavigationRoutes component. */
export type NavigationRoutesProps = RenderNavigationRoutesOptions & {
    layout?: ReactNode;
    children?: ReactNode;
};

/** Dynamically renders React Router <Routes> directly from NavigationProvider's live route tree and policy. */
export const NavigationRoutes = ({
                                     layout,
                                     notFoundElement,
                                     unauthorizedElement,
                                     notFoundPath,
                                     children
                                 }: NavigationRoutesProps) => {
    const {nodes, policy} = useNavigation();
    const resolvedNotFoundPath = notFoundPath ?? policy.notFoundPath;
    const routeElements = renderNavigationRoutes(nodes, {
        notFoundElement,
        unauthorizedElement,
        notFoundPath: resolvedNotFoundPath
    });

    if (layout) {
        return (
            <Routes>
                <Route element={layout}>
                    {routeElements}
                    {children}
                </Route>
            </Routes>
        );
    }

    return (
        <Routes>
            {routeElements}
            {children}
        </Routes>
    );
};
