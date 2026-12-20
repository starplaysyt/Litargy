import clsx from "clsx";
import type {Variant} from "../../types/variant";
import {HeaderLabel} from "../HeaderLabel/HeaderLabel";
import styles from "./Divider.module.css";

/** Orientation options for Divider. */
export type DividerOrientation = "horizontal" | "vertical";

/** Props for the Divider component. */
export type DividerProps = {
    orientation?: DividerOrientation;
    variant?: Variant;
    label?: string;
    className?: string;
};

/** Renders a hairline horizontal or vertical separator with optional centered label and variant color support. */
export const Divider = ({
                            orientation = "horizontal",
                            variant = "inherit",
                            label,
                            className
                        }: DividerProps) => {
    const variantClass = variant !== "inherit" ? `variant-${variant}` : undefined;

    if (orientation === "horizontal" && label) {
        return (
            <div
                role="separator"
                aria-orientation="horizontal"
                className={clsx(styles.labeled, variantClass, className)}
            >
                <span className={styles.line}/>
                <HeaderLabel size="small" dim uppercase className={styles.label}>
                    {label}
                </HeaderLabel>
                <span className={styles.line}/>
            </div>
        );
    }

    return (
        <div
            role="separator"
            aria-orientation={orientation}
            className={clsx(
                orientation === "vertical" ? styles.vertical : styles.horizontal,
                variantClass,
                className
            )}
        />
    );
};
