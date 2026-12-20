import clsx from "clsx";
import {type FocusEvent, useCallback, useEffect, useMemo, useRef, useState} from "react";
import {useFloating} from "../../hooks/useFloating";
import type {Variant} from "../../types/variant";
import {type ColorFormat, parseColorString, rgbaToHex} from "../../utils/colorCodec";
import {Button} from "../Button/Button";
import {ColorPicker} from "../ColorPicker/ColorPicker";
import pickerStyles from "../Input/pickerField.module.css";
import styles from "./ColorInput.module.css";

/** Props for the ColorInput component. */
export type ColorInputProps = {
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    showAlpha?: boolean;
    defaultFormat?: ColorFormat;
    isInputAllowed?: boolean;
    variant?: Variant;
    disabled?: boolean;
    readOnly?: boolean;
    autoFocus?: boolean;
    onChange?: (value: string) => void;
    onLeave?: (value: string) => void;
    className?: string;
};

/** Renders a color input field with a live color swatch thumbnail and a portaled ColorPicker popup. */
export const ColorInput = ({
                               value,
                               defaultValue = "",
                               placeholder,
                               showAlpha = false,
                               defaultFormat = "hex",
                               isInputAllowed = true,
                               variant = "inherit",
                               disabled = false,
                               readOnly = false,
                               autoFocus = false,
                               onChange,
                               onLeave,
                               className
                           }: ColorInputProps) => {
    const [internalValue, setInternalValue] = useState<string>(defaultValue);
    const currentValue = value !== undefined ? value : internalValue;
    const [draft, setDraft] = useState<string>(currentValue);
    const [isOpen, setIsOpen] = useState(false);

    const isFocusedRef = useRef(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const anchorRef = useRef<HTMLDivElement>(null);
    const floatingRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!isFocusedRef.current) {
            setDraft(currentValue);
        }
    }, [currentValue]);

    const closePopup = useCallback(() => {
        setIsOpen(false);
    }, []);

    const {floatingStyle, variantClass, renderPortal} = useFloating({
        isOpen,
        anchorRef,
        floatingRef,
        onClose: closePopup,
        maxHeightRem: 48,
        matchAnchorWidth: false
    });

    const resolvedPlaceholder =
        placeholder ?? (showAlpha ? "#RRGGBBAA" : "#RRGGBB");

    const parsedCurrent = useMemo(() => {
        if (currentValue.trim() === "") {
            return null;
        }
        return parseColorString(currentValue);
    }, [currentValue]);

    const swatchCss = parsedCurrent
        ? `rgba(${parsedCurrent.r}, ${parsedCurrent.g}, ${parsedCurrent.b}, ${showAlpha ? Math.round(parsedCurrent.a * 100) / 100 : 1})`
        : undefined;

    const commitValue = (next: string) => {
        if (value === undefined) {
            setInternalValue(next);
        }
        setDraft(next);
        onChange?.(next);
    };

    const handleToggle = () => {
        if (disabled || readOnly) {
            return;
        }
        setIsOpen((prev) => !prev);
    };

    const handleInputChange = (nextRaw: string) => {
        if (!isInputAllowed || disabled || readOnly) {
            return;
        }
        setDraft(nextRaw);

        const trimmed = nextRaw.trim();
        if (trimmed === "") {
            if (value === undefined) {
                setInternalValue("");
            }
            onChange?.("");
            return;
        }

        const strippedHex = trimmed.replace(/^#/, "");
        const looksLikeShortHex =
            /^[0-9a-fA-F]+$/.test(strippedHex) &&
            strippedHex.length !== 6 &&
            strippedHex.length !== 8;
        if (looksLikeShortHex) {
            return;
        }

        const parsed = parseColorString(trimmed);
        if (parsed) {
            const normalized = rgbaToHex(
                {...parsed, a: showAlpha ? parsed.a : 1},
                showAlpha
            );
            if (value === undefined) {
                setInternalValue(normalized);
            }
            onChange?.(normalized);
        }
    };

    const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
        const nextTarget = event.relatedTarget as Node | null;
        if (
            containerRef.current?.contains(nextTarget) ||
            floatingRef.current?.contains(nextTarget)
        ) {
            return;
        }

        isFocusedRef.current = false;
        const trimmed = draft.trim();
        if (trimmed === "") {
            if (currentValue !== "") {
                commitValue("");
            } else {
                setDraft("");
            }
            onLeave?.("");
            return;
        }

        const parsed = parseColorString(trimmed);
        if (!parsed) {
            setDraft(currentValue);
            onLeave?.(currentValue);
            return;
        }

        const normalized = rgbaToHex(
            {...parsed, a: showAlpha ? parsed.a : 1},
            showAlpha
        );
        if (normalized !== currentValue) {
            commitValue(normalized);
        } else {
            setDraft(normalized);
        }
        onLeave?.(normalized);
    };

    return (
        <div
            ref={containerRef}
            onBlur={handleBlur}
            className={clsx(
                pickerStyles.wrapper,
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
            <div
                ref={anchorRef}
                className={clsx(
                    pickerStyles.field,
                    styles.field,
                    "input-control",
                    !isInputAllowed && !disabled && !readOnly && pickerStyles.selectOnly,
                    readOnly && pickerStyles.readOnly,
                    disabled && pickerStyles.disabled
                )}
            >
                <button
                    type="button"
                    tabIndex={-1}
                    aria-label="Toggle color picker"
                    disabled={disabled || readOnly}
                    onClick={handleToggle}
                    className={styles.swatchButton}
                >
          <span
              className={clsx(
                  styles.swatchFill,
                  !swatchCss && styles.swatchEmpty
              )}
              style={swatchCss ? {backgroundColor: swatchCss} : undefined}
          />
                </button>

                <input
                    ref={inputRef}
                    type="text"
                    autoComplete="off"
                    value={draft}
                    placeholder={resolvedPlaceholder}
                    disabled={disabled}
                    readOnly={readOnly || !isInputAllowed}
                    autoFocus={autoFocus}
                    onFocus={() => {
                        isFocusedRef.current = true;
                    }}
                    onClick={() => {
                        if (!isInputAllowed && !disabled && !readOnly) {
                            handleToggle();
                        }
                    }}
                    onChange={(e) => handleInputChange(e.target.value)}
                    className={pickerStyles.input}
                />

                <Button
                    icon="chevron-down"
                    iconRotation={isOpen ? 180 : 0}
                    kind="ghost"
                    size="1"
                    disabled={disabled || readOnly}
                    onClick={handleToggle}
                />
            </div>

            {renderPortal(
                <div
                    ref={floatingRef}
                    style={floatingStyle}
                    onBlur={handleBlur}
                    className={clsx(styles.portalLayer, variantClass)}
                >
                    <div className={styles.popupSurface}>
                        <ColorPicker
                            value={currentValue || undefined}
                            showAlpha={showAlpha}
                            defaultFormat={defaultFormat}
                            disabled={disabled}
                            readOnly={readOnly}
                            onChange={(hex) => {
                                commitValue(hex);
                            }}
                            className={styles.pickerInPopup}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};
