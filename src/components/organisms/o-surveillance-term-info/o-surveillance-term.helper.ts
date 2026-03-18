import type { SurveillanceTermBasicFormData } from "./o-surveillance-term-basic-schema";
import type { ASelectOption } from "@/components/atoms/a-select";
import type { TFunction } from "i18next";

import {
  ScheduleCycle,
  SurveillanceTermType,
  type ScheduleCycleType,
  type SurveillanceTermDemandAverage,
  type SurveillanceTermDetail,
  type SurveillanceTermPointInfo,
  type SurveillanceTermTypeType,
  type SurveillanceTermUnit,
} from "@/types";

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

export const getSurveillanceTermBasicInfo = (
  data?: SurveillanceTermDetail,
): SurveillanceTermBasicFormData => {
  if (!data) {
    return {
      regSurName: "",
      regScheduleCycleType: ScheduleCycle.CYCLE,
      regCycle: "",
      regMask: "0",
      regDemandUnit: "",
      regUseAi: "",
      regAverageCalculation: "",
    };
  }

  return {
    // Tên giám sát — lấy từ periodGroupName nếu đã có
    regSurName: data.periodGroupName ?? "",

    // Schedule/Cycle type — lấy từ scheduleCycleType, fallback về CYCLE
    regScheduleCycleType: data.scheduleCycleType ?? ScheduleCycle.CYCLE,
    regScheduleCycleTypeName: data.dispScheduleCycleType ?? "",

    // Chu kỳ — lấy từ cycle, fallback về 1800 (30 phút)
    regCycle: data.dispCycleTime ?? "",

    // Mask time — lấy từ maskTime, fallback về "0"
    regMask: data.maskTime ?? "0",

    // Đơn vị demand — lấy từ demandUnitId
    regDemandUnit: data.demandUnitId ?? "",
    regDemandUnitName: data.dispDemandUnitName ?? "",

    // Điểm Ai — lấy từ demandAiId
    regUseAi: data.demandAiId ?? "",
    regUseAiName: data.dispDemandAiName ?? "",

    // Tính trung bình — lấy từ averageCalculationId
    regAverageCalculation: data.averageCalculationId ?? "",
    regAverageCalculationName: data.dispAverageCalculationName ?? "",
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
