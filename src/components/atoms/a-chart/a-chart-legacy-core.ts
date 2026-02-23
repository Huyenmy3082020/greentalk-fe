import { getHighchartsLegacyDefaultOptions } from "./a-chart-default-options";

import type Highcharts from "highcharts/highstock";

export type AChartLegacyLang = {
  decimalPoint: string;
  thousandsSep: string;
  months: string[];
  shortMonths: string[];
  weekdays: string[];
};

export type AChartTimeUnitName =
  | "millisecond"
  | "second"
  | "minute"
  | "hour"
  | "day"
  | "week"
  | "month"
  | "year";

export type AChartNormalizedTimeTick = {
  unitRange: number;
  count: number;
  unitName: AChartTimeUnitName;
};

export type AChartTimeTickInfo = AChartNormalizedTimeTick & {
  higherRanks: Record<number, "day">;
  totalRange: number;
};

export type AChartTimeTicks = Array<number> & {
  info: AChartTimeTickInfo;
};

type AChartNormalizeTickOptions = {
  allowDecimals?: boolean;
};

type HighchartsRuntimeOptions = Highcharts.Options & {
  symbols?: string[];
};

const LEGACY_SYMBOLS = ["circle", "diamond", "square", "triangle", "triangle-down"];

const LEGACY_LANG: AChartLegacyLang = {
  decimalPoint: ".",
  thousandsSep: ",",
  months: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  shortMonths: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  weekdays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};

const LEGACY_TIME_UNITS: Record<AChartTimeUnitName, number> = {
  millisecond: 1,
  second: 1000,
  minute: 60 * 1000,
  hour: 60 * 60 * 1000,
  day: 24 * 60 * 60 * 1000,
  week: 7 * 24 * 60 * 60 * 1000,
  month: 30 * 24 * 60 * 60 * 1000,
  year: 365.2425 * 24 * 60 * 60 * 1000,
};

const DEFAULT_TIME_TICK_UNITS: Array<[AChartTimeUnitName, number[] | null]> = [
  ["millisecond", [1, 2, 5, 10, 20, 25, 50, 100, 200, 500]],
  ["second", [1, 2, 5, 10, 15, 30]],
  ["minute", [1, 2, 5, 10, 15, 30]],
  ["hour", [1, 2, 3, 4, 6, 8, 12]],
  ["day", [1, 2]],
  ["week", [1, 2]],
  ["month", [1, 2, 3, 4, 6]],
  ["year", null],
];

const getDecimals = (number: number) => {
  const normalized = (number ?? 0).toString();
  if (normalized.indexOf(".") === -1) return 0;
  return normalized.split(".")[1]?.length ?? 0;
};

const pad = (number: number, length: number = 2) => {
  return new Array(length + 1 - String(number).length).join("0") + number;
};

const getLang = (lang?: Partial<AChartLegacyLang>): AChartLegacyLang => ({
  decimalPoint: lang?.decimalPoint ?? LEGACY_LANG.decimalPoint,
  thousandsSep: lang?.thousandsSep ?? LEGACY_LANG.thousandsSep,
  months: lang?.months ?? LEGACY_LANG.months,
  shortMonths: lang?.shortMonths ?? LEGACY_LANG.shortMonths,
  weekdays: lang?.weekdays ?? LEGACY_LANG.weekdays,
});

/**
 * Legacy-compatible number formatter ported from `highcharts.src.js` v2.3.3.
 */
export const chartNumberFormat = (
  number: number,
  decimals: number = 2,
  decPoint?: string,
  thousandsSep?: string,
  lang?: Partial<AChartLegacyLang>,
) => {
  const langOptions = getLang(lang);
  const n = number;
  const c =
    decimals === -1
      ? getDecimals(number)
      : Number.isNaN((decimals = Math.abs(decimals)))
        ? 2
        : decimals;
  const d = decPoint === undefined ? langOptions.decimalPoint : decPoint;
  const t = thousandsSep === undefined ? langOptions.thousandsSep : thousandsSep;
  const s = n < 0 ? "-" : "";
  const fixed = Math.abs(+n || 0).toFixed(c);
  const i = String(parseInt(fixed, 10));
  const j = i.length > 3 ? i.length % 3 : 0;

  return (
    s +
    (j ? i.substring(0, j) + t : "") +
    i.substring(j).replace(/(\d{3})(?=\d)/g, `$1${t}`) +
    (c
      ? d +
        Math.abs(Number(fixed) - Number(i))
          .toFixed(c)
          .slice(2)
      : "")
  );
};

/**
 * Legacy-compatible date formatter ported from `highcharts.src.js` v2.3.3.
 */
