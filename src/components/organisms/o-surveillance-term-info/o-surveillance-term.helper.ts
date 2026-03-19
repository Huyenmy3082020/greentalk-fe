import type { SurveillanceTermBasicFormData } from "./o-surveillance-term-basic-schema";
import type { ASelectOption } from "@/components/atoms/a-select";
import type { TFunction } from "i18next";
import type { DateRange } from "react-day-picker";

import { getSearchParamValue } from "@/lib/configs";
import { EMPTY_DATA } from "@/lib/constants";
import {
  ScheduleCycle,
  SurveillanceTermPeriod,
  SurveillanceTermType,
  type MonitoringPeriod,
  type RouteTitleContext,
  type ScheduleCycleType,
  type SurveillanceTermDemandAverage,
  type SurveillanceTermDetail,
  type SurveillanceTermPeriodType,
  type SurveillanceTermPointInfo,
  type SurveillanceTermTypeType,
  type SurveillanceTermUnit,
  type UpdateSurveillanceTermBasicInfoRequest,
  type UpdateSurveillanceTermPeriodDateRequest,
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
  if (!data) {
    return {
      periodGroupName: "",
      scheduleCycleType: ScheduleCycle.CYCLE,
      cycle: "",
      maskTime: "0",
      demandUnitId: "",
      demandAiId: "",
      averageCalculationId: "",
    };
  }

  return {
    periodGroupName: data.periodGroupName ?? "",
    scheduleCycleType: (data.scheduleCycleType as ScheduleCycleType) ?? ScheduleCycle.CYCLE,
    dispScheduleCycleType: data.dispScheduleCycleType ?? "",
    cycle: data.cycle ?? "", // không update, giữ nguyên
    maskTime: data.maskTime ?? "0", // update
    demandUnitId: data.demandUnitId ?? "", // update
    dispDemandUnitName: data.dispDemandUnitName ?? "",
    demandAiId: data.demandAiId ?? "", // update
    dispDemandAiName: data.dispDemandAiName ?? "",
    averageCalculationId: data.averageCalculationId ?? "", // update
    dispAverageCalculationName: data.dispAverageCalculationName ?? "",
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
  return unitList
    .filter((u) => u.unitId !== 0)
    .map((u) => ({ value: String(u.unitId), label: u.unitName ?? "" }));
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

export const getSurveillanceTermAverageOptions = (
  demandAverageList?: SurveillanceTermDemandAverage[],
): ASelectOption[] => {
  if (!demandAverageList) return [];
  return demandAverageList?.map((a) => ({
    value: a.averageCalculationId,
    label: a.averageCalculationName,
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
  startDate: string, // "0213"
  endDate: string, // "0313"
  t: TFunction,
): string => {
  const startMM = startDate.substring(0, 2);
  const startDD = startDate.substring(2, 4);
  const endMM = endDate.substring(0, 2);
  const endDD = endDate.substring(2, 4);

  const fmt = (mm: string, dd: string) =>
    `${t("table.monthBefore")}${mm}${t("table.monthAfter")}${t("table.dayBefore")}${dd}${t("table.dayAfter")}`;

  return `${fmt(startMM, startDD)} ${t("table.between")} ${fmt(endMM, endDD)}`;
};

export const getUpdateSurveillanceTermBasicInfoRequest = ({
  formData,
  periodYear,
  termDetail,
  periodRangeDate,
  selectedMonitoring,
}: {
  periodYear: number;
  termDetail: SurveillanceTermDetail;
  formData: SurveillanceTermBasicFormData;
  periodRangeDate: DateRange | undefined;
  selectedMonitoring: MonitoringPeriod | null;
}): UpdateSurveillanceTermBasicInfoRequest => {
  const from = periodRangeDate?.from;
  const to = periodRangeDate?.to;

  return {
    // Default
    periodGroupId: Number(termDetail.periodGroupId),
    pointId: termDetail.pointId,
    periodId: Number(termDetail.periodId),
    surveillanceType: termDetail.surveillanceType,
    demandAiId: termDetail.demandAiId,
    demandUnitId: termDetail.demandUnitId,
    maskTime: termDetail.maskTime,
    cycle: termDetail.cycle,
    periodSurveillanceType: termDetail.periodSurveillanceType,
    // Update
    year: periodYear,
    surveillancePointType: "",
    periodGroupName: formData.periodGroupName,
    mask: formData.maskTime ?? "",
    demandAi: formData.demandAiId ?? "",
    demandValueUnitId: Number(formData.demandUnitId),
    averageCalculationId: Number(formData.averageCalculationId),
    startMM: from ? String(from.getMonth() + 1) : "",
    startDD: from ? String(from.getDate()) : "",
    endMM: to ? String(to.getMonth() + 1) : "",
    endDD: to ? String(to.getDate()) : "",
    schedulePeriod: selectedMonitoring
      ? `${selectedMonitoring.startDate}${selectedMonitoring.endDate}${selectedMonitoring.type}`
      : "",
    updateYear: String(periodYear),
  };
};

export const getUpdateSurveillanceTermPeriodDateRequest =
  (): UpdateSurveillanceTermPeriodDateRequest => {
    return {} as UpdateSurveillanceTermPeriodDateRequest;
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

  // Trim toàn bộ string trước
  const trimmed = valueStr.trim();

  // Split theo pattern: tìm tất cả "KEY: value"
  // KEY là chữ hoa + underscore, value là số (có thể có / ở giữa)
  const regex = /\b([A-Z][A-Z_0-9]+):\s*([\d.]+(?:\/[\d.]+)?)/g;
  let match;

  while ((match = regex.exec(trimmed)) !== null) {
    result.push({
      key: match[1].trim(),
      value: match[2].trim(),
    });
  }

  return result;
};

export const buildTooltipContent = (
  scheduleMap: Record<string, string>,
  isWorkDay: boolean,
  t: TFunction,
): string => {
  // Ngày ngoài kỳ thông thường (unwork) → "設定なし"
  if (!isWorkDay) return t("tooltip.noSettings");

  const lines: string[] = [];
  Object.entries(scheduleMap).forEach(([timeRange, valueStr]) => {
    const parsedValues = parseTooltipValue(valueStr);
    if (!parsedValues.length) return;

    // Dòng đầu: thời gian giám sát
    const parts: string[] = [`${timeRange.trim()} = `];

    // Các giá trị tiếp theo
    parsedValues.forEach(({ key, value }) => {
      const i18nKey = TOOLTIP_KEY_MAP[key];
      if (i18nKey) {
        parts.push(`${t(i18nKey)}${value}`);
      }
    });

    lines.push(parts.join(" "));
  });
  return lines.length ? lines.join("\n") : t("tooltip.noSettings");
};

export const getSurveillanceTermCalendarTooltipContent = (
  date: Date,
  surveillanceList: MonitoringPeriod[],
  year: number,
  t: TFunction,
): string => {
  const sorted = [...surveillanceList].sort((a, b) => Number(b.type) - Number(a.type));

  for (const term of sorted) {
    if (!isDateInRange(date, term.startDate, term.endDate, year)) continue;

    const dow = date.getDay();
    const isWorkDay = term.workDayOfWeek[dow] === "1";

    // unwork → đọc unworkSchedule, work/sp → đọc workSchedule
    const scheduleMap =
      term.type === SurveillanceTermPeriod.NORMAL && !isWorkDay
        ? term.unworkSchedule
        : term.workSchedule;
    return buildTooltipContent(
      scheduleMap,
      isWorkDay || term.type === SurveillanceTermPeriod.SPECIAL,
      t,
    );
  }

  return "";
};
