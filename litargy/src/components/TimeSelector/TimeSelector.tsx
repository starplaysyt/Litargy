import clsx from "clsx";
import {useEffect, useMemo, useRef, useState} from "react";
import type {Variant} from "../../types/variant";
import {
    clampTimeParts,
    compareTimeParts,
    type DateTimeCodec,
    getNowTimeParts,
    isHourInRange,
    isMinuteInRange,
    isSecondInRange,
    type TimeParts,
    useDateTimeCodec
} from "../../utils/dateTimeCodec";
import {Button} from "../Button/Button";
import styles from "./TimeSelector.module.css";

/** Metadata passed along with TimeSelector selection updates. */
export type TimeSelectMeta = {
    complete: boolean;
};

/** Props for the TimeSelector component. */
export type TimeSelectorProps = {
    value?: string | null;
    minTime?: string;
    maxTime?: string;
    showSeconds?: boolean;
    minuteStep?: number;
    variant?: Variant;
    embedded?: boolean;
    codec?: Partial<DateTimeCodec>;
    onSelect?: (isoTime: string, meta: TimeSelectMeta) => void;
    className?: string;
};

const pad2 = (n: number): string => String(n).padStart(2, "0");

/** Renders scrollable HH | MM (| SS) selection columns with minTime/maxTime range enforcement. */
export const TimeSelector = ({
                                 value,
                                 minTime,
                                 maxTime,
                                 showSeconds = false,
                                 minuteStep = 1,
                                 variant = "inherit",
                                 embedded = false,
                                 codec: codecOverride,
                                 onSelect,
                                 className
                             }: TimeSelectorProps) => {
    const codec = useDateTimeCodec(codecOverride);
    const parsedValue = useMemo(() => codec.parseTime(value), [codec, value]);
    const minParsed = useMemo(() => codec.parseTime(minTime), [codec, minTime]);
    const maxParsed = useMemo(() => codec.parseTime(maxTime), [codec, maxTime]);

    const activeParts: TimeParts = useMemo(() => {
        if (parsedValue) {
            return clampTimeParts(parsedValue, minParsed, maxParsed);
        }
        return clampTimeParts({hour: 0, minute: 0, second: 0}, minParsed, maxParsed);
    }, [maxParsed, minParsed, parsedValue]);

    const [picked, setPicked] = useState({
        hour: false,
        minute: false,
        second: !showSeconds
    });

    useEffect(() => {
        setPicked((prev) => ({...prev, second: !showSeconds || prev.second}));
    }, [showSeconds]);

    const hourListRef = useRef<HTMLDivElement>(null);
    const minuteListRef = useRef<HTMLDivElement>(null);
    const secondListRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const scrollSelected = (container: HTMLDivElement | null) => {
            const target = container?.querySelector<HTMLElement>("[data-selected='true']");
            target?.scrollIntoView({block: "nearest"});
        };
        scrollSelected(hourListRef.current);
        scrollSelected(minuteListRef.current);
        if (showSeconds) {
            scrollSelected(secondListRef.current);
        }
    }, [showSeconds]);

    const hours = useMemo(() => Array.from({length: 24}, (_, idx) => idx), []);
    const step = minuteStep > 0 && minuteStep <= 60 ? Math.trunc(minuteStep) : 1;
    const minutes = useMemo(() => {
        const list: number[] = [];
        for (let m = 0; m < 60; m += step) {
            list.push(m);
        }
        return list;
    }, [step]);
    const seconds = useMemo(() => Array.from({length: 60}, (_, idx) => idx), []);

    const commitChange = (
        partial: Partial<TimeParts>,
        column: "hour" | "minute" | "second"
    ) => {
        const nextRaw: TimeParts = {
            hour: partial.hour ?? activeParts.hour,
            minute: partial.minute ?? activeParts.minute,
            second: showSeconds ? (partial.second ?? activeParts.second) : 0
        };
        const clamped = clampTimeParts(nextRaw, minParsed, maxParsed);
        const nextPicked = {
            ...picked,
            [column]: true,
            second: showSeconds ? (column === "second" ? true : picked.second) : true
        };
        setPicked(nextPicked);

        const complete =
            nextPicked.hour && nextPicked.minute && (!showSeconds || nextPicked.second);
        onSelect?.(codec.formatTime(clamped, showSeconds), {complete});
    };

    const nowParts = getNowTimeParts();
    const normalizedNow: TimeParts = showSeconds
        ? nowParts
        : {hour: nowParts.hour, minute: nowParts.minute, second: 0};
    const canPickNow =
        (!minParsed || compareTimeParts(normalizedNow, minParsed) >= 0) &&
        (!maxParsed || compareTimeParts(normalizedNow, maxParsed) <= 0);

    const displayValue = parsedValue
        ? codec.formatTime(activeParts, showSeconds)
        : showSeconds
            ? "--:--:--"
            : "--:--";

    return (
        <div
            className={clsx(
                styles.selector,
                embedded && styles.embedded,
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
            <div className={styles.header}>
                <span className={styles.headerTitle}>Time</span>
                <span className={styles.headerValue}>{displayValue}</span>
            </div>

            <div className={styles.columns}>
                <div className={styles.column}>
                    <div className={styles.columnHeader}>HH</div>
                    <div ref={hourListRef} className={styles.columnList}>
                        {hours.map((hour) => {
                            const disabled = !isHourInRange(hour, minParsed, maxParsed);
                            const selected = parsedValue !== null && activeParts.hour === hour;

                            return (
                                <button
                                    key={hour}
                                    type="button"
                                    disabled={disabled}
                                    data-selected={selected ? "true" : undefined}
                                    onClick={() => commitChange({hour}, "hour")}
                                    className={clsx(styles.option, selected && styles.selected)}
                                >
                                    {pad2(hour)}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className={styles.column}>
                    <div className={styles.columnHeader}>MM</div>
                    <div ref={minuteListRef} className={styles.columnList}>
                        {minutes.map((minute) => {
                            const disabled = !isMinuteInRange(
                                activeParts.hour,
                                minute,
                                minParsed,
                                maxParsed
                            );
                            const selected = parsedValue !== null && activeParts.minute === minute;

                            return (
                                <button
                                    key={minute}
                                    type="button"
                                    disabled={disabled}
                                    data-selected={selected ? "true" : undefined}
                                    onClick={() => commitChange({minute}, "minute")}
                                    className={clsx(styles.option, selected && styles.selected)}
                                >
                                    {pad2(minute)}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {showSeconds && (
                    <div className={styles.column}>
                        <div className={styles.columnHeader}>SS</div>
                        <div ref={secondListRef} className={styles.columnList}>
                            {seconds.map((second) => {
                                const disabled = !isSecondInRange(
                                    activeParts.hour,
                                    activeParts.minute,
                                    second,
                                    minParsed,
                                    maxParsed
                                );
                                const selected = parsedValue !== null && activeParts.second === second;

                                return (
                                    <button
                                        key={second}
                                        type="button"
                                        disabled={disabled}
                                        data-selected={selected ? "true" : undefined}
                                        onClick={() => commitChange({second}, "second")}
                                        className={clsx(styles.option, selected && styles.selected)}
                                    >
                                        {pad2(second)}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            <div className={styles.footer}>
                <Button
                    text="Now"
                    kind="ghost"
                    size="1"
                    disabled={!canPickNow}
                    onClick={() => {
                        setPicked({hour: true, minute: true, second: true});
                        onSelect?.(codec.formatTime(normalizedNow, showSeconds), {complete: true});
                    }}
                />
            </div>
        </div>
    );
};
