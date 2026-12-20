import clsx from "clsx";
import type {ReactNode} from "react";
import type {PageMaxWidth, SpaceToken} from "../../types/layout";
import styles from "./PageContainer.module.css";

/** Semantic HTML tags supported by PageContainer. */
export type PageContainerTag = "div" | "main" | "section";

/** Props for the PageContainer component. */
export type PageContainerProps = {
    children: ReactNode;
    maxWidth?: PageMaxWidth;
    padding?: SpaceToken;
    gap?: SpaceToken;
    fill?: boolean;
    as?: PageContainerTag;
    className?: string;
};

/** Renders a centered page-level layout wrapper with preset max-width, token padding, and vertical rhythm gap. */
export const PageContainer = ({
                                  children,
                                  maxWidth = "lg",
                                  padding = "5",
                                  gap = "4",
                                  fill = false,
                                  as = "div",
                                  className
                              }: PageContainerProps) => {
    const Tag = as;

    return (
        <Tag
            className={clsx(
                styles.page,
                fill && styles.fill,
                styles[`max-${maxWidth}`],
                styles[`padding-${padding}`],
                styles[`gap-${gap}`],
                className
            )}
        >
            {children}
        </Tag>
    );
};
