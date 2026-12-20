import clsx from "clsx";
import {useEffect, useMemo, useState} from "react";
import type {Variant} from "../../types/variant";
import {
    clampDateParts,
    compareDateParts,
    type DateParts,
    type DateTimeCodec,
    getDaysInMonth,
    getTodayParts,
    isDateInRange,
    isMonthInRange,
    isYearInRange,
    useDateTimeCodec
} from "../../utils/dateTimeCodec";
import {Button} from "../Button/Button";
import styles from "./DateCalendar.module.css";

/** Active drill-down view mode inside DateCalendar. */
export type DateCalendarView = "days" | "months" | "years";

/** Props for the DateCalendar component. */
export type DateCalendarProps = {
    value?: string | null;
    minDate?: string;
    maxDate?: string;
    variant?: Variant;
    embedded?: boolean;
    codec?: Partial<DateTimeCodec>;
    onSelect?: (isoDate: string) => void;
    className?: string;
};

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTHS_SHORT = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec"
];

type DayCell = {
    date: DateParts;
    outside: boolean;
};

const buildMonthCells = (year: number, month: number): DayCell[] => {
    const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    const leadingCount = (firstWeekday + 6) % 7;
    const daysInCurrent = getDaysInMonth(year, month);

    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    const daysInPrev = getDaysInMonth(prevYear, prevMonth);

    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;

    const cells: DayCell[] = [];

    for (let i = leadingCount - 1; i >= 0; i -= 1) {
        cells.push({
            date: {year: prevYear, month: prevMonth, day: daysInPrev - i},
            outside: true
        });
    }

    for (let day = 1; day <= daysInCurrent; day += 1) {
        cells.push({
            date: {year, month, day},
            outside: false
        });
    }

    let trailingDay = 1;
    while (cells.length < 42) {
        cells.push({
            date: {year: nextYear, month: nextMonth, day: trailingDay},
            outside: true
        });
        trailingDay += 1;
    }

    return cells;
};

