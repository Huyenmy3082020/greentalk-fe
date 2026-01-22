import { format, isValid } from "date-fns";

import { DATE_FORMATS } from "./configs/date-format";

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
