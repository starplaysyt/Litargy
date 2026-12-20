import clsx from "clsx";
import {type FocusEvent, useCallback, useEffect, useMemo, useRef, useState} from "react";
import {useFloating} from "../../hooks/useFloating";
import type {Variant} from "../../types/variant";
import {clampDateParts, type DateTimeCodec, isDateInRange, useDateTimeCodec} from "../../utils/dateTimeCodec";
import {Button} from "../Button/Button";
import {DateCalendar} from "../DateCalendar/DateCalendar";
import styles from "../Input/pickerField.module.css";

/** Props for the DateInput component. */
export type DateInputProps = {
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    minDate?: string;
    maxDate?: string;
    isInputAllowed?: boolean;
    variant?: Variant;
    disabled?: boolean;
    readOnly?: boolean;
    autoFocus?: boolean;
    codec?: Partial<DateTimeCodec>;
    onChange?: (value: string) => void;
    onLeave?: (value: string) => void;
    className?: string;
};

/** Renders a date input field with a right-side calendar button opening a portaled DateCalendar popup. */
export const DateInput = ({
                              value,
                              defaultValue = "",
                              placeholder = "YYYY-MM-DD",
                              minDate,
                              maxDate,
                              isInputAllowed = true,
                              variant = "inherit",
                              disabled = false,
                              readOnly = false,
                              autoFocus = false,
                              codec: codecOverride,
                              onChange,
                              onLeave,
                              className
                          }: DateInputProps) => {
    const codec = useDateTimeCodec(codecOverride);
    const [internalValue, setInternalValue] = useState<string>(defaultValue);
    const currentValue = value !== undefined ? value : internalValue;
    const [draft, setDraft] = useState<string>(currentValue);
    const [isOpen, setIsOpen] = useState(false);

    const isFocusedRef = useRef(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const anchorRef = useRef<HTMLDivElement>(null);
    const floatingRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const minParsed = useMemo(() => codec.parseDate(minDate), [codec, minDate]);
    const maxParsed = useMemo(() => codec.parseDate(maxDate), [codec, maxDate]);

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
        maxHeightRem: 36,
        matchAnchorWidth: false
    });

    const commitValue = (next: string) => {
        if (value === undefined) {
            setInternalValue(next);
        }
        setDraft(next);
        onChange?.(next);
    };

    const handleToggle = () => {
        if (disabled || readOnly) return;
        setIsOpen((prev) => !prev);
    };

    const handleInputChange = (nextRaw: string) => {
        if (!isInputAllowed || disabled || readOnly) return;
        setDraft(nextRaw);

        if (nextRaw.trim() === "") {
            if (value === undefined) setInternalValue("");
            onChange?.("");
            return;
        }

        const parsed = codec.parseDate(nextRaw);
        if (parsed && isDateInRange(parsed, minParsed, maxParsed)) {
            const formatted = codec.formatDate(parsed);
            if (value === undefined) setInternalValue(formatted);
            onChange?.(formatted);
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

        const parsed = codec.parseDate(trimmed);
        if (!parsed) {
            setDraft(currentValue);
            onLeave?.(currentValue);
            return;
        }

        const clamped = clampDateParts(parsed, minParsed, maxParsed);
        const normalized = codec.formatDate(clamped);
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
                styles.wrapper,
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
            <div
                ref={anchorRef}
                className={clsx(
                    styles.field,
                    "input-control",
                    !isInputAllowed && !disabled && !readOnly && styles.selectOnly,
                    readOnly && styles.readOnly,
                    disabled && styles.disabled
                )}
            >
                <input
                    ref={inputRef}
                    type="text"
                    autoComplete="off"
                    value={draft}
                    placeholder={placeholder}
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
                    className={styles.input}
                />
                <Button
                    icon="calendar"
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
                    className={variantClass}
                >
                    <DateCalendar
                        value={currentValue}
                        minDate={minDate}
                        maxDate={maxDate}
                        codec={codecOverride}
                        onSelect={(isoDate) => {
                            commitValue(isoDate);
                            closePopup();
                            onLeave?.(isoDate);
                            inputRef.current?.focus();
                        }}
                    />
                </div>
            )}
        </div>
    );
};
