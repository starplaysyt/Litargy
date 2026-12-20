import clsx from "clsx";
import type {ComponentKind} from "../../types/kind";
import type {Variant} from "../../types/variant";
import {Icon} from "../Icon/Icon";
import type {IconToken} from "../Icon/iconRegistry";
import styles from "./Badge.module.css";

/** Props for the Badge component. */
export type BadgeProps = {
    text?: string;
    icon?: IconToken;
    kind?: ComponentKind;
    variant?: Variant;
    className?: string;
};

/** Renders a non-interactive status or label badge supporting Icon, text, Variant, and ComponentKind. */
export const Badge = ({
                          text,
                          icon,
                          kind = "default",
                          variant = "inherit",
                          className
                      }: BadgeProps) => {
    const hasText = text !== undefined && text !== "";

    return (
        <span
            className={clsx(
                styles.badge,
                "font-small-uppercase",
                !hasText && styles.iconOnly,
                kind === "primary" && styles.primary,
                kind === "ghost" && styles.ghost,
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
      {icon && <Icon icon={icon} size="1"/>}
            {hasText && <span>{text}</span>}
    </span>
    );
};
