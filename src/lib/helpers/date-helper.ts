import { format, isValid } from "date-fns";

import { LANGUAGES, type LanguageCode } from "../configs";
import { DATE_FORMATS, type DateFormatKey } from "../configs/date-format";

import type { DayPickerLocale, Formatters, Locale } from "react-day-picker";

export function getYesterday(): Date {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  d.setHours(0, 0, 0, 0);
  return d;
}

export const getDateLocale = (lng?: string) =>
  LANGUAGES[lng as LanguageCode]?.dateLocale ?? LANGUAGES.ja.dateLocale;

export function getDateFormatters(locale: Locale | Partial<DayPickerLocale>): Partial<Formatters> {
  return {
    formatMonthDropdown: (date) =>
      date.toLocaleString(locale.code ?? "default", {
        month: "short",
      }),
  };
}

export function formatDate(
  date: Date | string | number | undefined,
  opts: Intl.DateTimeFormatOptions = {},
) {
  if (!date) return "";

  try {
    return new Intl.DateTimeFormat("en-US", {
      month: opts.month ?? "long",
      day: opts.day ?? "numeric",
      year: opts.year ?? "numeric",
      ...opts,
    }).format(new Date(date));
  } catch {
    return "";
  }
}

export function formatDateTime(
  date: Date | string | number | undefined,
  formatStr: DateFormatKey = "DISPLAY",
  locale?: Locale,
) {
  if (!date) return "";

  let d = new Date(date);

  if (!isValid(d) && typeof date === "string") {
    const isoLike = date.trim().replace(/\//g, "-").replace(" ", "T");
    d = new Date(isoLike);
  }

  if (!isValid(d)) return "";

  return format(d, DATE_FORMATS[formatStr], {
    locale,
  });
}

/**
 * Parse legacy datetime strings (YYYY-MM-DD HH:mm or with slashes) into parts.
 */
export const parseDateParts = (raw: string) => {
  const value = raw.trim().replace(/\//g, "-");
  const year = Number(value.substring(0, 4)) || 0;
  const month = Number(value.substring(5, 7)) || 1;
  const day = Number(value.substring(8, 10)) || 1;
  const hour = Number(value.substring(11, 13)) || 0;
  const minute = Number(value.substring(14, 16)) || 0;
  return { year, month, day, hour, minute };
};

/**
 * Convert a legacy datetime string into a local timestamp (ms).
 */
export const toTimestamp = (raw: string) => {
  const { year, month, day, hour, minute } = parseDateParts(raw);
  return +new Date(year, month - 1, day, hour, minute, 0);
};

/**
 * Add hour offsets while preserving date components.
 */
export const computeDate = (
  year: number,
  month: number,
  day: number,
  hours: number,
  addHours: number,
) => {
  const dt = new Date(year, month - 1, day, hours, 0, 0);
  dt.setTime(dt.getTime() + addHours * 3600000);
  return dt;
};

/**
 * Add day offsets at midnight.
 */
export const computeDay = (year: number, month: number, day: number, addDays: number) => {
  const dt = new Date(year, month - 1, day, 0, 0, 0);
  dt.setTime(dt.getTime() + addDays * 86400000);
  return dt;
};

/**
 * Get the last day of a month.
 */
export const getMonthEndDay = (year: number, month: number) => {
  const dt = new Date(year, month, 0);
  return dt.getDate();
};

/**
 * Add month offsets while clamping to the last valid day.
 */
export const computeMonth = (
  year: number,
  month: number,
  day: number,
  hour: number,
  addMonths: number,
) => {
  const targetMonth = month + addMonths;
  const endDay = getMonthEndDay(year, targetMonth);
  const safeDay = day > endDay ? endDay : day;
  return new Date(year, targetMonth - 1, safeDay, hour, 0, 0);
};

/**
 * Add year offsets while clamping to the last valid day.
 */
export const computeYear = (year: number, month: number, day: number, addYears: number) => {
  const targetYear = year + addYears;
  const endDay = getMonthEndDay(targetYear, month);
  const safeDay = day > endDay ? endDay : day;
  return new Date(targetYear, month - 1, safeDay);
};

/**
 * Add day offsets while keeping the hour component.
 */
export const computeDay2 = (
  year: number,
  month: number,
  day: number,
  hour: number,
  addDays: number,
) => {
  const dt = new Date(year, month - 1, day, hour, 0, 0);
  dt.setTime(dt.getTime() + addDays * 86400000);
  return dt;
};

/**
 * Add month offsets at midnight with day-of-month clamp.
 */
export const computeMonth2 = (year: number, month: number, day: number, addMonths: number) => {
  const targetMonth = month + addMonths;
  const endDay = getMonthEndDay(year, targetMonth);
  const safeDay = day > endDay ? endDay : day;
  return new Date(year, targetMonth - 1, safeDay, 0, 0, 0);
};

/**
 * Format a Date to legacy "YYYY-MM-DD HH:mm:00".
 */
export const formatDateString = (date: Date) => {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}:00`;
};
