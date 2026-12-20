import clsx from "clsx";
import {type ReactNode, useEffect} from "react";
import {Outlet, useInRouterContext, useLocation} from "react-router-dom";
import {LayoutProvider, useLayout, useLayoutOptional} from "../../context/LayoutContext";
import type {SidebarPosition} from "../../types/layout";
import type {Variant} from "../../types/variant";
import {SidebarDrawerContext} from "../Sidebar/SidebarContext";
import styles from "./AppShell.module.css";

/** Scrolling strategy for AppShell (`none` locks viewport with no outer scroll; `outlet` scrolls Outlet vertically; `page` uses document scroll). */
export type ShellScrollMode = "none" | "outlet" | "page";

/** Route entrance animation preset applied when Outlet location changes. */
export type PageTransitionMode = "fade-slide" | "fade" | "none";

/** Props for the AppShell component. */
export type AppShellProps = {
    header?: ReactNode;
    sidebar?: ReactNode;
    footer?: ReactNode;
    sidebarPosition?: SidebarPosition;
    scrollMode?: ShellScrollMode;
    pageTransition?: PageTransitionMode;
    variant?: Variant;
    children?: ReactNode;
    className?: string;
};

const RouterAnimatedContent = ({
                                   children,
                                   pageTransition
                               }: {
    children?: ReactNode;
    pageTransition: PageTransitionMode;
}) => {
    const location = useLocation();
    const content = children !== undefined ? children : <Outlet/>;

    return (
        <div
            key={location.pathname}
            className={clsx(
                styles.pageContent,
                pageTransition !== "none" && styles[`transition-${pageTransition}`]
            )}
        >
            {content}
        </div>
    );
};

const AppShellInner = ({
                           header,
                           sidebar,
                           footer,
                           sidebarPosition = "left",
                           scrollMode = "none",
                           pageTransition = "fade-slide",
                           variant = "inherit",
                           children,
                           className
                       }: AppShellProps) => {
    const inRouter = useInRouterContext();
    const {sidebarMode, sidebarOverlayOpen, closeSidebarOverlay} = useLayout();
    const showOverlayBackdrop = Boolean(sidebar) && sidebarMode !== "full" && sidebarOverlayOpen;

    useEffect(() => {
        if (!showOverlayBackdrop) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                closeSidebarOverlay();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [closeSidebarOverlay, showOverlayBackdrop]);

    return (
        <div
            className={clsx(
                styles.shell,
                sidebarPosition === "right" && styles.shellReverse,
                scrollMode === "page"
                    ? styles.scrollPage
                    : scrollMode === "outlet"
                        ? styles.scrollOutlet
                        : styles.scrollNone,
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
            {sidebar && sidebarMode === "full" && (
                <div className={styles.sidebarFullSlot}>{sidebar}</div>
            )}

            {sidebar && sidebarMode === "compact" && (
                <div className={styles.sidebarCompactSlot}>
                    <div
                        role={sidebarOverlayOpen ? "dialog" : undefined}
                        aria-modal={sidebarOverlayOpen || undefined}
                        className={clsx(
                            styles.sidebarOverlayWrap,
                            sidebarPosition === "right" && styles.sidebarOverlayRight,
                            sidebarOverlayOpen && styles.sidebarOverlayExpanded
                        )}
                    >
                        {sidebar}
                    </div>
                </div>
            )}

            <div className={styles.contentColumn}>
                {header}
                <main className={styles.main}>
                    {inRouter ? (
                        <RouterAnimatedContent pageTransition={pageTransition}>
                            {children}
                        </RouterAnimatedContent>
                    ) : (
                        <div className={styles.pageContent}>{children}</div>
                    )}
                </main>
                {footer}
            </div>

            {showOverlayBackdrop && (
                <div
                    aria-hidden="true"
                    className={styles.sidebarBackdrop}
                    onClick={closeSidebarOverlay}
                />
            )}

            {sidebar && sidebarMode === "hidden" && sidebarOverlayOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    className={clsx(
                        styles.sidebarDrawerWrap,
                        sidebarPosition === "right" && styles.sidebarDrawerRight
                    )}
                >
                    <SidebarDrawerContext.Provider value={true}>
                        {sidebar}
                    </SidebarDrawerContext.Provider>
                </div>
            )}
        </div>
    );
};

/** Renders the fixed SPA layout shell with full-height sidebar, popup overlay + blur in compact/hidden modes, Outlet vertical scroll, and page transitions. */
export const AppShell = (props: AppShellProps) => {
    const existingLayout = useLayoutOptional();

    if (existingLayout) {
        return <AppShellInner {...props} />;
    }

    return (
        <LayoutProvider>
            <AppShellInner {...props} />
        </LayoutProvider>
    );
};
