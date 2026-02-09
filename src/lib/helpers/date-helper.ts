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
