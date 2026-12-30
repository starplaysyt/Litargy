import clsx from "clsx";
import {AriaAttributes, MouseEventHandler, RefObject, useEffect, useRef} from "react";
import type {ComponentKind} from "../../types/kind";
import type {Variant} from "../../types/variant";
import {Icon} from "../Icon/Icon";
import type {IconToken} from "../Icon/iconRegistry";
import styles from "./Button.module.css";

/** Allowed preset control sizes for Button mapped to theme control size classes. */
export type ControlSize = "1" | "2" | "3";

/** Props for the Button component. */
export type ButtonProps = {
    text?: string;
    icon?: IconToken;
    iconRotation?: number;
    kind?: ComponentKind;
    variant?: Variant;
    size?: ControlSize;
    type?: "button" | "submit" | "reset";
    disabled?: boolean;
    loading?: boolean;
    title?: string;
    ariaCurrent?: AriaAttributes["aria-current"];
    onClick?: MouseEventHandler<HTMLButtonElement>;
    getRef?: (element: RefObject<HTMLButtonElement | null>) => void;
    className?: string;
};

const typographyClassMap: Record<ControlSize, string> = {
    "1": "font-small-uppercase",
    "2": "font-base-uppercase",
    "3": "font-md-uppercase"
};

/** Renders an interactive button supporting Icon, text, ControlSize, Variant, ComponentKind, disabled, and loading states. */
export const Button = ({
                           text,
                           icon,
                           iconRotation,
                           kind = "default",
                           variant = "inherit",
                           size = "2",
                           type = "button",
                           disabled = false,
                           loading = false,
                           title,
                           ariaCurrent,
                           onClick,
                           className,
                           getRef = () => {},
                       }: ButtonProps) => {
    const hasText = text !== undefined && text !== "";
    const hasMedia = loading || Boolean(icon);
    const buttonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => getRef(buttonRef));

    return (
        <button
            ref={buttonRef}
            type={type}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            aria-current={ariaCurrent}
            title={title}
            onClick={onClick}
            className={clsx(
                styles.button,
                `control-size-${size}`,
                typographyClassMap[size],
                !hasText && styles.iconOnly,
                kind === "primary" && styles.primary,
                kind === "ghost" && styles.ghost,
                loading && styles.loading,
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
      <span
          aria-hidden="true"
          className={clsx(
              styles.mediaSlot,
              loading && styles.mediaSlotSpinner,
              !loading && icon && styles.mediaSlotIcon,
              hasText && hasMedia && styles.mediaSlotSpaced
          )}
      >
        {loading ? (
            <span className={clsx(styles.spinner, `spinner-size-${size}`)}/>
        ) : (
            icon && <Icon icon={icon} size={size} rotation={iconRotation}/>
        )}
      </span>
            {hasText && <span>{text}</span>}
        </button>
    );
};
