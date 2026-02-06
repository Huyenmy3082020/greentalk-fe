import { format, isValid } from "date-fns";

import { DATE_FORMATS } from "./configs/date-format";

import type { TFunction } from "i18next";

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
  formatStr: string = DATE_FORMATS.DISPLAY_WITH_TIME,
) {
  if (!date) return "";

  try {
    let d = new Date(date);

    // Fallback for Safari/Mobile browsers
    if (!isValid(d) && typeof date === "string") {
      // Attempt to convert "yyyy/MM/dd HH:mm:ss" to ISO "yyyy-MM-ddTHH:mm:ss"
      // This handles the user's specific case: "2026/01/22 11:26:33.766"
      const isoLike = date.trim().replace(/\//g, "-").replace(" ", "T");
      d = new Date(isoLike);

      // If still invalid, try the slash fallback (standard Safari preferance for simple dates)
      if (!isValid(d)) {
        d = new Date(date.replace(/-/g, "/"));
      }
    }

    if (!isValid(d)) return "";
    return format(d, formatStr);
  } catch {
    return "";
  }
}

/**
 * Format date with localized weekday from i18n.
 * @param date - Date to format.
 * @param t - Translation function from useTranslation().
 * @returns Formatted string like "2025-10-11 （土）".
 */
export function formatDateWithWeekday(date: Date | undefined, t: TFunction): string {
  if (!date || !isValid(date)) return "";

  const weekdays = t("common:weekdays", { returnObjects: true }) as string[];
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const w = weekdays[date.getDay()];

  return `${y}-${m}-${d} （${w}）`;
}
