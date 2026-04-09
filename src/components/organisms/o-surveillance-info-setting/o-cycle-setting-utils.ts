import { getSearchParamValue } from "@/lib/configs";
import { EMPTY_DATA } from "@/lib/constants";
import {
  ScheduleCycle,
  SurveillanceTermType,
  type CycleStep,
  type RouteTitleContext,
  type SurveillanceRow,
  type SurveillanceTermTypeType,
  type WordingSelectOption,
} from "@/types";

/**
 * Description: Converts time (hour, minute) to total minutes for comparison.
 * Treats 00:00 end time as 24:00 (1440 minutes) to represent full day.
 * @param {string} hour - Hour string (00-24)
 * @param {string} minute - Minute string (00-59)
 * @param {boolean} isEnd - Whether this is the end time of a range
 * @returns {number} Total minutes
 */
const toMinutes = (hour: string, minute: string, isEnd = false): number => {
  const total = Number(hour) * 60 + Number(minute);
  if (isEnd && total === 0) return 1440;
  return total;
};

/**
 * Description: Normalizes a time range where both start and end are 00:00
 * into 00:00~24:00 (full day). Returns the corrected endHour and endMinute.
 * @param {string} startHour
 * @param {string} startMinute
 * @param {string} endHour
 * @param {string} endMinute
 * @returns {{ endHour: string; endMinute: string }} Normalized end time
 */
export const normalizeEndTime = (
  startHour: string,
  startMinute: string,
  endHour: string,
  endMinute: string,
): { startHour: string; startMinute: string; endHour: string; endMinute: string } => {
  if (startHour === endHour && startMinute === endMinute) {
    return { startHour: "00", startMinute: "00", endHour: "24", endMinute: "00" };
  }
  return { startHour, startMinute, endHour, endMinute };
};

/**
 * Description: Checks if a new time range overlaps with any existing rows.
 * Handles cross-midnight ranges (e.g. 20:00 - 01:00) by splitting them
 * into two intervals: [start, 24:00] and [00:00, end].
 */
export const isTimeOverlapping = (
  newRange: { startHour: string; startMinute: string; endHour: string; endMinute: string },
  existingRows: SurveillanceRow[],
  excludeId: string | null = null,
): boolean => {
  const getIntervals = (startMin: number, endMin: number) => {
    if (startMin > endMin) {
      return [
        { start: startMin, end: 1440 },
        { start: 0, end: endMin },
      ];
    }
    return [{ start: startMin, end: endMin }];
  };

  const newStart = toMinutes(newRange.startHour, newRange.startMinute);
  const newEnd = toMinutes(newRange.endHour, newRange.endMinute, true);

  const newIntervals = getIntervals(newStart, newEnd);

  return existingRows.some((row) => {
    if (excludeId && row.id === excludeId) return false;
    const rowStart = toMinutes(row.startHour, row.startMinute);
    const rowEnd = toMinutes(row.endHour, row.endMinute, true);

    const rowIntervals = getIntervals(rowStart, rowEnd);

    // Overlap exists if any sub-interval overlaps
    return newIntervals.some((nInt) =>
      rowIntervals.some((rInt) => nInt.start < rInt.end && rInt.start < nInt.end),
    );
  });
};

export const DO_ACTION_OPTIONS = [
  { label: EMPTY_DATA, value: EMPTY_DATA },
  { label: "ON", value: "ON" },
  { label: "OFF", value: "OFF" },
];

/**
 * Description: Parses selectValue CSV strings from a WordingSelectOption
 * into CycleStep objects for the sub-table.
 * Each selectValue string has the format: "order,time,inTimeAction,endTimeAction,continuousLimitTime,"
 * Example: "1,10,-,-,-," → { order: 1, time: "10", inTimeAction: "-", endTimeAction: "-", continuousLimitTime: "-" }
 * @param {string[]} selectValues - Array of CSV strings from a cycle pattern option
 * @returns {CycleStep[]} Parsed cycle steps for the sub-table
 */
export const parseCycleSelectValues = (selectValues: string[]): CycleStep[] => {
  return selectValues.map((csv) => {
    const parts = csv.replace(/,$/, "").split(",");
    const [orderStr, time, inTimeAction, endTimeAction, continuousLimitTime] = parts;

    return {
      id: String(orderStr),
      order: Number(orderStr) || 0,
      time: time || "0",
      inTimeAction: inTimeAction || EMPTY_DATA,
      endTimeAction: endTimeAction || EMPTY_DATA,
      continuousLimitTime: continuousLimitTime || EMPTY_DATA,
    };
  });
};

