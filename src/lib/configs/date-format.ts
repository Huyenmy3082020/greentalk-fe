export const DATE_FORMATS = {
  DISPLAY: "yyyy-MM-dd",
  DISPLAY_WITH_TIME: "yyyy-MM-dd HH:mm:ss",
  DATE_TIME_YMD_HM: "yyyy-MM-dd HH:mm",
  DISPLAY_WITH_WEEKDAY: "yyyy-MM-dd (EEE)",
  DISPLAY_WITH_WEEKDAY_LONG: "yyyy-MM-dd (EEEE)",

  TIMESTAMP: "yyyyMMddHHmmss",

  MONTH_DATE: "MM-dd",
  HOUR_MINUTE: "HH:mm",
  DATE: "dd",
  MINUTE: "mm",
  HOUR: "HH",
  TIME: "HH:mm:ss",

  API: "yyyy-MM-dd",
  API_WITH_TIME: "yyyy-MM-dd HH:mm:ss",
} as const;

export type DateFormatKey = keyof typeof DATE_FORMATS;

export type DateFormatType = (typeof DATE_FORMATS)[keyof typeof DATE_FORMATS];
