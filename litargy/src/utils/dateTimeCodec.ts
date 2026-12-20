import {useMemo} from "react";

/** Calendar date components with 1-based month and day. */
export type DateParts = {
    year: number;
    month: number;
    day: number;
};

/** Wall-clock time components (24-hour clock). */
export type TimeParts = {
    hour: number;
    minute: number;
    second: number;
};

/** Combined calendar date and wall-clock time components. */
export type DateTimeParts = DateParts & TimeParts;

/** Pluggable string-to-parts parser and formatter interface for date/time inputs. */
export type DateTimeCodec = {
    parseDate: (value: string | null | undefined) => DateParts | null;
    formatDate: (parts: DateParts) => string;
    parseTime: (value: string | null | undefined) => TimeParts | null;
    formatTime: (parts: TimeParts, showSeconds?: boolean) => string;
    parseDateTime: (value: string | null | undefined) => DateTimeParts | null;
    formatDateTime: (parts: DateTimeParts, showSeconds?: boolean) => string;
};

const pad2 = (value: number): string => String(value).padStart(2, "0");
const pad4 = (value: number): string => String(value).padStart(4, "0");

/** Returns the number of calendar days in the given 1-based month and year. */
export const getDaysInMonth = (year: number, month: number): number => {
    return new Date(Date.UTC(year, month, 0)).getUTCDate();
};

/** Parses an ISO date string ("YYYY-MM-DD") into validated DateParts, or null when invalid. */
export const parseDate = (value: string | null | undefined): DateParts | null => {
    if (!value) return null;
    const trimmed = value.trim();
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (!match) return null;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    if (month < 1 || month > 12) return null;
    const maxDay = getDaysInMonth(year, month);
    if (day < 1 || day > maxDay) return null;

    return {year, month, day};
};

/** Formats DateParts as an ISO date string ("YYYY-MM-DD"). */
export const formatDate = (parts: DateParts): string => {
    return `${pad4(parts.year)}-${pad2(parts.month)}-${pad2(parts.day)}`;
};

/** Parses an ISO time string ("HH:mm" or "HH:mm:ss") into validated TimeParts, or null when invalid. */
export const parseTime = (value: string | null | undefined): TimeParts | null => {
    if (!value) return null;
    const trimmed = value.trim();
    const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed);
    if (!match) return null;

    const hour = Number(match[1]);
    const minute = Number(match[2]);
    const second = match[3] !== undefined ? Number(match[3]) : 0;

    if (hour < 0 || hour > 23) return null;
    if (minute < 0 || minute > 59) return null;
    if (second < 0 || second > 59) return null;

    return {hour, minute, second};
};

/** Formats TimeParts as an ISO time string ("HH:mm" or "HH:mm:ss"). */
export const formatTime = (parts: TimeParts, showSeconds = false): string => {
    const base = `${pad2(parts.hour)}:${pad2(parts.minute)}`;
    return showSeconds ? `${base}:${pad2(parts.second)}` : base;
};

/** Parses an ISO date-time string ("YYYY-MM-DDTHH:mm[:ss]" or space-separated) into DateTimeParts. */
export const parseDateTime = (value: string | null | undefined): DateTimeParts | null => {
    if (!value) return null;
    const trimmed = value.trim();
    const match = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}(?::\d{2})?)$/.exec(trimmed);
    if (!match) return null;

    const date = parseDate(match[1]);
    const time = parseTime(match[2]);
    if (!date || !time) return null;

    return {...date, ...time};
};

/** Formats DateTimeParts as an ISO date-time string ("YYYY-MM-DDTHH:mm" or "YYYY-MM-DDTHH:mm:ss"). */
export const formatDateTime = (parts: DateTimeParts, showSeconds = false): string => {
    return `${formatDate(parts)}T${formatTime(parts, showSeconds)}`;
};

/** Compares two DateParts chronologically (-1, 0, or 1). */
export const compareDateParts = (a: DateParts, b: DateParts): number => {
    if (a.year !== b.year) return a.year < b.year ? -1 : 1;
    if (a.month !== b.month) return a.month < b.month ? -1 : 1;
    if (a.day !== b.day) return a.day < b.day ? -1 : 1;
    return 0;
};

const toTotalSeconds = (time: TimeParts): number => {
    return time.hour * 3600 + time.minute * 60 + time.second;
};

/** Compares two TimeParts chronologically (-1, 0, or 1). */
export const compareTimeParts = (a: TimeParts, b: TimeParts): number => {
    const secA = toTotalSeconds(a);
    const secB = toTotalSeconds(b);
    if (secA === secB) return 0;
    return secA < secB ? -1 : 1;
};

/** Compares two DateTimeParts chronologically (-1, 0, or 1). */
export const compareDateTimeParts = (a: DateTimeParts, b: DateTimeParts): number => {
    const dateCmp = compareDateParts(a, b);
    if (dateCmp !== 0) return dateCmp;
    return compareTimeParts(a, b);
};

