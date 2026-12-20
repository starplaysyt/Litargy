import clsx from "clsx";
import {type ChangeEvent, type MouseEvent, useState} from "react";
import type {Variant} from "../../types/variant";
import type {ControlSize} from "../Button/Button";
import {Icon} from "../Icon/Icon";
import type {IconToken} from "../Icon/iconRegistry";
import styles from "./ToggleBox.module.css";

/** Placement of the optional label relative to the switch track. */
export type ToggleBoxLabelPosition = "right" | "left";

/** Props for the ToggleBox switch component. */
export type ToggleBoxProps = {
    checked?: boolean;
    defaultChecked?: boolean;
    label?: string;
    description?: string;
    labelPosition?: ToggleBoxLabelPosition;
    fullWidth?: boolean;
    size?: ControlSize;
    variant?: Variant;
    showIndicators?: boolean;
    onIcon?: IconToken;
    offIcon?: IconToken;
    disabled?: boolean;
    readOnly?: boolean;
    id?: string;
    name?: string;
    title?: string;
    ariaLabel?: string;
    onChange?: (checked: boolean) => void;
    className?: string;
};

/** Renders a boolean switch control with sliding thumb, optional track indicators, and optional inline label. */
export const ToggleBox = ({
                              checked,
                              defaultChecked = false,
                              label,
                              description,
                              labelPosition = "right",
                              fullWidth = false,
                              size = "2",
                              variant = "inherit",
                              showIndicators = true,
                              onIcon,
                              offIcon,
                              disabled = false,
                              readOnly = false,
                              id,
                              name,
                              title,
                              ariaLabel,
                              onChange,
                              className
                          }: ToggleBoxProps) => {
    const isControlled = checked !== undefined;
    const [internalChecked, setInternalChecked] = useState(defaultChecked);
    const currentChecked = isControlled ? checked : internalChecked;

    const hasLabel = label !== undefined && label !== "";
    const hasDescription = description !== undefined && description !== "";
    const hasText = hasLabel || hasDescription;

    const handleClick = (event: MouseEvent<HTMLInputElement>) => {
        if (disabled || readOnly) {
            event.preventDefault();
        }
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        if (disabled || readOnly) {
            return;
        }
        const next = event.target.checked;
        if (!isControlled) {
            setInternalChecked(next);
        }
        onChange?.(next);
    };

    return (
        <label
            title={title}
            className={clsx(
                styles.wrapper,
                styles[`size-${size}`],
                hasText && styles.withText,
                labelPosition === "left" && styles.labelLeft,
                fullWidth && styles.fullWidth,
                disabled && styles.disabled,
                readOnly && !disabled && styles.readOnly,
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
      <span className={styles.control}>
        <input
            id={id}
            name={name}
            type="checkbox"
            role="switch"
            checked={currentChecked}
            aria-checked={currentChecked}
            disabled={disabled}
            aria-readonly={readOnly || undefined}
            aria-label={ariaLabel ?? (hasLabel ? undefined : title)}
            onClick={handleClick}
            onChange={handleChange}
            className={styles.nativeInput}
        />
        <span
            aria-hidden="true"
            className={clsx(styles.track, currentChecked && styles.trackChecked)}
        >
          {(showIndicators || onIcon !== undefined || offIcon !== undefined) && (
              <span className={styles.indicators}>
              <span className={clsx(styles.indicatorSlot, styles.indicatorOn)}>
                {onIcon ? (
                    <Icon icon={onIcon} size="1" className={styles.trackIcon}/>
                ) : (
                    showIndicators && <span className={styles.onBar}/>
                )}
              </span>
              <span className={clsx(styles.indicatorSlot, styles.indicatorOff)}>
                {offIcon ? (
                    <Icon icon={offIcon} size="1" className={styles.trackIcon}/>
                ) : (
                    showIndicators && <span className={styles.offRing}/>
                )}
              </span>
            </span>
          )}
            <span className={clsx(styles.thumb, currentChecked && styles.thumbChecked)}/>
        </span>
      </span>

            {hasText && (
                <span className={styles.textGroup}>
          {hasLabel && (
              <span
                  className={clsx(
                      size === "1" ? "font-small" : size === "3" ? "font-md" : "font-base",
                      styles.labelText
                  )}
              >
              {label}
            </span>
          )}
                    {hasDescription && (
                        <span className={clsx("font-small", styles.descriptionText)}>
              {description}
            </span>
                    )}
        </span>
            )}
        </label>
    );
};
