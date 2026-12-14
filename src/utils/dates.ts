import moment, { Moment } from "moment";

import { ALLOWED_DATE_FORMATS, PREFERRED_DATE_FORMAT } from "src/data/constants";

// TODO: Remove moment & use the obsidian one -> Check docs

/**
 * Format as "YYYY-MM-DD"
 * https://bobbyhadz.com/blog/typescript-date-format
 *
 * @param ticks
 * @returns
 * @deprecated use formatDate() instead
 */
export function formatDateYYYYMMDD(ticks: Moment): string {
    return ticks.format(PREFERRED_DATE_FORMAT);
}

/**
 * Converts the ticks to a date formatted string.
 * Allowed format
 * YYYY = Year
 * MM = Month
 * DD = Day
 *
 * @param year The Year
 * @param month The month 1-12
 * @param day The Day 1-31
 * @param format Format string
 * @returns The date as string
 */
export function formatDate(year: number, month: number, day: number, format?: string): string;

/**
 * Converts the ticks to a date formatted string.
 * Allowed format
 * YYYY = Year
 * MM = Month
 * DD = Day
 *
 * @param date A date object
 * @param format Format string
 * @returns The date as string
 */
export function formatDate(date: Date, format?: string): string;

/**
 * Converts the ticks to a date formatted string.
 * Allowed format
 * YYYY = Year
 * MM = Month
 * DD = Day
 *
 * @param ticks The ticks in milliseconds
 * @param format Format string
 * @returns The date as string
 */
export function formatDate(ticks: number, format?: string): string;

export function formatDate(
    arg1: unknown,
    arg2?: unknown,
    arg3?: unknown,
    format: string = PREFERRED_DATE_FORMAT,
): string {
    let _date: Date | null = null;
    if (typeof arg1 === "number" && typeof arg2 === "number" && typeof arg3 === "number") {
        _date = new Date(arg1, arg2 - 1, arg3);
    } else if (typeof arg1 === "number") {
        _date = new Date(arg1);
    } else if (typeof arg1 === typeof new Date()) {
        _date = arg1 as Date;
    }

    if (!_date) return "";

    let result: string = format;

    result = result.replaceAll(/YYYY/g, _date.getFullYear().toString().padStart(4, "0"));
    result = result.replaceAll(/MM/g, (_date.getMonth() + 1).toString().padStart(2, "0"));
    result = result.replaceAll(/DD/g, _date.getDate().toString().padStart(2, "0"));

    return result;
}

/**
 *
 *
 * @param ticks Ticks in unix format
 * @param format Any format that is valid with moment
 * @returns {string} The formatted date as a string
 */
export function formatDateWithMoment(ticks: number, format: string): string {
    return moment(ticks).format(format);
}

export interface IDateProvider {
    get now(): Moment;
    get today(): Moment;
    /**
     * The instant at which the next "logical day" begins, i.e. the next occurrence of the
     * configured start-of-day time (midnight when no day boundary is set).
     */
    get nextDayStart(): Moment;
    /**
     * Number of the logical day (days since the epoch, shifted by the configured start of day)
     * that the given instant belongs to. Differences between two values are whole logical days.
     */
    logicalDayNumber(instant: Moment): number;
    getDayBoundary(): IDayBoundary | null;
    setDayBoundary(dayBoundary: IDayBoundary | null): void;
}

export interface IDayBoundary {
    hour: number;
    minute: number;
    second: number;
}

/** The moment on the same calendar day as `day` at which the day boundary occurs. */
function boundaryOnDayOf(day: Moment, boundary: IDayBoundary | null): Moment {
    const result = day.clone().startOf("day");
    if (boundary) {
        result.hour(boundary.hour).minute(boundary.minute).second(boundary.second);
    }
    return result;
}

/** The calendar day (at midnight) that the logical day containing `now` is labelled with. */
function logicalToday(now: Moment, boundary: IDayBoundary | null): Moment {
    const result = now.clone().startOf("day");
    if (now.isBefore(boundaryOnDayOf(now, boundary))) {
        result.subtract(1, "day");
    }
    return result;
}

