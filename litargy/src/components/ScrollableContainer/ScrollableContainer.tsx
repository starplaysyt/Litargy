import clsx from "clsx";
import type {ReactNode} from "react";
import type {SpaceToken} from "../../types/layout";
import styles from "./ScrollableContainer.module.css";

/** Scrollable overflow axis preset for ScrollableContainer. */
export type ScrollDirection = "vertical" | "horizontal" | "both";

/** Scrollbar visual style preset for ScrollableContainer. */
export type ScrollbarVisibility = "auto" | "thin" | "hidden";

/** Semantic HTML tags supported by ScrollableContainer. */
export type ScrollableContainerTag = "div" | "section" | "main" | "aside";

/** Props for the ScrollableContainer component. */
export type ScrollableContainerProps = {
    children: ReactNode;
    direction?: ScrollDirection;
    scrollbar?: ScrollbarVisibility;
    fill?: boolean;
    padding?: SpaceToken;
    gap?: SpaceToken;
    as?: ScrollableContainerTag;
    className?: string;
};

/** Renders a transparent flex layout region that scrolls along the configured axis without forcing parent overflow. */
export const ScrollableContainer = ({
                                        children,
                                        direction = "vertical",
                                        scrollbar = "thin",
                                        fill = true,
                                        padding = "0",
                                        gap = "0",
                                        as = "div",
                                        className
                                    }: ScrollableContainerProps) => {
    const Tag = as;

    return (
        <Tag
            className={clsx(
                styles.container,
                fill && styles.fill,
                styles[`dir-${direction}`],
                styles[`bar-${scrollbar}`],
                styles[`padding-${padding}`],
                styles[`gap-${gap}`],
                className
            )}
        >
            {children}
        </Tag>
    );
};