export const chartDateFormat = (
  format: string = "%Y-%m-%d %H:%M:%S",
  timestamp?: number,
  capitalize: boolean = false,
  lang?: Partial<AChartLegacyLang>,
) => {
  if (timestamp === undefined || Number.isNaN(timestamp)) {
    return "Invalid date";
  }

  const date = new Date(timestamp);
  const langOptions = getLang(lang);
  const hours = date.getHours();
  const day = date.getDay();
  const dayOfMonth = date.getDate();
  const month = date.getMonth();
  const fullYear = date.getFullYear();

  const replacements: Record<string, string | number> = {
    a: langOptions.weekdays[day]?.substring(0, 3) ?? "",
    A: langOptions.weekdays[day] ?? "",
    d: pad(dayOfMonth),
    e: dayOfMonth,
    b: langOptions.shortMonths[month] ?? "",
    B: langOptions.months[month] ?? "",
    m: pad(month + 1),
    y: fullYear.toString().substring(2, 4),
    Y: fullYear,
    H: pad(hours),
    I: pad(hours % 12 || 12),
    l: hours % 12 || 12,
    M: pad(date.getMinutes()),
    p: hours < 12 ? "AM" : "PM",
    P: hours < 12 ? "am" : "pm",
    S: pad(date.getSeconds()),
    L: pad(Math.round(timestamp % 1000), 3),
  };

  let output = format;
  Object.entries(replacements).forEach(([key, value]) => {
    output = output.replace(`%${key}`, String(value));
  });

  if (!capitalize) return output;
  return output.substring(0, 1).toUpperCase() + output.substring(1);
};

/**
 * Legacy-compatible tick interval normalizer ported from `highcharts.src.js` v2.3.3.
 */
export const chartNormalizeTickInterval = (
  interval: number,
  multiples?: number[],
  magnitude: number = 1,
  options?: AChartNormalizeTickOptions,
) => {
  const normalized = interval / magnitude;
  let resolvedMultiples = multiples;

  if (!resolvedMultiples) {
    resolvedMultiples = [1, 2, 2.5, 5, 10];
    if (options?.allowDecimals === false) {
      if (magnitude === 1) {
        resolvedMultiples = [1, 2, 5, 10];
      } else if (magnitude <= 0.1) {
        resolvedMultiples = [1 / magnitude];
      }
    }
  }

  let selected = resolvedMultiples[resolvedMultiples.length - 1] ?? 1;
  for (let i = 0; i < resolvedMultiples.length; i++) {
    selected = resolvedMultiples[i] ?? selected;
    const next = resolvedMultiples[i + 1] ?? selected;
    if (normalized <= (selected + next) / 2) break;
  }

  return selected * magnitude;
};

/**
 * Legacy-compatible datetime tick interval normalizer ported from `highcharts.src.js` v2.3.3.
 */
export const chartNormalizeTimeTickInterval = (
  tickInterval: number,
  unitsOption?: Array<[AChartTimeUnitName, number[] | null]>,
): AChartNormalizedTimeTick => {
  const units = unitsOption ?? DEFAULT_TIME_TICK_UNITS;
  let unit = units[units.length - 1] ?? ["year", null];
  let interval = LEGACY_TIME_UNITS[unit[0]];
  let multiples = unit[1];

  for (let i = 0; i < units.length; i++) {
    unit = units[i] ?? unit;
    interval = LEGACY_TIME_UNITS[unit[0]];
    multiples = unit[1];

    if (units[i + 1]) {
      const nextUnit = units[i + 1]?.[0] ?? "year";
      const maxMultiple = multiples?.[multiples.length - 1] ?? 1;
      const lessThan = (interval * maxMultiple + LEGACY_TIME_UNITS[nextUnit]) / 2;
      if (tickInterval <= lessThan) break;
    }
  }

  if (interval === LEGACY_TIME_UNITS.year && tickInterval < 5 * interval) {
    multiples = [1, 2, 5];
  }

  const count = chartNormalizeTickInterval(tickInterval / interval, multiples ?? undefined);

  return {
    unitRange: interval,
    count,
    unitName: unit[0],
  };
};

/**
 * Legacy-compatible time tick builder ported from `highcharts.src.js` v2.3.3.
 */