/** Renders a 3-view calendar (days / months / years) with minDate/maxDate range enforcement. */
export const DateCalendar = ({
                                 value,
                                 minDate,
                                 maxDate,
                                 variant = "inherit",
                                 embedded = false,
                                 codec: codecOverride,
                                 onSelect,
                                 className
                             }: DateCalendarProps) => {
    const codec = useDateTimeCodec(codecOverride);
    const today = useMemo(() => getTodayParts(), []);
    const parsedValue = useMemo(() => codec.parseDate(value), [codec, value]);
    const minParsed = useMemo(() => codec.parseDate(minDate), [codec, minDate]);
    const maxParsed = useMemo(() => codec.parseDate(maxDate), [codec, maxDate]);

    const initialAnchor = useMemo(
        () => parsedValue ?? clampDateParts(today, minParsed, maxParsed),
        [maxParsed, minParsed, parsedValue, today]
    );

    const [view, setView] = useState<DateCalendarView>("days");
    const [cursorYear, setCursorYear] = useState<number>(initialAnchor.year);
    const [cursorMonth, setCursorMonth] = useState<number>(initialAnchor.month);

    useEffect(() => {
        if (parsedValue) {
            setCursorYear(parsedValue.year);
            setCursorMonth(parsedValue.month);
        }
    }, [parsedValue]);

    const yearBlockStart = Math.floor(cursorYear / 12) * 12;

    const canPrev = useMemo(() => {
        if (view === "days") {
            const prevMonth = cursorMonth === 1 ? 12 : cursorMonth - 1;
            const prevYear = cursorMonth === 1 ? cursorYear - 1 : cursorYear;
            return isMonthInRange(prevYear, prevMonth, minParsed, maxParsed);
        }
        if (view === "months") {
            return isYearInRange(cursorYear - 1, minParsed, maxParsed);
        }
        return !minParsed || minParsed.year <= yearBlockStart - 1;
    }, [cursorMonth, cursorYear, maxParsed, minParsed, view, yearBlockStart]);

    const canNext = useMemo(() => {
        if (view === "days") {
            const nextMonth = cursorMonth === 12 ? 1 : cursorMonth + 1;
            const nextYear = cursorMonth === 12 ? cursorYear + 1 : cursorYear;
            return isMonthInRange(nextYear, nextMonth, minParsed, maxParsed);
        }
        if (view === "months") {
            return isYearInRange(cursorYear + 1, minParsed, maxParsed);
        }
        return !maxParsed || maxParsed.year >= yearBlockStart + 12;
    }, [cursorMonth, cursorYear, maxParsed, minParsed, view, yearBlockStart]);

    const handlePrev = () => {
        if (!canPrev) return;
        if (view === "days") {
            if (cursorMonth === 1) {
                setCursorMonth(12);
                setCursorYear((y) => y - 1);
            } else {
                setCursorMonth((m) => m - 1);
            }
            return;
        }
        if (view === "months") {
            setCursorYear((y) => y - 1);
            return;
        }
        setCursorYear((y) => y - 12);
    };

    const handleNext = () => {
        if (!canNext) return;
        if (view === "days") {
            if (cursorMonth === 12) {
                setCursorMonth(1);
                setCursorYear((y) => y + 1);
            } else {
                setCursorMonth((m) => m + 1);
            }
            return;
        }
        if (view === "months") {
            setCursorYear((y) => y + 1);
            return;
        }
        setCursorYear((y) => y + 12);
    };

    const dayCells = useMemo(
        () => buildMonthCells(cursorYear, cursorMonth),
        [cursorMonth, cursorYear]
    );

    const yearsPage = useMemo(
        () => Array.from({length: 12}, (_, idx) => yearBlockStart + idx),
        [yearBlockStart]
    );

    const canPickToday = isDateInRange(today, minParsed, maxParsed);

    return (
        <div
            className={clsx(
                styles.calendar,
                embedded && styles.embedded,
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
            <div className={styles.header}>
                <Button
                    icon="chevron-down"
                    iconRotation={90}
                    kind="default"
                    variant="secondary"
                    size="1"
                    disabled={!canPrev}
                    title="Previous"
                    onClick={handlePrev}
                />

                <div className={styles.titleGroup}>
                    {view === "days" && (
                        <>
                            <button
                                type="button"
                                className={styles.viewButton}
                                onClick={() => setView("months")}
                            >
                                {MONTHS_SHORT[cursorMonth - 1]}
                            </button>
                            <button
                                type="button"
                                className={styles.viewButton}
                                onClick={() => setView("years")}
                            >
                                {cursorYear}
                            </button>
                        </>
                    )}
                    {view === "months" && (
                        <button
                            type="button"
                            className={styles.viewButton}
                            onClick={() => setView("years")}
                        >
                            {cursorYear}
                        </button>
                    )}
                    {view === "years" && (
                        <span className={styles.viewLabel}>
              {yearBlockStart} – {yearBlockStart + 11}
            </span>
                    )}
                </div>

                <Button
                    icon="chevron-down"
                    iconRotation={-90}
                    kind="default"
                    variant="secondary"
                    size="1"
                    disabled={!canNext}
                    title="Next"
                    onClick={handleNext}
                />
            </div>

            <div className={styles.body}>
                {view === "days" && (
                    <>
                        <div className={styles.weekdays}>
                            {WEEKDAYS.map((day) => (
                                <div key={day} className={styles.weekday}>
                                    {day}
                                </div>
                            ))}
                        </div>

                        <div className={styles.daysGrid}>
                            {dayCells.map((cell) => {
                                const iso = codec.formatDate(cell.date);
                                const disabled = !isDateInRange(cell.date, minParsed, maxParsed);
                                const selected =
                                    parsedValue !== null && compareDateParts(cell.date, parsedValue) === 0;
                                const isToday = compareDateParts(cell.date, today) === 0;

                                return (
                                    <button
                                        key={iso}
                                        type="button"
                                        disabled={disabled}
                                        onClick={() => {
                                            setCursorYear(cell.date.year);
                                            setCursorMonth(cell.date.month);
                                            onSelect?.(iso);
                                        }}
                                        className={clsx(
                                            styles.cell,
                                            cell.outside && styles.outside,
                                            isToday && styles.today,
                                            selected && styles.selected
                                        )}
                                    >
                                        {cell.date.day}
                                    </button>
                                );
                            })}
                        </div>
                    </>
                )}

                {view === "months" && (
                    <div className={styles.grid3x4}>
                        {MONTHS_SHORT.map((label, idx) => {
                            const month = idx + 1;
                            const disabled = !isMonthInRange(cursorYear, month, minParsed, maxParsed);
                            const selected =
                                parsedValue !== null &&
                                parsedValue.year === cursorYear &&
                                parsedValue.month === month;

                            return (
                                <button
                                    key={label}
                                    type="button"
                                    disabled={disabled}
                                    onClick={() => {
                                        setCursorMonth(month);
                                        setView("days");
                                    }}
                                    className={clsx(styles.cell, selected && styles.selected)}
                                >
                                    {label}
                                </button>
                            );
                        })}
                    </div>
                )}

                {view === "years" && (
                    <div className={styles.grid3x4}>
                        {yearsPage.map((year) => {
                            const disabled = !isYearInRange(year, minParsed, maxParsed);
                            const selected = parsedValue !== null && parsedValue.year === year;

                            return (
                                <button
                                    key={year}
                                    type="button"
                                    disabled={disabled}
                                    onClick={() => {
                                        setCursorYear(year);
                                        if (minParsed && year === minParsed.year && cursorMonth < minParsed.month) {
                                            setCursorMonth(minParsed.month);
                                        }
                                        if (maxParsed && year === maxParsed.year && cursorMonth > maxParsed.month) {
                                            setCursorMonth(maxParsed.month);
                                        }
                                        setView("months");
                                    }}
                                    className={clsx(styles.cell, selected && styles.selected)}
                                >
                                    {year}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            <div className={styles.footer}>
                <Button
                    text="Today"
                    kind="ghost"
                    size="1"
                    disabled={!canPickToday}
                    onClick={() => {
                        setCursorYear(today.year);
                        setCursorMonth(today.month);
                        setView("days");
                        onSelect?.(codec.formatDate(today));
                    }}
                />
            </div>
        </div>
    );
};
