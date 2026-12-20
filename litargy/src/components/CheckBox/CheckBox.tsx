import clsx from "clsx";
import {type ChangeEvent, type MouseEvent, useEffect, useRef, useState} from "react";
import type {Variant} from "../../types/variant";
import type {ControlSize} from "../Button/Button";
import {Icon} from "../Icon/Icon";
import styles from "./CheckBox.module.css";

/** Placement of the optional label relative to the checkbox control. */
export type CheckBoxLabelPosition = "right" | "left";

/** Props for the CheckBox component. */
export type CheckBoxProps = {
    checked?: boolean;
    defaultChecked?: boolean;
    indeterminate?: boolean;
    label?: string;
    description?: string;
    labelPosition?: CheckBoxLabelPosition;
    fullWidth?: boolean;
    size?: ControlSize;
    variant?: Variant;
    disabled?: boolean;
    readOnly?: boolean;
    id?: string;
    name?: string;
    title?: string;
    ariaLabel?: string;
    onChange?: (checked: boolean) => void;
    className?: string;
};

/** Renders a tri-state checkbox control with optional inline label and description. */
export const CheckBox = ({
                             checked,
                             defaultChecked = false,
                             indeterminate = false,
                             label,
                             description,
                             labelPosition = "right",
                             fullWidth = false,
                             size = "2",
                             variant = "inherit",
                             disabled = false,
                             readOnly = false,
                             id,
                             name,
                             title,
                             ariaLabel,
                             onChange,
                             className
                         }: CheckBoxProps) => {
    const isControlled = checked !== undefined;
    const [internalChecked, setInternalChecked] = useState(defaultChecked);
    const currentChecked = isControlled ? checked : internalChecked;
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.indeterminate = indeterminate;
        }
    }, [indeterminate]);

    const isVisualActive = currentChecked || indeterminate;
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
            ref={inputRef}
            id={id}
            name={name}
            type="checkbox"
            checked={currentChecked}
            disabled={disabled}
            aria-readonly={readOnly || undefined}
            aria-label={ariaLabel ?? (hasLabel ? undefined : title)}
            onClick={handleClick}
            onChange={handleChange}
            className={styles.nativeInput}
        />
        <span
            aria-hidden="true"
            className={clsx(
                styles.box,
                isVisualActive && styles.boxActive,
                indeterminate && styles.boxIndeterminate
            )}
        >
          {indeterminate ? (
              <span className={styles.dash}/>
          ) : (
              currentChecked && (
                  <Icon
                      icon="check"
                      size={size === "3" ? "2" : "1"}
                      className={styles.checkIcon}
                  />
              )
          )}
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
