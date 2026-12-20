import type {ReactNode} from "react";
import {Outlet, useInRouterContext} from "react-router-dom";
import type {NavItemConfig, PageMaxWidth, SpaceToken} from "../../types/layout";
import type {Variant} from "../../types/variant";
import {AppShell, type PageTransitionMode, type ShellScrollMode} from "../AppShell/AppShell";
import {PageContainer} from "../PageContainer/PageContainer";
import {TopBar} from "../TopBar/TopBar";

/** Props for the TopNavLayout preset component. */
export type TopNavLayoutProps = {
    title?: string;
    brand?: ReactNode;
    brandTo?: string;
    items?: NavItemConfig[];
    actions?: ReactNode;
    footer?: ReactNode;
    maxWidth?: PageMaxWidth;
    padding?: SpaceToken;
    gap?: SpaceToken;
    stickyHeader?: boolean;
    scrollMode?: ShellScrollMode;
    pageTransition?: PageTransitionMode;
    variant?: Variant;
    children?: ReactNode;
    className?: string;
};

/** Renders a top-navigation shell preset with TopBar, centered PageContainer, and React Router Outlet support. */
export const TopNavLayout = ({
                                 title,
                                 brand,
                                 brandTo,
                                 items,
                                 actions,
                                 footer,
                                 maxWidth = "lg",
                                 padding = "5",
                                 gap = "4",
                                 stickyHeader = true,
                                 scrollMode = "none",
                                 pageTransition = "fade-slide",
                                 variant = "inherit",
                                 children,
                                 className
                             }: TopNavLayoutProps) => {
    const inRouter = useInRouterContext();
    const content = children !== undefined ? children : inRouter ? <Outlet/> : null;

    return (
        <AppShell
            variant={variant}
            scrollMode={scrollMode}
            pageTransition={pageTransition}
            className={className}
            footer={footer}
            header={
                <TopBar
                    title={title}
                    brand={brand}
                    brandTo={brandTo}
                    items={items}
                    actions={actions}
                    sticky={stickyHeader}
                />
            }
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
