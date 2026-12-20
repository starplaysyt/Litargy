import clsx from "clsx";
import {type FocusEvent, useCallback, useEffect, useMemo, useRef, useState} from "react";
import {useFloating} from "../../hooks/useFloating";
import type {Variant} from "../../types/variant";
import {clampTimeParts, compareTimeParts, type DateTimeCodec, useDateTimeCodec} from "../../utils/dateTimeCodec";
import {Button} from "../Button/Button";
import styles from "../Input/pickerField.module.css";
import {TimeSelector} from "../TimeSelector/TimeSelector";

/** Props for the TimeInput component. */
export type TimeInputProps = {
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    minTime?: string;
    maxTime?: string;
    showSeconds?: boolean;
    minuteStep?: number;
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

/** Renders a time input field with a right-side clock button opening a portaled TimeSelector popup. */
export const TimeInput = ({
                              value,
                              defaultValue = "",
                              placeholder,
                              minTime,
                              maxTime,
                              showSeconds = false,
                              minuteStep = 1,
                              isInputAllowed = true,
                              variant = "inherit",
                              disabled = false,
                              readOnly = false,
                              autoFocus = false,
                              codec: codecOverride,
                              onChange,
                              onLeave,
                              className
                          }: TimeInputProps) => {
    const codec = useDateTimeCodec(codecOverride);
    const resolvedPlaceholder = placeholder ?? (showSeconds ? "HH:mm:ss" : "HH:mm");
    const [internalValue, setInternalValue] = useState<string>(defaultValue);
    const currentValue = value !== undefined ? value : internalValue;
    const [draft, setDraft] = useState<string>(currentValue);
    const [isOpen, setIsOpen] = useState(false);

    const isFocusedRef = useRef(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const anchorRef = useRef<HTMLDivElement>(null);
    const floatingRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const minParsed = useMemo(() => codec.parseTime(minTime), [codec, minTime]);
    const maxParsed = useMemo(() => codec.parseTime(maxTime), [codec, maxTime]);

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

        const parsed = codec.parseTime(nextRaw);
        if (!parsed) return;
        const inRange =
            (!minParsed || compareTimeParts(parsed, minParsed) >= 0) &&
            (!maxParsed || compareTimeParts(parsed, maxParsed) <= 0);
        if (inRange) {
            const formatted = codec.formatTime(parsed, showSeconds);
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

        const parsed = codec.parseTime(trimmed);
        if (!parsed) {
            setDraft(currentValue);
            onLeave?.(currentValue);
            return;
        }

        const clamped = clampTimeParts(parsed, minParsed, maxParsed);
        const normalized = codec.formatTime(clamped, showSeconds);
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
                    className={styles.input}
                />
                <Button
                    icon="clock"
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
                    <TimeSelector
                        value={currentValue}
                        minTime={minTime}
                        maxTime={maxTime}
                        showSeconds={showSeconds}
                        minuteStep={minuteStep}
                        codec={codecOverride}
                        onSelect={(isoTime, meta) => {
                            commitValue(isoTime);
                            if (meta.complete) {
                                closePopup();
                                onLeave?.(isoTime);
                                inputRef.current?.focus();
                            }
                        }}
                    />
                </div>
            )}
        </div>
    );
};
