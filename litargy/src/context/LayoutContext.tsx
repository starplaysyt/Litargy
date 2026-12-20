import {createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState} from "react";
import type {LayoutPreset, SidebarResponsiveMode} from "../types/layout";

/** Shared layout state and controls exposed by LayoutContext and useLayout. */
export type LayoutContextValue = {
    preset: LayoutPreset;
    setPreset: (preset: LayoutPreset) => void;
    sidebarMode: SidebarResponsiveMode;
    sidebarModeOverride: SidebarResponsiveMode | "auto";
    setSidebarModeOverride: (mode: SidebarResponsiveMode | "auto") => void;
    sidebarOverlayOpen: boolean;
    setSidebarOverlayOpen: (open: boolean) => void;
    toggleSidebarOverlay: () => void;
    closeSidebarOverlay: () => void;
    sidebarCollapsed: boolean;
    setSidebarCollapsed: (collapsed: boolean) => void;
    toggleSidebar: () => void;
    mobileSidebarOpen: boolean;
    setMobileSidebarOpen: (open: boolean) => void;
    toggleMobileSidebar: () => void;
    closeMobileSidebar: () => void;
    pageTitle?: string;
    setPageTitle: (title: string | undefined) => void;
};

/** Props for the LayoutProvider component. */
export type LayoutProviderProps = {
    children: ReactNode;
    defaultPreset?: LayoutPreset;
    defaultSidebarMode?: SidebarResponsiveMode | "auto";
    maxAutoSidebarMode?: SidebarResponsiveMode;
    defaultSidebarCollapsed?: boolean;
    defaultPageTitle?: string;
};

const getViewportSidebarMode = (): SidebarResponsiveMode => {
    if (typeof window === "undefined") return "full";
    if (window.innerWidth <= 768) return "hidden";
    if (window.innerWidth <= 1024) return "compact";
    return "full";
};

const LayoutContext = createContext<LayoutContextValue | null>(null);

/** Provides shared layout preset, 3-state responsive sidebar mode, overlay popup state, and page-title state. */
export const LayoutProvider = ({
                                   children,
                                   defaultPreset = "top-nav",
                                   defaultSidebarMode = "auto",
                                   maxAutoSidebarMode = "full",
                                   defaultSidebarCollapsed = true,
                                   defaultPageTitle
                               }: LayoutProviderProps) => {
    const [preset, setPreset] = useState<LayoutPreset>(defaultPreset);
    const [sidebarModeOverride, setSidebarModeOverride] = useState<
        SidebarResponsiveMode | "auto"
    >(defaultSidebarMode);
    const [viewportMode, setViewportMode] = useState<SidebarResponsiveMode>(getViewportSidebarMode);
    const [sidebarOverlayOpen, setSidebarOverlayOpen] = useState(!defaultSidebarCollapsed);
    const [pageTitle, setPageTitle] = useState<string | undefined>(defaultPageTitle);

    useEffect(() => {
        const handleResize = () => {
            setViewportMode(getViewportSidebarMode());
        };

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const autoSidebarMode: SidebarResponsiveMode =
        maxAutoSidebarMode === "hidden" ? "hidden" :
            maxAutoSidebarMode === "compact" && viewportMode === "full" ? "compact" : viewportMode;
    const sidebarMode: SidebarResponsiveMode =
        sidebarModeOverride === "auto" ? autoSidebarMode : sidebarModeOverride;

    useEffect(() => {
        setSidebarOverlayOpen(false);
    }, [sidebarMode]);

    const toggleSidebarOverlay = useCallback(() => {
        if (sidebarMode === "full") return;
        setSidebarOverlayOpen((prev) => !prev);
    }, [sidebarMode]);

    const closeSidebarOverlay = useCallback(() => {
        setSidebarOverlayOpen(false);
    }, []);

    const sidebarCollapsed = sidebarMode === "compact" ? !sidebarOverlayOpen : false;
    const mobileSidebarOpen = sidebarMode === "hidden" ? sidebarOverlayOpen : false;

    const setSidebarCollapsed = useCallback((collapsed: boolean) => {
        setSidebarOverlayOpen(!collapsed);
    }, []);

    const value = useMemo<LayoutContextValue>(
        () => ({
            preset,
            setPreset,
            sidebarMode,
            sidebarModeOverride,
            setSidebarModeOverride,
            sidebarOverlayOpen,
            setSidebarOverlayOpen,
            toggleSidebarOverlay,
            closeSidebarOverlay,
            sidebarCollapsed,
            setSidebarCollapsed,
            toggleSidebar: toggleSidebarOverlay,
            mobileSidebarOpen,
            setMobileSidebarOpen: setSidebarOverlayOpen,
            toggleMobileSidebar: toggleSidebarOverlay,
            closeMobileSidebar: closeSidebarOverlay,
            pageTitle,
            setPageTitle
        }),
        [
            preset,
            sidebarMode,
            sidebarModeOverride,
            sidebarOverlayOpen,
            toggleSidebarOverlay,
            closeSidebarOverlay,
            sidebarCollapsed,
            setSidebarCollapsed,
            mobileSidebarOpen,
            pageTitle
        ]
    );

    return <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>;
};

/** Returns the nearest LayoutContext value or null when rendered outside LayoutProvider. */
export const useLayoutOptional = (): LayoutContextValue | null => {
    return useContext(LayoutContext);
};

/** Returns the nearest LayoutContext value, throwing a descriptive error when used outside LayoutProvider or AppShell. */
export const useLayout = (): LayoutContextValue => {
    const context = useContext(LayoutContext);
    if (!context) {
        throw new Error("useLayout must be used inside a LayoutProvider or AppShell.");
    }
    return context;
};