/** Clamps DateParts to optional [min, max] bounds. */
export const clampDateParts = (
    value: DateParts,
    min?: DateParts | null,
    max?: DateParts | null
): DateParts => {
    let next = value;
    if (min && compareDateParts(next, min) < 0) next = min;
    if (max && compareDateParts(next, max) > 0) next = max;
    return next;
};

/** Clamps TimeParts to optional [min, max] bounds. */
export const clampTimeParts = (
    value: TimeParts,
    min?: TimeParts | null,
    max?: TimeParts | null
): TimeParts => {
    let next = value;
    if (min && compareTimeParts(next, min) < 0) next = min;
    if (max && compareTimeParts(next, max) > 0) next = max;
    return next;
};

/** Clamps DateTimeParts to optional [min, max] bounds. */
export const clampDateTimeParts = (
    value: DateTimeParts,
    min?: DateTimeParts | null,
    max?: DateTimeParts | null
): DateTimeParts => {
    let next = value;
    if (min && compareDateTimeParts(next, min) < 0) next = min;
    if (max && compareDateTimeParts(next, max) > 0) next = max;
    return next;
};

/** Checks whether a date falls inside optional [min, max] bounds. */
export const isDateInRange = (
    date: DateParts,
    min?: DateParts | null,
    max?: DateParts | null
): boolean => {
    if (min && compareDateParts(date, min) < 0) return false;
    if (max && compareDateParts(date, max) > 0) return false;
    return true;
};

/** Checks whether at least one day in the given year/month falls inside optional [min, max] bounds. */
export const isMonthInRange = (
    year: number,
    month: number,
    min?: DateParts | null,
    max?: DateParts | null
): boolean => {
    if (min && (year < min.year || (year === min.year && month < min.month))) {
        return false;
    }
    if (max && (year > max.year || (year === max.year && month > max.month))) {
        return false;
    }
    return true;
};

/** Checks whether the given year overlaps optional [min, max] bounds. */
export const isYearInRange = (
    year: number,
    min?: DateParts | null,
    max?: DateParts | null
): boolean => {
    if (min && year < min.year) return false;
    if (max && year > max.year) return false;
    return true;
};

/** Checks whether at least one second in the given hour falls inside optional [min, max] time bounds. */
export const isHourInRange = (
    hour: number,
    min?: TimeParts | null,
    max?: TimeParts | null
): boolean => {
    const startSec = hour * 3600;
    const endSec = hour * 3600 + 3599;
    if (min && endSec < toTotalSeconds(min)) return false;
    if (max && startSec > toTotalSeconds(max)) return false;
    return true;
};

/** Checks whether at least one second in the given hour:minute falls inside optional [min, max] time bounds. */
export const isMinuteInRange = (
    hour: number,
    minute: number,
    min?: TimeParts | null,
    max?: TimeParts | null
): boolean => {
    const startSec = hour * 3600 + minute * 60;
    const endSec = startSec + 59;
    if (min && endSec < toTotalSeconds(min)) return false;
    if (max && startSec > toTotalSeconds(max)) return false;
    return true;
};

/** Checks whether the given hour:minute:second falls inside optional [min, max] time bounds. */
export const isSecondInRange = (
    hour: number,
    minute: number,
    second: number,
    min?: TimeParts | null,
    max?: TimeParts | null
): boolean => {
    const target: TimeParts = {hour, minute, second};
    if (min && compareTimeParts(target, min) < 0) return false;
    if (max && compareTimeParts(target, max) > 0) return false;
    return true;
};

/** Returns today's local calendar date as DateParts. */
export const getTodayParts = (): DateParts => {
    const now = new Date();
    return {
        year: now.getFullYear(),
        month: now.getMonth() + 1,
        day: now.getDate()
    };
};

/** Returns current local wall-clock time as TimeParts. */
export const getNowTimeParts = (): TimeParts => {
    const now = new Date();
    return {
        hour: now.getHours(),
        minute: now.getMinutes(),
        second: now.getSeconds()
    };
};

/** Returns current local date and time as DateTimeParts. */
export const getNowDateTimeParts = (): DateTimeParts => {
    return {
        ...getTodayParts(),
        ...getNowTimeParts()
    };
};

/** Default ISO 8601 codec for DateInput, TimeInput, and DateTimeInput. */
export const defaultIsoDateTimeCodec: DateTimeCodec = {
    parseDate,
    formatDate,
    parseTime,
    formatTime,
    parseDateTime,
    formatDateTime
};

/** Returns a memoized DateTimeCodec merged over the default ISO 8601 codec. */
export const useDateTimeCodec = (override?: Partial<DateTimeCodec>): DateTimeCodec => {
    return useMemo<DateTimeCodec>(
        () => ({
            ...defaultIsoDateTimeCodec,
            ...override
        }),
        [override]
    );
};
