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
    periodGroupId: Number(termDetail.periodGroupId),
    pointId: termDetail.pointId,
    periodId: Number(termDetail.periodId),
    year: periodYear,
    surveillancePointType: "",
    periodGroupName: formData.periodGroupName,
    cycle: termDetail.cycle, // không update
    mask: formData.maskTime ?? "", // update
    demandAi: formData.demandAiId ?? "", // update
    demandValueUnitId: Number(formData.demandUnitId), // update
    averageCalculationId: Number(formData.averageCalculationId), // update
    periodSurveillanceType: termDetail.periodSurveillanceType,
    startMM: from ? String(from.getMonth() + 1) : "",
    startDD: from ? String(from.getDate()) : "",
    endMM: to ? String(to.getMonth() + 1) : "",
    endDD: to ? String(to.getDate()) : "",
    schedulePeriod: selectedMonitoring
      ? `${selectedMonitoring.startDate}${selectedMonitoring.endDate}${selectedMonitoring.type}`
      : "",
    updateYear: "",
    surveillanceType: termDetail.surveillanceType,
    demandAiId: termDetail.demandAiId,
    demandUnitId: termDetail.demandUnitId,
    maskTime: termDetail.maskTime,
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
  // Sort type=2 lên trước để ưu tiên màu đặc biệt
  const sorted = [...surveillanceList].sort(
    (a, b) => Number(b.type) - Number(a.type), // "2" > "1"
  );

  for (const term of sorted) {
    if (!isDateInRange(date, term.startDate, term.endDate, year)) continue;

    if (term.type === "2") return "sp_schedule";

    if (term.type === "1") {
      return date.getDay() !== undefined && term.workDayOfWeek[date.getDay()] === "1"
        ? "work_schedule"
        : "unwork_schedule";
    }
  }

  return "no_schedule";
};