function nextLogicalDayStart(now: Moment, boundary: IDayBoundary | null): Moment {
    const todaysBoundary = boundaryOnDayOf(now, boundary);
    return now.isBefore(todaysBoundary)
        ? todaysBoundary
        : boundaryOnDayOf(now.clone().add(1, "day"), boundary);
}

function logicalDayNumberOf(instant: Moment, boundary: IDayBoundary | null): number {
    const day = logicalToday(instant, boundary);
    // Use the local calendar fields so the result is not affected by DST or the UTC offset.
    return Math.round(Date.UTC(day.year(), day.month(), day.date()) / 86400000);
}

export class LiveDateProvider implements IDateProvider {
    private dayBoundary: IDayBoundary | null = null;

    get now(): Moment {
        return moment();
    }

    get today(): Moment {
        return logicalToday(moment(), this.dayBoundary);
    }

    get nextDayStart(): Moment {
        return nextLogicalDayStart(moment(), this.dayBoundary);
    }

    logicalDayNumber(instant: Moment): number {
        return logicalDayNumberOf(instant, this.dayBoundary);
    }

    getDayBoundary(): IDayBoundary | null {
        return this.dayBoundary;
    }

    setDayBoundary(dayBoundary: IDayBoundary | null): void {
        this.dayBoundary = dayBoundary;
    }
}

export class StaticDateProvider implements IDateProvider {
    private moment: Moment;
    private dayBoundary: IDayBoundary | null = null;

    constructor(moment: Moment) {
        this.moment = moment;
    }

    get now(): Moment {
        return this.moment.clone();
    }

    get today(): Moment {
        return logicalToday(this.moment, this.dayBoundary);
    }

    get nextDayStart(): Moment {
        return nextLogicalDayStart(this.moment, this.dayBoundary);
    }

    logicalDayNumber(instant: Moment): number {
        return logicalDayNumberOf(instant, this.dayBoundary);
    }

    static fromDateStr(str: string): StaticDateProvider {
        return new StaticDateProvider(DateUtil.dateStrToMoment(str));
    }

    getDayBoundary(): IDayBoundary | null {
        return this.dayBoundary;
    }

    setDayBoundary(dayBoundary: IDayBoundary | null): void {
        this.dayBoundary = dayBoundary;
    }
}

export class DateUtil {
    static dateStrToMoment(str: string): Moment {
        return moment(str, ALLOWED_DATE_FORMATS);
    }

    static strToDayBoundary(str: string): IDayBoundary | null {
        const dayStr: string[] = str.split(":");
        if (dayStr.length !== 3) {
            return null;
        }

        const hour: number = parseInt(dayStr[0]);
        if (hour < 0 || hour > 23 || Number.isNaN(hour)) {
            return null;
        }

        const minute: number = parseInt(dayStr[1]);
        if (minute < 0 || minute > 59 || Number.isNaN(minute)) {
            return null;
        }

        const second: number = parseInt(dayStr[2]);
        if (second < 0 || second > 59 || Number.isNaN(second)) {
            return null;
        }

        const dayBoundary: IDayBoundary = {
            hour: hour,
            minute: minute,
            second: second,
        };
        return dayBoundary;
    }
}

export let globalDateProvider: IDateProvider = new LiveDateProvider();

const originDate: string = "2023-09-06";

export function setupStaticDateProvider(dateStr: string) {
    globalDateProvider = StaticDateProvider.fromDateStr(dateStr);
}

function getOriginDateAsMoment(): Moment {
    return DateUtil.dateStrToMoment(originDate);
}

export function setupStaticDateProviderOriginDatePlusDays(days: number) {
    const simulatedDate: Moment = getOriginDateAsMoment().add(days, "d");
    globalDateProvider = new StaticDateProvider(simulatedDate);
}

export function setupStaticDateProviderAt(
    instant: Moment,
    dayBoundary: IDayBoundary | null = null,
) {
    globalDateProvider = new StaticDateProvider(instant);
    globalDateProvider.setDayBoundary(dayBoundary);
}

export function setupStaticDateProvider20230906() {
    setupStaticDateProvider(originDate);
}
