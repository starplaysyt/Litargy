import clsx from "clsx";
import {type FocusEvent, useCallback, useEffect, useMemo, useRef, useState} from "react";
import {useFloating} from "../../hooks/useFloating";
import type {Variant} from "../../types/variant";
import {
    clampDateParts,
    clampDateTimeParts,
    compareDateParts,
    compareDateTimeParts,
    type DateTimeCodec,
    type DateTimeParts,
    getTodayParts,
    useDateTimeCodec
} from "../../utils/dateTimeCodec";
import {Button} from "../Button/Button";
import {DateCalendar} from "../DateCalendar/DateCalendar";
import fieldStyles from "../Input/pickerField.module.css";
import {TimeSelector} from "../TimeSelector/TimeSelector";
import popupStyles from "./DateTimeInput.module.css";

/** Props for the DateTimeInput component. */
export type DateTimeInputProps = {
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    minDateTime?: string;
    maxDateTime?: string;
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

/** Renders a combined ISO date-time input field opening a portaled DateCalendar + TimeSelector popup. */
export const DateTimeInput = ({
                                  value,
                                  defaultValue = "",
                                  placeholder,
                                  minDateTime,
                                  maxDateTime,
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
                              }: DateTimeInputProps) => {
    const codec = useDateTimeCodec(codecOverride);
    const resolvedPlaceholder =
        placeholder ?? (showSeconds ? "YYYY-MM-DDTHH:mm:ss" : "YYYY-MM-DDTHH:mm");

    const [internalValue, setInternalValue] = useState<string>(defaultValue);
    const currentValue = value !== undefined ? value : internalValue;
    const [draft, setDraft] = useState<string>(currentValue);
    const [isOpen, setIsOpen] = useState(false);

    const sessionPickedRef = useRef({date: false, time: false});
    const isFocusedRef = useRef(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const anchorRef = useRef<HTMLDivElement>(null);
    const floatingRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const parsedValue = useMemo(
        () => codec.parseDateTime(currentValue),
        [codec, currentValue]
    );
    const minParsed = useMemo(
        () => codec.parseDateTime(minDateTime),
        [codec, minDateTime]
    );
    const maxParsed = useMemo(
        () => codec.parseDateTime(maxDateTime),
        [codec, maxDateTime]
    );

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
        if (!isOpen) {
            sessionPickedRef.current = {date: false, time: false};
        }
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

        const parsed = codec.parseDateTime(nextRaw);
        if (!parsed) return;

        const inRange =
            (!minParsed || compareDateTimeParts(parsed, minParsed) >= 0) &&
            (!maxParsed || compareDateTimeParts(parsed, maxParsed) <= 0);
        if (inRange) {
            const formatted = codec.formatDateTime(parsed, showSeconds);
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

        const parsed = codec.parseDateTime(trimmed);
        if (!parsed) {
            setDraft(currentValue);
            onLeave?.(currentValue);
            return;
        }

        const clamped = clampDateTimeParts(parsed, minParsed, maxParsed);
        const normalized = codec.formatDateTime(clamped, showSeconds);
        if (normalized !== currentValue) {
            commitValue(normalized);
        } else {
            setDraft(normalized);
        }
        onLeave?.(normalized);
    };

    const activeDateParts = useMemo(() => {
        if (parsedValue) return parsedValue;
        return clampDateParts(getTodayParts(), minParsed, maxParsed);
    }, [maxParsed, minParsed, parsedValue]);

    const minDateStr = minParsed ? codec.formatDate(minParsed) : undefined;
    const maxDateStr = maxParsed ? codec.formatDate(maxParsed) : undefined;

    const minTimeForDate =
        minParsed && compareDateParts(activeDateParts, minParsed) === 0
            ? codec.formatTime(minParsed, true)
            : undefined;

    const maxTimeForDate =
        maxParsed && compareDateParts(activeDateParts, maxParsed) === 0
            ? codec.formatTime(maxParsed, true)
            : undefined;

    const selectedDateStr = parsedValue ? codec.formatDate(parsedValue) : null;
    const selectedTimeStr = parsedValue
        ? codec.formatTime(parsedValue, showSeconds)
        : null;

    return (
        <div
            ref={containerRef}
            onBlur={handleBlur}
            className={clsx(
                fieldStyles.wrapper,
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
            <div
                ref={anchorRef}
                className={clsx(
                    fieldStyles.field,
                    "input-control",
                    !isInputAllowed && !disabled && !readOnly && fieldStyles.selectOnly,
                    readOnly && fieldStyles.readOnly,
                    disabled && fieldStyles.disabled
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
                    className={fieldStyles.input}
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
                    <div className={popupStyles.popup}>
                        <DateCalendar
                            embedded
                            value={selectedDateStr}
                            minDate={minDateStr}
                            maxDate={maxDateStr}
                            codec={codecOverride}
                            onSelect={(isoDate) => {
                                const pickedDate = codec.parseDate(isoDate);
                                if (!pickedDate) return;

                                const nextCombined: DateTimeParts = clampDateTimeParts(
                                    {
                                        ...pickedDate,
                                        hour: parsedValue?.hour ?? 0,
                                        minute: parsedValue?.minute ?? 0,
                                        second: showSeconds ? (parsedValue?.second ?? 0) : 0
                                    },
                                    minParsed,
                                    maxParsed
                                );

                                const formatted = codec.formatDateTime(nextCombined, showSeconds);
                                commitValue(formatted);
                                sessionPickedRef.current.date = true;

                                if (sessionPickedRef.current.time) {
                                    closePopup();
                                    onLeave?.(formatted);
                                    inputRef.current?.focus();
                                }
                            }}
                        />

                        <div className={popupStyles.divider}/>

                        <TimeSelector
                            embedded
                            value={selectedTimeStr}
                            minTime={minTimeForDate}
                            maxTime={maxTimeForDate}
                            showSeconds={showSeconds}
                            minuteStep={minuteStep}
                            codec={codecOverride}
                            onSelect={(isoTime, meta) => {
                                const pickedTime = codec.parseTime(isoTime);
                                if (!pickedTime) return;

                                const baseDate = parsedValue ?? activeDateParts;
                                const nextCombined: DateTimeParts = clampDateTimeParts(
                                    {
                                        year: baseDate.year,
                                        month: baseDate.month,
                                        day: baseDate.day,
                                        ...pickedTime
                                    },
                                    minParsed,
                                    maxParsed
                                );

                                const formatted = codec.formatDateTime(nextCombined, showSeconds);
                                commitValue(formatted);
                                if (meta.complete) {
                                    sessionPickedRef.current.time = true;
                                }

                                if (sessionPickedRef.current.date && sessionPickedRef.current.time) {
                                    closePopup();
                                    onLeave?.(formatted);
                                    inputRef.current?.focus();
                                }
                            }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};