/**
 * Description: Converts wordingSelectCyclePatternList from API response
 * into ASelect-compatible options.
 * @param {WordingSelectOption[]} patterns - Cycle pattern list from API
 * @returns {Array} Options for ASelect with id as value and selectName as label
 */
export const buildCyclePatternOptions = (patterns: WordingSelectOption[]) => {
  return patterns.map((p) => ({
    label: p.selectName,
    value: p.id.toString(),
  }));
};

/**
 * Description: Converts wordingSelectCyclePatternList from API response
 * into ASelect-compatible options.
 * @param {WordingSelectOption[]} patterns - Schedule pattern list from API
 * @returns {Array} Options for ASelect with id as value and selectName as label
 */
export const buildSchedulePatternOptions = (patterns: WordingSelectOption[]) => {
  return patterns.map((p) => ({
    label: p.selectName,
    value: p.selectValue?.toString().split(",")[1],
  }));
};

/**
 * Description: Finds a cycle pattern by its id and returns parsed CycleSteps.
 * @param {WordingSelectOption[]} patterns - Cycle pattern list from API
 * @param {string} patternId - The selected pattern id
 * @returns {CycleStep[]} Parsed cycle steps, or empty array if not found
 */
export const getCycleStepsByPatternId = (
  patterns: WordingSelectOption[],
  patternId: string,
): CycleStep[] => {
  const pattern = patterns.find((p) => p.id.toString() === patternId);
  if (!pattern || !Array.isArray(pattern.selectValue)) return [];
  return parseCycleSelectValues(pattern.selectValue);
};

export const getSurveillanceInfoSettingPageTitle = (ctx: RouteTitleContext): string => {
  const suType = getSearchParamValue(ctx.search, "suType");
  const scheduleCycleType = getSearchParamValue(ctx.search, "scheduleCycleType");
  const periodSurveillanceType = getSearchParamValue(ctx.search, "periodSurveillanceType");

  if (suType === String(SurveillanceTermType.SCHEDULE_CYCLE)) {
    if (scheduleCycleType === ScheduleCycle.CYCLE) {
      if (periodSurveillanceType === "1")
        return "common:title.utility.surveillanceInfoSettingTypeCycle.normal";
      return "common:title.utility.surveillanceInfoSettingTypeCycle.special";
    }
    if (scheduleCycleType === ScheduleCycle.SCHEDULE) {
      if (periodSurveillanceType === "1")
        return "common:title.utility.surveillanceInfoSettingTypeSchedule.normal";
      return "common:title.utility.surveillanceInfoSettingTypeSchedule.special";
    }
    return "common:title.utility.surveillanceInfoSettingTypeSchedule.normal";
  }

  const pageTitleMap: Record<SurveillanceTermTypeType, string> = {
    [SurveillanceTermType.DEMAND]:
      periodSurveillanceType === "1"
        ? "common:title.utility.surveillanceInfoSettingTypeDemand.normal"
        : "common:title.utility.surveillanceInfoSettingTypeDemand.special",
    [SurveillanceTermType.SCHEDULE_CYCLE]:
      "common:title.utility.surveillanceInfoSettingTypeSchedule.normal",
    [SurveillanceTermType.LIMIT]:
      periodSurveillanceType === "1"
        ? "common:title.utility.surveillanceInfoSettingAnalog.normal"
        : "common:title.utility.surveillanceInfoSettingAnalog.special",
  };

  const surveillanceTermType = Number(
    suType ?? SurveillanceTermType.DEMAND,
  ) as SurveillanceTermTypeType;
  return pageTitleMap[surveillanceTermType];
};

/**
 * Description: Strips leading zeros from a numeric string value.
 * Preserves "0", "0.x", empty strings, and EMPTY_DATA.
 * @param {string} val - The string value to process
 * @returns {string} The cleaned value without unnecessary leading zeros
 */
export const stripLeadingZeros = (val: string): string => {
  if (!val || val === EMPTY_DATA || val.trim() === "") return val;
  const trimmed = val.trim();
  if (trimmed === "0") return trimmed;
  const isNegative = trimmed.startsWith("-");
  const abs = isNegative ? trimmed.slice(1) : trimmed;
  const stripped = abs.replace(/^0+(?=\d)/, "");
  return isNegative ? `-${stripped}` : stripped;
};
