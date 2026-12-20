import type {ReactNode} from "react";
import {Outlet, useInRouterContext} from "react-router-dom";
import type {PageMaxWidth, SpaceToken} from "../../types/layout";
import type {Variant} from "../../types/variant";
import {AppShell, type PageTransitionMode, type ShellScrollMode} from "../AppShell/AppShell";
import {PageContainer} from "../PageContainer/PageContainer";

/** Props for the MinimalLayout preset component. */
export type MinimalLayoutProps = {
    header?: ReactNode;
    footer?: ReactNode;
    maxWidth?: PageMaxWidth;
    padding?: SpaceToken;
    gap?: SpaceToken;
    scrollMode?: ShellScrollMode;
    pageTransition?: PageTransitionMode;
    variant?: Variant;
    children?: ReactNode;
    className?: string;
};

/** Renders a focused centered shell without persistent navigation chrome, supporting React Router Outlet and optional header/footer slots. */
export const MinimalLayout = ({
                                  header,
                                  footer,
                                  maxWidth = "sm",
                                  padding = "5",
                                  gap = "4",
                                  scrollMode = "none",
                                  pageTransition = "fade-slide",
                                  variant = "inherit",
                                  children,
                                  className
                              }: MinimalLayoutProps) => {
    const inRouter = useInRouterContext();
    const content = children !== undefined ? children : inRouter ? <Outlet/> : null;

    return (
        <AppShell
            header={header}
            footer={footer}
            scrollMode={scrollMode}
            pageTransition={pageTransition}
            variant={variant}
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
