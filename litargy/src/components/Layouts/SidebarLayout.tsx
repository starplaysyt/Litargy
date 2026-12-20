import type {ReactNode} from "react";
import {Outlet, useInRouterContext} from "react-router-dom";
import {useLayoutOptional} from "../../context/LayoutContext";
import type {NavGroupConfig, NavItemConfig, PageMaxWidth, SidebarPosition, SpaceToken} from "../../types/layout";
import type {Variant} from "../../types/variant";
import {AppShell, type PageTransitionMode, type ShellScrollMode} from "../AppShell/AppShell";
import {PageContainer} from "../PageContainer/PageContainer";
import {Sidebar} from "../Sidebar/Sidebar";
import {TopBar} from "../TopBar/TopBar";
import styles from "./SidebarLayout.module.css";

/** Props for the SidebarLayout preset component. */
export type SidebarLayoutProps = {
    sidebar?: ReactNode;
    sidebarItems?: NavItemConfig[];
    sidebarGroups?: NavGroupConfig[];
    sidebarHeader?: ReactNode;
    sidebarFooter?: ReactNode;
    sidebarPosition?: SidebarPosition;
    collapsible?: boolean;
    title?: string;
    brand?: ReactNode;
    brandTo?: string;
    topBarItems?: NavItemConfig[];
    syncTopBar?: boolean;
    actions?: ReactNode;
    header?: ReactNode;
    footer?: ReactNode;
    showTopBar?: boolean;
    maxWidth?: PageMaxWidth;
    padding?: SpaceToken;
    gap?: SpaceToken;
    scrollMode?: ShellScrollMode;
    pageTransition?: PageTransitionMode;
    variant?: Variant;
    children?: ReactNode;
    className?: string;
};

/** Renders a sidebar shell preset accepting either a custom pluggable sidebar node or declarative Sidebar item groups, with optional TopBar and Outlet. */
export const SidebarLayout = ({
                                  sidebar,
                                  sidebarItems,
                                  sidebarGroups,
                                  sidebarHeader,
                                  sidebarFooter,
                                  sidebarPosition = "left",
                                  collapsible = true,
                                  title,
                                  brand,
                                  brandTo,
                                  topBarItems,
                                  syncTopBar = false,
                                  actions,
                                  header,
                                  footer,
                                  showTopBar,
                                  maxWidth = "lg",
                                  padding = "5",
                                  gap = "4",
                                  scrollMode = "none",
                                  pageTransition = "fade-slide",
                                  variant = "inherit",
                                  children,
                                  className
                              }: SidebarLayoutProps) => {
    const inRouter = useInRouterContext();
    const layout = useLayoutOptional();
    const content = children !== undefined ? children : inRouter ? <Outlet/> : null;
    const shouldShowTopBar =
        showTopBar ?? Boolean(title || brand || topBarItems?.length || actions);
    const isHiddenMode = layout?.sidebarMode === "hidden";

    const resolvedSidebar = sidebar ?? (
        <Sidebar
            items={sidebarItems}
            groups={sidebarGroups}
            header={sidebarHeader}
            footer={sidebarFooter}
            collapsible={collapsible}
        />
    );

    const resolvedHeader =
        header ??
        (shouldShowTopBar ? (
            <TopBar
                title={title}
                brand={brand}
                brandTo={brandTo}
                items={syncTopBar ? topBarItems : topBarItems ?? []}
                actions={actions}
                showMenuButton
            />
        ) : isHiddenMode ? (
            <TopBar
                title={title}
                brand={brand}
                brandTo={brandTo}
                actions={actions}
                showMenuButton
            />
        ) : (
            <TopBar
                title={title}
                brand={brand}
                brandTo={brandTo}
                actions={actions}
                showMenuButton
                className={styles.mobileOnlyTopBar}
            />
        ));

    return (
        <AppShell
            variant={variant}
            sidebarPosition={sidebarPosition}
            scrollMode={scrollMode}
            pageTransition={pageTransition}
            header={resolvedHeader}
            sidebar={resolvedSidebar}
            footer={footer}
            className={className}
        >
            <PageContainer
                maxWidth={maxWidth}
                padding={padding}
                gap={gap}
                fill={scrollMode === "none"}
            >
                {content}
            </PageContainer>
        </AppShell>
    );
};
