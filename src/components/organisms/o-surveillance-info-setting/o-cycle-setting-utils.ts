import { nanoid } from "nanoid";

import { getSearchParamValue } from "@/lib/configs";
import { EMPTY_DATA } from "@/lib/constants";
import {
  ScheduleCycle,
  SurveillanceTermType,
  type CycleStep,
  type RouteTitleContext,
  type SurveillanceTermTypeType,
  type WordingSelectOption,
} from "@/types";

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
      id: nanoid(),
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
  const scheduleCycleType = getSearchParamValue(ctx.search, "seCeType");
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
