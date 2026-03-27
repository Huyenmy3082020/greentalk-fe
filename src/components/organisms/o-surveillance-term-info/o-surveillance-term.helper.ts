import type { SurveillanceTermBasicFormData } from "./o-surveillance-term-basic-schema";
import type { ASelectOption } from "@/components/atoms/a-select";
import type { TFunction } from "i18next";

import { getSearchParamValue } from "@/lib/configs";
import { EMPTY_DATA } from "@/lib/constants";
import { formatDateTime } from "@/lib/helpers";
import {
  ScheduleCycle,
  SurveillanceTermAverage,
  SurveillanceTermPeriod,
  SurveillanceTermType,
  type MonitoringPeriod,
  type RouteTitleContext,
  type ScheduleCycleType,
  type SurveillanceTermAverageType,
  type SurveillanceTermDemandAverage,
  type SurveillanceTermDetail,
  type SurveillanceTermPeriodType,
  type SurveillanceTermPointInfo,
  type SurveillanceTermTooltip,
  type SurveillanceTermTypeType,
  type SurveillanceTermUnit,
  type UpdateSurveillanceTermBasicInfoRequest,
} from "@/types";

export const getSurveillanceTermPageTitle = (ctx: RouteTitleContext): string => {
  const suType = getSearchParamValue(ctx.search, "suType");
  const scheduleCycleType = getSearchParamValue(ctx.search, "seCeType");

  if (suType === String(SurveillanceTermType.SCHEDULE_CYCLE)) {
    if (scheduleCycleType === ScheduleCycle.CYCLE) {
      return "common:title.utility.surveillanceTermInfoCycle";
    }
    if (scheduleCycleType === ScheduleCycle.SCHEDULE) {
      return "common:title.utility.surveillanceTermInfoSchedule";
    }
    return "common:title.utility.surveillanceTermInfoCycleSchedule";
  }

  const pageTitleMap: Record<SurveillanceTermTypeType, string> = {
    [SurveillanceTermType.DEMAND]: "common:title.utility.surveillanceTermInfoDemand",
    [SurveillanceTermType.SCHEDULE_CYCLE]: "common:title.utility.surveillanceTermInfoCycleSchedule",
    [SurveillanceTermType.LIMIT]: "common:title.utility.surveillanceTermInfoUpperLimit",
  };
  const surveillanceTermType = Number(
    suType ?? SurveillanceTermType.DEMAND,
  ) as SurveillanceTermTypeType;
  return pageTitleMap[surveillanceTermType];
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

export const getSurveillanceTermBasicPopupTitle = (
  t: TFunction,
  surveillanceType: SurveillanceTermTypeType,
  scheduleCycleType?: ScheduleCycleType | null,
) => {
  if (surveillanceType === SurveillanceTermType.SCHEDULE_CYCLE) {
    if (scheduleCycleType === ScheduleCycle.CYCLE) {
      return t("modal.basicInfo.title.cycle");
    }
    if (scheduleCycleType === ScheduleCycle.SCHEDULE) {
      return t("modal.basicInfo.title.schedule");
    }
    return t("modal.basicInfo.title.scheduleCycle");
  }

  const titleByTypeMap: Record<SurveillanceTermTypeType, string> = {
    [SurveillanceTermType.DEMAND]: t("modal.basicInfo.title.demand"),
    [SurveillanceTermType.SCHEDULE_CYCLE]: t("modal.basicInfo.title.scheduleCycle"),
    [SurveillanceTermType.LIMIT]: t("modal.basicInfo.title.limit"),
  };
  return titleByTypeMap[surveillanceType];
};

export const getScheduleCycleConfig = (t: TFunction) => {
  return {
    [ScheduleCycle.CYCLE]: {
      label: t("field.cycle"),
      value: ScheduleCycle.CYCLE,
    },
    [ScheduleCycle.SCHEDULE]: {
      label: t("field.schedule"),
      value: ScheduleCycle.SCHEDULE,
    },
  } as const;
};

export const getScheduleCycleTypeName = (t: TFunction, scheduleCycleType?: ScheduleCycleType) => {
  if (!scheduleCycleType) return EMPTY_DATA;
  return getScheduleCycleConfig(t)[scheduleCycleType]?.label;
};

export const getSurveillanceTermBasicInfo = (
  data?: SurveillanceTermDetail,
): SurveillanceTermBasicFormData => {
  return {
    periodGroupName: data?.periodGroupName ?? "",
    scheduleCycleType: (data?.scheduleCycleType as ScheduleCycleType) ?? ScheduleCycle.CYCLE,
    dispScheduleCycleType: data?.dispScheduleCycleType ?? "",
    cycle: data?.cycle ?? data?.cycleList?.[0] ?? "", // không update, giữ nguyên
    maskTime: data?.maskTime ?? "0", // update
    demandUnitId: String(data?.demandUnitId ?? "0"), // update
    dispDemandUnitName: data?.dispDemandUnitName ?? "",
    demandAiId: data?.demandAiId ?? "", // update
    dispDemandAiName: data?.dispDemandAiName ?? "",
    averageCalculationId: data?.averageCalculationId ?? "", // update
    dispAverageCalculationName: data?.dispAverageCalculationName ?? "",
  };
};

export const getSurveillanceTermMaskOptions = (t: TFunction, cycleSeconds?: string) => {
  if (!cycleSeconds) return [];
  const maxMinutes = Number(cycleSeconds) / 60;
  return Array.from({ length: maxMinutes + 1 }, (_, i) => ({
    value: String(i * 60),
    label: t("timeUnitWithValue.minuteWithValue", { value: i, ns: "common" }),
  }));
};

export const getSurveillanceTermUnitOptions = (
  unitList?: SurveillanceTermUnit[],
): ASelectOption[] => {
  if (!unitList) return [];
  return unitList.map((u) => ({ value: String(u.unitId), label: u.unitName ?? EMPTY_DATA }));
};

export const getSurveillanceTermPointOptions = (
  pointList?: SurveillanceTermPointInfo[],
): ASelectOption[] => {
  if (!pointList) return [];
  return pointList.map((p) => ({
    value: String(p.pointId),
    label: p.pointName,
  }));
};

export const getSurveillanceTermAverageCalculationName = (
  t: TFunction,
  averageCalculationId?: SurveillanceTermAverageType,
) => {
  if (!averageCalculationId) return EMPTY_DATA;
  const averageNameMap = {
    [SurveillanceTermAverage.WEIGHTED]: t("field.weightedMovingAverage"),
    [SurveillanceTermAverage.SIMPLE]: t("field.simpleMovingAverage"),
  };

  return averageNameMap[averageCalculationId];
};

export const getSurveillanceTermAverageOptions = (
  t: TFunction,
  demandAverageList?: SurveillanceTermDemandAverage[],
): ASelectOption[] => {
  if (!demandAverageList) return [];

  return demandAverageList?.map((a) => ({
    value: a.averageCalculationId,
    label: getSurveillanceTermAverageCalculationName(t, a.averageCalculationId),
  }));
};

export const getSurveillanceTermCycleOptions = (
  t: TFunction,
  cycleList?: string[],
): ASelectOption[] => {
  return (cycleList ?? []).map((value) => ({
    value,
    label: t("timeUnitWithValue.minuteWithValue", {
      value: Number(value) / 60,
      ns: "common",
    }),
  }));
};

export const getSurveillanceTermMonitoringPeriod = (
  t: TFunction,
  type: SurveillanceTermPeriodType,
) => {
  const typeMap: Record<SurveillanceTermPeriodType, string> = {
    [SurveillanceTermPeriod.NORMAL]: t("table.normal"),
    [SurveillanceTermPeriod.SPECIAL]: t("table.special"),
  };
  return typeMap[type];
};

export const formatSurveillanceTermMonitoringPeriod = (
  startDate: string, // "MMDD" e.g. "0213"
  endDate: string, // "MMDD" e.g. "0313"
  type: string, // "1" = normal, "2" = special
  year: number,
): string => {
  const startMM = startDate.substring(0, 2);
  const startDD = startDate.substring(2, 4);
  const endMM = endDate.substring(0, 2);
  const endDD = endDate.substring(2, 4);

  if (type === SurveillanceTermPeriod.SPECIAL) {
    // yyyy-MM-dd ~ MM-dd
    const start = formatDateTime(new Date(year, Number(startMM) - 1, Number(startDD)), "DISPLAY");
    const end = formatDateTime(new Date(year, Number(endMM) - 1, Number(endDD)), "MONTH_DATE");
    return `${start} ~ ${end}`;
  }

  // MM-dd ~ MM-dd
  const start = formatDateTime(new Date(year, Number(startMM) - 1, Number(startDD)), "MONTH_DATE");
  const end = formatDateTime(new Date(year, Number(endMM) - 1, Number(endDD)), "MONTH_DATE");
  return `${start} ~ ${end}`;
};

export const getUpdateSurveillanceTermBasicInfoRequest = ({
  formData,
  periodYear,
  termDetail,
}: {
  periodYear: number;
  termDetail: SurveillanceTermDetail;
  formData: SurveillanceTermBasicFormData;
}): UpdateSurveillanceTermBasicInfoRequest => {
  return {
    // Default
    periodGroupId: Number(termDetail.periodGroupId),
    pointId: termDetail.pointId,
    periodId: Number(termDetail.periodId),
    surveillanceType: termDetail.surveillanceType,
    // Update
    demandAiId: formData?.demandAiId,
    demandUnitId: formData?.demandUnitId || "0", // clearable = "0"
    maskTime: formData?.maskTime,
    year: periodYear,
    periodGroupName: formData?.periodGroupName,
    averageCalculationId: formData.averageCalculationId,
  };
};

export const isDateInRange = (
  date: Date,
  startDate: string, // "MMDD"
  endDate: string, // "MMDD"
  year: number,
): boolean => {
  const startMM = Number(startDate.substring(0, 2));
  const startDD = Number(startDate.substring(2, 4));
  const endMM = Number(endDate.substring(0, 2));
  const endDD = Number(endDate.substring(2, 4));

  const start = new Date(year, startMM - 1, startDD);
  const end = new Date(year, endMM - 1, endDD);

  const startMMDD = startMM * 100 + startDD;
  const endMMDD = endMM * 100 + endDD;

  // Năm bắc qua năm (chỉ có ở kỳ thông thường)
  if (startMMDD > endMMDD) {
    return date >= start || date <= end;
  }

  // Không bắc năm
  return date >= start && date <= end;
};

export const getSurveillanceTermCalendarDayClass = (
  date: Date,
  surveillanceList: MonitoringPeriod[],
  year: number,
): "work_schedule" | "unwork_schedule" | "sp_schedule" | "no_schedule" => {
  const sorted = [...surveillanceList].sort(
    (a, b) => Number(b.type) - Number(a.type), // "2" > "1"
  );

  for (const term of sorted) {
    if (!isDateInRange(date, term.startDate, term.endDate, year)) continue;

    if (term.type === SurveillanceTermPeriod.SPECIAL) return "sp_schedule";

    if (term.type === SurveillanceTermPeriod.NORMAL) {
      return date.getDay() !== undefined && term.workDayOfWeek[date.getDay()] === "1"
        ? "work_schedule"
        : "unwork_schedule";
    }
  }

  return "no_schedule";
};

export const TOOLTIP_KEY_MAP: Record<string, string> = {
  // Limit (Ai)
  TOOLTIP_UPPER_FORMAT_1: "tooltip.upperFormat1", // 上限発生値
  TOOLTIP_UPPER_FORMAT_2: "tooltip.upperFormat2", // 上限復旧値
  TOOLTIP_LOWER_FORMAT_1: "tooltip.lowerFormat1", // 下限発生値
  TOOLTIP_LOWER_FORMAT_2: "tooltip.lowerFormat2", // 下限復旧値

  // Demand (Pi)
  LABEL_DESIRED_VALUE: "tooltip.desiredValue", // 目標値
  TOOLTIP_ALERT_FORMAT_1: "tooltip.alertFormat1", // 軽注意報値
  TOOLTIP_ALERT_FORMAT_2: "tooltip.alertFormat2", // 重注意報値
  TOOLTIP_ALERT_FORMAT_3: "tooltip.alertFormat3", // 軽警報値
  TOOLTIP_ALERT_FORMAT_4: "tooltip.alertFormat4", // 重警報値

  // Schedule/Cycle
  TOOLTIP_START_VALUE: "tooltip.startValue", // 時刻内制御
  TOOLTIP_STOP_VALUE: "tooltip.stopValue", // 終了時制御
};

const parseTooltipValue = (valueStr: string): { key: string; value: string }[] => {
  const result: { key: string; value: string }[] = [];

  if (!valueStr) return result;

  const normalized = valueStr.replace(/\n/g, " ").replace(/\s+/g, " ").trim();

  const keyRegex = /([A-Z0-9_]+)\s*:/g;

  const matches = [...normalized.matchAll(keyRegex)];

  matches.forEach((match, index) => {
    const key = match[1];
    if (!(key in TOOLTIP_KEY_MAP)) return;

    const start = match.index! + match[0].length;
    const end = index + 1 < matches.length ? matches[index + 1].index! : normalized.length;

    let rawValue = normalized.slice(start, end).trim();

    const nextKeyMatch = rawValue.match(/^([A-Z0-9_]+)\b/);
    if (nextKeyMatch && nextKeyMatch[1] in TOOLTIP_KEY_MAP) {
      rawValue = "";
    }

    result.push({
      key,
      value: rawValue || EMPTY_DATA,
    });
  });

  return result;
};

export const buildTooltipEntries = (
  scheduleMap: Record<string, string>,
  t: TFunction,
): SurveillanceTermTooltip[] | null => {
  const entries = Object.entries(scheduleMap);
  if (!entries.length) return null;

  const result: SurveillanceTermTooltip[] = [];

  entries.forEach(([timeRange, valueStr]) => {
    const trimmedValue = valueStr.trim();
    const parsedValues = parseTooltipValue(trimmedValue);

    if (parsedValues.length) {
      const values = parsedValues
        .map(({ key, value }) => {
          const i18nKey = TOOLTIP_KEY_MAP[key];
          if (!i18nKey) return null;
          return { key, label: t(i18nKey), value };
        })
        .filter(Boolean) as { key: string; label: string; value: string }[];

      if (values.length) {
        result.push({ timeRange: timeRange.trim(), values });
      }
    } else if (trimmedValue) {
      result.push({
        timeRange: timeRange.trim(),
        values: [],
        plainText: trimmedValue,
      });
    }
  });

  return result.length ? result : null;
};

export const getSurveillanceTermCalendarTooltipContent = (
  date: Date,
  surveillanceList: MonitoringPeriod[],
  year: number,
  t: TFunction,
): SurveillanceTermTooltip[] | null => {
  const sorted = [...surveillanceList].sort((a, b) => Number(b.type) - Number(a.type));

  for (const term of sorted) {
    if (!isDateInRange(date, term.startDate, term.endDate, year)) continue;

    const dow = date.getDay();
    const isWorkDay = term.workDayOfWeek[dow] === "1";
    const scheduleMap =
      term.type === SurveillanceTermPeriod.NORMAL && !isWorkDay
        ? term.unworkSchedule
        : term.workSchedule;

    return buildTooltipEntries(scheduleMap, t);
  }

  return null;
};

export const getSurveillanceTermSchedulePeriod = (
  startDate: string, // "MMDD"
  endDate: string, // "MMDD"
  type: SurveillanceTermPeriodType,
): string => {
  return `${startDate}${endDate}${type}`;
};

export const findMonitoringPeriodByDate = (
  date: Date,
  surveillanceList: MonitoringPeriod[],
  year: number,
): MonitoringPeriod | undefined => {
  const sorted = [...surveillanceList].sort((a, b) => Number(b.type) - Number(a.type));

  return sorted.find((term) => isDateInRange(date, term.startDate, term.endDate, year));
};
