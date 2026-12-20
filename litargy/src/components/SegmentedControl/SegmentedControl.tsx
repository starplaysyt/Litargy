import clsx from "clsx";
import {type CSSProperties, type KeyboardEvent, useRef, useState} from "react";
import type {SpaceToken} from "../../types/layout";
import type {Variant} from "../../types/variant";
import type {ControlSize} from "../Button/Button";
import {Icon} from "../Icon/Icon";
import type {IconToken} from "../Icon/iconRegistry";
import styles from "./SegmentedControl.module.css";

/** Visual display mode for SegmentedControl. */
export type SegmentedControlAppearance = "joined" | "separated" | "underline";

/** Grid column configuration for SegmentedControl. */
export type SegmentedControlColumns = number | "auto";

/** Single selectable option item inside SegmentedControl. */
export type SegmentedControlOption<T extends string = string> = {
    value: T;
    label?: string;
    icon?: IconToken;
    description?: string;
    disabled?: boolean;
    title?: string;
};

/** Props for the generic SegmentedControl component. */
export type SegmentedControlProps<T extends string = string> = {
    options: readonly SegmentedControlOption<T>[];
    value?: T;
    defaultValue?: T;
    appearance?: SegmentedControlAppearance;
    columns?: SegmentedControlColumns;
    gap?: SpaceToken;
    fullWidth?: boolean;
    size?: ControlSize;
    variant?: Variant;
    disabled?: boolean;
    readOnly?: boolean;
    ariaLabel?: string;
    onChange?: (value: T) => void;
    className?: string;
};

const labelTypographyMap: Record<ControlSize, string> = {
    "1": "font-small",
    "2": "font-base",
    "3": "font-md"
};

/** Renders a single-selection segmented control supporting joined, separated, and underline modes in single-row or multi-column grid layouts. */
export const SegmentedControl = <T extends string = string>({
                                                                options,
                                                                value,
                                                                defaultValue,
                                                                appearance = "joined",
                                                                columns = "auto",
                                                                gap,
                                                                fullWidth = false,
                                                                size = "2",
                                                                variant = "inherit",
                                                                disabled = false,
                                                                readOnly = false,
                                                                ariaLabel,
                                                                onChange,
                                                                className
                                                            }: SegmentedControlProps<T>) => {
    const isControlled = value !== undefined;
    const fallbackValue = options[0]?.value;
    const [internalValue, setInternalValue] = useState<T | undefined>(
        defaultValue ?? fallbackValue
    );
    const currentValue = isControlled ? value : internalValue;
    const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

    const selectOption = (nextValue: T, optionDisabled?: boolean) => {
        if (disabled || readOnly || optionDisabled) {
            return;
        }
        if (!isControlled) {
            setInternalValue(nextValue);
        }
        if (nextValue !== currentValue) {
            onChange?.(nextValue);
        }
    };

    const moveFocusAndSelect = (fromIndex: number, step: number) => {
        if (options.length === 0) {
            return;
        }
        for (let offset = 1; offset <= options.length; offset += 1) {
            const targetIndex = (fromIndex + step * offset + options.length) % options.length;
            const candidate = options[targetIndex];
            if (candidate && !candidate.disabled) {
                buttonRefs.current[targetIndex]?.focus();
                selectOption(candidate.value, candidate.disabled);
                return;
            }
        }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
        if (disabled || readOnly) {
            return;
        }

        if (event.key === "ArrowRight" || event.key === "ArrowDown") {
            event.preventDefault();
            moveFocusAndSelect(index, 1);
            return;
        }
        if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
            event.preventDefault();
            moveFocusAndSelect(index, -1);
            return;
        }
        if (event.key === "Home") {
            event.preventDefault();
            const firstIndex = options.findIndex((item) => !item.disabled);
            if (firstIndex >= 0) {
                buttonRefs.current[firstIndex]?.focus();
                selectOption(options[firstIndex].value, options[firstIndex].disabled);
            }
            return;
        }
        if (event.key === "End") {
            event.preventDefault();
            for (let i = options.length - 1; i >= 0; i -= 1) {
                if (!options[i].disabled) {
                    buttonRefs.current[i]?.focus();
                    selectOption(options[i].value, options[i].disabled);
                    break;
                }
            }
        }
    };

    const resolvedColumns =
        typeof columns === "number" && columns > 0 ? Math.floor(columns) : undefined;

    const gridStyle: CSSProperties = {
        gridTemplateColumns: resolvedColumns
            ? `repeat(${resolvedColumns}, minmax(0, 1fr))`
            : undefined,
        gap:
            appearance !== "joined" && gap !== undefined
                ? gap === "0"
                    ? "0"
                    : `var(--space-${gap})`
                : undefined
    };

    const activeFocusableIndex = (() => {
        const selectedIdx = options.findIndex(
            (item) => item.value === currentValue && !item.disabled
        );
        if (selectedIdx >= 0) {
            return selectedIdx;
        }
        return options.findIndex((item) => !item.disabled);
    })();

    return (
        <div
            role="radiogroup"
            aria-label={ariaLabel}
            aria-disabled={disabled || undefined}
            aria-readonly={readOnly || undefined}
            style={gridStyle}
            className={clsx(
                styles.root,
                styles[`appearance-${appearance}`],
                styles[`size-${size}`],
                resolvedColumns !== undefined ? styles.fixedGrid : styles.autoRow,
                fullWidth && styles.fullWidth,
                disabled && styles.disabled,
                readOnly && !disabled && styles.readOnly,
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
            {options.map((option, index) => {
                const isSelected = option.value === currentValue;
                const isOptionDisabled = disabled || Boolean(option.disabled);
                const hasLabel = option.label !== undefined && option.label !== "";
                const hasDescription =
                    option.description !== undefined && option.description !== "";

                return (
                    <button
                        key={option.value}
                        ref={(el) => {
                            buttonRefs.current[index] = el;
                        }}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        aria-label={!hasLabel ? (option.title ?? option.value) : undefined}
                        title={option.title}
                        disabled={isOptionDisabled}
                        tabIndex={
                            isOptionDisabled ? -1 : index === activeFocusableIndex ? 0 : -1
                        }
                        onClick={() => selectOption(option.value, option.disabled)}
                        onKeyDown={(event) => handleKeyDown(event, index)}
                        className={clsx(
                            styles.option,
                            isSelected && styles.optionSelected,
                            hasDescription && styles.optionWithDescription,
                            !hasLabel && !hasDescription && styles.optionIconOnly
                        )}
                    >
                        {option.icon && (
                            <Icon icon={option.icon} size={size} className={styles.optionIcon}/>
                        )}
                        {(hasLabel || hasDescription) && (
                            <span className={styles.optionText}>
                {hasLabel && (
                    <span className={clsx(labelTypographyMap[size], styles.optionLabel)}>
                    {option.label}
                  </span>
                )}
                                {hasDescription && (
                                    <span className={clsx("font-small", styles.optionDescription)}>
                    {option.description}
                  </span>
                                )}
              </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
};
