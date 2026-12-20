import clsx from "clsx";
import type {CSSProperties, ReactNode} from "react";
import type {GridColumns, LayoutAlign, SpaceToken} from "../../types/layout";
import styles from "./Grid.module.css";

/** Semantic HTML tags supported by Grid. */
export type GridTag = "div" | "section";

/** Props for the Grid component. */
export type GridProps = {
    children: ReactNode;
    columns?: GridColumns;
    minChildWidth?: string;
    gap?: SpaceToken;
    align?: LayoutAlign;
    as?: GridTag;
    className?: string;
};

/** Renders a two-dimensional CSS Grid layout supporting fixed column counts or responsive auto-fit/auto-fill tracks. */
export const Grid = ({
                         children,
                         columns = "auto-fit",
                         minChildWidth = "24rem",
                         gap = "3",
                         align = "stretch",
                         as = "div",
                         className
                     }: GridProps) => {
    const Tag = as;
    const gridTemplateColumns =
        typeof columns === "number"
            ? `repeat(${columns}, minmax(0, 1fr))`
            : `repeat(${columns}, minmax(min(${minChildWidth}, 100%), 1fr))`;

    const gridStyle: CSSProperties = {gridTemplateColumns};

    return (
        <Tag
            style={gridStyle}
            className={clsx(
                styles.grid,
                styles[`gap-${gap}`],
                styles[`align-${align}`],
                className
            )}
        >
            {children}
        </Tag>
    );
};