export const chartGetTimeTicks = (
  normalizedInterval: AChartNormalizedTimeTick,
  min: number,
  max: number,
  startOfWeek: number = 1,
  useUTC: boolean = false,
): AChartTimeTicks => {
  const tickPositions: number[] = [];
  const higherRanks: Record<number, "day"> = {};
  const interval = normalizedInterval.unitRange;
  const count = normalizedInterval.count;
  const dayMs = LEGACY_TIME_UNITS.day;

  const makeTime = (
    year: number,
    month: number,
    date: number = 1,
    hours: number = 0,
    minutes: number = 0,
    seconds: number = 0,
  ) =>
    useUTC
      ? Date.UTC(year, month, date, hours, minutes, seconds)
      : new Date(year, month, date, hours, minutes, seconds).getTime();

  const minDate = new Date(min);
  const get = {
    seconds: () => (useUTC ? minDate.getUTCSeconds() : minDate.getSeconds()),
    minutes: () => (useUTC ? minDate.getUTCMinutes() : minDate.getMinutes()),
    hours: () => (useUTC ? minDate.getUTCHours() : minDate.getHours()),
    day: () => (useUTC ? minDate.getUTCDay() : minDate.getDay()),
    date: () => (useUTC ? minDate.getUTCDate() : minDate.getDate()),
    month: () => (useUTC ? minDate.getUTCMonth() : minDate.getMonth()),
    year: () => (useUTC ? minDate.getUTCFullYear() : minDate.getFullYear()),
  };
  const set = {
    seconds: (value: number) => (useUTC ? minDate.setUTCSeconds(value) : minDate.setSeconds(value)),
    minutes: (value: number) => (useUTC ? minDate.setUTCMinutes(value) : minDate.setMinutes(value)),
    hours: (value: number) => (useUTC ? minDate.setUTCHours(value) : minDate.setHours(value)),
    date: (value: number) => (useUTC ? minDate.setUTCDate(value) : minDate.setDate(value)),
    month: (value: number) => (useUTC ? minDate.setUTCMonth(value) : minDate.setMonth(value)),
    year: (value: number) => (useUTC ? minDate.setUTCFullYear(value) : minDate.setFullYear(value)),
  };

  if (interval >= LEGACY_TIME_UNITS.second) {
    minDate.setMilliseconds(0);
    set.seconds(
      interval >= LEGACY_TIME_UNITS.minute ? 0 : count * Math.floor(get.seconds() / count),
    );
  }

  if (interval >= LEGACY_TIME_UNITS.minute) {
    set.minutes(interval >= LEGACY_TIME_UNITS.hour ? 0 : count * Math.floor(get.minutes() / count));
  }

  if (interval >= LEGACY_TIME_UNITS.hour) {
    set.hours(interval >= LEGACY_TIME_UNITS.day ? 0 : count * Math.floor(get.hours() / count));
  }

  if (interval >= LEGACY_TIME_UNITS.day) {
    set.date(interval >= LEGACY_TIME_UNITS.month ? 1 : count * Math.floor(get.date() / count));
  }

  if (interval >= LEGACY_TIME_UNITS.month) {
    set.month(interval >= LEGACY_TIME_UNITS.year ? 0 : count * Math.floor(get.month() / count));
  }

  if (interval >= LEGACY_TIME_UNITS.year) {
    const currentYear = get.year();
    set.year(currentYear - (currentYear % count));
  }

  if (interval === LEGACY_TIME_UNITS.week) {
    set.date(get.date() - get.day() + startOfWeek);
  }

  let i = 1;
  const minYear = get.year();
  const minMonth = get.month();
  const minDateDate = get.date();
  let time = minDate.getTime();

  const timezoneOffset = useUTC ? 0 : (dayMs + minDate.getTimezoneOffset() * 60 * 1000) % dayMs;

  while (time < max) {
    tickPositions.push(time);

    if (interval === LEGACY_TIME_UNITS.year) {
      time = makeTime(minYear + i * count, 0);
    } else if (interval === LEGACY_TIME_UNITS.month) {
      time = makeTime(minYear, minMonth + i * count);
    } else if (
      !useUTC &&
      (interval === LEGACY_TIME_UNITS.day || interval === LEGACY_TIME_UNITS.week)
    ) {
      time = makeTime(
        minYear,
        minMonth,
        minDateDate + i * count * (interval === LEGACY_TIME_UNITS.day ? 1 : 7),
      );
    } else {
      time += interval * count;
      if (interval <= LEGACY_TIME_UNITS.hour && time % dayMs === timezoneOffset) {
        higherRanks[time] = "day";
      }
    }

    i++;
  }

  tickPositions.push(time);

  const withInfo = tickPositions as AChartTimeTicks;
  withInfo.info = {
    ...normalizedInterval,
    higherRanks,
    totalRange: interval * count,
  };

  return withInfo;
};

/**
 * Apply legacy global options and runtime symbol defaults to Highcharts instance.
 */
export const applyHighchartsLegacyRuntimeConfig = (highcharts: NonNullable<typeof Highcharts>) => {
  highcharts.setOptions(getHighchartsLegacyDefaultOptions());

  const runtimeOptions = highcharts.getOptions() as HighchartsRuntimeOptions;
  if (!runtimeOptions.symbols || runtimeOptions.symbols.length === 0) {
    runtimeOptions.symbols = [...LEGACY_SYMBOLS];
  }
};
