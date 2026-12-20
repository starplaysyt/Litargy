import clsx from "clsx";
import type {ReactNode} from "react";
import type {
    ContainerAppearance,
    ContainerOverflow,
    ContainerShadow,
    ContainerSurface,
    RadiusToken,
    SpaceToken
} from "../../types/layout";
import type {Variant} from "../../types/variant";
import styles from "./Panel.module.css";

/** Semantic HTML tags supported by Panel. */
export type PanelTag = "div" | "section" | "article" | "aside";

/** Props for the Panel component. */
export type PanelProps = {
    children: ReactNode;
    surface?: ContainerSurface;
    appearance?: ContainerAppearance;
    padding?: SpaceToken;
    radius?: RadiusToken;
    bordered?: boolean;
    shadow?: ContainerShadow;
    hoverable?: boolean;
    overflow?: ContainerOverflow;
    variant?: Variant;
    as?: PanelTag;
    className?: string;
};

/** Renders a themed surface container with configurable elevation, appearance, padding, corner radius, shadow, and variant cascade. */
export const Panel = ({
                          children,
                          surface = "1",
                          appearance = "solid",
                          padding = "4",
                          radius = "1",
                          bordered = true,
                          shadow = "none",
                          hoverable = false,
                          overflow = "visible",
                          variant = "inherit",
                          as = "div",
                          className
                      }: PanelProps) => {
    const Tag = as;

    return (
        <Tag
            className={clsx(
                styles.panel,
                appearance === "solid" && styles[`surface-${surface}`],
                appearance !== "solid" && styles[`appearance-${appearance}`],
                !bordered && styles.unbordered,
                hoverable && styles.hoverable,
                styles[`padding-${padding}`],
                styles[`radius-${radius}`],
                styles[`shadow-${shadow}`],
                styles[`overflow-${overflow}`],
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
            {children}
        </Tag>
    );
};
