import clsx from "clsx";
import type {CSSProperties} from "react";
import type {Variant} from "../../types/variant";
import styles from "./Icon.module.css";
import {type IconToken, useIcon} from "./iconRegistry";

/** Allowed preset size tokens for Icon mapped to theme icon size classes. */
export type IconSize = "1" | "2" | "3";

/** Props for the Icon component. */
export type IconProps = {
    icon: IconToken;
    size?: IconSize;
    rotation?: number;
    variant?: Variant;
    className?: string;
};

/** Renders a monochrome SVG icon via CSS mask tinted by the active color variant with optional degree rotation. */
export const Icon = ({
                         icon,
                         size = "2",
                         rotation,
                         variant = "inherit",
                         className
                     }: IconProps) => {
    const src = useIcon(icon);
    const style = {
        "--icon-src": `url("${src}")`,
        transform: rotation !== undefined ? `rotate(${rotation}deg)` : undefined
    } as CSSProperties;

    return (
        <span
            aria-hidden="true"
            className={clsx(
                styles.icon,
                `icon-size-${size}`,
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
            style={style}
        />
    );
};
