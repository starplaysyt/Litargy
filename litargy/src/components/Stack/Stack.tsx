import clsx from "clsx";
import type {ReactNode} from "react";
import type {LayoutAlign, SpaceToken, StackDirection, StackJustify} from "../../types/layout";
import styles from "./Stack.module.css";

/** Semantic HTML tags supported by Stack. */
export type StackTag = "div" | "section" | "nav" | "header" | "footer";

/** Props for the Stack component. */
export type StackProps = {
    children: ReactNode;
    direction?: StackDirection;
    gap?: SpaceToken;
    align?: LayoutAlign;
    justify?: StackJustify;
    wrap?: boolean;
    fullWidth?: boolean;
    as?: StackTag;
    className?: string;
};

/** Renders a one-dimensional flex layout container with consistent token spacing, wrapping, and axis alignment. */
export const Stack = ({
                          children,
                          direction = "column",
                          gap = "3",
                          align = "stretch",
                          justify = "start",
                          wrap = false,
                          fullWidth = false,
                          as = "div",
                          className
                      }: StackProps) => {
    const Tag = as;

    return (
        <Tag
            className={clsx(
                styles.stack,
                styles[`dir-${direction}`],
                styles[`gap-${gap}`],
                styles[`align-${align}`],
                styles[`justify-${justify}`],
                wrap && styles.wrap,
                fullWidth && styles.fullWidth,
                className
            )}
        >
            {children}
        </Tag>
    );
};
